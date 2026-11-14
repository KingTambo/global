import { pickBookingOption } from "@/lib/flights/booking-options";
import { fetchBookingOptions, getSerpApiKey } from "@/lib/flights/serpapi";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Resolves a Google Flights `booking_token` (via SerpApi) to a booking handoff
 * (airline or OTA). Google usually requires POST + post_data, so we auto-submit
 * a form instead of linking the opaque payload in the email.
 */
export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("token")?.trim();
  if (!token) {
    return htmlResponse(400, "Missing booking token.", "This booking link is incomplete.");
  }

  if (!getSerpApiKey()) {
    return htmlResponse(
      503,
      "Booking unavailable",
      "Flight booking is not connected yet. Try again once SerpApi is configured.",
    );
  }

  try {
    const departureId = request.nextUrl.searchParams.get("departure_id")?.trim() || undefined;
    const arrivalId = request.nextUrl.searchParams.get("arrival_id")?.trim() || undefined;
    const outboundDate = request.nextUrl.searchParams.get("outbound_date")?.trim() || undefined;
    const type = request.nextUrl.searchParams.get("type")?.trim() as
      | "1"
      | "2"
      | "3"
      | undefined;
    const travelClass = request.nextUrl.searchParams.get("travel_class")?.trim() as
      | "1"
      | "2"
      | "3"
      | "4"
      | undefined;

    const options = await fetchBookingOptions({
      bookingToken: token,
      departureId,
      arrivalId,
      outboundDate,
      type,
      travelClass,
    });
    const handoff = pickBookingOption(options);
    if (!handoff) {
      return htmlResponse(
        404,
        "No booking found",
        "We couldn’t find a booking option for this fare. Try again from Google Flights.",
      );
    }

    if (!handoff.postData) {
      return NextResponse.redirect(handoff.url, 302);
    }

    return new NextResponse(buildAutoPostHtml(handoff.url, handoff.postData), {
      status: 200,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Booking lookup failed.";
    return htmlResponse(502, "Couldn’t open booking", message);
  }
}

function buildAutoPostHtml(actionUrl: string, postData: string): string {
  const fields = [...new URLSearchParams(postData).entries()];
  const inputs = fields
    .map(
      ([name, value]) =>
        `<input type="hidden" name="${escapeAttr(name)}" value="${escapeAttr(value)}" />`,
    )
    .join("\n");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Opening booking…</title>
</head>
<body style="margin:0;font-family:Arial,Helvetica,sans-serif;background:#f4f1ec;color:#1c1917;">
  <main style="max-width:420px;margin:72px auto;padding:0 20px;text-align:center;">
    <p style="letter-spacing:0.12em;text-transform:uppercase;font-size:12px;color:#8a6a3d;">Vova Voyage</p>
    <h1 style="font-family:Georgia,serif;font-size:28px;font-weight:normal;">Opening booking</h1>
    <p style="color:#57534e;line-height:1.5;">Taking you to the booking site to finish.</p>
    <form id="fare-book" method="POST" action="${escapeAttr(actionUrl)}">
      ${inputs}
      <noscript>
        <button type="submit" style="margin-top:20px;background:#1c1917;color:#fffaf4;border:0;padding:12px 18px;font-size:14px;">
          Continue
        </button>
      </noscript>
    </form>
  </main>
  <script>
    document.getElementById("fare-book").submit();
  </script>
</body>
</html>`;
}

function htmlResponse(status: number, title: string, message: string): NextResponse {
  const body = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(title)}</title>
</head>
<body style="margin:0;font-family:Arial,Helvetica,sans-serif;background:#f4f1ec;color:#1c1917;">
  <main style="max-width:420px;margin:72px auto;padding:0 20px;text-align:center;">
    <p style="letter-spacing:0.12em;text-transform:uppercase;font-size:12px;color:#8a6a3d;">Vova Voyage</p>
    <h1 style="font-family:Georgia,serif;font-size:28px;font-weight:normal;">${escapeHtml(title)}</h1>
    <p style="color:#57534e;line-height:1.5;">${escapeHtml(message)}</p>
    <p style="margin-top:28px;"><a href="/alerts" style="color:#1c1917;">Back to alerts</a></p>
  </main>
</body>
</html>`;

  return new NextResponse(body, {
    status,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function escapeAttr(value: string): string {
  return escapeHtml(value);
}
