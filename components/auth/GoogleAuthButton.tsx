"use client";

import { useState } from "react";
import { AUTH_NEXT_COOKIE, safeNextPath } from "@/lib/auth-redirect";
import { CANONICAL_PRODUCTION_ORIGIN } from "@/lib/site";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

function GoogleIcon() {
  return (
    <svg className="auth-social-icon" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

/** Keep OAuth on www so cookies and redirects match production. */
function authCallbackOrigin(): string {
  const host = window.location.hostname;
  if (host === "vovavoyage.com" || host === "www.vovavoyage.com") {
    return CANONICAL_PRODUCTION_ORIGIN;
  }
  return window.location.origin;
}

function rememberNextPath(next: string) {
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${AUTH_NEXT_COOKIE}=${encodeURIComponent(next)}; Path=/; Max-Age=600; SameSite=Lax${secure}`;
}

export default function GoogleAuthButton({
  label,
  nextPath,
}: {
  label: string;
  nextPath?: string | null;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function signInWithGoogle() {
    setLoading(true);
    setError(null);
    try {
      const supabase = createSupabaseBrowserClient();
      const next = safeNextPath(nextPath);
      rememberNextPath(next);
      // No query string — Supabase allow lists often reject ?next= and fall back to Site URL.
      const redirectTo = `${authCallbackOrigin()}/auth/callback`;
      const { error: authError } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo },
      });
      if (authError) throw authError;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not start Google sign-in");
      setLoading(false);
    }
  }

  return (
    <>
      <button
        type="button"
        className="auth-social auth-social--google"
        onClick={() => void signInWithGoogle()}
        disabled={loading}
      >
        <GoogleIcon />
        {loading ? "Connecting…" : label}
      </button>
      {error ? <p className="auth-error">{error}</p> : null}
    </>
  );
}
