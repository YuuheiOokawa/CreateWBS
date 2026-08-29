"use client";

import { useSyncExternalStore } from "react";

const emptySubscribe = () => () => {};

/** Returns false during SSR/first paint and true after client mount, without setState-in-effect. */
export function useHasMounted() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}
