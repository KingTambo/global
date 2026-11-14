import { sendPriceAlertEmail } from "@/lib/email/price-alert-email";
import { buildBookHandoffPath } from "@/lib/flights/booking-options";
import { cabinToTravelClass, searchCheapestFlight } from "@/lib/flights/serpapi";
import {
  formatAlertRoute,
  formatTravelMonths,
  normalizeAlertCabins,
  normalizeTravelMonths,
  sortMonthValues,
  type PriceAlert,
} from "@/lib/price-alerts";
import { getSiteUrl } from "@/lib/site";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export type PriceAlertCheckSummary = {
  checked: number;
  triggered: number;
  skipped: number;
  errors: number;
  details: Array<{
    alertId: string;
    status: "triggered" | "watching" | "skipped" | "error";
    message?: string;
    foundPrice?: number;
  }>;
};

/** Pick a future outbound date inside the alert’s travel months (15th when possible). */
export function pickOutboundDate(travelMonths: string[], now = new Date()): string | null {
  const todayUtc = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());

  for (const monthValue of sortMonthValues(travelMonths)) {
    const [yearStr, monthStr] = monthValue.split("-");
    const year = Number(yearStr);
    const month = Number(monthStr);
    if (!year || !month) continue;

    const fifteenth = Date.UTC(year, month - 1, 15);
    if (fifteenth >= todayUtc) {
      return `${yearStr}-${monthStr}-15`;
    }

    const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
    const monthEnd = Date.UTC(year, month - 1, lastDay);
    if (monthEnd >= todayUtc) {
      const tomorrow = new Date(todayUtc);
      tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
      const y = tomorrow.getUTCFullYear();
      const m = String(tomorrow.getUTCMonth() + 1).padStart(2, "0");
      const d = String(tomorrow.getUTCDate()).padStart(2, "0");
      if (tomorrow.getUTCFullYear() === year && tomorrow.getUTCMonth() + 1 === month) {
        return `${y}-${m}-${d}`;
      }
    }
  }

  return null;
}

async function getUserEmail(userId: string): Promise<string | null> {
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin.auth.admin.getUserById(userId);
  if (error) throw error;
  return data.user?.email ?? null;
}

/** After email is sent, remove the alert so it disappears from the user's list. */
async function deleteAlertAfterEmail(alertId: string): Promise<void> {
  const admin = createSupabaseAdminClient();
  const { error } = await admin.from("price_alerts").delete().eq("id", alertId);
  if (error) throw error;
}

async function listWatchingAlerts(): Promise<PriceAlert[]> {
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin
    .from("price_alerts")
    .select("*")
    .eq("status", "watching")
    .order("created_at", { ascending: true });

  if (error) throw error;

  return ((data ?? []) as PriceAlert[]).map((row) => ({
    ...row,
    cabin_classes: normalizeAlertCabins(row.cabin_classes),
    travel_months: normalizeTravelMonths(row.travel_months, row.window_start, row.window_end),
    target_price: Number(row.target_price),
  }));
}

async function checkOneAlert(alert: PriceAlert): Promise<PriceAlertCheckSummary["details"][number]> {
  const origin = alert.origin_iata?.trim().toUpperCase();
  const destination = alert.destination_iata?.trim().toUpperCase();
  if (!origin || !destination) {
    return { alertId: alert.id, status: "skipped", message: "Missing origin or destination IATA." };
  }

  const outboundDate = pickOutboundDate(alert.travel_months);
  if (!outboundDate) {
    return { alertId: alert.id, status: "skipped", message: "No future travel month left." };
  }

  const travelClass = cabinToTravelClass(alert.cabin_classes);
  const cheapest = await searchCheapestFlight({
    departureId: origin,
    arrivalId: destination,
    outboundDate,
    travelClass,
    currency: alert.currency || "USD",
  });

  if (!cheapest) {
    return { alertId: alert.id, status: "watching", message: "No fares returned." };
  }

  if (cheapest.price > Number(alert.target_price)) {
    return {
      alertId: alert.id,
      status: "watching",
      foundPrice: cheapest.price,
      message: `Above target ($${cheapest.price} > $${alert.target_price}).`,
    };
  }

  const email = await getUserEmail(alert.user_id);
  if (!email) {
    return { alertId: alert.id, status: "error", message: "User has no email." };
  }

  const bookingPath = buildBookHandoffPath({
    bookingToken: cheapest.bookingToken,
    departureId: origin,
    arrivalId: destination,
    outboundDate,
    type: "2",
    travelClass,
  });
  const bookingUrl = `${getSiteUrl()}${bookingPath}`;

  await sendPriceAlertEmail({
    to: email,
    route: formatAlertRoute(alert),
    cabinClasses: alert.cabin_classes,
    travelLabel: formatTravelMonths(alert.travel_months),
    targetPrice: Number(alert.target_price),
    foundPrice: cheapest.price,
    currency: alert.currency || "USD",
    bookingUrl,
  });

  await deleteAlertAfterEmail(alert.id);

  return {
    alertId: alert.id,
    status: "triggered",
    foundPrice: cheapest.price,
    message: `Emailed ${email} and removed alert`,
  };
}

/** Daily job: search each watching alert once; email + mark triggered when under target. */
export async function runPriceAlertChecks(): Promise<PriceAlertCheckSummary> {
  const alerts = await listWatchingAlerts();
  const summary: PriceAlertCheckSummary = {
    checked: 0,
    triggered: 0,
    skipped: 0,
    errors: 0,
    details: [],
  };

  for (const alert of alerts) {
    summary.checked += 1;
    try {
      const detail = await checkOneAlert(alert);
      summary.details.push(detail);
      if (detail.status === "triggered") summary.triggered += 1;
      else if (detail.status === "skipped") summary.skipped += 1;
      else if (detail.status === "error") summary.errors += 1;
    } catch (error) {
      summary.errors += 1;
      summary.details.push({
        alertId: alert.id,
        status: "error",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  return summary;
}
