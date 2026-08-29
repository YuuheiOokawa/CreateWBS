"use client";

import Link from "next/link";
import { AlertCircle } from "lucide-react";
import { Card } from "@/components/ui/card";
import { ProgressBar } from "@/components/domain/progress-picker";
import { HealthBadge } from "@/components/domain/health-badge";
import { PROJECT_STATUS_LABEL, type Project } from "@/lib/types";
import type { ProjectHealth } from "@/lib/wbs-utils";

export function ProjectProgressCard({
  project,
  progress,
  taskCount,
  overdueCount,
  health,
}: {
  project: Project;
  progress: number;
  taskCount: number;
  overdueCount: number;
  health: ProjectHealth;
}) {
  return (
    <Link href={`/projects/${project.id}`}>
      <Card className="gap-3 p-0 transition-shadow hover:shadow-md">
        <div className="flex items-start justify-between gap-2 px-5 pt-5">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span
                className="size-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: project.color }}
              />
              <p className="truncate font-medium">{project.name}</p>
            </div>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {project.code} ・ {PROJECT_STATUS_LABEL[project.status]}
            </p>
          </div>
          <HealthBadge health={health} />
        </div>
        <div className="space-y-2 px-5 pb-5">
          <ProgressBar value={progress} className="w-full" />
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>タスク {taskCount}件</span>
            {overdueCount > 0 ? (
              <span className="inline-flex items-center gap-1 text-destructive">
                <AlertCircle className="size-3" />
                期限超過 {overdueCount}件
              </span>
            ) : (
              <span>期限超過なし</span>
            )}
          </div>
        </div>
      </Card>
    </Link>
  );
}
