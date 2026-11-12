"use client";

import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getProfileAccess } from "@/lib/membership-access";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import "./paywall.css";

function Em({ children }: { children: ReactNode }) {
  return <strong className="paywall-emphasize">{children}</strong>;
}

const PERKS: { text: ReactNode }[] = [
  {
    text: (
      <>
        Catch <Em>Business</Em> and <Em>First</Em> <Em>drops</Em> before they disappear
      </>
    ),
  },
  {
    text: (
      <>
        Set a <Em>target</Em> once and get notified the moment fares move
      </>
    ),
  },
  {
    text: (
      <>
        Save <Em>hundreds</Em> to <Em>thousands</Em> on a single premium booking
      </>
    ),
  },
  {
    text: (
      <>
        Watch your <Em>key routes</Em> around the clock, not in endless tabs
      </>
    ),
  },
  {
    text: (
      <>
        Skip the guesswork on whether to <Em>wait</Em> or <Em>book now</Em>
      </>
    ),
  },
  {
    text: (
      <>
        <Em>Cancel anytime</Em>, keep the trips that matter in reach
      </>
    ),
  },
];

function CheckIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M3.5 8.2 6.4 11l6.1-6.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function PaywallPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [checkingAccess, setCheckingAccess] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function checkPremium() {
      try {
        const supabase = createSupabaseBrowserClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) return;
        const access = await getProfileAccess(supabase, user.id);
        if (!cancelled && access.isPremium) {
          router.replace("/alerts");
        }
      } catch {
        // Keep paywall visible if access check fails.
      } finally {
        if (!cancelled) setCheckingAccess(false);
      }
    }
    void checkPremium();
    return () => {
      cancelled = true;
    };
  }, [router]);

  async function startCheckout() {
    if (loading) return;
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/checkout", { method: "POST" });
      const data = (await response.json()) as { url?: string; error?: string };

      if (!response.ok || !data.url) {
        throw new Error(data.error || "Unable to start checkout.");
      }

      window.location.assign(data.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to start checkout.");
      setLoading(false);
    }
  }

  if (checkingAccess) {
    return <article className="paywall-page" aria-busy="true" />;
  }

  return (
    <article className="paywall-page">
      <div className="paywall-card">
        <Link href="/alerts" className="paywall-close" aria-label="Close">
          ×
        </Link>

        <p className="paywall-kicker">Vova Voyage Member</p>
        <p className="paywall-line">
          One membership to watch premium fares, hit your target, and book when the drop is real.
        </p>

        <div className="paywall-price-block">
          <p className="paywall-price-label">Annual membership</p>
          <div className="paywall-price-row">
            <span className="paywall-price">$200</span>
            <span className="paywall-price-unit">/ year</span>
          </div>
          <p className="paywall-price-note">
            About $17 a month. Less than one fare swing on many premium routes.
          </p>
        </div>

        <div className="paywall-savings">
          <strong>Members save far more than $200</strong>
          <span>One well timed Business or First booking can cover the year.</span>
        </div>

        <ul className="paywall-perks">
          {PERKS.map((perk, index) => (
            <li key={index}>
              <span className="paywall-check" aria-hidden="true">
                <CheckIcon />
              </span>
              <span>{perk.text}</span>
            </li>
          ))}
        </ul>

        <div className="paywall-actions">
          <button
            type="button"
            className="paywall-cta"
            onClick={startCheckout}
            disabled={loading}
            aria-busy={loading}
          >
            {loading ? "Redirecting…" : "Start saving"}
          </button>
          {error ? <p className="paywall-error">{error}</p> : null}
        </div>
      </div>
    </article>
  );
}
