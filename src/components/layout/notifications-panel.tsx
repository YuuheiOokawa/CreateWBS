"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { format, parseISO } from "date-fns";
import { ja } from "date-fns/locale";
import { Bell, AlertCircle, CalendarClock, MessageSquare, Inbox } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import { IssueTypeBadge } from "@/components/domain/issue-type-badge";
import { useAppStore } from "@/store/app-store";
import { isOverdue, isDueThisWeek } from "@/lib/wbs-utils";
import { isIssueOverdue } from "@/lib/issue-utils";
import { cn } from "@/lib/utils";

export function NotificationsPanel() {
  const [open, setOpen] = React.useState(false);
  const router = useRouter();
  const tasks = useAppStore((s) => s.tasks);
  const comments = useAppStore((s) => s.comments);
  const members = useAppStore((s) => s.members);
  const issues = useAppStore((s) => s.issues);

  const taskList = React.useMemo(() => Object.values(tasks), [tasks]);
  const overdueTasks = React.useMemo(
    () => taskList.filter(isOverdue).sort((a, b) => (a.plannedEnd ?? "").localeCompare(b.plannedEnd ?? "")).slice(0, 6),
    [taskList]
  );
  const dueThisWeekTasks = React.useMemo(
    () => taskList.filter((t) => isDueThisWeek(t) && !isOverdue(t)).slice(0, 6),
    [taskList]
  );
  const overdueIssues = React.useMemo(
    () => Object.values(issues).filter(isIssueOverdue).sort((a, b) => (a.dueDate ?? "").localeCompare(b.dueDate ?? "")).slice(0, 6),
    [issues]
  );
  const recentComments = React.useMemo(
    () => Object.values(comments).sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5),
    [comments]
  );

  const badgeCount = overdueTasks.length + overdueIssues.length;

  const goToTask = (projectId: string, taskId: string) => {
    setOpen(false);
    router.push(`/projects/${projectId}?tab=wbs&task=${taskId}`);
  };

  const goToIssue = (projectId: string, issueId: string) => {
    setOpen(false);
    router.push(`/projects/${projectId}?tab=issues&issue=${issueId}`);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="通知" className="relative text-muted-foreground">
          <Bell className="size-4" />
          {badgeCount > 0 && (
            <span className="absolute right-1.5 top-1.5 flex size-2 rounded-full bg-destructive ring-2 ring-background" />
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-96 space-y-4 p-4">
        <p className="text-sm font-semibold">通知</p>

        <div className="space-y-1.5">
          <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <AlertCircle className="size-3.5 text-destructive" /> 期限超過 ({overdueTasks.length})
          </p>
          {overdueTasks.length === 0 ? (
            <p className="py-2 text-xs text-muted-foreground">期限超過タスクはありません</p>
          ) : (
            <ul className="space-y-0.5">
              {overdueTasks.map((t) => (
                <li key={t.id}>
                  <button
                    type="button"
                    onClick={() => goToTask(t.projectId, t.id)}
                    className="flex w-full items-center justify-between gap-2 rounded-md px-2 py-1.5 text-left text-sm hover:bg-accent"
                  >
                    <span className="min-w-0 flex-1 truncate">{t.name}</span>
                    {t.plannedEnd && (
                      <span className="shrink-0 text-xs text-destructive">
                        {format(parseISO(t.plannedEnd), "M/d", { locale: ja })}
                      </span>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <Separator />

        <div className="space-y-1.5">
          <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <Inbox className="size-3.5 text-destructive" /> 期限超過の課題 ({overdueIssues.length})
          </p>
          {overdueIssues.length === 0 ? (
            <p className="py-2 text-xs text-muted-foreground">期限超過の課題はありません</p>
          ) : (
            <ul className="space-y-0.5">
              {overdueIssues.map((i) => (
                <li key={i.id}>
                  <button
                    type="button"
                    onClick={() => goToIssue(i.projectId, i.id)}
                    className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm hover:bg-accent"
                  >
                    <IssueTypeBadge type={i.type} />
                    <span className="min-w-0 flex-1 truncate">{i.title}</span>
                    {i.dueDate && (
                      <span className="shrink-0 text-xs text-destructive">
                        {format(parseISO(i.dueDate), "M/d", { locale: ja })}
                      </span>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <Separator />

        <div className="space-y-1.5">
          <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <CalendarClock className="size-3.5 text-warning-foreground" /> 今週期限 ({dueThisWeekTasks.length})
          </p>
          {dueThisWeekTasks.length === 0 ? (
            <p className="py-2 text-xs text-muted-foreground">今週期限のタスクはありません</p>
          ) : (
            <ul className="space-y-0.5">
              {dueThisWeekTasks.map((t) => (
                <li key={t.id}>
                  <button
                    type="button"
                    onClick={() => goToTask(t.projectId, t.id)}
                    className="flex w-full items-center justify-between gap-2 rounded-md px-2 py-1.5 text-left text-sm hover:bg-accent"
                  >
                    <span className="min-w-0 flex-1 truncate">{t.name}</span>
                    {t.plannedEnd && (
                      <span className="shrink-0 text-xs text-muted-foreground">
                        {format(parseISO(t.plannedEnd), "M/d", { locale: ja })}
                      </span>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <Separator />

        <div className="space-y-1.5">
          <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <MessageSquare className="size-3.5" /> 最近のコメント
          </p>
          {recentComments.length === 0 ? (
            <p className="py-2 text-xs text-muted-foreground">コメントはまだありません</p>
          ) : (
            <ul className="space-y-0.5">
              {recentComments.map((c) => {
                const task = c.taskId ? tasks[c.taskId] : undefined;
                const author = members[c.authorId];
                if (!task) return null;
                return (
                  <li key={c.id}>
                    <button
                      type="button"
                      onClick={() => goToTask(task.projectId, task.id)}
                      className="block w-full rounded-md px-2 py-1.5 text-left hover:bg-accent"
                    >
                      <p className="text-xs">
                        <span className="font-medium">{author?.displayName ?? "不明"}</span>
                        <span className="text-muted-foreground"> が {task.name} にコメント</span>
                      </p>
                      <p className={cn("truncate text-xs text-muted-foreground")}>{c.content}</p>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
