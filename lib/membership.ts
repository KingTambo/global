import type Stripe from "stripe";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

type MembershipStatus = "inactive" | "active" | "past_due" | "canceled" | "trialing";

function mapSubscriptionStatus(status: Stripe.Subscription.Status): MembershipStatus {
  switch (status) {
    case "active":
      return "active";
    case "trialing":
      return "trialing";
    case "past_due":
      return "past_due";
    case "canceled":
    case "unpaid":
    case "incomplete_expired":
      return "canceled";
    default:
      return "inactive";
  }
}

function subscriptionPeriodEnd(subscription: Stripe.Subscription): string | null {
  const firstItem = subscription.items.data[0];
  const end = firstItem?.current_period_end ?? null;
  return end ? new Date(end * 1000).toISOString() : null;
}

async function upsertMembershipByUserId(
  userId: string,
  values: {
    stripe_customer_id?: string | null;
    stripe_subscription_id?: string | null;
    membership_status: MembershipStatus;
    membership_price_id?: string | null;
    membership_current_period_end?: string | null;
  },
) {
  const supabase = createSupabaseAdminClient();
  const { error } = await supabase.from("profiles").upsert(
    {
      id: userId,
      ...values,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "id" },
  );

  if (error) {
    throw new Error(`Failed to update membership for user ${userId}: ${error.message}`);
  }
}

async function updateMembershipByCustomerId(
  customerId: string,
  values: {
    stripe_subscription_id?: string | null;
    membership_status: MembershipStatus;
    membership_price_id?: string | null;
    membership_current_period_end?: string | null;
  },
) {
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("profiles")
    .update({
      ...values,
      updated_at: new Date().toISOString(),
    })
    .eq("stripe_customer_id", customerId)
    .select("id")
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to update membership for customer ${customerId}: ${error.message}`);
  }

  return data?.id ?? null;
}

export async function syncSubscriptionToProfile(
  subscription: Stripe.Subscription,
  userId?: string | null,
) {
  const customerId =
    typeof subscription.customer === "string"
      ? subscription.customer
      : subscription.customer.id;

  const priceId = subscription.items.data[0]?.price?.id ?? null;
  const payload = {
    stripe_customer_id: customerId,
    stripe_subscription_id: subscription.id,
    membership_status: mapSubscriptionStatus(subscription.status),
    membership_price_id: priceId,
    membership_current_period_end: subscriptionPeriodEnd(subscription),
  };

  if (userId) {
    await upsertMembershipByUserId(userId, payload);
    return;
  }

  const updatedUserId = await updateMembershipByCustomerId(customerId, payload);
  if (!updatedUserId) {
    console.warn(`No profile found for Stripe customer ${customerId}`);
  }
}

export async function markCheckoutCompleted(session: Stripe.Checkout.Session) {
  const userId =
    session.client_reference_id ||
    session.metadata?.supabase_user_id ||
    session.metadata?.user_id ||
    null;

  const customerId =
    typeof session.customer === "string"
      ? session.customer
      : session.customer?.id ?? null;

  if (!userId || !customerId) {
    console.warn("checkout.session.completed missing user or customer id", {
      userId,
      customerId,
      sessionId: session.id,
    });
    return;
  }

  await upsertMembershipByUserId(userId, {
    stripe_customer_id: customerId,
    stripe_subscription_id:
      typeof session.subscription === "string"
        ? session.subscription
        : session.subscription?.id ?? null,
    membership_status: session.payment_status === "paid" ? "active" : "inactive",
    membership_price_id: process.env.STRIPE_PRICE_ID ?? null,
  });
}
