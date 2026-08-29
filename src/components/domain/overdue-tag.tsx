import { AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export function OverdueTag({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-md bg-destructive/10 px-1.5 py-0.5 text-[11px] font-medium text-destructive",
        className
      )}
    >
      <AlertCircle className="size-3" />
      期限超過
    </span>
  );
}
