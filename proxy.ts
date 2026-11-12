import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "./lib/supabase/middleware";

/**
 * If Supabase falls back to Site URL, OAuth returns to /?code=...
 * Forward that to /auth/callback so the session can be exchanged.
 */
function redirectOAuthCodeToCallback(request: NextRequest): NextResponse | null {
  const { pathname, searchParams } = request.nextUrl;
  const code = searchParams.get("code");
  if (!code || pathname === "/auth/callback") return null;

  const url = request.nextUrl.clone();
  url.pathname = "/auth/callback";
  // Preserve code/state; next comes from cookie when missing.
  return NextResponse.redirect(url);
}

export async function proxy(request: NextRequest) {
  try {
    const oauthRedirect = redirectOAuthCodeToCallback(request);
    if (oauthRedirect) return oauthRedirect;
    return await updateSession(request);
  } catch (error) {
    console.error("proxy session update failed:", error);
    return NextResponse.next({ request });
  }
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
