"use client";

import { useEffect, useId, useState } from "react";
import {
  ONBOARDING_ALERT_INTRO,
  ONBOARDING_BRIDGE,
  ONBOARDING_QUESTIONS,
  completeOnboarding,
  type OnboardingAnswers,
} from "@/lib/onboarding";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import "./onboarding.css";

type Step = "intro" | "question" | "bridge" | "paywall";

type OnboardingFlowProps = {
  userId: string;
  showAlertIntro?: boolean;
  onClose: () => void;
  onFinished: () => void;
};

export default function OnboardingFlow({
  userId,
  showAlertIntro = false,
  onClose,
  onFinished,
}: OnboardingFlowProps) {
  const titleId = useId();
  const [step, setStep] = useState<Step>(showAlertIntro ? "intro" : "question");
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<OnboardingAnswers>({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const question = ONBOARDING_QUESTIONS[index];
  const progress =
    step === "intro"
      ? 4
      : step === "question"
        ? ((index + 1) / (ONBOARDING_QUESTIONS.length + 2)) * 100
        : step === "bridge"
          ? ((ONBOARDING_QUESTIONS.length + 1) / (ONBOARDING_QUESTIONS.length + 2)) * 100
          : 100;

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  function selectOption(value: string) {
    if (!question || saving) return;
    const nextAnswers = { ...answers, [question.id]: value };
    setAnswers(nextAnswers);

    if (index < ONBOARDING_QUESTIONS.length - 1) {
      setIndex((current) => current + 1);
      return;
    }

    // Quiz done → bridge only. Nothing is saved/activated until Continue.
    setStep("bridge");
  }

  async function finishWithContinue() {
    if (saving) return;
    setSaving(true);
    setError(null);
    try {
      const supabase = createSupabaseBrowserClient();
      await completeOnboarding(supabase, userId, answers);
      onFinished();
    } catch {
      setError("Something went wrong. Try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="ob-root" role="presentation">
      <button type="button" className="ob-backdrop" aria-label="Close onboarding" onClick={onClose} />
      <div
        className="ob-sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <div className="ob-sheet-inner">
          <div className={`ob-top${step === "intro" ? "" : " ob-top--close-left"}`}>
            {step !== "intro" && step !== "paywall" ? (
              <button type="button" className="ob-close" aria-label="Close" onClick={onClose}>
                ×
              </button>
            ) : null}
            <div className="ob-progress" aria-hidden="true">
              <span style={{ width: `${progress}%` }} />
            </div>
            {step === "intro" ? (
              <button type="button" className="ob-skip" onClick={onClose}>
                Not now
              </button>
            ) : null}
          </div>

          {step === "intro" ? (
            <div className="ob-bridge">
              <p className="ob-kicker">{ONBOARDING_ALERT_INTRO.kicker}</p>
              <h2 id={titleId} className="ob-prompt">
                {ONBOARDING_ALERT_INTRO.headline}
              </h2>
              <p className="ob-bridge-line">{ONBOARDING_ALERT_INTRO.line}</p>
              <button type="button" className="ob-cta" onClick={() => setStep("question")}>
                {ONBOARDING_ALERT_INTRO.cta}
              </button>
            </div>
          ) : null}

          {step === "question" && question ? (
            <>
              <p className="ob-kicker">
                Question {index + 1} of {ONBOARDING_QUESTIONS.length}
              </p>
              <h2 id={titleId} className="ob-prompt">
                {question.prompt}
              </h2>
              <div className="ob-options" role="listbox" aria-label={question.prompt}>
                {question.options.map((option) => {
                  const selected = answers[question.id] === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      role="option"
                      aria-selected={selected}
                      className={`ob-option${selected ? " is-selected" : ""}`}
                      disabled={saving}
                      onClick={() => selectOption(option.value)}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
              {error ? <p className="ob-bridge-line">{error}</p> : null}
            </>
          ) : null}

          {step === "bridge" ? (
            <div className="ob-bridge">
              <p className="ob-kicker">Almost there</p>
              <h2 id={titleId} className="ob-prompt">
                {ONBOARDING_BRIDGE.headline}
              </h2>
              <p className="ob-bridge-line">{ONBOARDING_BRIDGE.line}</p>
              <button
                type="button"
                className="ob-cta"
                disabled={saving}
                onClick={() => setStep("paywall")}
              >
                {ONBOARDING_BRIDGE.cta}
              </button>
              {error ? <p className="ob-bridge-line">{error}</p> : null}
            </div>
          ) : null}

          {step === "paywall" ? (
            <div className="ob-paywall">
              <span className="ob-paywall-badge">Member access</span>
              <h2 id={titleId} className="ob-prompt">
                Keep every trip within reach
              </h2>
              <p className="ob-paywall-line">
                Price tracking, smarter alerts, and the calm of knowing you won’t miss the drop,
                built around the trips you actually care about.
              </p>
              <div className="ob-paywall-actions">
                <button
                  type="button"
                  className="ob-cta"
                  disabled={saving}
                  onClick={() => void finishWithContinue()}
                >
                  Continue
                </button>
                <button type="button" className="ob-cta ob-cta--ghost" onClick={onClose}>
                  Maybe later
                </button>
              </div>
              {error ? <p className="ob-bridge-line">{error}</p> : null}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
