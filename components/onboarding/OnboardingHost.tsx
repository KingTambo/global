"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import OnboardingFlow from "@/components/onboarding/OnboardingFlow";
import { getProfileAccess } from "@/lib/membership-access";
import {
  ONBOARDING_REQUEST_EVENT,
  type OnboardingRequestDetail,
} from "@/lib/onboarding";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function OnboardingHost() {
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [showAlertIntro, setShowAlertIntro] = useState(false);
  const [blockingPaywall, setBlockingPaywall] = useState(false);
  const busyRef = useRef(false);

  const close = useCallback(() => {
    setOpen(false);
    setUserId(null);
    setShowAlertIntro(false);
    busyRef.current = false;
  }, []);

  const goToPaywall = useCallback(() => {
    // Keep overlay up until /paywall mounts — never flash the alerts page underneath.
    setBlockingPaywall(true);
    router.replace("/paywall");
  }, [router]);

  /** After Get Started: stay on the sheet (loading) and navigate; do not close first. */
  const finishFlow = useCallback(() => {
    goToPaywall();
  }, [goToPaywall]);

  useEffect(() => {
    if (pathname === "/paywall") {
      setBlockingPaywall(false);
      close();
    }
  }, [pathname, close]);

  const tryOpen = useCallback(
    async (detail?: OnboardingRequestDetail) => {
      if (busyRef.current || open || blockingPaywall) return;
      busyRef.current = true;
      try {
        const supabase = createSupabaseBrowserClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) return;

        const access = await getProfileAccess(supabase, user.id);

        // Premium never re-opens onboarding (alerts create directly in AlertsPanel).
        if (access.isPremium) return;

        // Finished onboarding (Get Started pressed) but unpaid → paywall only.
        if (access.onboardingCompleted) {
          if (detail?.reason === "alert") {
            goToPaywall();
          }
          return;
        }

        // Not completed (0 answers, partial, or all without Get Started) → full onboarding.
        setUserId(user.id);
        setShowAlertIntro(detail?.reason === "alert");
        setOpen(true);
      } catch {
        // Fail closed: never block search/alerts if auth read fails.
      } finally {
        busyRef.current = false;
      }
    },
    [blockingPaywall, goToPaywall, open],
  );

  useEffect(() => {
    const onRequest = (event: Event) => {
      const custom = event as CustomEvent<OnboardingRequestDetail | undefined>;
      void tryOpen(custom.detail);
    };
    window.addEventListener(ONBOARDING_REQUEST_EVENT, onRequest);
    return () => window.removeEventListener(ONBOARDING_REQUEST_EVENT, onRequest);
  }, [tryOpen]);

  if (blockingPaywall && !open) {
    return (
      <div className="ob-root" role="status" aria-live="polite" aria-busy="true">
        <div className="ob-backdrop" />
        <div className="ob-sheet" role="dialog" aria-modal="true" aria-label="Opening membership">
          <div className="ob-sheet-inner">
            <div className="ob-bridge">
              <p className="ob-kicker">One moment</p>
              <h2 className="ob-prompt">Opening membership…</h2>
              <p className="ob-bridge-line">Taking you to unlock alerts.</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!open || !userId) return null;

  return (
    <OnboardingFlow
      userId={userId}
      showAlertIntro={showAlertIntro}
      onClose={blockingPaywall ? () => undefined : close}
      onFinished={finishFlow}
      lockClose={blockingPaywall}
    />
  );
}
