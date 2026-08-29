import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import type { LucideIcon } from "lucide-react";

export function SummaryCard({
  label,
  value,
  icon: Icon,
  tone = "default",
  suffix,
}: {
  label: string;
  value: string | number;
  icon: LucideIcon;
  tone?: "default" | "danger" | "warning" | "success";
  suffix?: string;
}) {
  const toneClass = {
    default: "bg-secondary text-foreground",
    danger: "bg-destructive/10 text-destructive",
    warning: "bg-warning/20 text-warning-foreground",
    success: "bg-success/15 text-success",
  }[tone];

  return (
    <Card className="gap-3 p-0">
      <div className="flex items-start justify-between gap-2 px-4 pt-4 sm:px-5 sm:pt-5">
        <p className="text-xs leading-snug text-muted-foreground sm:text-sm">{label}</p>
        <div className={cn("flex size-7 shrink-0 items-center justify-center rounded-lg sm:size-8", toneClass)}>
          <Icon className="size-3.5 sm:size-4" />
        </div>
      </div>
      <p className="px-4 pb-4 text-2xl font-semibold tracking-tight sm:px-5 sm:pb-5">
        {value}
        {suffix && <span className="ml-1 text-sm font-normal text-muted-foreground">{suffix}</span>}
      </p>
    </Card>
  );
}
