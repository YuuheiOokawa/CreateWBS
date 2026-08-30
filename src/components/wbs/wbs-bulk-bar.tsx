"use client";

import { X, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StatusPicker } from "@/components/domain/status-picker";
import { AssigneePicker } from "@/components/domain/member-avatar";
import type { TaskStatus } from "@/lib/types";

export function WbsBulkBar({
  count,
  onClear,
  onStatusChange,
  onAssigneeChange,
  onDelete,
}: {
  count: number;
  onClear: () => void;
  onStatusChange: (status: TaskStatus) => void;
  onAssigneeChange: (memberId: string | null) => void;
  onDelete: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-border bg-brand/5 px-4 py-2.5 md:px-6">
      <Button variant="ghost" size="icon-sm" onClick={onClear} aria-label="選択解除">
        <X className="size-4" />
      </Button>
      <span className="text-sm font-medium">{count}件選択中</span>
      <div className="ml-2 flex items-center gap-2 text-sm text-muted-foreground">
        <span>ステータス変更:</span>
        <StatusPicker value="NOT_STARTED" onChange={onStatusChange} />
      </div>
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <span>担当変更:</span>
        <AssigneePicker value={null} onChange={onAssigneeChange} />
      </div>
      <Button
        variant="outline"
        size="sm"
        className="ml-auto text-destructive hover:text-destructive"
        onClick={onDelete}
      >
        <Trash2 /> 削除
      </Button>
    </div>
  );
}
