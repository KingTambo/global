import { formatAlertCabins, formatTargetPrice, type AlertCabinClass } from "@/lib/price-alerts";
import { getResend, RESEND_FROM } from "@/lib/email/resend";
import { CANONICAL_PRODUCTION_ORIGIN, SITE } from "@/lib/site";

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
  // Match site type: Plus Jakarta Sans everywhere (with email-safe fallbacks).
  const font =
    "'Plus Jakarta Sans', Inter, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
  const origin = CANONICAL_PRODUCTION_ORIGIN;
  // White-on-transparent marks — shown on navy bar like the site header (avoids black “highlight” boxes).
  const iconSrc = `${origin}/vv-icon-smooth-2x.png`;
  const wordmarkSrc = `${origin}/vova-voyage-wordmark-smooth-2x.png`;

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Price alert</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  <!--[if mso]>
  <style type="text/css">
    body, table, td, a, div, p, span { font-family: Arial, Helvetica, sans-serif !important; }
  </style>
  <![endif]-->
</head>
<body style="margin:0;padding:0;background:#f4f1ec;font-family:${font};color:#1c1917;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f4f1ec;padding:32px 16px;font-family:${font};">
    <tr>
      <td align="center" style="font-family:${font};">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:#fffaf4;border:1px solid #e7dfd4;font-family:${font};">
          <tr>
            <td style="padding:18px 22px;background:#0A1730;font-family:${font};">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border-collapse:collapse;width:100%;">
                <tr>
                  <td style="padding:0;vertical-align:middle;background:#0A1730;text-align:left;">
                    <a href="${origin}" style="text-decoration:none;border:0;outline:none;">
                      <img src="${wordmarkSrc}" alt="${escapeHtml(SITE.name)}" width="159" height="26" style="display:block;border:0;outline:none;" />
                    </a>
                  </td>
                  <td style="padding:0;vertical-align:middle;background:#0A1730;text-align:right;">
                    <a href="${origin}" style="text-decoration:none;border:0;outline:none;">
                      <img src="${iconSrc}" alt="" width="36" height="24" style="display:inline-block;border:0;outline:none;" />
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:8px 28px 0;font-family:${font};font-size:28px;line-height:1.25;font-weight:700;letter-spacing:-0.02em;color:#0c0a09;">
              Your fare hit the target
            </td>
          </tr>
          <tr>
            <td style="padding:12px 28px 24px;font-family:${font};font-size:15px;line-height:1.55;font-weight:400;color:#292524;">
              We found a ${escapeHtml(cabin)} fare at or below the price you’re watching. Open it before the price moves.
            </td>
          </tr>
          <tr>
            <td style="padding:0 28px 24px;font-family:${font};">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f7f0e6;border:1px solid #e7dfd4;font-family:${font};">
                <tr>
                  <td style="padding:20px 22px;font-family:${font};">
                    <div style="font-family:${font};font-size:12px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:#0c0a09;margin-bottom:8px;">Route</div>
                    <div style="font-family:${font};font-size:22px;line-height:1.3;font-weight:700;letter-spacing:-0.02em;color:#0c0a09;margin-bottom:18px;">${escapeHtml(input.route)}</div>
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="font-family:${font};font-size:14px;color:#1c1917;">
                      <tr>
                        <td style="padding:6px 0;width:40%;font-family:${font};color:#44403c;">Cabin</td>
                        <td style="padding:6px 0;font-family:${font};font-weight:600;color:#0c0a09;">${escapeHtml(cabin)}</td>
                      </tr>
                      <tr>
                        <td style="padding:6px 0;font-family:${font};color:#44403c;">Travel</td>
                        <td style="padding:6px 0;font-family:${font};font-weight:600;color:#0c0a09;">${escapeHtml(input.travelLabel)}</td>
                      </tr>
                      <tr>
                        <td style="padding:6px 0;font-family:${font};color:#44403c;">Your target</td>
                        <td style="padding:6px 0;font-family:${font};font-weight:600;color:#0c0a09;">${escapeHtml(target)}</td>
                      </tr>
                      <tr>
                        <td style="padding:10px 0 0;font-family:${font};color:#44403c;vertical-align:bottom;">Found at</td>
                        <td style="padding:10px 0 0;font-family:${font};font-size:24px;font-weight:800;letter-spacing:-0.02em;color:#0c0a09;"><strong style="font-family:${font};font-weight:800;color:#0c0a09;">${escapeHtml(found)}</strong></td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:0 28px 28px;font-family:${font};" align="left">
              <a href="${escapeHtml(bookingUrl)}" style="display:inline-block;background:#1c1917;color:#fffaf4;text-decoration:none;font-family:${font};font-size:14px;font-weight:600;padding:14px 22px;">
                ${PRICE_ALERT_CTA_LABEL}
              </a>
            </td>
          </tr>
          <tr>
            <td style="padding:0 28px 28px;font-family:${font};font-size:12px;line-height:1.5;color:#57534e;border-top:1px solid #ece4d8;">
              <div style="padding-top:18px;font-family:${font};color:#57534e;">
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
