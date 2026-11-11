"use client";

import { useCallback, useEffect, useState } from "react";
import OnboardingFlow from "@/components/onboarding/OnboardingFlow";
import {
  ONBOARDING_REQUEST_EVENT,
  getOnboardingCompleted,
  type OnboardingRequestDetail,
} from "@/lib/onboarding";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function OnboardingHost() {
  const [open, setOpen] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);
  const [showAlertIntro, setShowAlertIntro] = useState(false);

  const close = useCallback(() => {
    setOpen(false);
    setUserId(null);
    setShowAlertIntro(false);
  }, []);

  const tryOpen = useCallback(
    async (detail?: OnboardingRequestDetail) => {
      if (open || checking) return;
      setChecking(true);
      try {
        const supabase = createSupabaseBrowserClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) return;

        const completed = await getOnboardingCompleted(supabase, user.id);
        if (completed) return;

        setUserId(user.id);
        setShowAlertIntro(detail?.reason === "alert");
        setOpen(true);
      } catch {
        // Fail closed: never block search/alerts if profile read fails.
      } finally {
        setChecking(false);
      }
    },
    [checking, open],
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
      onFinished={close}
    />
  );
}
