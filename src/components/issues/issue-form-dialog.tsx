"use client";

import * as React from "react";
import { toast } from "sonner";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AssigneePicker } from "@/components/domain/member-avatar";
import { DatePicker } from "@/components/ui/date-picker";
import { useAppStore, useProjectTasks } from "@/store/app-store";
import { ISSUE_TYPE_LABEL, type Issue, type IssueType } from "@/lib/types";
import { ISSUE_TYPE_SET } from "@/store/app-store";
import { format, parseISO } from "date-fns";

function toDate(v: string | null) {
  return v ? parseISO(v) : null;
}
function toIso(d: Date | null) {
  return d ? format(d, "yyyy-MM-dd") : null;
}

export function IssueFormDialog({
  projectId,
  open,
  onOpenChange,
  issue,
}: {
  projectId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  issue?: Issue;
}) {
  const addIssue = useAppStore((s) => s.addIssue);
  const updateIssue = useAppStore((s) => s.updateIssue);
  const members = useAppStore((s) => s.members);
  const tasks = useProjectTasks(projectId);

  const [title, setTitle] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [type, setType] = React.useState<IssueType>("REQUEST");
  const [reporterId, setReporterId] = React.useState<string | null>(null);
  const [assigneeId, setAssigneeId] = React.useState<string | null>(null);
  const [dueDate, setDueDate] = React.useState<Date | null>(null);
  const [relatedTaskId, setRelatedTaskId] = React.useState<string | null>(null);

  const [prevOpen, setPrevOpen] = React.useState(open);
  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) {
      setTitle(issue?.title ?? "");
      setDescription(issue?.description ?? "");
      setType(issue?.type ?? "REQUEST");
      setReporterId(issue?.reporterId ?? null);
      setAssigneeId(issue?.assigneeId ?? null);
      setDueDate(toDate(issue?.dueDate ?? null));
      setRelatedTaskId(issue?.relatedTaskId ?? null);
    }
  }

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const payload = {
      title: title.trim(),
      description,
      type,
      reporterId,
      assigneeId,
      dueDate: toIso(dueDate),
      relatedTaskId,
    };
    try {
      if (issue) {
        updateIssue(issue.id, payload);
        toast.success("課題を更新しました");
      } else {
        addIssue(projectId, payload);
        toast.success("課題を作成しました");
      }
      onOpenChange(false);
    } catch {
      toast.error("保存に失敗しました。もう一度お試しください。");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{issue ? "課題を編集" : "課題を作成"}</DialogTitle>
          <DialogDescription>依頼・不具合・レビュー指摘などをまとめて管理します。</DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>種別</Label>
              <Select value={type} onValueChange={(v) => setType(v as IssueType)}>
                <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {ISSUE_TYPE_SET.map((t) => (
                    <SelectItem key={t} value={t}>{ISSUE_TYPE_LABEL[t]}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="issue-due">期限</Label>
              <DatePicker value={dueDate} onChange={setDueDate} placeholder="期限を設定" />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="issue-title">タイトル</Label>
            <Input id="issue-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="例: ログイン画面の不具合" autoFocus />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="issue-desc">説明</Label>
            <Textarea id="issue-desc" value={description} onChange={(e) => setDescription(e.target.value)} rows={3} placeholder="詳細・再現手順・要望内容など" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>依頼者・報告者</Label>
              <div className="flex items-center gap-2">
                <AssigneePicker value={reporterId} onChange={setReporterId} />
                <span className="truncate text-sm">
                  {reporterId ? members[reporterId]?.displayName : "未設定"}
                </span>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>担当者</Label>
              <div className="flex items-center gap-2">
                <AssigneePicker value={assigneeId} onChange={setAssigneeId} />
                <span className="truncate text-sm">
                  {assigneeId ? members[assigneeId]?.displayName : "未割当"}
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>関連タスク(任意)</Label>
            <Select
              value={relatedTaskId ?? "__none__"}
              onValueChange={(v) => setRelatedTaskId(v === "__none__" ? null : v)}
            >
              <SelectTrigger className="w-full"><SelectValue placeholder="関連タスクを選択" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="__none__">なし</SelectItem>
                {tasks.map((t) => (
                  <SelectItem key={t.id} value={t.id}>{t.wbsNumber} {t.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>キャンセル</Button>
            <Button type="submit" disabled={!title.trim()}>{issue ? "更新する" : "作成する"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
