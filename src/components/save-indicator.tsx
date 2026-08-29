"use client";

import { Check, Loader2 } from "lucide-react";
import { useAppStore } from "@/store/app-store";
import { cn } from "@/lib/utils";

export function SaveIndicator({ className }: { className?: string }) {
  const saveState = useAppStore((s) => s.saveState);

  if (saveState === "idle") return null;

  return (
    <div
      className={cn(
        "flex items-center gap-1.5 text-xs text-muted-foreground",
        className
      )}
    >
      {saveState === "saving" ? (
        <>
          <Loader2 className="size-3 animate-spin" />
          <span>保存中...</span>
        </>
      ) : (
        <>
          <Check className="size-3 text-success" />
          <span>保存済み</span>
        </>
      )}
    </div>
  );
}
