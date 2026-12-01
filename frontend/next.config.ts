import type { NextConfig } from "next";
import { resolveSiteUrl } from "./lib/site";

const siteUrl = resolveSiteUrl();

const nextConfig: NextConfig = {
  ...(siteUrl && !process.env.NEXT_PUBLIC_SITE_URL
    ? { env: { NEXT_PUBLIC_SITE_URL: siteUrl } }
    : {}),
  reactStrictMode: false,
};

export default nextConfig;
