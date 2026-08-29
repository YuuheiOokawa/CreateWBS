"use client";

import Link from "next/link";
import { format, parseISO } from "date-fns";
import { ja } from "date-fns/locale";
import { ListChecks } from "lucide-react";

import { EmptyState } from "@/components/empty-state";
import { StatusBadge } from "@/components/domain/status-badge";
import { PriorityBadge } from "@/components/domain/priority-badge";
import { ProgressBar } from "@/components/domain/progress-picker";
import { OverdueTag } from "@/components/domain/overdue-tag";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useAppStore } from "@/store/app-store";
import { isOverdue } from "@/lib/wbs-utils";
import { STATUS_LABEL, type TaskStatus } from "@/lib/types";

const CURRENT_MEMBER_ID = "m1";

export default function MyTasksPage() {
  const hydrated = useAppStore((s) => s.hydrated);
  const tasks = useAppStore((s) => s.tasks);
  const projects = useAppStore((s) => s.projects);

  if (!hydrated) {
    return (
      <div className="space-y-3 p-4 md:p-6">
        {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-20" />)}
      </div>
    );
  }

  const myTasks = Object.values(tasks)
    .filter((t) => t.assigneeId === CURRENT_MEMBER_ID && t.status !== "DONE")
    .sort((a, b) => {
      if (isOverdue(a) !== isOverdue(b)) return isOverdue(a) ? -1 : 1;
      return (a.plannedEnd ?? "").localeCompare(b.plannedEnd ?? "");
    });

  const groups: Record<TaskStatus, typeof myTasks> = {
    NOT_STARTED: [],
    IN_PROGRESS: [],
    IN_REVIEW: [],
    ON_HOLD: [],
    DONE: [],
  };
  for (const t of myTasks) groups[t.status].push(t);

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">マイタスク</h1>
        <p className="mt-0.5 text-sm text-muted-foreground">自分に割り当てられた未完了タスク一覧</p>
      </div>

      {myTasks.length === 0 ? (
        <EmptyState icon={ListChecks} title="未完了タスクはありません" description="すべてのタスクが完了しています。お疲れさまでした。" />
      ) : (
        (["NOT_STARTED", "IN_PROGRESS", "IN_REVIEW", "ON_HOLD"] as TaskStatus[])
          .filter((s) => groups[s].length > 0)
          .map((s) => (
            <div key={s} className="space-y-2">
              <h2 className="text-sm font-semibold text-muted-foreground">
                {STATUS_LABEL[s]} ({groups[s].length})
              </h2>
              <div className="space-y-2">
                {groups[s].map((t) => {
                  const project = projects[t.projectId];
                  return (
                    <Link key={t.id} href={`/projects/${t.projectId}?tab=wbs&task=${t.id}`}>
                      <Card className="gap-2 p-4 transition-shadow hover:shadow-md">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium">{t.name}</p>
                            <p className="mt-0.5 truncate text-xs text-muted-foreground">
                              {project?.name} ・ {t.wbsNumber}
                            </p>
                          </div>
                          <PriorityBadge priority={t.priority} />
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <StatusBadge status={t.status} />
                          {isOverdue(t) && <OverdueTag />}
                          {t.plannedEnd && (
                            <span className="text-xs text-muted-foreground">
                              〜{format(parseISO(t.plannedEnd), "M/d(E)", { locale: ja })}
                            </span>
                          )}
                        </div>
                        <ProgressBar value={t.progress} />
                      </Card>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))
      )}
    </div>
  );
}
