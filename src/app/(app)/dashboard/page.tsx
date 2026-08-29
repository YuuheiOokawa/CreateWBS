"use client";

import { FolderKanban, ListTodo, AlertTriangle, CalendarClock } from "lucide-react";
import { SummaryCard } from "@/components/domain/summary-card";
import { ProjectProgressCard } from "@/components/dashboard/project-progress-card";
import { TodayTasksList } from "@/components/dashboard/today-tasks-list";
import { RecentProjectsList } from "@/components/dashboard/recent-projects-list";
import { useDashboardData } from "@/hooks/use-dashboard-data";
import { Skeleton } from "@/components/ui/skeleton";
import { useAppStore } from "@/store/app-store";

function greeting() {
  const h = new Date().getHours();
  if (h < 5) return "こんばんは";
  if (h < 11) return "おはようございます";
  if (h < 18) return "こんにちは";
  return "お疲れさまです";
}

export default function DashboardPage() {
  const hydrated = useAppStore((s) => s.hydrated);
  const data = useDashboardData();

  if (!hydrated) {
    return (
      <div className="space-y-6 p-4 md:p-6">
        <Skeleton className="h-16 w-full max-w-md" />
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight md:text-2xl">
          {greeting()}
        </h1>
        <p className="mt-0.5 text-sm text-muted-foreground">
          今日もプロジェクトを進めましょう
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <SummaryCard label="進行中プロジェクト" value={data.activeProjectCount} icon={FolderKanban} />
        <SummaryCard label="未完了タスク" value={data.incompleteTaskCount} icon={ListTodo} />
        <SummaryCard
          label="期限超過"
          value={data.overdueTaskCount}
          icon={AlertTriangle}
          tone={data.overdueTaskCount > 0 ? "danger" : "default"}
        />
        <SummaryCard label="今週期限" value={data.dueThisWeekCount} icon={CalendarClock} tone="warning" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-3 lg:col-span-2">
          <h2 className="text-sm font-semibold text-muted-foreground">プロジェクト進捗</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {data.projectProgress.map((pp) => (
              <ProjectProgressCard
                key={pp.project.id}
                project={pp.project}
                progress={pp.progress}
                taskCount={pp.taskCount}
                overdueCount={pp.overdueCount}
                health={pp.health}
              />
            ))}
          </div>
        </div>
        <div className="space-y-6">
          <TodayTasksList tasks={data.todayTasks} />
          <RecentProjectsList projects={data.recentProjects} />
        </div>
      </div>
    </div>
  );
}
