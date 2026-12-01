"use client";

import { useFlyerProfile } from "./FlyerProfileContext";

export default function ProfileToast() {
  const { toast } = useFlyerProfile();
  if (!toast) return null;
  return (
    <div className="flyer-profile-toast" role="status" aria-live="polite">
      {toast}
    </div>
  );
}
