"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

const SESSION_STORAGE_KEY = "anydo_visitor_session_id";
const TRACK_ENDPOINT = "/api/visitors/track";
const HEARTBEAT_INTERVAL_MS = 20_000;

function getOrCreateSessionId(): string {
  try {
    const existing = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (existing && /^[a-zA-Z0-9_-]{8,64}$/.test(existing)) {
      return existing;
    }
    const generated =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID().replace(/-/g, "")
        : `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 12)}`;
    window.sessionStorage.setItem(SESSION_STORAGE_KEY, generated);
    return generated;
  } catch {
    return `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 12)}`;
  }
}

export function VisitorTracker() {
  const pathname = usePathname();
  const sessionIdRef = useRef<string | null>(null);
  const currentPathRef = useRef<string>(pathname || "/");
  const accumulatedMsRef = useRef<number>(0);
  const visibleSinceRef = useRef<number | null>(null);
  const referrerRef = useRef<string | null>(null);

  const getActiveDurationSeconds = () => {
    const liveMs =
      visibleSinceRef.current !== null ? Math.max(0, Date.now() - visibleSinceRef.current) : 0;
    return Math.round((accumulatedMsRef.current + liveMs) / 1000);
  };

  const sendUpdate = (useBeacon: boolean) => {
    const id = sessionIdRef.current;
    if (!id) return;

    const payload = JSON.stringify({
      id,
      path: currentPathRef.current,
      referrer: referrerRef.current,
      durationSeconds: getActiveDurationSeconds(),
    });

    if (useBeacon && typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
      try {
        const blob = new Blob([payload], { type: "application/json" });
        navigator.sendBeacon(TRACK_ENDPOINT, blob);
        return;
      } catch {
        // Fallback to keepalive fetch below
      }
    }

    fetch(TRACK_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
      keepalive: true,
    }).catch(() => {
      // Ignore network errors so visitor UX is never impacted
    });
  };

  useEffect(() => {
    sessionIdRef.current = getOrCreateSessionId();
    referrerRef.current = document.referrer || null;
    currentPathRef.current = window.location.pathname || "/";
    visibleSinceRef.current = document.visibilityState === "visible" ? Date.now() : null;

    // Initial visit ping
    sendUpdate(false);

    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        if (visibleSinceRef.current !== null) {
          accumulatedMsRef.current += Math.max(0, Date.now() - visibleSinceRef.current);
          visibleSinceRef.current = null;
        }
        sendUpdate(true);
      } else {
        visibleSinceRef.current = Date.now();
      }
    };

    const handlePageHide = () => {
      if (visibleSinceRef.current !== null) {
        accumulatedMsRef.current += Math.max(0, Date.now() - visibleSinceRef.current);
        visibleSinceRef.current = null;
      }
      sendUpdate(true);
    };

    const intervalId = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        sendUpdate(false);
      }
    }, HEARTBEAT_INTERVAL_MS);

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("pagehide", handlePageHide);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("pagehide", handlePageHide);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!pathname || pathname === currentPathRef.current) return;
    currentPathRef.current = pathname;
    if (sessionIdRef.current) {
      sendUpdate(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  return null;
}
