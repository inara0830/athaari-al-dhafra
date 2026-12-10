import { useCallback, useEffect, useState } from "react";
import { AL_MIRFA } from "@/lib/atlas";

/**
 * Resolves the visitor's coordinates once. When the browser refuses or has no
 * fix, falls back to the Al Mirfa seafront so a demo can still be completed,
 * clearly labelled as approximate by the caller.
 */
export function useGeoPoint() {
  const [point, setPoint] = useState(null);
  const [status, setStatus] = useState("locating");

  const locate = useCallback(() => {
    setStatus("locating");
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setPoint({ ...AL_MIRFA, approximate: true });
      setStatus("approximate");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setPoint({
          lat: Number(pos.coords.latitude.toFixed(6)),
          lng: Number(pos.coords.longitude.toFixed(6)),
          approximate: false,
        });
        setStatus("ready");
      },
      () => {
        setPoint({ ...AL_MIRFA, approximate: true });
        setStatus("approximate");
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 30000 },
    );
  }, []);

  useEffect(() => {
    locate();
  }, [locate]);

  return { point, status, locate };
}