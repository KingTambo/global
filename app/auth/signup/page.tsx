"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import GoogleAuthButton from "@/components/auth/GoogleAuthButton";

function SignupContent() {
  const searchParams = useSearchParams();
  const next = searchParams.get("next") || "/metasearch";

  return (
    <div className="auth-screen">
      <div className="auth-panel">
        <div className="auth-top">
          <Link href="/" className="auth-close" aria-label="Close">
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
              <path d="M2 2l14 14M16 2 2 16" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
            </svg>
          </Link>
          <Link href={`/auth/login?next=${encodeURIComponent(next)}`} className="auth-switch">
            Log in
          </Link>
        </div>

        <h1 className="auth-title">Create your account</h1>

        <div className="auth-form">
          <GoogleAuthButton label="Sign up with Google" nextPath={next} />

          <p className="auth-legal">
            By signing up for Vova Voyage, you agree to our{" "}
            <Link href="/terms">Terms</Link> and{" "}
            <Link href="/privacy-policy">Privacy Policy</Link>.
          </p>
        </div>
      </div>
    </div>
  );
}

export default function SignupPage() {
  return (
    <Suspense fallback={<div className="auth-screen" />}>
      <SignupContent />
    </Suspense>
  );
}
