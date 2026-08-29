"use client";

import * as React from "react";
import { format, parseISO } from "date-fns";
import { ja } from "date-fns/locale";
import { Send, Trash2, Copy, RotateCcw } from "lucide-react";
import { toast } from "sonner";

import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { StatusPicker } from "@/components/domain/status-picker";
import { PriorityPicker } from "@/components/domain/priority-badge";
import { AssigneePicker, MemberAvatar } from "@/components/domain/member-avatar";
import { ProgressPicker } from "@/components/domain/progress-picker";
import { DatePicker } from "@/components/ui/date-picker";
import { TagPicker, TagChip } from "@/components/domain/tag-pills";
import { DependencyPicker, DependencyChips } from "@/components/domain/dependency-picker";
import { OverdueTag } from "@/components/domain/overdue-tag";
import { useAppStore } from "@/store/app-store";
import { isOverdue } from "@/lib/wbs-utils";
import { useIsMobile } from "@/hooks/use-media-query";
import type { ProgressMode } from "@/lib/types";

function toDate(v: string | null): Date | null {
  return v ? parseISO(v) : null;
}
function toIso(d: Date | null): string | null {
  return d ? format(d, "yyyy-MM-dd") : null;
}

export function TaskDetailSheet({
  taskId,
  onOpenChange,
}: {
  taskId: string | null;
  onOpenChange: (open: boolean) => void;
}) {
  const isMobile = useIsMobile();
  const task = useAppStore((s) => (taskId ? s.tasks[taskId] : undefined));
  const members = useAppStore((s) => s.members);
  const comments = useAppStore((s) => s.comments);
  const updateTask = useAppStore((s) => s.updateTask);
  const deleteTask = useAppStore((s) => s.deleteTask);
  const restoreTasks = useAppStore((s) => s.restoreTasks);
  const duplicateTask = useAppStore((s) => s.duplicateTask);
  const addComment = useAppStore((s) => s.addComment);

  const [nameDraft, setNameDraft] = React.useState("");
  const [descDraft, setDescDraft] = React.useState("");
  const [notesDraft, setNotesDraft] = React.useState("");
  const [commentDraft, setCommentDraft] = React.useState("");

  const [lastTaskId, setLastTaskId] = React.useState<string | null>(null);
  if (task && task.id !== lastTaskId) {
    setLastTaskId(task.id);
    setNameDraft(task.name);
    setDescDraft(task.description ?? "");
    setNotesDraft(task.notes ?? "");
  }

  if (!task) return null;

  const taskComments = Object.values(comments)
    .filter((c) => c.taskId === task.id)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));

  const handleDelete = () => {
    const removed = deleteTask(task.id);
    onOpenChange(false);
    toast.success("タスクを削除しました", {
      action: { label: "元に戻す", onClick: () => restoreTasks(removed) },
      icon: <RotateCcw className="size-4" />,
    });
  };

  return (
    <Sheet open={!!taskId} onOpenChange={onOpenChange}>
      <SheetContent side={isMobile ? "bottom" : "right"} className={isMobile ? "max-h-[92vh]" : ""}>
        <SheetHeader className="border-b pb-4">
          <div className="flex items-center gap-2 pr-6 text-xs text-muted-foreground">
            <span>{task.wbsNumber}</span>
            {isOverdue(task) && <OverdueTag />}
          </div>
          <Input
            value={nameDraft}
            onChange={(e) => setNameDraft(e.target.value)}
            onBlur={() => nameDraft.trim() && updateTask(task.id, { name: nameDraft.trim() })}
            className="border-none px-0 text-lg font-semibold shadow-none focus-visible:ring-0"
            aria-label="タスク名"
          />
          <SheetTitle className="sr-only">タスク詳細</SheetTitle>
        </SheetHeader>

        <ScrollArea className="flex-1 px-5">
          <div className="space-y-5 pb-6">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">ステータス</Label>
                <div><StatusPicker value={task.status} onChange={(v) => updateTask(task.id, { status: v })} /></div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">優先度</Label>
                <div><PriorityPicker value={task.priority} onChange={(v) => updateTask(task.id, { priority: v })} /></div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">担当者</Label>
                <div className="flex items-center gap-2">
                  <AssigneePicker value={task.assigneeId} onChange={(v) => updateTask(task.id, { assigneeId: v })} />
                  <span className="text-sm">{task.assigneeId ? members[task.assigneeId]?.displayName : "未割当"}</span>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">進捗率</Label>
                <ProgressPicker
                  value={task.progress}
                  disabled={task.progressMode === "AUTO_FROM_CHILDREN"}
                  onChange={(v) => updateTask(task.id, { progress: v })}
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs text-muted-foreground">
              <input
                type="checkbox"
                checked={task.progressMode === "AUTO_FROM_CHILDREN"}
                onChange={(e) =>
                  updateTask(task.id, {
                    progressMode: (e.target.checked ? "AUTO_FROM_CHILDREN" : "MANUAL") as ProgressMode,
                  })
                }
              />
              子タスクの進捗から自動計算する
            </label>

            <Separator />

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">開始予定日</Label>
                <DatePicker value={toDate(task.plannedStart)} onChange={(d) => updateTask(task.id, { plannedStart: toIso(d) })} />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">終了予定日</Label>
                <DatePicker value={toDate(task.plannedEnd)} onChange={(d) => updateTask(task.id, { plannedEnd: toIso(d) })} />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">開始実績日</Label>
                <DatePicker value={toDate(task.actualStart)} onChange={(d) => updateTask(task.id, { actualStart: toIso(d) })} />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">終了実績日</Label>
                <DatePicker value={toDate(task.actualEnd)} onChange={(d) => updateTask(task.id, { actualEnd: toIso(d) })} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">見積工数(h)</Label>
                <Input
                  type="number"
                  value={task.estimatedHours ?? ""}
                  onChange={(e) => updateTask(task.id, { estimatedHours: e.target.value === "" ? null : Number(e.target.value) })}
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">実績工数(h)</Label>
                <Input
                  type="number"
                  value={task.actualHours ?? ""}
                  onChange={(e) => updateTask(task.id, { actualHours: e.target.value === "" ? null : Number(e.target.value) })}
                />
              </div>
            </div>

            <Separator />

            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">説明</Label>
              <Textarea
                value={descDraft}
                onChange={(e) => setDescDraft(e.target.value)}
                onBlur={() => updateTask(task.id, { description: descDraft })}
                rows={3}
                placeholder="タスクの説明を入力"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">タグ</Label>
              <div className="flex flex-wrap items-center gap-1.5">
                {task.tagIds.map((id) => (
                  <TagChip key={id} id={id} onRemove={() => updateTask(task.id, { tagIds: task.tagIds.filter((t) => t !== id) })} />
                ))}
                <TagPicker value={task.tagIds} onChange={(v) => updateTask(task.id, { tagIds: v })} />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">依存タスク</Label>
              <DependencyChips
                dependsOn={task.dependsOn}
                onRemove={(id) => updateTask(task.id, { dependsOn: task.dependsOn.filter((d) => d !== id) })}
              />
              <DependencyPicker task={task} onChange={(v) => updateTask(task.id, { dependsOn: v })} />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">メモ</Label>
              <Textarea
                value={notesDraft}
                onChange={(e) => setNotesDraft(e.target.value)}
                onBlur={() => updateTask(task.id, { notes: notesDraft })}
                rows={2}
                placeholder="メモを入力"
              />
            </div>

            <Separator />

            <div className="space-y-3">
              <Label className="text-xs text-muted-foreground">コメント ({taskComments.length})</Label>
              <div className="space-y-3">
                {taskComments.map((c) => {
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
                      addComment(task.id, "m1", commentDraft.trim());
                      setCommentDraft("");
                    }
                  }}
                />
                <Button
                  size="icon"
                  disabled={!commentDraft.trim()}
                  onClick={() => {
                    addComment(task.id, "m1", commentDraft.trim());
                    setCommentDraft("");
                  }}
                >
                  <Send className="size-4" />
                </Button>
              </div>
            </div>

            <Separator />
            <p className="text-xs text-muted-foreground">
              作成: {format(parseISO(task.createdAt), "yyyy/M/d HH:mm", { locale: ja })} ・ 更新: {format(parseISO(task.updatedAt), "yyyy/M/d HH:mm", { locale: ja })}
            </p>
          </div>
        </ScrollArea>

        <div className="flex items-center justify-between gap-2 border-t px-5 py-3">
          <Button variant="outline" size="sm" onClick={() => duplicateTask(task.id)}>
            <Copy /> 複製
          </Button>
          <Button variant="outline" size="sm" className="text-destructive hover:text-destructive" onClick={handleDelete}>
            <Trash2 /> 削除
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
