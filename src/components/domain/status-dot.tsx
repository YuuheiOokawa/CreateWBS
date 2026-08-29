import { cn } from "@/lib/utils";
import { STATUS_DOT_CLASS } from "@/lib/wbs-utils";
import type { TaskStatus } from "@/lib/types";

export function StatusDot({ status, className }: { status: TaskStatus; className?: string }) {
  return <span className={cn("inline-block size-1.5 shrink-0 rounded-full", STATUS_DOT_CLASS[status], className)} />;
}
