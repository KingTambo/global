import type { SupabaseClient } from "@supabase/supabase-js";

export const ONBOARDING_REQUEST_EVENT = "vova:request-onboarding";

export type OnboardingAnswers = Record<string, string>;

export type OnboardingQuestion = {
  id: string;
  prompt: string;
  options: { value: string; label: string }[];
};

/** Travel profile questions for Business and First Class flyers. */
export const ONBOARDING_QUESTIONS: OnboardingQuestion[] = [
  {
    id: "cabinHome",
    prompt: "Where do you usually sit when you fly?",
    options: [
      { value: "business", label: "Business, that’s my default" },
      { value: "first", label: "First, when I can get it" },
      { value: "mix", label: "A mix of Business and First" },
    ],
  },
  {
    id: "tripMix",
    prompt: "What kinds of trips fill most of your year?",
    options: [
      { value: "business", label: "Work trips, meetings and conferences" },
      { value: "leisure", label: "Leisure, long weekends and holidays" },
      { value: "both", label: "A real mix of both" },
      { value: "bleisure", label: "Bleisure, I extend work trips whenever I can" },
    ],
  },
  {
    id: "flightFrequency",
    prompt: "How often are you in the air?",
    options: [
      { value: "monthly_plus", label: "At least once a month" },
      { value: "few_year", label: "A few times a year" },
      { value: "seasonal", label: "Seasonal spikes, then quieter stretches" },
      { value: "rare_premium", label: "Not that often, but when I fly it has to be premium" },
    ],
  },
  {
    id: "haulPreference",
    prompt: "Which flights matter most to get right?",
    options: [
      { value: "long_haul", label: "Long haul, overnight and intercontinental" },
      { value: "medium", label: "Medium haul, a few hours in the air" },
      { value: "short", label: "Short hops, but I still want the cabin" },
      { value: "all", label: "All of them, I don’t like settling" },
    ],
  },
  {
    id: "routeStyle",
    prompt: "How do you usually build your itinerary?",
    options: [
      { value: "nonstop", label: "Nonstop whenever it’s available" },
      { value: "one_stop_ok", label: "One stop is fine if the cabin and timing are better" },
      { value: "flexible", label: "Flexible, I’ll connect for the right product" },
      { value: "open_jaw", label: "Open jaw or multi city more often than not" },
    ],
  },
  {
    id: "bookingLead",
    prompt: "When do you typically lock in premium seats?",
    options: [
      { value: "early", label: "Early, months ahead when inventory looks good" },
      { value: "sweet_spot", label: "In the sweet spot, a few weeks out" },
      { value: "last_minute", label: "Late, when plans finally firm up" },
      { value: "watch_drop", label: "I watch for a drop, then move fast" },
    ],
  },
  {
    id: "priorityCabin",
    prompt: "What matters most once you’re in the cabin?",
    options: [
      { value: "lie_flat", label: "A real lie flat and actual sleep" },
      { value: "privacy", label: "Privacy, a suite feel, fewer interruptions" },
      { value: "service", label: "Service and the little details done well" },
      { value: "arrive_fresh", label: "Landing ready, not wrecked" },
    ],
  },
  {
    id: "airportTime",
    prompt: "How do you like the airport side of travel?",
    options: [
      { value: "lounge_first", label: "Lounge first, then a calm gate" },
      { value: "fast_track", label: "Fast track, get through and go" },
      { value: "minimize", label: "Minimize time on the ground" },
      { value: "arrive_early", label: "Arrive early, I like the buffer" },
    ],
  },
  {
    id: "allianceLean",
    prompt: "Are you loyal to an airline family, or open?",
    options: [
      { value: "one_family", label: "One airline family, I’m pretty locked in" },
      { value: "two_families", label: "I bounce between a couple of families" },
      { value: "status_driven", label: "Wherever my status and benefits are strongest" },
      { value: "open", label: "Open, I chase the best cabin and fare" },
    ],
  },
  {
    id: "pointsCash",
    prompt: "How do you usually pay for Business and First?",
    options: [
      { value: "cash", label: "Mostly cash fares" },
      { value: "points", label: "Mostly points and miles" },
      { value: "mix", label: "A mix, whichever wins that route" },
      { value: "upgrade", label: "I book lower and upgrade when it makes sense" },
    ],
  },
  {
    id: "dealTrigger",
    prompt: "What makes you actually hit book on a premium fare?",
    options: [
      { value: "price_drop", label: "A clear price drop on my route" },
      { value: "cabin_product", label: "The right hard product, seat and suite" },
      { value: "schedule", label: "The schedule lining up perfectly" },
      { value: "bundle", label: "The whole package feeling worth it" },
    ],
  },
  {
    id: "alertStyle",
    prompt: "How do you want us to watch fares for you?",
    options: [
      { value: "aggressive", label: "Aggressive, ping me on meaningful drops" },
      { value: "target_only", label: "Only when I hit my target price" },
      { value: "digest", label: "A calm digest, not constant noise" },
      { value: "big_moves", label: "Only the big moves, ignore small dips" },
    ],
  },
  {
    id: "companion",
    prompt: "Who are you usually flying with in premium?",
    options: [
      { value: "solo", label: "Solo most of the time" },
      { value: "partner", label: "With a partner" },
      { value: "colleagues", label: "With colleagues" },
      { value: "family", label: "With family" },
    ],
  },
  {
    id: "seatMap",
    prompt: "What do you hunt for on the seat map?",
    options: [
      { value: "window_suite", label: "Window suite or most private seat" },
      { value: "aisle_access", label: "Direct aisle access, always" },
      { value: "quiet_zone", label: "Quiet zone, away from galleys" },
      { value: "together", label: "Seats together if I’m not flying alone" },
    ],
  },
  {
    id: "redEye",
    prompt: "How do you feel about overnight long haul?",
    options: [
      { value: "prefer", label: "I prefer it, sleep and land ready" },
      { value: "fine", label: "Fine if the cabin is right" },
      { value: "daytime", label: "I’d rather fly daytime when I can" },
      { value: "avoid", label: "I avoid red eyes unless I have to" },
    ],
  },
  {
    id: "regionFocus",
    prompt: "Where are most of your premium trips headed?",
    options: [
      { value: "transatlantic", label: "Transatlantic" },
      { value: "asia", label: "Asia Pacific" },
      { value: "middle_east", label: "Middle East and beyond" },
      { value: "global", label: "Truly global, it changes every season" },
    ],
  },
  {
    id: "changeTolerance",
    prompt: "How flexible are your travel dates usually?",
    options: [
      { value: "fixed", label: "Pretty fixed, meetings lock me in" },
      { value: "plus_minus", label: "A few days of wiggle room" },
      { value: "month_window", label: "A month window is normal for me" },
      { value: "very_open", label: "Very open if the fare is exceptional" },
    ],
  },
  {
    id: "painPoint",
    prompt: "What frustrates you most about booking premium?",
    options: [
      { value: "volatility", label: "Fares jumping around with no warning" },
      { value: "inventory", label: "Good seats disappearing overnight" },
      { value: "comparison", label: "Comparing cabins across airlines forever" },
      { value: "timing", label: "Never knowing if I should wait or book now" },
    ],
  },
  {
    id: "valueSignal",
    prompt: "When does a Business or First fare feel like a win?",
    options: [
      { value: "under_usual", label: "When it’s meaningfully under my usual spend" },
      { value: "better_product", label: "When I get a better product at a fair price" },
      { value: "same_day", label: "When timing and cabin both click" },
      { value: "rare_find", label: "When it feels like a rare find I almost missed" },
    ],
  },
  {
    id: "helpMost",
    prompt: "What should we optimize for you first?",
    options: [
      { value: "price_watch", label: "Catching Business and First price drops" },
      { value: "route_focus", label: "Watching my key routes closely" },
      { value: "timing", label: "Helping me time when to book" },
      { value: "cabin_quality", label: "Prioritizing cabin quality, not just price" },
    ],
  },
];

