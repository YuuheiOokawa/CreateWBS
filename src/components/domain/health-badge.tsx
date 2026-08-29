import { cn } from "@/lib/utils";
import { HEALTH_LABEL, type ProjectHealth } from "@/lib/wbs-utils";

const STYLE: Record<ProjectHealth, string> = {
  EXCELLENT: "bg-success/15 text-success",
  GOOD: "bg-info/15 text-info",
  WARNING: "bg-warning/20 text-warning-foreground",
  CRITICAL: "bg-destructive/12 text-destructive",
};

export function HealthBadge({ health, className }: { health: ProjectHealth; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex w-fit items-center rounded-md px-2 py-0.5 text-xs font-medium",
        STYLE[health],
        className
      )}
    >
      {HEALTH_LABEL[health]}
    </span>
  );
}
