import { NextResponse } from "next/server";
import { getSiteUrl } from "@/lib/site";
import { getMembershipPriceId, getStripe } from "@/lib/stripe";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST() {
  const paymentLink = process.env.NEXT_PUBLIC_STRIPE_PAYMENT_LINK;

  if (!process.env.STRIPE_SECRET_KEY) {
    if (paymentLink) {
      return NextResponse.json({ url: paymentLink });
    }
    return NextResponse.json(
      { error: "Stripe is not configured. Add STRIPE_SECRET_KEY or NEXT_PUBLIC_STRIPE_PAYMENT_LINK." },
      { status: 500 },
    );
  }

  try {
    const stripe = getStripe();
    const priceId = getMembershipPriceId();
    const siteUrl = getSiteUrl();
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const userMetadata = user
      ? {
          supabase_user_id: user.id,
          user_id: user.id,
        }
      : {};

    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      line_items: [{ price: priceId, quantity: 1 }],
      allow_promotion_codes: true,
      billing_address_collection: "auto",
      success_url: `${siteUrl}/alerts?membership=success`,
      cancel_url: `${siteUrl}/paywall?membership=cancelled`,
      ...(user?.id ? { client_reference_id: user.id } : {}),
      ...(user?.email ? { customer_email: user.email } : {}),
      metadata: {
        app: "vovavoyage",
        plan: "annual",
        ...userMetadata,
      },
      subscription_data: {
        metadata: {
          app: "vovavoyage",
          plan: "annual",
          ...userMetadata,
        },
      },
    });

    if (!session.url) {
      return NextResponse.json(
        { error: "Checkout session missing redirect URL." },
        { status: 500 },
      );
    }

    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error("Stripe checkout error:", error);
    if (paymentLink) {
      return NextResponse.json({ url: paymentLink });
    }
    return NextResponse.json(
      { error: "Unable to start checkout. Try again." },
      { status: 500 },
    );
  }
}
