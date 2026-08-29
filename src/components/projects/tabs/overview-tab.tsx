"use client";

import * as React from "react";
import { format, parseISO } from "date-fns";
import { ja } from "date-fns/locale";
import { Diamond, TrendingDown, Plus, Pencil, Trash2, MoreHorizontal } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SummaryCard } from "@/components/domain/summary-card";
import { MemberAvatar } from "@/components/domain/member-avatar";
import { StatusBadge } from "@/components/domain/status-badge";
import { OverdueTag } from "@/components/domain/overdue-tag";
import { MilestoneDialog } from "@/components/projects/milestone-dialog";
import { ListTodo, AlertTriangle, CalendarClock, Percent } from "lucide-react";
import { isOverdue, isDueThisWeek, estimateScheduleSlip } from "@/lib/wbs-utils";
import { useAppStore } from "@/store/app-store";
import type { Milestone, Project, Task } from "@/lib/types";
import { cn } from "@/lib/utils";

export function OverviewTab({
  project,
  tasks,
  milestones,
}: {
  project: Project;
  tasks: Task[];
  milestones: Milestone[];
}) {
  const updateMilestone = useAppStore((s) => s.updateMilestone);
  const deleteMilestone = useAppStore((s) => s.deleteMilestone);
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editingMilestone, setEditingMilestone] = React.useState<Milestone | undefined>();

  const incomplete = tasks.filter((t) => t.status !== "DONE").length;
  const overdue = tasks.filter(isOverdue).length;
  const dueThisWeek = tasks.filter(isDueThisWeek).length;
  const progress = tasks.length
    ? Math.round(tasks.reduce((s, t) => s + t.progress, 0) / tasks.length)
    : 0;
  const slip = estimateScheduleSlip(tasks);

  const recentTasks = [...tasks]
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, 6);

  const sortedMilestones = [...milestones].sort((a, b) => a.date.localeCompare(b.date));

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <SummaryCard label="未完了タスク" value={incomplete} icon={ListTodo} />
        <SummaryCard label="期限超過" value={overdue} icon={AlertTriangle} tone={overdue > 0 ? "danger" : "default"} />
        <SummaryCard label="今週期限" value={dueThisWeek} icon={CalendarClock} tone="warning" />
        <SummaryCard label="全体進捗率" value={progress} suffix="%" icon={Percent} />
      </div>

      {slip > 0 && (
        <Card className="border-warning/40 bg-warning/10 p-4">
          <div className="flex items-start gap-3">
            <TrendingDown className="mt-0.5 size-5 shrink-0 text-warning-foreground" />
            <div>
              <p className="text-sm font-medium">進捗予測</p>
              <p className="text-sm text-muted-foreground">
                現状の進捗ペースでは、予定より約{slip}日遅れる可能性があります。
              </p>
            </div>
          </div>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-0">
          <CardHeader className="flex-row items-center justify-between pb-0 space-y-0">
            <CardTitle className="text-base">マイルストーン</CardTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setEditingMilestone(undefined);
                setDialogOpen(true);
              }}
            >
              <Plus /> 追加
            </Button>
          </CardHeader>
          <CardContent className="pt-3">
            {sortedMilestones.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">マイルストーンはまだありません</p>
            ) : (
              <ul className="space-y-1">
                {sortedMilestones.map((m) => (
                  <li key={m.id} className="group flex items-center gap-3 rounded-md px-1 py-1.5 hover:bg-accent/50">
                    <button
                      type="button"
                      onClick={() => updateMilestone(m.id, { achieved: !m.achieved })}
                      title="達成済みを切り替え"
                    >
                      <Diamond className={cn("size-3.5 shrink-0", m.achieved ? "fill-success text-success" : "fill-muted-foreground/30 text-muted-foreground/50")} />
                    </button>
                    <div className="min-w-0 flex-1">
                      <p className={cn("truncate text-sm font-medium", m.achieved && "text-muted-foreground line-through")}>{m.name}</p>
                    </div>
                    <span className="shrink-0 text-xs text-muted-foreground">
                      {format(parseISO(m.date), "M/d(E)", { locale: ja })}
                    </span>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon-sm" className="opacity-0 group-hover:opacity-100">
                          <MoreHorizontal className="size-3.5" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onSelect={() => {
                            setEditingMilestone(m);
                            setDialogOpen(true);
                          }}
                        >
                          <Pencil /> 編集
                        </DropdownMenuItem>
                        <DropdownMenuItem variant="destructive" onSelect={() => deleteMilestone(m.id)}>
                          <Trash2 /> 削除
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card className="p-0">
          <CardHeader className="pb-0">
            <CardTitle className="text-base">最近更新されたタスク</CardTitle>
          </CardHeader>
          <CardContent className="pt-3">
            {recentTasks.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">タスクがまだありません</p>
            ) : (
              <ul className="divide-y divide-border">
                {recentTasks.map((t) => (
                  <li key={t.id} className="flex items-center gap-3 py-2 first:pt-0 last:pb-0">
                    <MemberAvatar memberId={t.assigneeId} size="xs" />
                    <span className="min-w-0 flex-1 truncate text-sm">{t.name}</span>
                    {isOverdue(t) && <OverdueTag />}
                    <StatusBadge status={t.status} />
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      <MilestoneDialog
        projectId={project.id}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        milestone={editingMilestone}
      />
    </div>
  );
}
