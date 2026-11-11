import type { SupabaseClient } from "@supabase/supabase-js";

export const ONBOARDING_REQUEST_EVENT = "vova:request-onboarding";

export type OnboardingAnswers = {
  chase?: string;
  unforgettable?: string;
  killsVibe?: string;
  overpaid?: string;
  freeUp?: string;
};

export type OnboardingQuestion = {
  id: keyof OnboardingAnswers;
  prompt: string;
  options: { value: string; label: string }[];
};

/** Locked emotional copy from the conversion plan. */
export const ONBOARDING_QUESTIONS: OnboardingQuestion[] = [
  {
    id: "chase",
    prompt: "When you book a trip, what are you really chasing?",
    options: [
      { value: "escape", label: "Escape, clear my head and reset" },
      { value: "people", label: "People, time that actually feels shared" },
      { value: "wonder", label: "Wonder, places that feel alive" },
      { value: "count", label: "Making it count, I don’t travel often, so it has to be right" },
    ],
  },
  {
    id: "unforgettable",
    prompt: "Close your eyes for a second. What would make your next trip feel unforgettable?",
    options: [
      { value: "destination", label: "The destination hitting different" },
      { value: "people", label: "Being with the right people" },
      { value: "calm", label: "Arriving calm, no chaos before takeoff" },
      { value: "settle", label: "Knowing I didn’t settle" },
    ],
  },
  {
    id: "killsVibe",
    prompt: "What usually kills the vibe when you’re planning?",
    options: [
      { value: "price_jump", label: "Watching the price jump overnight" },
      { value: "tab_hell", label: "Tab hell, comparing forever and still doubting" },
      { value: "worse_flight", label: "Taking a worse flight just because it’s “fine”" },
      { value: "overpaid_feeling", label: "That quiet feeling I overpaid again" },
    ],
  },
  {
    id: "overpaid",
    prompt: "Be honest, how often do you walk away thinking you paid more than you needed to?",
    options: [
      { value: "almost_every", label: "Almost every trip" },
      { value: "often", label: "Often enough that it bothers me" },
      { value: "unsure", label: "I’m not even sure, and that bugs me" },
      { value: "rarely", label: "Rarely… but I still second-guess" },
    ],
  },
  {
    id: "freeUp",
    prompt: "If you stopped overpaying for flights, what would that free up for you?",
    options: [
      { value: "better_stay", label: "A better stay or an extra night" },
      { value: "extra_trip", label: "Another trip this year" },
      { value: "spontaneity", label: "More spontaneity, book when it feels right" },
      { value: "less_stress", label: "Less stress, money back for what actually matters" },
    ],
  },
];

export const ONBOARDING_BRIDGE = {
  headline: "You’re not just hunting flights.",
  line: "You’re protecting the trips that matter, and the money that makes them possible.",
  cta: "Continue",
};

/** Shown first when onboarding is opened from setting an alert. */
export const ONBOARDING_ALERT_INTRO = {
  kicker: "Almost there",
  headline: "Your alert is ready, one quick step first",
  line: "Answer a few short questions so we can optimize your experience before you continue.",
  cta: "Start",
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
