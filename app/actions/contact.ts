'use server';

import { Resend } from 'resend';
import { z } from 'zod';
import { after } from 'next/server';
import { headers } from 'next/headers';
import { site } from '@/lib/site';
import { checkContactLimit } from '@/lib/rate-limit';
import { optionalPhone, optionalWebsite, personName, stripUiCopy } from '@/lib/validation';
import {
  archiveFailedLead,
  LEAD_FAILURE_MARKER,
  LEAD_HONEYPOT_MARKER,
  type LeadFailureStage,
} from '@/lib/lead-archive';

/**
 * THE shared lead-capture action. Called by the contact form AND the concierge
 * with a different `source`. There is never a second implementation.
 *
 * THE EMAIL IS THE RECORD (founder, 2026-11-28, #103). A lead reaches TEKGUYZ as
 * one Resend email to `site.formDeliveryEmail`, and the sender gets a
 * confirmation. It is posted nowhere else: the CRM webhook this action used to
 * call is gone, along with CRM_TRIAGE_ENDPOINT and CRM_SIGNING_SECRET.
 *
 * Kept from the earlier design, each for a reason that still holds:
 *
 *  1. HONEYPOT IS `hp_confirm`, NEVER `website`. `website` is a real visible
 *     field, and a honeypot sharing its key silently dropped real leads as bots.
 *  2. THE RESULT DEPENDS ON VALIDATION AND THE RATE LIMIT ONLY. The action
 *     returns as soon as those pass, and both emails are sent in `after()`, so
 *     the visitor never waits on Resend and is never told to retry over a send
 *     that failed after the fact.
 *  3. EVERY FAILURE INSIDE after() IS RECORDED TWICE. The visitor is already
 *     gone by then, so an unlogged failure is a lead that exists nowhere. Each
 *     one emits a greppable marker carrying the submitter's email and an ISO
 *     timestamp, AND persists the whole lead to Upstash (lib/lead-archive), to
 *     be replayed by hand. Pinned by app/actions/contact.test.ts.
 *
 * No retry and no queue: after() plus one Upstash write is the whole mechanism.
 */

/**
 * Constructed lazily, NOT at module scope.
 *
 * `new Resend(undefined)` throws "Missing API key" on construction. At module
 * scope that means merely importing this file explodes when the key is absent —
 * which is exactly what happens during a build, since Next collects page data
 * for every route that imports the action. The build broke on Vercel for this
 * reason while passing locally, purely because .env.local existed here.
 *
 * A build must never require runtime secrets. Deferring construction to the
 * first send keeps the failure at the point where it is genuinely actionable.
 */
let resendClient: Resend | null = null;
function resend(): Resend {
  if (!resendClient) {
    const key = process.env.RESEND_API_KEY;
    if (!key) throw new Error('RESEND_API_KEY is not set');
    resendClient = new Resend(key);
  }
  return resendClient;
}

const contactSchema = z.object({
  /**
   * Shape-checked, not just length-checked. Length alone is how 160
   * characters of scraped page prose once became a lead's name. Rule in lib/validation.ts, shared with the client schema.
   */
  name: personName,
  email: z.email('Please enter a valid email address'),
  company: z.string().optional(),
  /**
   * Optional means "may be blank", not "unchecked when present". Both of these
   * previously accepted any string, so garbage reached the inbox as a real value.
   * Rules live in lib/validation.ts so this and the client schema can't drift.
   */
  phone: optionalPhone,
  /** The lead's own business site — a REAL field, not the honeypot. */
  website: optionalWebsite,
  projectType: z.string().min(1, 'Please select a project type'),
  budget: z.string().optional(),
  /**
   * Optional HERE, min 10 on the client — a deliberate asymmetry, and the one
   * direction of drift this file's own rules allow.
   *
   * Incoming copy is run through stripUiCopy first, so a message that was
   * nothing but scraped page prose arrives blank. Blank must then be ACCEPTED
   * and left out of the lead record, not rejected: message is optional, and the
   * alternative is telling a visitor their submission failed over
   * a field they never filled in. The client still asks a real person for at
   * least 10 characters, so this looseness is only ever reached by a caller
   * that bypassed the form.
   */
  message: z
    .string()
    .optional()
    .refine((v) => v === undefined || v.trim() === '' || v.trim().length >= 10, {
      message: 'Message must be at least 10 characters',
    }),
  /**
   * Honeypot. Deliberately not a real field name.
   *
   * NOT `.max(0)`. The ported code declared it that way, which meant a filled
   * honeypot failed schema parsing and returned "Invalid fields" — so the
   * silent-accept branch below was unreachable dead code, and a bot got a clear
   * signal that it had been caught. Parsing accepts any value; the explicit
   * check underneath is what does the work.
   */
  hp_confirm: z.string().optional(),
  /** Paired with a minimum-fill-time check. */
  timestamp: z.number().optional(),
});