export const ONBOARDING_BRIDGE = {
  headline: "You’re building a sharper travel profile.",
  line: "The more we know about how you fly premium, the better we can watch the routes that matter.",
  cta: "Continue",
};

/** Shown first when onboarding is opened from setting an alert. */
export const ONBOARDING_ALERT_INTRO = {
  kicker: "Almost there",
  headline: "Your alert is ready, one quick step first",
  line: "Answer a few short questions so we can optimize your experience before you continue.",
  cta: "Start",
};

/** Shown after the travel questions. “Get Started” is what marks onboarding complete. */
export const ONBOARDING_DONE = {
  kicker: "You’re in",
  headline: "Your premium travel profile is set",
  line: "We’ll use this to watch Business and First the way you actually fly.",
  cta: "Get Started",
};

export type OnboardingRequestDetail = {
  reason?: "alert" | "search";
};

export type ProfileOnboarding = {
  onboarding_completed: boolean;
  onboarding_answers: OnboardingAnswers | null;
};

export function requestOnboarding(detail?: OnboardingRequestDetail) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(ONBOARDING_REQUEST_EVENT, { detail }));
}

export async function getOnboardingCompleted(
  supabase: SupabaseClient,
  userId: string,
): Promise<boolean> {
  const { data, error } = await supabase
    .from("profiles")
    .select("onboarding_completed")
    .eq("id", userId)
    .maybeSingle();

  if (error) throw error;
  return Boolean(data?.onboarding_completed);
}

export async function completeOnboarding(
  supabase: SupabaseClient,
  userId: string,
  answers: OnboardingAnswers,
): Promise<void> {
  const payload = {
    id: userId,
    onboarding_completed: true,
    onboarding_answers: answers,
    onboarding_completed_at: new Date().toISOString(),
  };

  const { error } = await supabase.from("profiles").upsert(payload, { onConflict: "id" });
  if (error) throw error;
}
