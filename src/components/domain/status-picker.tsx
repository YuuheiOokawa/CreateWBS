"use client";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { StatusBadge } from "./status-badge";
import { STATUS_SET } from "@/store/app-store";
import type { TaskStatus } from "@/lib/types";

export function StatusPicker({
  value,
  onChange,
  disabled,
}: {
  value: TaskStatus;
  onChange: (status: TaskStatus) => void;
  disabled?: boolean;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        disabled={disabled}
        className="rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring/30 disabled:opacity-60"
        onClick={(e) => e.stopPropagation()}
      >
        <StatusBadge status={value} className="cursor-pointer hover:opacity-80" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" onClick={(e) => e.stopPropagation()}>
        {STATUS_SET.map((s) => (
          <DropdownMenuItem key={s} onSelect={() => onChange(s)}>
            <StatusBadge status={s} />
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
