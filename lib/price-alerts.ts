import type { SupabaseClient } from "@supabase/supabase-js";

export type PriceAlertStatus = "watching" | "paused" | "triggered";

export type PriceAlert = {
  id: string;
  user_id: string;
  origin_iata: string | null;
  origin_display: string | null;
  destination_iata: string | null;
  destination_display: string | null;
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
  windowStart: string;
  windowEnd: string;
  targetPrice: number;
  currency?: string;
};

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
  return (data ?? []) as PriceAlert[];
}

export async function createPriceAlert(
  supabase: SupabaseClient,
  userId: string,
  input: CreatePriceAlertInput,
): Promise<PriceAlert> {
  const { data, error } = await supabase
    .from("price_alerts")
    .insert({
      user_id: userId,
      origin_iata: input.originIata || null,
      origin_display: input.originDisplay || null,
      destination_iata: input.destinationIata || null,
      destination_display: input.destinationDisplay || null,
      window_start: input.windowStart,
      window_end: input.windowEnd,
      target_price: input.targetPrice,
      currency: input.currency || "USD",
      status: "watching",
    })
    .select("*")
    .single();

  if (error) throw error;
  return data as PriceAlert;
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

export function formatMonthWindow(start: string, end: string): string {
  const startDate = new Date(`${start}T12:00:00`);
  const endDate = new Date(`${end}T12:00:00`);
  if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
    return "—";
  }

  const sameYear = startDate.getFullYear() === endDate.getFullYear();
  const startLabel = startDate.toLocaleString("en-US", {
    month: "short",
    ...(sameYear ? {} : { year: "numeric" }),
  });
  const endLabel = endDate.toLocaleString("en-US", {
    month: "short",
    year: "numeric",
  });

  if (
    startDate.getFullYear() === endDate.getFullYear() &&
    startDate.getMonth() === endDate.getMonth()
  ) {
    return endDate.toLocaleString("en-US", { month: "short", year: "numeric" });
  }

  return `${startLabel} – ${endLabel}`;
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
