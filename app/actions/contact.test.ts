import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

/**
 * The lead's only record is the Resend email to the founder's inbox (founder,
 * 2026-11-28, tekguyz/tekguyz-site#103). The site no longer posts leads to the
 * CRM. These pin that: no outbound request but the emails, the email carries the
 * whole lead, and a failed email is still archived so the lead is not lost.
 */

const { pending, sendMock, archiveMock } = vi.hoisted(() => ({
  pending: [] as Promise<unknown>[],
  sendMock: vi.fn(),
  archiveMock: vi.fn(async (_record: unknown) => {}),
}));

vi.mock('next/server', () => ({
  after: (task: () => Promise<unknown>) => {
    pending.push(task());
  },
}));
vi.mock('next/headers', () => ({ headers: async () => new Headers() }));
vi.mock('@/lib/rate-limit', () => ({ checkContactLimit: async () => true }));
vi.mock('resend', () => ({
  Resend: class {
    emails = { send: sendMock };
  },
}));
vi.mock('@/lib/lead-archive', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/lead-archive')>()),
  archiveFailedLead: archiveMock,
}));

import { site } from '@/lib/site';
import { sendContactEmail } from './contact';

const lead = {
  name: 'Maria Lopez',
  email: 'maria@example.test',
  company: 'Lopez Tile',
  phone: '(305) 412-7788',
  website: 'lopeztile.example',
  projectType: 'Business Systems',
  budget: '$5k–$10k',
  message: 'We lose track of quotes once the job starts.',
};

async function submit() {
  const result = await sendContactEmail(lead);
  await Promise.all(pending.splice(0));
  return result;
}

beforeEach(() => {
  vi.stubEnv('RESEND_API_KEY', 're_test_key');
  sendMock.mockReset().mockResolvedValue({ data: { id: 'email-1' }, error: null });
  archiveMock.mockClear();
  vi.spyOn(console, 'info').mockImplementation(() => {});
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('sendContactEmail — the email is the record', () => {
  it('posts the lead nowhere, even with the old CRM settings still present', async () => {
    vi.stubEnv('CRM_TRIAGE_ENDPOINT', 'https://crm.example.test/api/v1/triage/org');
    vi.stubEnv('CRM_SIGNING_SECRET', 'secret');
    const fetchMock = vi.fn(async () => new Response('{}'));
    vi.stubGlobal('fetch', fetchMock);

    expect(await submit()).toEqual({ success: true });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('a delivered lead archives nothing', async () => {
    await submit();
    expect(archiveMock).not.toHaveBeenCalled();
  });

  it('the notification to the founder carries the whole lead', async () => {
    await submit();
    const notify = sendMock.mock.calls
      .map(([arg]) => arg)
      .find((arg) => arg.to === site.formDeliveryEmail);
    expect(notify).toBeDefined();
    expect(notify.replyTo).toBe(lead.email);
    for (const value of [
      lead.name,
      lead.email,
      lead.company,
      lead.phone,
      lead.website,
      lead.projectType,
      lead.budget,
      lead.message,
    ]) {
      expect(notify.text).toContain(value);
    }
  });

  it('a failed notification is archived with the lead’s data, so the lead is not lost', async () => {
    sendMock.mockImplementation(async (arg: { to: string }) =>
      arg.to === site.formDeliveryEmail
        ? { data: null, error: { name: 'application_error', message: 'down' } }
        : { data: { id: 'email-2' }, error: null },
    );

    await submit();

    expect(archiveMock).toHaveBeenCalledTimes(1);
    const record = archiveMock.mock.calls[0]![0] as {
      stage: string;
      email: string;
      payload: Record<string, string>;
    };
    expect(record.stage).toBe('notify');
    expect(record.email).toBe(lead.email);
    expect(record.payload).toMatchObject({
      client_name: lead.name,
      email: lead.email,
      phone: lead.phone,
      website: lead.website,
    });
  });
});
