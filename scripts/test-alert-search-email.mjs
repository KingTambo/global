/**
 * One search + one booking-options call (+ optional email).
 * Usage:
 *   node scripts/test-alert-search-email.mjs           # search only, no email
 *   node scripts/test-alert-search-email.mjs --send     # search + one email
 */
import { readFileSync, writeFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { Resend } from "resend";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
for (const line of readFileSync(resolve(root, ".env"), "utf8").split(/\r?\n/)) {
  const match = line.match(/^([^#=]+)=(.*)$/);
  if (match) process.env[match[1].trim()] = match[2].trim();
}

const shouldSend = process.argv.includes("--send");
const serpKey = process.env.SERPAPI_API_KEY;
const resendKey = process.env.RESEND_API_KEY;
const fromEmail = process.env.RESEND_FROM_EMAIL || "alerts@contact.vovavoyage.com";
const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
const CTA_LABEL = "View this fare";

if (!serpKey) {
  console.error("SERPAPI_API_KEY missing");
  process.exit(1);
}
if (shouldSend && !resendKey) {
  console.error("RESEND_API_KEY missing");
  process.exit(1);
}

function pickCheapestFlight(data) {
  const rows = [...(data.best_flights || []), ...(data.other_flights || [])];
  return rows
    .filter((row) => row.booking_token && typeof row.price === "number")
    .sort((a, b) => a.price - b.price)[0] || null;
}

function routeLabel(flight) {
  const first = flight?.flights?.[0];
  const last = flight?.flights?.[flight.flights.length - 1];
  return `${first?.departure_airport?.id || "JFK"} → ${last?.arrival_airport?.id || "LHR"}`;
}

function pickBookingOption(bookingOptions) {
  const offers = (bookingOptions || [])
    .map((option) => option.together || option.departing || null)
    .filter((offer) => offer?.booking_request?.url);
  if (offers.length === 0) return null;
  offers.sort((a, b) => (a.price ?? Number.POSITIVE_INFINITY) - (b.price ?? Number.POSITIVE_INFINITY));
  const best = offers[0];
  return {
    bookWith: best.book_with?.trim() || "Booking site",
    price: best.price,
    url: best.booking_request.url,
    postData: best.booking_request.post_data || undefined,
  };
}

const outboundDate = "2027-04-15";
const searchParams = new URLSearchParams({
  engine: "google_flights",
  api_key: serpKey,
  departure_id: "JFK",
  arrival_id: "LHR",
  outbound_date: outboundDate,
  type: "2",
  travel_class: "3",
  currency: "USD",
  hl: "en",
  gl: "us",
  adults: "1",
});

console.log("1/2 Searching SerpApi (single request)…");
const searchRes = await fetch(`https://serpapi.com/search.json?${searchParams}`);
const searchJson = await searchRes.json();
if (!searchRes.ok || searchJson.error) {
  console.error("Search failed:", searchJson.error || searchRes.status);
  process.exit(1);
}

const flight = pickCheapestFlight(searchJson);
if (!flight) {
  console.error("No flights with booking_token found");
  process.exit(1);
}

const foundPrice = flight.price;
const targetPrice = Math.max(foundPrice + 500, 9999);
const route = routeLabel(flight);

console.log(`Found ${route} at $${foundPrice} (target $${targetPrice})`);

const bookingParams = new URLSearchParams({
  engine: "google_flights",
  api_key: serpKey,
  departure_id: "JFK",
  arrival_id: "LHR",
  outbound_date: outboundDate,
  type: "2",
  travel_class: "3",
  booking_token: flight.booking_token,
  currency: "USD",
  hl: "en",
  gl: "us",
});

console.log("2/2 Resolving booking options (single request)…");
const bookingRes = await fetch(`https://serpapi.com/search.json?${bookingParams}`);
const bookingJson = await bookingRes.json();
if (!bookingRes.ok || bookingJson.error) {
  console.error("Booking options failed:", bookingJson.error || bookingRes.status);
  process.exit(1);
}

const handoff = pickBookingOption(bookingJson.booking_options);
if (!handoff) {
  console.error("No booking options with booking_request");
  process.exit(1);
}

const bookParams = new URLSearchParams({
  token: flight.booking_token,
  departure_id: "JFK",
  arrival_id: "LHR",
  outbound_date: outboundDate,
  type: "2",
  travel_class: "3",
});
const bookingUrl = `${siteUrl}/book?${bookParams.toString()}`;

console.log(`Seller (internal): ${handoff.bookWith} — CTA label: "${CTA_LABEL}"`);
console.log("CTA:", bookingUrl);

const summary = {
  route,
  foundPrice,
  targetPrice,
  seller: handoff.bookWith,
  ctaLabel: CTA_LABEL,
  bookingUrl,
};

if (!shouldSend) {
  writeFileSync(resolve(root, "scripts/.last-alert-test.json"), JSON.stringify(summary, null, 2));
  console.log("Skipped email (pass --send to send one). Saved scripts/.last-alert-test.json");
  process.exit(0);
}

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
            <td style="padding:28px 28px 8px;font-size:13px;letter-spacing:0.14em;text-transform:uppercase;color:#8a6a3d;">Vova Voyage</td>
          </tr>
          <tr>
            <td style="padding:8px 28px 0;font-size:28px;line-height:1.25;color:#1c1917;">Your fare hit the target</td>
          </tr>
          <tr>
            <td style="padding:12px 28px 24px;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.55;color:#57534e;">
              We found a Business fare at or below the price you’re watching. Open it before the price moves.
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
                      <tr><td style="padding:6px 0;width:40%;color:#78716c;">Cabin</td><td style="padding:6px 0;">Business</td></tr>
                      <tr><td style="padding:6px 0;color:#78716c;">Travel</td><td style="padding:6px 0;">Apr 15, 2027</td></tr>
                      <tr><td style="padding:6px 0;color:#78716c;">Your target</td><td style="padding:6px 0;">$${targetPrice.toLocaleString("en-US")}</td></tr>
                      <tr><td style="padding:10px 0 0;color:#78716c;">Found at</td><td style="padding:10px 0 0;font-size:24px;font-family:Georgia,serif;color:#1c1917;"><strong>$${foundPrice.toLocaleString("en-US")}</strong></td></tr>
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:0 28px 28px;" align="left">
              <a href="${bookingUrl}" style="display:inline-block;background:#1c1917;color:#fffaf4;text-decoration:none;font-family:Arial,Helvetica,sans-serif;font-size:14px;padding:14px 22px;">
                ${CTA_LABEL}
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

const resend = new Resend(resendKey);
const { data, error } = await resend.emails.send({
  from: `Vova Voyage <${fromEmail}>`,
  to: "tungtungafro@gmail.com",
  subject: `Price alert: ${route} at $${foundPrice.toLocaleString("en-US")}`,
  html,
});

if (error) {
  console.error(error);
  process.exit(1);
}

summary.emailId = data?.id;
writeFileSync(resolve(root, "scripts/.last-alert-test.json"), JSON.stringify(summary, null, 2));
console.log("Email sent:", data?.id);