export type ContactFormData = z.infer<typeof contactSchema>;

export type ContactResult = { success: boolean; error?: string };

const GENERIC_ERROR = `Something didn't go through. Try again, or email us directly at ${site.publicEmail}.`;

export async function sendContactEmail(
  data: ContactFormData,
  source: string = 'Website Contact Form',
): Promise<ContactResult> {
  /**
   * Strip site copy BEFORE validation, so a message that was only scraped prose
   * reduces to blank and takes the "absent" path rather than the "invalid" one.
   * Running it after would mean validating a string nobody typed.
   */
  const sanitized: ContactFormData = {
    ...data,
    name: typeof data.name === 'string' ? data.name.trim() : data.name,
    message: typeof data.message === 'string' ? stripUiCopy(data.message) : data.message,
  };

  const validatedFields = contactSchema.safeParse(sanitized);
  if (!validatedFields.success) {
    return { success: false, error: 'Invalid fields. Please check your input and try again.' };
  }

  const { name, email, company, phone, website, projectType, budget, message, hp_confirm, timestamp } =
    validatedFields.data;

  // Silently accept bots — report success, dispatch nothing. Anything that
  // looked like an error here would tell a bot exactly which field caught it.
  //
  // Silent to the BOT, not to us. This branch used to be invisible from the
  // outside: a false positive (a password manager or an accessibility tool
  // filling a hidden input) was indistinguishable from a real catch, because
  // both produced the same nothing. The marker below carries enough shape to
  // tell them apart — a bot fills the honeypot and pads the visible fields,
  // a mis-filled human still has a real name and a real message. The honeypot
  // VALUE is never logged, only its length; it is attacker-controlled text.
  if (hp_confirm && hp_confirm.trim().length > 0) {
    console.warn(
      `${LEAD_HONEYPOT_MARKER} at=${new Date().toISOString()} source="${source}" ` +
        `email=${email} hpLength=${hp_confirm.trim().length} nameLength=${name.length} ` +
        `messageLength=${message?.trim().length ?? 0} fillMs=${timestamp ? Date.now() - timestamp : 'n/a'}`,
    );
    return { success: true };
  }

  if (timestamp && Date.now() - timestamp < 2000) {
    return { success: false, error: GENERIC_ERROR };
  }

  // Shared durable limiter. The concierge path is already limited at the route,
  // so only the form path pays this cost.
  if (source === 'Website Contact Form') {
    const hdrs = await headers();
    const ip = hdrs.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
    const allowed = await checkContactLimit(ip);
    if (!allowed) {
      return { success: false, error: 'Too many submissions at once — give it a minute.' };
    }
  }

  /**
   * Everything below happens after the response. Nothing in it can change what
   * the visitor is told — that decision is already made, one line down.
   */
  after(() => deliver({ name, email, company, phone, website, projectType, budget, message }, source));

  return { success: true };
}

interface LeadFields {
  name: string;
  email: string;
  company?: string;
  phone?: string;
  website?: string;
  projectType: string;
  budget?: string;
  message?: string;
}

/**
 * The lead as one flat record, built once and archived as-is when an email
 * fails, so what a human replays by hand is literally what was submitted.
 * Blank optional fields are left out. Budget rides along in the message.
 */
