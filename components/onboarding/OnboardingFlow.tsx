"use client";

import { useEffect, useId, useState } from "react";
import {
  ONBOARDING_ALERT_INTRO,
  ONBOARDING_DONE,
  ONBOARDING_QUESTIONS,
  completeOnboarding,
  type OnboardingAnswers,
} from "@/lib/onboarding";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import "./onboarding.css";

type Step = "intro" | "question" | "done";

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
  const totalSteps = ONBOARDING_QUESTIONS.length + (showAlertIntro ? 2 : 1);
  const progress =
    step === "intro"
      ? 4
      : step === "question"
        ? ((index + 1 + (showAlertIntro ? 1 : 0)) / totalSteps) * 100
        : 100;

  useEffect(() => {
    const root = document.documentElement;
    const { body } = document;
    const previousRootOverflow = root.style.overflow;
    const previousBodyOverflow = body.style.overflow;
    const previousBodyTouch = body.style.touchAction;

    root.classList.add("ob-scroll-lock");
    body.classList.add("ob-scroll-lock");
    root.style.overflow = "hidden";
    body.style.overflow = "hidden";
    body.style.touchAction = "none";

    const preventTouch = (event: TouchEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest(".ob-sheet-inner")) return;
      event.preventDefault();
    };
    document.addEventListener("touchmove", preventTouch, { passive: false });

    return () => {
      root.classList.remove("ob-scroll-lock");
      body.classList.remove("ob-scroll-lock");
      root.style.overflow = previousRootOverflow;
      body.style.overflow = previousBodyOverflow;
      body.style.touchAction = previousBodyTouch;
      document.removeEventListener("touchmove", preventTouch);
    };
  }, []);

  async function persistAnswers(nextAnswers: OnboardingAnswers) {
    const supabase = createSupabaseBrowserClient();
    await completeOnboarding(supabase, userId, nextAnswers);
  }

  async function selectOption(value: string) {
    if (!question || saving) return;
    const nextAnswers = { ...answers, [question.id]: value };
    setAnswers(nextAnswers);

    if (index < ONBOARDING_QUESTIONS.length - 1) {
      setIndex((current) => current + 1);
      return;
    }

    setSaving(true);
    setError(null);
    try {
      await persistAnswers(nextAnswers);
      setStep("done");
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
            {step !== "intro" && step !== "done" ? (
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
                      onClick={() => void selectOption(option.value)}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
              {error ? <p className="ob-bridge-line">{error}</p> : null}
            </>
          ) : null}

          {step === "done" ? (
            <div className="ob-bridge">
              <p className="ob-kicker">{ONBOARDING_DONE.kicker}</p>
              <h2 id={titleId} className="ob-prompt">
                {ONBOARDING_DONE.headline}
              </h2>
              <p className="ob-bridge-line">{ONBOARDING_DONE.line}</p>
              <button type="button" className="ob-cta" onClick={onFinished}>
                {ONBOARDING_DONE.cta}
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
