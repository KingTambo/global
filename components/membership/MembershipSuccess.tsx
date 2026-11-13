"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import "./membership-success.css";

const REDIRECT_SECONDS = 3;

function SuccessTick() {
  return (
    <span className="ms-tick" aria-hidden="true">
      <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
        <circle cx="18" cy="18" r="17" stroke="currentColor" strokeWidth="2" opacity="0.28" />
        <path
          className="ms-tick-path"
          d="M10.5 18.4 15.4 23.2 25.5 12.8"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

export default function MembershipSuccess() {
  const router = useRouter();
  const [secondsLeft, setSecondsLeft] = useState(REDIRECT_SECONDS);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setSecondsLeft((current) => Math.max(0, current - 1));
    }, 1000);

    const timeout = window.setTimeout(() => {
      router.replace("/alerts");
    }, REDIRECT_SECONDS * 1000);

    return () => {
      window.clearInterval(interval);
      window.clearTimeout(timeout);
    };
  }, [router]);

  return (
    <article className="ms-page">
      <div className="ms-card">
        <SuccessTick />
        <p className="ms-kicker">Payment confirmed</p>
        <h1 className="ms-title">You’re a member</h1>
        <p className="ms-line">
          Your annual access is active. Taking you to price alerts in{" "}
          <span className="ms-count" aria-live="polite">
            {secondsLeft}
          </span>
          …
        </p>
        <button
          type="button"
          className="ms-cta"
          onClick={() => router.replace("/alerts")}
        >
          Go to alerts now
        </button>
      </div>
    </article>
  );
}
