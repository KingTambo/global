import { formatAlertCabins, formatTargetPrice, type AlertCabinClass } from "@/lib/price-alerts";
import { getResend, RESEND_FROM } from "@/lib/email/resend";
import { SITE } from "@/lib/site";

/** Fixed CTA copy — never names the airline/OTA. */
export const PRICE_ALERT_CTA_LABEL = "View this fare";

export type PriceAlertEmailInput = {
  to: string;
  route: string;
  cabinClasses: AlertCabinClass[];
  travelLabel: string;
  targetPrice: number;
  foundPrice: number;
  currency?: string;
  /** Booking URL or in-app `/book?token=...` handoff (airline or OTA). */
  bookingUrl: string;
};

export function buildPriceAlertSubject(input: Pick<PriceAlertEmailInput, "route" | "foundPrice" | "currency">): string {
  const price = formatTargetPrice(input.foundPrice, input.currency || "USD");
  return `Price alert: ${input.route} at ${price}`;
}

export function buildPriceAlertHtml(input: PriceAlertEmailInput): string {
  const currency = input.currency || "USD";
  const target = formatTargetPrice(input.targetPrice, currency);
  const found = formatTargetPrice(input.foundPrice, currency);
  const cabin = formatAlertCabins(input.cabinClasses);
  const bookingUrl = input.bookingUrl;

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Price alert</title>
</head>
<body style="margin:0;padding:0;background:#f4f1ec;font-family:Georgia,'Times New Roman',serif;color:#1c1917;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f4f1ec;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:#fffaf4;border:1px solid #e7dfd4;">
          <tr>
            <td style="padding:28px 28px 8px;font-family:Georgia,serif;font-size:13px;letter-spacing:0.14em;text-transform:uppercase;color:#8a6a3d;">
              ${escapeHtml(SITE.name)}
            </td>
          </tr>
          <tr>
            <td style="padding:8px 28px 0;font-size:28px;line-height:1.25;font-weight:normal;color:#1c1917;">
              Your fare hit the target
            </td>
          </tr>
          <tr>
            <td style="padding:12px 28px 24px;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.55;color:#57534e;">
              We found a ${escapeHtml(cabin)} fare at or below the price you’re watching. Open it before the price moves.
            </td>
          </tr>
          <tr>
            <td style="padding:0 28px 24px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f7f0e6;border:1px solid #e7dfd4;">
                <tr>
                  <td style="padding:20px 22px;">
                    <div style="font-family:Arial,Helvetica,sans-serif;font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:#8a6a3d;margin-bottom:8px;">Route</div>
                    <div style="font-size:22px;line-height:1.3;color:#1c1917;margin-bottom:18px;">${escapeHtml(input.route)}</div>
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#44403c;">
                      <tr>
                        <td style="padding:6px 0;width:40%;color:#78716c;">Cabin</td>
                        <td style="padding:6px 0;">${escapeHtml(cabin)}</td>
                      </tr>
                      <tr>
                        <td style="padding:6px 0;color:#78716c;">Travel</td>
                        <td style="padding:6px 0;">${escapeHtml(input.travelLabel)}</td>
                      </tr>
                      <tr>
                        <td style="padding:6px 0;color:#78716c;">Your target</td>
                        <td style="padding:6px 0;">${escapeHtml(target)}</td>
                      </tr>
                      <tr>
                        <td style="padding:10px 0 0;color:#78716c;vertical-align:bottom;">Found at</td>
                        <td style="padding:10px 0 0;font-size:24px;font-family:Georgia,serif;color:#1c1917;"><strong>${escapeHtml(found)}</strong></td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:0 28px 28px;" align="left">
              <a href="${escapeHtml(bookingUrl)}" style="display:inline-block;background:#1c1917;color:#fffaf4;text-decoration:none;font-family:Arial,Helvetica,sans-serif;font-size:14px;padding:14px 22px;">
                ${PRICE_ALERT_CTA_LABEL}
              </a>
            </td>
          </tr>
          <tr>
            <td style="padding:0 28px 28px;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.5;color:#a8a29e;border-top:1px solid #ece4d8;">
              <div style="padding-top:18px;">
                You’re receiving this because you set a price alert on ${escapeHtml(SITE.name)}. Fares change quickly — confirm the live price before you book.
              </div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export async function sendPriceAlertEmail(input: PriceAlertEmailInput): Promise<{ id: string }> {
  const resend = getResend();
  const subject = buildPriceAlertSubject(input);
  const html = buildPriceAlertHtml(input);

  const { data, error } = await resend.emails.send({
    from: RESEND_FROM,
    to: input.to,
    subject,
    html,
  });

  if (error) {
    throw new Error(error.message || "Failed to send price alert email.");
  }

  if (!data?.id) {
    throw new Error("Resend did not return an email id.");
  }

  return { id: data.id };
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
