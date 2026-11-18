import type { SupabaseClient } from "@supabase/supabase-js";

export type PriceAlertStatus = "watching" | "paused" | "triggered";
export type AlertCabinClass = "economy" | "business" | "first";

export const ALERT_CABIN_OPTIONS: Array<{ value: AlertCabinClass; label: string }> = [
  { value: "economy", label: "Economy" },
  { value: "business", label: "Business" },
  { value: "first", label: "First" },
];

export const MAX_ACTIVE_ALERTS = 2;

export const ACTIVE_ALERT_LIMIT_MESSAGE =
  "You’ve reached the limit of 2 active alerts.";

export type PriceAlert = {
  id: string;
  user_id: string;
  origin_iata: string | null;
  origin_display: string | null;
  destination_iata: string | null;
  destination_display: string | null;
  cabin_classes: AlertCabinClass[];
  travel_months: string[];
  window_start: string;
  window_end: string;
  target_price: number;
  currency: string;
  status: PriceAlertStatus;
  created_at: string;
};

export type CreatePriceAlertInput = {
  originIata?: string | null;
  originDisplay?: string | null;
  destinationIata?: string | null;
  destinationDisplay?: string | null;
  cabinClasses: AlertCabinClass[];
  travelMonths: string[];
  targetPrice: number;
  currency?: string;
};

const MONTH_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function sortMonthValues(values: string[]): string[] {
  return [...new Set(values.filter((value) => /^\d{4}-\d{2}$/.test(value)))].sort();
}

export function normalizeTravelMonths(
  values: string[] | null | undefined,
  fallbackStart?: string,
  fallbackEnd?: string,
): string[] {
  const fromValues = sortMonthValues(values ?? []);
  if (fromValues.length > 0) return fromValues;

  const start = fallbackStart?.slice(0, 7);
  const end = fallbackEnd?.slice(0, 7);
  if (start && end && /^\d{4}-\d{2}$/.test(start) && /^\d{4}-\d{2}$/.test(end)) {
    return sortMonthValues([start, end]);
  }
  if (start && /^\d{4}-\d{2}$/.test(start)) return [start];
  return [];
}

export function monthsToWindow(months: string[]): { start: string; end: string } | null {
  const sorted = sortMonthValues(months);
  if (sorted.length === 0) return null;
  return {
    start: monthValueToStartDate(sorted[0]),
    end: monthValueToEndDate(sorted[sorted.length - 1]),
  };
}

function isContiguousMonths(sorted: string[]): boolean {
  if (sorted.length <= 1) return true;
  for (let i = 1; i < sorted.length; i += 1) {
    const prev = sorted[i - 1].split("-").map(Number);
    const curr = sorted[i].split("-").map(Number);
    const expectedYear = prev[1] === 12 ? prev[0] + 1 : prev[0];
    const expectedMonth = prev[1] === 12 ? 1 : prev[1] + 1;
    if (curr[0] !== expectedYear || curr[1] !== expectedMonth) return false;
  }
  return true;
}

export function formatTravelMonths(months: string[]): string {
  const sorted = sortMonthValues(months);
  if (sorted.length === 0) return "Choose months";

  const parts = sorted.map((value) => {
    const [yearStr, monthStr] = value.split("-");
    const monthIndex = Number(monthStr) - 1;
    return {
      year: Number(yearStr),
      label: MONTH_SHORT[monthIndex] || monthStr,
    };
  });

  if (parts.length === 1) return `${parts[0].label} ${parts[0].year}`;

  if (isContiguousMonths(sorted)) {
    const start = parts[0];
    const end = parts[parts.length - 1];
    if (start.year === end.year) {
      return `${start.label} to ${end.label} ${start.year}`;
    }
    return `${start.label} ${start.year} to ${end.label} ${end.year}`;
  }

  const years = new Set(parts.map((part) => part.year));
  if (years.size === 1) {
    return `${parts.map((part) => part.label).join(", ")} ${parts[0].year}`;
  }

  return parts.map((part) => `${part.label} ${part.year}`).join(", ");
}

export function normalizeAlertCabins(
  value: string[] | null | undefined,
): AlertCabinClass[] {
  const next = ALERT_CABIN_OPTIONS.map((option) => option.value).filter((item) =>
    (value ?? []).includes(item),
  );
  return next.length > 0 ? next : ["business", "first"];
}

