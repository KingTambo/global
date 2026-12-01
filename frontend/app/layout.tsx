import type { Metadata, Viewport } from "next";
import SiteShell from "@/components/SiteShell";
import SiteStructuredData from "@/components/SiteStructuredData";
import "./globals.css";
import "./profile.css";

export const viewport: Viewport = {
  themeColor: "#091b33",
};

export const metadata: Metadata = {
  description:
    "Compare scheduled US semi-private flights by the seat—JSX, Aero, Tradewind, Blade, and Surf Air.",
  title: {
    default: "Semi-Private Metasearch | Fly by the seat.",
    template: "%s | Semi-Private Metasearch",
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/favicon-48.png", sizes: "48x48", type: "image/png" },
      { url: "/favicon.png", sizes: "64x64", type: "image/png" },
      { url: "/favicon.svg", type: "image/svg+xml" },
    ],
    apple: { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    shortcut: { url: "/favicon.ico" },
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" dir="ltr" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Exo+2:ital,wght@0,500;0,600;0,700;1,600;1,700&family=Montserrat:wght@500;600&family=Inter:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
        <link rel="stylesheet" href="/_astro/Layout.Dm7qU3U6.css" />
      </head>
      <body suppressHydrationWarning>
        <SiteStructuredData />
        <SiteShell>{children}</SiteShell>
      </body>
    </html>
  );
}
