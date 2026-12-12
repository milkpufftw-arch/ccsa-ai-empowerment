import { useEffect, useRef } from "react";

const REFRESH_INTERVAL_MS = 5 * 60_000;

export function useVisibleRefresh(
  enabled: boolean,
  refresh: (signal: AbortSignal) => Promise<void>,
) {
  const lastAttempt = useRef<number | null>(null);

  useEffect(() => {
    if (!enabled) return;

    let timer: number | undefined;
    let request: AbortController | undefined;
    let disposed = false;

    function schedule() {
      window.clearTimeout(timer);
      if (request || document.visibilityState !== "visible") return;

      const elapsed = lastAttempt.current === null
        ? REFRESH_INTERVAL_MS
        : Date.now() - lastAttempt.current;
      timer = window.setTimeout(run, Math.max(0, REFRESH_INTERVAL_MS - elapsed));
    }

    async function run() {
      if (document.visibilityState !== "visible") return;

      const controller = new AbortController();
      request = controller;
      lastAttempt.current = Date.now();
      try {
        await refresh(controller.signal);
      } finally {
        request = undefined;
        if (!disposed) schedule();
      }
    }

    schedule();
    document.addEventListener("visibilitychange", schedule);
    return () => {
      disposed = true;
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", schedule);
      if (request) {
        lastAttempt.current = null;
        request.abort();
      }
    };
  }, [enabled, refresh]);
}
