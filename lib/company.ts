import { getSiteUrl, normalizeSiteUrl } from "./site";

/**
 * Single configuration source for legal/business details.
 * Values are intentionally absent until confirmed — do not invent placeholders.
 */
export const COMPANY = {
  legalEntityName: undefined as string | undefined,
  registrationNumber: undefined as string | undefined,
  vatNumber: undefined as string | undefined,
  registeredAddress: undefined as string | undefined,
  businessEmail: "vovavoyagecontact@gmail.com",
  businessPhone: undefined as string | undefined,
  businessPhoneHours: undefined as string | undefined,
  dataController: undefined as string | undefined,
  privacyContact: "vovavoyagecontact@gmail.com",
  get productionDomain(): string | undefined {
    if (process.env.NODE_ENV === "production") {
      try {
        return getSiteUrl();
      } catch {
        return undefined;
      }
    }
    const configured = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
    return configured ? normalizeSiteUrl(configured) : undefined;
  },
} as const;

export const PRIVACY_NOTICE_VERSION = "2026-10-05";
