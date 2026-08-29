"use client";

import { useEffect } from "react";
import { useAppStore } from "@/store/app-store";

export function useHydrateStore() {
  const hydrate = useAppStore((s) => s.hydrate);
  useEffect(() => {
    hydrate();
  }, [hydrate]);
}
