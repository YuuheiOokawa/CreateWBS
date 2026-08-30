"use client";

import { format, parseISO } from "date-fns";
import { MoreHorizontal, Copy, Trash2 } from "lucide-react";

import { IssueTypeBadge } from "@/components/domain/issue-type-badge";
import { IssueStatusPicker } from "@/components/domain/issue-status-badge";
import { PriorityPicker } from "@/components/domain/priority-badge";
import { AssigneePicker } from "@/components/domain/member-avatar";
import { DatePicker } from "@/components/ui/date-picker";
import { OverdueTag } from "@/components/domain/overdue-tag";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/store/app-store";
import { isIssueOverdue } from "@/lib/issue-utils";
import type { Issue } from "@/lib/types";

const GRID = "grid grid-cols-[110px_minmax(0,1fr)_110px_120px_100px_120px_120px_36px] items-center gap-2";

function toDate(v: string | null) {
  return v ? parseISO(v) : null;
}
function toIso(d: Date | null) {
  return d ? format(d, "yyyy-MM-dd") : null;
}

export function IssueList({
  issues,
  onOpen,
  onDuplicate,
  onDelete,
}: {
  issues: Issue[];
  onOpen: (id: string) => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  const updateIssue = useAppStore((s) => s.updateIssue);

  return (
    <div className="min-w-[820px] flex-1 overflow-x-auto">
      <div className={`${GRID} sticky top-0 z-10 border-b bg-secondary/60 px-3 py-2 text-xs font-medium text-muted-foreground`}>
        <span>種別</span>
        <span>タイトル</span>
        <span>優先度</span>
        <span>ステータス</span>
        <span>依頼者</span>
        <span>担当者</span>
        <span>期限</span>
        <span />
      </div>
      {issues.map((issue) => (
        <div
          key={issue.id}
          className={`${GRID} group cursor-pointer border-b border-border px-3 py-2 text-sm hover:bg-accent/40`}
          onClick={() => onOpen(issue.id)}
        >
          <div onClick={(e) => e.stopPropagation()}>
            <IssueTypeBadge type={issue.type} />
          </div>
          <div className="min-w-0">
            <p className="truncate font-medium">{issue.title}</p>
            {isIssueOverdue(issue) && <OverdueTag className="mt-0.5" />}
          </div>
          <div onClick={(e) => e.stopPropagation()}>
            <PriorityPicker value={issue.priority} onChange={(v) => updateIssue(issue.id, { priority: v })} />
          </div>
          <div onClick={(e) => e.stopPropagation()}>
            <IssueStatusPicker value={issue.status} onChange={(v) => updateIssue(issue.id, { status: v })} />
          </div>
          <div onClick={(e) => e.stopPropagation()}>
            <AssigneePicker value={issue.reporterId} onChange={(v) => updateIssue(issue.id, { reporterId: v })} />
          </div>
          <div onClick={(e) => e.stopPropagation()}>
            <AssigneePicker value={issue.assigneeId} onChange={(v) => updateIssue(issue.id, { assigneeId: v })} />
          </div>
          <div onClick={(e) => e.stopPropagation()}>
            <DatePicker value={toDate(issue.dueDate)} onChange={(d) => updateIssue(issue.id, { dueDate: toIso(d) })} placeholder="期限" />
          </div>
          <div onClick={(e) => e.stopPropagation()}>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon-sm" className="opacity-0 group-hover:opacity-100">
                  <MoreHorizontal className="size-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onSelect={() => onDuplicate(issue.id)}><Copy /> 複製</DropdownMenuItem>
                <DropdownMenuItem variant="destructive" onSelect={() => onDelete(issue.id)}><Trash2 /> 削除</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      ))}
    </div>
  );
}
