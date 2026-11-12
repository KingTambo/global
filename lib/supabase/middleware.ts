import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

function copyCookies(from: NextResponse, to: NextResponse) {
  from.cookies.getAll().forEach(({ name, value, ...options }) => {
    to.cookies.set(name, value, options);
  });
}

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    return supabaseResponse;
  }

  try {
    const supabase = createServerClient(url, anonKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value);
          });
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => {
            supabaseResponse.cookies.set(name, value, options);
          });
        },
      },
    });

    const {
      data: { user },
    } = await supabase.auth.getUser();

    const { pathname } = request.nextUrl;
    const isHome = pathname === "/";
    const isAuthPage =
      pathname === "/auth/login" ||
      pathname === "/auth/signup" ||
      pathname.startsWith("/auth/login/") ||
      pathname.startsWith("/auth/signup/");

    if (user && (isHome || isAuthPage)) {
      const redirectUrl = request.nextUrl.clone();
      redirectUrl.pathname = "/metasearch";
      redirectUrl.search = "";
      const redirectResponse = NextResponse.redirect(redirectUrl);
      copyCookies(supabaseResponse, redirectResponse);
      return redirectResponse;
    }
  } catch (error) {
    console.error("supabase middleware failed:", error);
  }

  return supabaseResponse;
}
