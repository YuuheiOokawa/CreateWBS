"use client";

import { ListFilter, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { MemberAvatar } from "@/components/domain/member-avatar";
import { IssueStatusBadge } from "@/components/domain/issue-status-badge";
import { IssueTypeBadge } from "@/components/domain/issue-type-badge";
import { PriorityBadge } from "@/components/domain/priority-badge";
import { useAppStore } from "@/store/app-store";
import { ISSUE_STATUS_SET, ISSUE_TYPE_SET, PRIORITY_SET } from "@/store/app-store";
import type { Issue, IssueStatus, IssueType, TaskPriority } from "@/lib/types";
import { isIssueOverdue } from "@/lib/issue-utils";

export interface IssueFilterState {
  types: IssueType[];
  statuses: IssueStatus[];
  priorities: TaskPriority[];
  assigneeIds: string[];
  overdueOnly: boolean;
}

export const EMPTY_ISSUE_FILTER: IssueFilterState = {
  types: [],
  statuses: [],
  priorities: [],
  assigneeIds: [],
  overdueOnly: false,
};

export function issueFilterCount(f: IssueFilterState): number {
  return f.types.length + f.statuses.length + f.priorities.length + f.assigneeIds.length + (f.overdueOnly ? 1 : 0);
}

function toggleIn<T>(arr: T[], v: T): T[] {
  return arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v];
}

export function matchesIssueFilter(issue: Issue, filter: IssueFilterState): boolean {
  if (filter.types.length && !filter.types.includes(issue.type)) return false;
  if (filter.statuses.length && !filter.statuses.includes(issue.status)) return false;
  if (filter.priorities.length && !filter.priorities.includes(issue.priority)) return false;
  if (filter.assigneeIds.length && !(issue.assigneeId && filter.assigneeIds.includes(issue.assigneeId))) return false;
  if (filter.overdueOnly && !isIssueOverdue(issue)) return false;
  return true;
}

export function IssueFilterPopover({
  value,
  onChange,
}: {
  value: IssueFilterState;
  onChange: (v: IssueFilterState) => void;
}) {
  const members = useAppStore((s) => s.members);
  const count = issueFilterCount(value);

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
              onClick={() => onChange(EMPTY_ISSUE_FILTER)}
              className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
            >
              <X className="size-3" /> クリア
            </button>
          )}
        </div>

        <label className="flex cursor-pointer items-center gap-2 rounded-md px-1 py-1 text-sm hover:bg-accent">
          <Checkbox
            checked={value.overdueOnly}
            onCheckedChange={() => onChange({ ...value, overdueOnly: !value.overdueOnly })}
          />
          期限超過のみ
        </label>

        <Separator />

        <div className="space-y-1.5">
          <p className="text-xs font-medium text-muted-foreground">種別</p>
          <div className="flex flex-wrap gap-1.5">
            {ISSUE_TYPE_SET.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => onChange({ ...value, types: toggleIn(value.types, t) })}
                className={value.types.includes(t) ? "opacity-100" : "opacity-40 hover:opacity-70"}
              >
                <IssueTypeBadge type={t} />
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <p className="text-xs font-medium text-muted-foreground">ステータス</p>
          <div className="flex flex-wrap gap-1.5">
            {ISSUE_STATUS_SET.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => onChange({ ...value, statuses: toggleIn(value.statuses, s) })}
                className={value.statuses.includes(s) ? "opacity-100" : "opacity-40 hover:opacity-70"}
              >
                <IssueStatusBadge status={s} />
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
      </PopoverContent>
    </Popover>
  );
}
