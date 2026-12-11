import "server-only";
import { Resend } from "resend";

/** Resend's test sender: delivers only to your own Resend account's email until a domain is verified. */
const DEFAULT_FROM = "おいしい うどん屋 <onboarding@resend.dev>";
const SEND_TIMEOUT_MS = 10_000;

let client: Resend | undefined;

export function isEmailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY);
}

function getResend(): Resend {
  if (!client) client = new Resend(process.env.RESEND_API_KEY);
  return client;
}

export type EmailMessage = {
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
  /** Resend keeps keys 24 h: a repeat with the same key is not sent again. */
  idempotencyKey: string;
};

export type SendResult = { ok: true; id: string } | { ok: false; error: string };

/** Never throws: email must not break payment flows. */
export async function sendEmail(message: EmailMessage): Promise<SendResult> {
  if (!isEmailConfigured()) return { ok: false, error: "RESEND_API_KEY not set" };

  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<SendResult>((resolve) => {
    timer = setTimeout(() => resolve({ ok: false, error: `timed out after ${SEND_TIMEOUT_MS} ms` }), SEND_TIMEOUT_MS);
  });

  const send = (async (): Promise<SendResult> => {
    try {
      const { data, error } = await getResend().emails.send(
        {
          from: process.env.ORDER_EMAIL_FROM || DEFAULT_FROM,
          to: message.to,
          subject: message.subject,
          html: message.html,
          text: message.text,
          replyTo: message.replyTo,
        },
        { idempotencyKey: message.idempotencyKey },
      );
      if (error) return { ok: false, error: `${error.name}: ${error.message}` };
      return { ok: true, id: data?.id ?? "" };
    } catch (caught) {
      return { ok: false, error: caught instanceof Error ? caught.message : String(caught) };
    }
  })();

  try {
    return await Promise.race([send, timeout]);
  } finally {
    clearTimeout(timer);
  }
}

/** k***@gmail.com — for logs only. */
export function maskEmail(address: string): string {
  const [local, domain] = address.split("@");
  if (!domain) return "***";
  return `${local.slice(0, 1)}***@${domain}`;
}
