"use client";

import * as React from "react";
import { format, parseISO } from "date-fns";
import { ja } from "date-fns/locale";
import { Send, Trash2, Pencil } from "lucide-react";
import { toast } from "sonner";

import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { IssueStatusPicker } from "@/components/domain/issue-status-badge";
import { IssueTypePicker } from "@/components/domain/issue-type-badge";
import { PriorityPicker } from "@/components/domain/priority-badge";
import { AssigneePicker, MemberAvatar } from "@/components/domain/member-avatar";
import { DatePicker } from "@/components/ui/date-picker";
import { OverdueTag } from "@/components/domain/overdue-tag";
import { useAppStore } from "@/store/app-store";
import { isIssueOverdue } from "@/lib/issue-utils";
import { useIsMobile } from "@/hooks/use-media-query";
import { IssueFormDialog } from "./issue-form-dialog";

function toDate(v: string | null) {
  return v ? parseISO(v) : null;
}
function toIso(d: Date | null) {
  return d ? format(d, "yyyy-MM-dd") : null;
}

export function IssueDetailSheet({
  issueId,
  onOpenChange,
}: {
  issueId: string | null;
  onOpenChange: (open: boolean) => void;
}) {
  const isMobile = useIsMobile();
  const issue = useAppStore((s) => (issueId ? s.issues[issueId] : undefined));
  const members = useAppStore((s) => s.members);
  const comments = useAppStore((s) => s.comments);
  const tasks = useAppStore((s) => s.tasks);
  const updateIssue = useAppStore((s) => s.updateIssue);
  const deleteIssue = useAppStore((s) => s.deleteIssue);
  const restoreIssue = useAppStore((s) => s.restoreIssue);
  const addIssueComment = useAppStore((s) => s.addIssueComment);

  const [descDraft, setDescDraft] = React.useState("");
  const [commentDraft, setCommentDraft] = React.useState("");
  const [editOpen, setEditOpen] = React.useState(false);
  const [lastIssueId, setLastIssueId] = React.useState<string | null>(null);

  if (issue && issue.id !== lastIssueId) {
    setLastIssueId(issue.id);
    setDescDraft(issue.description);
  }

  if (!issue) return null;

  const issueComments = Object.values(comments)
    .filter((c) => c.issueId === issue.id)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const relatedTask = issue.relatedTaskId ? tasks[issue.relatedTaskId] : null;

  const handleDelete = () => {
    const removed = deleteIssue(issue.id);
    onOpenChange(false);
    if (!removed) return;
    toast.success("課題を削除しました", {
      action: { label: "元に戻す", onClick: () => restoreIssue(removed) },
    });
  };

  return (
    <>
      <Sheet open={!!issueId} onOpenChange={onOpenChange}>
        <SheetContent side={isMobile ? "bottom" : "right"} className={isMobile ? "max-h-[92vh]" : ""}>
          <SheetHeader className="border-b pb-4">
            <div className="flex items-center gap-2 pr-6 text-xs text-muted-foreground">
              {isIssueOverdue(issue) && <OverdueTag />}
            </div>
            <SheetTitle className="text-lg font-semibold">{issue.title}</SheetTitle>
          </SheetHeader>

          <ScrollArea className="flex-1 px-5">
            <div className="space-y-5 pb-6">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">種別</Label>
                  <div><IssueTypePicker value={issue.type} onChange={(v) => updateIssue(issue.id, { type: v })} /></div>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">ステータス</Label>
                  <div><IssueStatusPicker value={issue.status} onChange={(v) => updateIssue(issue.id, { status: v })} /></div>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">優先度</Label>
                  <div><PriorityPicker value={issue.priority} onChange={(v) => updateIssue(issue.id, { priority: v })} /></div>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">期限</Label>
                  <DatePicker value={toDate(issue.dueDate)} onChange={(d) => updateIssue(issue.id, { dueDate: toIso(d) })} />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">依頼者・報告者</Label>
                  <div className="flex items-center gap-2">
                    <AssigneePicker value={issue.reporterId} onChange={(v) => updateIssue(issue.id, { reporterId: v })} />
                    <span className="text-sm">{issue.reporterId ? members[issue.reporterId]?.displayName : "未設定"}</span>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">担当者</Label>
                  <div className="flex items-center gap-2">
                    <AssigneePicker value={issue.assigneeId} onChange={(v) => updateIssue(issue.id, { assigneeId: v })} />
                    <span className="text-sm">{issue.assigneeId ? members[issue.assigneeId]?.displayName : "未割当"}</span>
                  </div>
                </div>
              </div>

              {relatedTask && (
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">関連タスク</Label>
                  <p className="text-sm">{relatedTask.wbsNumber} {relatedTask.name}</p>
                </div>
              )}

              <Separator />

              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">説明</Label>
                <Textarea
                  value={descDraft}
                  onChange={(e) => setDescDraft(e.target.value)}
                  onBlur={() => updateIssue(issue.id, { description: descDraft })}
                  rows={4}
                  placeholder="詳細・再現手順・要望内容など"
                />
              </div>

              <Separator />

              <div className="space-y-3">
                <Label className="text-xs text-muted-foreground">コメント ({issueComments.length})</Label>
                <div className="space-y-3">
                  {issueComments.map((c) => {
                    const author = members[c.authorId];
                    return (
                      <div key={c.id} className="flex gap-2.5">
                        <MemberAvatar memberId={c.authorId} size="xs" />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-baseline gap-2">
                            <span className="text-sm font-medium">{author?.displayName ?? "不明"}</span>
                            <span className="text-[11px] text-muted-foreground">
                              {format(parseISO(c.createdAt), "M/d HH:mm", { locale: ja })}
                            </span>
                          </div>
                          <p className="mt-0.5 text-sm text-foreground/90">{c.content}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="flex items-center gap-2">
                  <Input
                    value={commentDraft}
                    onChange={(e) => setCommentDraft(e.target.value)}
                    placeholder="コメントを入力..."
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && commentDraft.trim()) {
                        addIssueComment(issue.id, "m1", commentDraft.trim());
                        setCommentDraft("");
                      }
                    }}
                  />
                  <Button
                    size="icon"
                    disabled={!commentDraft.trim()}
                    onClick={() => {
                      addIssueComment(issue.id, "m1", commentDraft.trim());
                      setCommentDraft("");
                    }}
                  >
                    <Send className="size-4" />
                  </Button>
                </div>
              </div>

              <Separator />
              <p className="text-xs text-muted-foreground">
                作成: {format(parseISO(issue.createdAt), "yyyy/M/d HH:mm", { locale: ja })} ・ 更新: {format(parseISO(issue.updatedAt), "yyyy/M/d HH:mm", { locale: ja })}
              </p>
            </div>
          </ScrollArea>

          <div className="flex items-center justify-between gap-2 border-t px-5 py-3">
            <Button variant="outline" size="sm" onClick={() => setEditOpen(true)}>
              <Pencil /> 編集
            </Button>
            <Button variant="outline" size="sm" className="text-destructive hover:text-destructive" onClick={handleDelete}>
              <Trash2 /> 削除
            </Button>
          </div>
        </SheetContent>
      </Sheet>

      <IssueFormDialog projectId={issue.projectId} open={editOpen} onOpenChange={setEditOpen} issue={issue} />
    </>
  );
}