function leadRecord(lead: LeadFields, source: string): Record<string, string> {
  const message = lead.message?.trim() ?? '';
  const withBudget = lead.budget
    ? message
      ? `Budget: ${lead.budget}\n\n${message}`
      : `Budget: ${lead.budget}`
    : message;

  const record: Record<string, string> = {
    client_name: lead.name,
    email: lead.email,
    service_category: lead.projectType,
    // Server-set, never a user-facing field.
    lead_source: source,
  };
  if (lead.company?.trim()) record.company = lead.company.trim();
  if (lead.phone?.trim()) record.phone = lead.phone.trim();
  if (lead.website?.trim()) record.website = lead.website.trim();
  if (withBudget) record.message = withBudget;
  return record;
}

/** One place to record a post-response failure, so neither channel can be forgotten. */
async function recordFailure(
  stage: LeadFailureStage,
  lead: LeadFields,
  source: string,
  payload: unknown,
  error: unknown,
): Promise<void> {
  const at = new Date().toISOString();
  const detail = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
  console.error(
    `${LEAD_FAILURE_MARKER} stage=${stage} at=${at} email=${lead.email} source="${source}" ${detail}`,
  );
  await archiveFailedLead({ stage, at, source, email: lead.email, payload, error: detail });
}

/**
 * Runs inside after(). Never throws — a throw here is a failure with no record,
 * which is the one outcome this whole path exists to prevent.
 */
async function deliver(lead: LeadFields, source: string): Promise<void> {
  await sendEmails(lead, source, leadRecord(lead, source));
}

/** Notification (the lead's record) and confirmation (to the sender). */
async function sendEmails(
  lead: LeadFields,
  source: string,
  payload: Record<string, string>,
): Promise<void> {
  const { name, email, company, phone, website, projectType, budget, message } = lead;

  try {
    const notifyPromise = resend().emails.send({
      from: `TEKGUYZ <${site.publicEmail}>`,
      to: site.formDeliveryEmail,
      subject: `New ${source} Submission from ${name}`,
      replyTo: email,
      text: [
        `Name: ${name}`,
        `Email: ${email}`,
        `Company: ${company || 'N/A'}`,
        `Phone: ${phone || 'N/A'}`,
        `Website: ${website || 'N/A'}`,
        `Project Type: ${projectType}`,
        `Budget: ${budget || 'N/A'}`,
        '',
        'Message:',
        message?.trim() || '(none given)',
      ].join('\n'),
    });

    // Confirmation to the submitter. Transactional reply to a message they just
    // sent — no marketing footer, no unsubscribe block.
    const confirmPromise = resend().emails.send({
      from: `TEKGUYZ <${site.publicEmail}>`,
      to: email,
      subject: 'We got your message — TEKGUYZ',
      replyTo: site.formDeliveryEmail,
      text: [
        'Thanks for reaching out. Your message is in, and you’ll hear back from us within one business day.',
        '',
        "Here's what you sent us:",
        message?.trim() ? `${projectType} · ${message.trim()}` : projectType,
        '',
        'If you need to add anything, just reply to this email — it comes straight to us.',
        '',
        '— TEKGUYZ',
        `${site.publicEmail} · ${site.hours} · ${site.location}`,
      ].join('\n'),
    });

    // The two sends run in parallel with each other, and neither can fail a
    // submission any more: by the time either settles the visitor has already
    // been told it went through, and it did.
    const [notifyResult, confirmResult] = await Promise.allSettled([
      notifyPromise,
      confirmPromise,
    ]);

    if (notifyResult.status === 'rejected') {
      await recordFailure('notify', lead, source, payload, notifyResult.reason);
    } else if (notifyResult.value.error) {
      await recordFailure('notify', lead, source, payload, notifyResult.value.error);
    } else {
      console.info(`[contact] notification sent id=${notifyResult.value.data?.id}`);
    }

    if (confirmResult.status === 'rejected') {
      await recordFailure('confirm', lead, source, payload, confirmResult.reason);
    } else if (confirmResult.value.error) {
      await recordFailure('confirm', lead, source, payload, confirmResult.value.error);
    } else {
      console.info(`[contact] confirmation sent id=${confirmResult.value.data?.id}`);
    }
  } catch (error) {
    // Reached when construction itself throws — a missing RESEND_API_KEY does
    // so before either promise exists to settle, taking both sends with it.
    await recordFailure('notify', lead, source, payload, error);
    await recordFailure('confirm', lead, source, payload, error);
  }
}
