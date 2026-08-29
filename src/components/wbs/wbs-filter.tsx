"use client";

import * as React from "react";
import { ListFilter, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { MemberAvatar } from "@/components/domain/member-avatar";
import { StatusBadge } from "@/components/domain/status-badge";
import { PriorityBadge } from "@/components/domain/priority-badge";
import { useAppStore } from "@/store/app-store";
import { STATUS_SET, PRIORITY_SET } from "@/store/app-store";
import type { TaskPriority, TaskStatus } from "@/lib/types";

export interface WbsFilterState {
  assigneeIds: string[];
  statuses: TaskStatus[];
  priorities: TaskPriority[];
  tagIds: string[];
  overdueOnly: boolean;
  dueThisWeekOnly: boolean;
}

export const EMPTY_FILTER: WbsFilterState = {
  assigneeIds: [],
  statuses: [],
  priorities: [],
  tagIds: [],
  overdueOnly: false,
  dueThisWeekOnly: false,
};

export function filterCount(f: WbsFilterState): number {
  return (
    f.assigneeIds.length +
    f.statuses.length +
    f.priorities.length +
    f.tagIds.length +
    (f.overdueOnly ? 1 : 0) +
    (f.dueThisWeekOnly ? 1 : 0)
  );
}

function toggleIn<T>(arr: T[], v: T): T[] {
  return arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v];
}

export function WbsFilterPopover({
  value,
  onChange,
}: {
  value: WbsFilterState;
  onChange: (v: WbsFilterState) => void;
}) {
  const members = useAppStore((s) => s.members);
  const tags = useAppStore((s) => s.tags);
  const count = filterCount(value);

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className="gap-1.5">
          <ListFilter className="size-3.5" /> フィルター
          {count > 0 && <Badge variant="secondary" className="ml-0.5">{count}</Badge>}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 space-y-4" align="start">
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium">フィルター</p>
          {count > 0 && (
            <button
              type="button"
              onClick={() => onChange(EMPTY_FILTER)}
              className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
            >
              <X className="size-3" /> クリア
            </button>
          )}
        </div>

        <div className="space-y-1.5">
          <p className="text-xs font-medium text-muted-foreground">期限</p>
          <label className="flex cursor-pointer items-center gap-2 rounded-md px-1 py-1 text-sm hover:bg-accent">
            <Checkbox
              checked={value.overdueOnly}
              onCheckedChange={() => onChange({ ...value, overdueOnly: !value.overdueOnly })}
            />
            期限超過のみ
          </label>
          <label className="flex cursor-pointer items-center gap-2 rounded-md px-1 py-1 text-sm hover:bg-accent">
            <Checkbox
              checked={value.dueThisWeekOnly}
              onCheckedChange={() => onChange({ ...value, dueThisWeekOnly: !value.dueThisWeekOnly })}
            />
            今週期限のみ
          </label>
        </div>

        <Separator />

        <div className="space-y-1.5">
          <p className="text-xs font-medium text-muted-foreground">ステータス</p>
          <div className="flex flex-wrap gap-1.5">
            {STATUS_SET.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => onChange({ ...value, statuses: toggleIn(value.statuses, s) })}
                className={value.statuses.includes(s) ? "opacity-100" : "opacity-40 hover:opacity-70"}
              >
                <StatusBadge status={s} />
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <p className="text-xs font-medium text-muted-foreground">優先度</p>
          <div className="flex flex-wrap gap-3">
            {PRIORITY_SET.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => onChange({ ...value, priorities: toggleIn(value.priorities, p) })}
                className={value.priorities.includes(p) ? "opacity-100" : "opacity-40 hover:opacity-70"}
              >
                <PriorityBadge priority={p} />
              </button>
            ))}
          </div>
        </div>

        <Separator />

        <div className="space-y-1.5">
          <p className="text-xs font-medium text-muted-foreground">担当者</p>
          <div className="max-h-32 space-y-0.5 overflow-y-auto">
            {Object.values(members).map((m) => (
              <label key={m.id} className="flex cursor-pointer items-center gap-2 rounded-md px-1 py-1 text-sm hover:bg-accent">
                <Checkbox
                  checked={value.assigneeIds.includes(m.id)}
                  onCheckedChange={() => onChange({ ...value, assigneeIds: toggleIn(value.assigneeIds, m.id) })}
                />
                <MemberAvatar memberId={m.id} size="xs" />
                {m.displayName}
              </label>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <p className="text-xs font-medium text-muted-foreground">タグ</p>
          <div className="flex flex-wrap gap-1.5">
            {Object.values(tags).map((t) => (
              <label
                key={t.id}
                className="flex cursor-pointer items-center gap-1.5 rounded-md border px-2 py-1 text-xs"
                style={
                  value.tagIds.includes(t.id)
                    ? { backgroundColor: `${t.color}18`, borderColor: t.color, color: t.color }
                    : undefined
                }
              >
                <Checkbox
                  checked={value.tagIds.includes(t.id)}
                  onCheckedChange={() => onChange({ ...value, tagIds: toggleIn(value.tagIds, t.id) })}
                  className="size-3"
                />
                {t.name}
              </label>
            ))}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}

export function matchesFilter(
  task: { assigneeId: string | null; status: TaskStatus; priority: TaskPriority; tagIds: string[] },
  filter: WbsFilterState,
  overdue: boolean,
  dueThisWeek: boolean
): boolean {
  if (filter.assigneeIds.length && !(task.assigneeId && filter.assigneeIds.includes(task.assigneeId))) return false;
  if (filter.statuses.length && !filter.statuses.includes(task.status)) return false;
  if (filter.priorities.length && !filter.priorities.includes(task.priority)) return false;
  if (filter.tagIds.length && !task.tagIds.some((t) => filter.tagIds.includes(t))) return false;
  if (filter.overdueOnly && !overdue) return false;
  if (filter.dueThisWeekOnly && !dueThisWeek) return false;
  return true;
}
