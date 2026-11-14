import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { Resend } from "resend";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const envPath = resolve(root, ".env");
for (const line of readFileSync(envPath, "utf8").split(/\r?\n/)) {
  const match = line.match(/^([^#=]+)=(.*)$/);
  if (match) process.env[match[1].trim()] = match[2].trim();
}

const apiKey = process.env.RESEND_API_KEY;
const fromEmail = process.env.RESEND_FROM_EMAIL || "alerts@contact.vovavoyage.com";
if (!apiKey) {
  console.error("RESEND_API_KEY missing");
  process.exit(1);
}

const route = "JFK → LHR";
const cabin = "Business";
const travelLabel = "Apr – May 2026";
const target = "$2,400";
const found = "$2,180";
const ctaLabel = "View this fare";
// Preview: booking site directly. Production alerts use /book?token=... (SerpApi → seller).
const bookingUrl = "https://www.britishairways.com/travel/book/public/en_us";

const html = `<!DOCTYPE html>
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
              Vova Voyage
            </td>
          </tr>
          <tr>
            <td style="padding:8px 28px 0;font-size:28px;line-height:1.25;font-weight:normal;color:#1c1917;">
              Your fare hit the target
            </td>
          </tr>
          <tr>
            <td style="padding:12px 28px 24px;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.55;color:#57534e;">
              We found a ${cabin} fare at or below the price you’re watching. Open it before the price moves.
            </td>
          </tr>
          <tr>
            <td style="padding:0 28px 24px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f7f0e6;border:1px solid #e7dfd4;">
                <tr>
                  <td style="padding:20px 22px;">
                    <div style="font-family:Arial,Helvetica,sans-serif;font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:#8a6a3d;margin-bottom:8px;">Route</div>
                    <div style="font-size:22px;line-height:1.3;color:#1c1917;margin-bottom:18px;">${route}</div>
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#44403c;">
                      <tr>
                        <td style="padding:6px 0;width:40%;color:#78716c;">Cabin</td>
                        <td style="padding:6px 0;">${cabin}</td>
                      </tr>
                      <tr>
                        <td style="padding:6px 0;color:#78716c;">Travel</td>
                        <td style="padding:6px 0;">${travelLabel}</td>
                      </tr>
                      <tr>
                        <td style="padding:6px 0;color:#78716c;">Your target</td>
                        <td style="padding:6px 0;">${target}</td>
                      </tr>
                      <tr>
                        <td style="padding:10px 0 0;color:#78716c;vertical-align:bottom;">Found at</td>
                        <td style="padding:10px 0 0;font-size:24px;font-family:Georgia,serif;color:#1c1917;"><strong>${found}</strong></td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:0 28px 28px;" align="left">
              <a href="${bookingUrl}" style="display:inline-block;background:#1c1917;color:#fffaf4;text-decoration:none;font-family:Arial,Helvetica,sans-serif;font-size:14px;padding:14px 22px;">
                ${ctaLabel}
              </a>
            </td>
          </tr>
          <tr>
            <td style="padding:0 28px 28px;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.5;color:#a8a29e;border-top:1px solid #ece4d8;">
              <div style="padding-top:18px;">
                You’re receiving this because you set a price alert on Vova Voyage. Fares change quickly — confirm the live price before you book.
              </div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

const resend = new Resend(apiKey);
const { data, error } = await resend.emails.send({
  from: `Vova Voyage <${fromEmail}>`,
  to: "tungtungafro@gmail.com",
  subject: `Price alert: ${route} at ${found}`,
  html,
});

if (error) {
  console.error(error);
  process.exit(1);
}

console.log(JSON.stringify(data));
