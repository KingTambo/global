export const AUTH_NEXT_COOKIE = "vv_auth_next";

export function safeNextPath(next: string | null | undefined): string {
  if (!next || !next.startsWith("/") || next.startsWith("//")) {
    return "/metasearch";
  }
  return next;
}
