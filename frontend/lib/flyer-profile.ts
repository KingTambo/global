export type SeatPreference = "window" | "solo";

export type FlyerPassengerDetails = {
  fullName: string;
  dateOfBirth: string;
  nationality: string;
  passportNumber: string;
  passportExpiry: string;
  knownTravelerNumber: string;
  oneClickReady: boolean;
};

export type FlyerPaymentMethod = {
  brand: string;
  last4: string;
  expiry: string;
  instantCheckout: boolean;
};

export type SavedRoute = {
  id: string;
  fromCode: string;
  fromLabel: string;
  toCode: string;
  toLabel: string;
};

export type FlyerTrip = {
  id: string;
  operator: string;
  fromCode: string;
  toCode: string;
  fbo: string;
  date: string;
  time: string;
  boardingPassPreview: string;
};

export type FlyerPreferences = {
  seatPreference: SeatPreference;
  chauffeurTransfer: boolean;
  cabinNotes: string;
};

export type FlyerProfile = {
  passenger: FlyerPassengerDetails;
  payment: FlyerPaymentMethod;
  savedRoutes: SavedRoute[];
  trips: FlyerTrip[];
  preferences: FlyerPreferences;
};

export const FLYER_PROFILE_STORAGE_KEY = "globl.flyer-profile.v1";

export const DEFAULT_FLYER_PROFILE: FlyerProfile = {
  passenger: {
    fullName: "Alexandra Chen",
    dateOfBirth: "1991-04-18",
    nationality: "United States",
    passportNumber: "X48291673",
    passportExpiry: "2030-09-12",
    knownTravelerNumber: "TSA998214563",
    oneClickReady: true,
  },
  payment: {
    brand: "Visa",
    last4: "4829",
    expiry: "08/28",
    instantCheckout: true,
  },
  savedRoutes: [
    {
      id: "route-lbg-gva",
      fromCode: "LBG",
      fromLabel: "Paris (LBG)",
      toCode: "GVA",
      toLabel: "Geneva (GVA)",
    },
    {
      id: "route-vny-ase",
      fromCode: "VNY",
      fromLabel: "Los Angeles (VNY)",
      toCode: "ASE",
      toLabel: "Aspen (ASE)",
    },
    {
      id: "route-teb-hpn",
      fromCode: "TEB",
      fromLabel: "Teterboro (TEB)",
      toCode: "HPN",
      toLabel: "Westchester (HPN)",
    },
  ],
  trips: [
    {
      id: "trip-jsx-vny",
      operator: "JSX",
      fromCode: "VNY",
      toCode: "DAL",
      fbo: "Atlantic Aviation — Van Nuys",
      date: "2026-12-18",
      time: "09:40",
      boardingPassPreview: "Gate walk: Atlantic Aviation lobby · Boarding opens 08:55",
    },
    {
      id: "trip-aero-teb",
      operator: "Aero",
      fromCode: "TEB",
      toCode: "OPF",
      fbo: "Signature Flight Support — Teterboro",
      date: "2027-01-09",
      time: "14:15",
      boardingPassPreview: "Private terminal desk · Boarding opens 13:30",
    },
  ],
  preferences: {
    seatPreference: "window",
    chauffeurTransfer: true,
    cabinNotes: "Quiet cabin preferred · sparkling water on board",
  },
};

export function loadFlyerProfile(): FlyerProfile {
  if (typeof window === "undefined") return structuredClone(DEFAULT_FLYER_PROFILE);
  try {
    const raw = window.localStorage.getItem(FLYER_PROFILE_STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_FLYER_PROFILE);
    const parsed = JSON.parse(raw) as Partial<FlyerProfile>;
    return {
      ...structuredClone(DEFAULT_FLYER_PROFILE),
      ...parsed,
      passenger: {
        ...DEFAULT_FLYER_PROFILE.passenger,
        ...(parsed.passenger ?? {}),
      },
      payment: {
        ...DEFAULT_FLYER_PROFILE.payment,
        ...(parsed.payment ?? {}),
      },
      preferences: {
        ...DEFAULT_FLYER_PROFILE.preferences,
        ...(parsed.preferences ?? {}),
      },
      savedRoutes: Array.isArray(parsed.savedRoutes)
        ? parsed.savedRoutes
        : structuredClone(DEFAULT_FLYER_PROFILE.savedRoutes),
      trips: Array.isArray(parsed.trips)
        ? parsed.trips
        : structuredClone(DEFAULT_FLYER_PROFILE.trips),
    };
  } catch {
    return structuredClone(DEFAULT_FLYER_PROFILE);
  }
}

export function persistFlyerProfile(profile: FlyerProfile) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(FLYER_PROFILE_STORAGE_KEY, JSON.stringify(profile));
}

export function routeLabel(route: Pick<SavedRoute, "fromLabel" | "toLabel">) {
  return `${route.fromLabel} → ${route.toLabel}`;
}

export function makeSavedRouteId(fromCode: string, toCode: string) {
  return `route-${fromCode.toLowerCase()}-${toCode.toLowerCase()}`;
}