export function formatAlertCabins(cabins: AlertCabinClass[]): string {
  const labels = ALERT_CABIN_OPTIONS.filter((option) => cabins.includes(option.value)).map(
    (option) => option.label,
  );
  if (labels.length === 0) return "Cabin";
  if (labels.length === 1) return labels[0];
  if (labels.length === 2) return `${labels[0]} & ${labels[1]}`;
  return `${labels.slice(0, -1).join(", ")} & ${labels[labels.length - 1]}`;
}

export async function listPriceAlerts(
  supabase: SupabaseClient,
  userId: string,
): Promise<PriceAlert[]> {
  const { data, error } = await supabase
    .from("price_alerts")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return ((data ?? []) as PriceAlert[]).map((row) => ({
    ...row,
    cabin_classes: normalizeAlertCabins(row.cabin_classes),
    travel_months: normalizeTravelMonths(row.travel_months, row.window_start, row.window_end),
  }));
}

export async function countWatchingAlerts(
  supabase: SupabaseClient,
  userId: string,
): Promise<number> {
  const { count, error } = await supabase
    .from("price_alerts")
    .select("*", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("status", "watching");

  if (error) throw error;
  return count ?? 0;
}

export async function createPriceAlert(
  supabase: SupabaseClient,
  userId: string,
  input: CreatePriceAlertInput,
): Promise<PriceAlert> {
  const cabinClasses = normalizeAlertCabins(input.cabinClasses);
  const travelMonths = normalizeTravelMonths(input.travelMonths);
  const window = monthsToWindow(travelMonths);
  if (!window) throw new Error("Pick at least one travel month.");

  const watching = await countWatchingAlerts(supabase, userId);
  if (watching >= MAX_ACTIVE_ALERTS) {
    throw new Error(ACTIVE_ALERT_LIMIT_MESSAGE);
  }

  const { data, error } = await supabase
    .from("price_alerts")
    .insert({
      user_id: userId,
      origin_iata: input.originIata || null,
      origin_display: input.originDisplay || null,
      destination_iata: input.destinationIata || null,
      destination_display: input.destinationDisplay || null,
      cabin_classes: cabinClasses,
      travel_months: travelMonths,
      window_start: window.start,
      window_end: window.end,
      target_price: input.targetPrice,
      currency: input.currency || "USD",
      status: "watching",
    })
    .select("*")
    .single();

  if (error) {
    const message = error.message || "";
    if (
      message.includes("active_alert_limit") ||
      message.includes(ACTIVE_ALERT_LIMIT_MESSAGE) ||
      message.toLowerCase().includes("limit of 2 active") ||
      message.toLowerCase().includes("limit of 3 active")
    ) {
      throw new Error(ACTIVE_ALERT_LIMIT_MESSAGE);
    }
    throw error;
  }
  return {
    ...(data as PriceAlert),
    cabin_classes: normalizeAlertCabins((data as PriceAlert).cabin_classes),
    travel_months: normalizeTravelMonths(
      (data as PriceAlert).travel_months,
      (data as PriceAlert).window_start,
      (data as PriceAlert).window_end,
    ),
  };
}

export async function deletePriceAlert(
  supabase: SupabaseClient,
  userId: string,
  alertId: string,
): Promise<void> {
  const { error } = await supabase
    .from("price_alerts")
    .delete()
    .eq("id", alertId)
    .eq("user_id", userId);

  if (error) throw error;
}

export function formatAlertRoute(alert: Pick<PriceAlert, "origin_iata" | "destination_iata" | "origin_display" | "destination_display">): string {
  const from = alert.origin_iata || alert.origin_display || "—";
  const to = alert.destination_iata || alert.destination_display || "—";
  return `${from} → ${to}`;
}

export function formatMonthWindow(
  start: string,
  end: string,
  months?: string[] | null,
): string {
  const fromMonths = formatTravelMonths(normalizeTravelMonths(months, start, end));
  return fromMonths === "Choose months" ? "—" : fromMonths;
}

export function formatTargetPrice(amount: number, currency = "USD"): string {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `$${Math.round(amount)}`;
  }
}

/** First day of month as YYYY-MM-DD */
export function monthValueToStartDate(monthValue: string): string {
  return `${monthValue}-01`;
}

/** Last day of month as YYYY-MM-DD */
export function monthValueToEndDate(monthValue: string): string {
  const [yearStr, monthStr] = monthValue.split("-");
  const year = Number(yearStr);
  const month = Number(monthStr);
  const lastDay = new Date(year, month, 0).getDate();
  return `${yearStr}-${monthStr}-${String(lastDay).padStart(2, "0")}`;
}

export function dateToMonthValue(date: string): string {
  return date.slice(0, 7);
}
