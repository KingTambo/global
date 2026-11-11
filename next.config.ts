import type { NextConfig } from "next";
import { resolveSiteUrl } from "./lib/site";

const siteUrl = resolveSiteUrl();

if (process.env.NODE_ENV === "production" && !siteUrl) {
  throw new Error(
    "NEXT_PUBLIC_SITE_URL must be set for production builds (or deploy on Vercel where VERCEL_URL is provided)",
  );
}

const nextConfig: NextConfig = {
  ...(siteUrl && !process.env.NEXT_PUBLIC_SITE_URL
    ? { env: { NEXT_PUBLIC_SITE_URL: siteUrl } }
    : {}),
  reactStrictMode: false,
  async redirects() {
    return [
      { source: "/sign-in", destination: "/auth/login", permanent: false },
      { source: "/sign-in/", destination: "/auth/login", permanent: false },
      { source: "/signup", destination: "/auth/signup", permanent: false },
      { source: "/signup/", destination: "/auth/signup", permanent: false },
      { source: "/quote", destination: "/metasearch", permanent: true },
      { source: "/quote/", destination: "/metasearch", permanent: true },
      { source: "/aircraft", destination: "/metasearch", permanent: true },
      { source: "/aircraft/:path*", destination: "/metasearch", permanent: true },
      { source: "/routes", destination: "/metasearch", permanent: true },
      { source: "/routes/:path*", destination: "/metasearch", permanent: true },
      { source: "/empty-legs", destination: "/metasearch", permanent: true },
      { source: "/empty-legs/", destination: "/metasearch", permanent: true },
      { source: "/hot-deals-empty-legs", destination: "/metasearch", permanent: true },
      { source: "/hot-deals-empty-legs/", destination: "/metasearch", permanent: true },
      { source: "/how-it-works", destination: "/", permanent: true },
      { source: "/how-it-works/", destination: "/", permanent: true },
      { source: "/contact", destination: "/", permanent: true },
      { source: "/contact/", destination: "/", permanent: true },
      { source: "/about", destination: "/", permanent: true },
      { source: "/about/", destination: "/", permanent: true },
      { source: "/pricing", destination: "/metasearch", permanent: true },
      { source: "/pricing/", destination: "/metasearch", permanent: true },
      { source: "/blog", destination: "/", permanent: true },
      { source: "/blog/:path*", destination: "/", permanent: true },
      { source: "/services/:path*", destination: "/metasearch", permanent: true },
      { source: "/fleet/:path*", destination: "/metasearch", permanent: true },
      { source: "/private-jet-rental", destination: "/metasearch", permanent: true },
      { source: "/private-jet-rental/", destination: "/metasearch", permanent: true },
      { source: "/private-jet/:path*", destination: "/metasearch", permanent: true },
      { source: "/search", destination: "/flights", permanent: true },
      { source: "/search/", destination: "/flights", permanent: true },
    ];
  },
};

export default nextConfig;
