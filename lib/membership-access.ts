import type { SupabaseClient } from "@supabase/supabase-js";

export type MembershipStatus =
  | "inactive"
  | "active"
  | "past_due"
  | "canceled"
  | "trialing";

export type ProfileAccess = {
  onboardingCompleted: boolean;
  membershipStatus: MembershipStatus;
  isPremium: boolean;
};

export function isPremiumMembership(status: string | null | undefined): boolean {
  return status === "active" || status === "trialing";
}

export async function getProfileAccess(
  supabase: SupabaseClient,
  userId: string,
): Promise<ProfileAccess> {
  const { data, error } = await supabase
    .from("profiles")
    .select("onboarding_completed, membership_status")
    .eq("id", userId)
    .maybeSingle();

  if (error) throw error;

  const membershipStatus = (data?.membership_status ?? "inactive") as MembershipStatus;
  return {
    onboardingCompleted: Boolean(data?.onboarding_completed),
    membershipStatus,
    isPremium: isPremiumMembership(membershipStatus),
  };
}
