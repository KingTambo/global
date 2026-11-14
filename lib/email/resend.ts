import { Resend } from "resend";

export const RESEND_FROM_EMAIL =
  process.env.RESEND_FROM_EMAIL?.trim() || "alerts@contact.vovavoyage.com";

export const RESEND_FROM = `Vova Voyage <${RESEND_FROM_EMAIL}>`;

let client: Resend | null = null;

export function getResend(): Resend {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("RESEND_API_KEY is not set.");
  }
  if (!client) client = new Resend(apiKey);
  return client;
}
