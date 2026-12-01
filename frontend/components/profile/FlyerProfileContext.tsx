"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  DEFAULT_FLYER_PROFILE,
  loadFlyerProfile,
  makeSavedRouteId,
  persistFlyerProfile,
  type FlyerPassengerDetails,
  type FlyerPaymentMethod,
  type FlyerPreferences,
  type FlyerProfile,
  type SavedRoute,
} from "@/lib/flyer-profile";

type FlyerProfileContextValue = {
  profile: FlyerProfile;
  toast: string | null;
  showToast: (message: string) => void;
  updatePassenger: (patch: Partial<FlyerPassengerDetails>) => void;
  updatePayment: (patch: Partial<FlyerPaymentMethod>) => void;
  updatePreferences: (patch: Partial<FlyerPreferences>) => void;
  savePassengerDetails: () => void;
  addSavedRoute: (route: Omit<SavedRoute, "id"> & { id?: string }) => void;
  removeSavedRoute: (id: string) => void;
  isRouteSaved: (fromCode: string, toCode: string) => boolean;
};

const FlyerProfileContext = createContext<FlyerProfileContextValue | null>(null);

export function FlyerProfileProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<FlyerProfile>(() =>
    structuredClone(DEFAULT_FLYER_PROFILE),
  );
  const [hydrated, setHydrated] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    setProfile(loadFlyerProfile());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    persistFlyerProfile(profile);
  }, [profile, hydrated]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 1800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const showToast = useCallback((message: string) => {
    setToast(message);
  }, []);

  const updatePassenger = useCallback((patch: Partial<FlyerPassengerDetails>) => {
    setProfile((prev) => ({
      ...prev,
      passenger: { ...prev.passenger, ...patch },
    }));
  }, []);

  const updatePayment = useCallback((patch: Partial<FlyerPaymentMethod>) => {
    setProfile((prev) => ({
      ...prev,
      payment: { ...prev.payment, ...patch },
    }));
  }, []);

  const updatePreferences = useCallback((patch: Partial<FlyerPreferences>) => {
    setProfile((prev) => ({
      ...prev,
      preferences: { ...prev.preferences, ...patch },
    }));
  }, []);

  const savePassengerDetails = useCallback(() => {
    persistFlyerProfile(profile);
    showToast("Saved");
  }, [profile, showToast]);

  const addSavedRoute = useCallback(
    (route: Omit<SavedRoute, "id"> & { id?: string }) => {
      const id = route.id ?? makeSavedRouteId(route.fromCode, route.toCode);
      setProfile((prev) => {
        if (
          prev.savedRoutes.some(
            (r) =>
              r.id === id ||
              (r.fromCode === route.fromCode && r.toCode === route.toCode),
          )
        ) {
          return prev;
        }
        return {
          ...prev,
          savedRoutes: [{ ...route, id }, ...prev.savedRoutes],
        };
      });
      showToast("Route saved");
    },
    [showToast],
  );

  const removeSavedRoute = useCallback(
    (id: string) => {
      setProfile((prev) => ({
        ...prev,
        savedRoutes: prev.savedRoutes.filter((route) => route.id !== id),
      }));
      showToast("Route removed");
    },
    [showToast],
  );

  const isRouteSaved = useCallback(
    (fromCode: string, toCode: string) =>
      profile.savedRoutes.some(
        (route) => route.fromCode === fromCode && route.toCode === toCode,
      ),
    [profile.savedRoutes],
  );

  const value = useMemo(
    () => ({
      profile,
      toast,
      showToast,
      updatePassenger,
      updatePayment,
      updatePreferences,
      savePassengerDetails,
      addSavedRoute,
      removeSavedRoute,
      isRouteSaved,
    }),
    [
      profile,
      toast,
      updatePassenger,
      updatePayment,
      updatePreferences,
      savePassengerDetails,
      addSavedRoute,
      removeSavedRoute,
      isRouteSaved,
    ],
  );

  return (
    <FlyerProfileContext.Provider value={value}>{children}</FlyerProfileContext.Provider>
  );
}

export function useFlyerProfile() {
  const ctx = useContext(FlyerProfileContext);
  if (!ctx) {
    throw new Error("useFlyerProfile must be used within FlyerProfileProvider");
  }
  return ctx;
}
