import { NextResponse } from "next/server";
import { AUTH_NEXT_COOKIE, safeNextPath } from "@/lib/auth-redirect";
import { normalizeSiteUrl } from "@/lib/site";
import { createSupabaseServerClient } from "@/lib/supabase/server";

function clearNextCookie(response: NextResponse, secure: boolean) {
  response.cookies.set(AUTH_NEXT_COOKIE, "", {
    path: "/",
    maxAge: 0,
    sameSite: "lax",
    secure,
  });
}

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const { searchParams, origin } = requestUrl;
  const code = searchParams.get("code");
  const cookieHeader = request.headers.get("cookie") ?? "";
  const cookieNext = cookieHeader
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${AUTH_NEXT_COOKIE}=`))
    ?.slice(AUTH_NEXT_COOKIE.length + 1);

  const next = safeNextPath(
    searchParams.get("next") || (cookieNext ? decodeURIComponent(cookieNext) : null),
  );
  const base = normalizeSiteUrl(origin);
  const secure = base.startsWith("https://");

  if (code) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      const response = NextResponse.redirect(`${base}${next}`);
      clearNextCookie(response, secure);
      return response;
    }
  }

  const response = NextResponse.redirect(`${base}/auth/login?error=auth`);
  clearNextCookie(response, secure);
  return response;
}
