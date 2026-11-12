"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import OnboardingFlow from "@/components/onboarding/OnboardingFlow";
import { getProfileAccess } from "@/lib/membership-access";
import {
  ONBOARDING_REQUEST_EVENT,
  type OnboardingRequestDetail,
} from "@/lib/onboarding";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function OnboardingHost() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [showAlertIntro, setShowAlertIntro] = useState(false);
  const [isPremium, setIsPremium] = useState(false);
  const busyRef = useRef(false);

  const close = useCallback(() => {
    setOpen(false);
    setUserId(null);
    setShowAlertIntro(false);
    setIsPremium(false);
    busyRef.current = false;
  }, []);

  const finishFlow = useCallback(() => {
    const premium = isPremium;
    const fromAlert = showAlertIntro;
    close();
    if (premium) {
      if (fromAlert) router.push("/alerts");
      return;
    }
    router.push("/paywall");
  }, [close, isPremium, router, showAlertIntro]);

  const tryOpen = useCallback(
    async (detail?: OnboardingRequestDetail) => {
      if (busyRef.current || open) return;
      busyRef.current = true;
      try {
        const supabase = createSupabaseBrowserClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) return;

        const access = await getProfileAccess(supabase, user.id);

        // Premium members never see onboarding again.
        if (access.isPremium) return;

        // Already completed → send alert creators to paywall; ignore other requests.
        if (access.onboardingCompleted) {
          if (detail?.reason === "alert") {
            router.push("/paywall");
          }
          return;
        }

        setUserId(user.id);
        setIsPremium(false);
        setShowAlertIntro(detail?.reason === "alert");
        setOpen(true);
      } catch {
        // Fail closed: never block search/alerts if auth read fails.
      } finally {
        busyRef.current = false;
      }
    },
    [open, router],
  );

  useEffect(() => {
    const onRequest = (event: Event) => {
      const custom = event as CustomEvent<OnboardingRequestDetail | undefined>;
      void tryOpen(custom.detail);
    };
    window.addEventListener(ONBOARDING_REQUEST_EVENT, onRequest);
    return () => window.removeEventListener(ONBOARDING_REQUEST_EVENT, onRequest);
  }, [tryOpen]);

  if (!open || !userId) return null;

  return (
    <OnboardingFlow
      userId={userId}
      showAlertIntro={showAlertIntro}
      onClose={close}
      onFinished={finishFlow}
    />
  );
}
