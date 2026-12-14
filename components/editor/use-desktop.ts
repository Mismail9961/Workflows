import { useSyncExternalStore } from "react";

const QUERY = "(min-width: 1024px)";

/** True on screens where side panels fit. Below that we use bottom sheets. */
export function useIsDesktop(): boolean {
  return useSyncExternalStore(
    (notify) => {
      const mq = window.matchMedia(QUERY);
      mq.addEventListener("change", notify);
      return () => mq.removeEventListener("change", notify);
    },
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
}
