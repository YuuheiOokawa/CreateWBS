"use client";

import Link from "next/link";
import { format, parseISO } from "date-fns";
import { ja } from "date-fns/locale";
import { ArrowLeft, Pencil } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { HealthBadge } from "@/components/domain/health-badge";
import { ProgressBar } from "@/components/domain/progress-picker";
import { PROJECT_STATUS_LABEL, type Project } from "@/lib/types";
import type { ProjectHealth } from "@/lib/wbs-utils";

export function ProjectHeader({
  project,
  progress,
  health,
  onEdit,
}: {
  project: Project;
  progress: number;
  health: ProjectHealth;
  onEdit: () => void;
}) {
  return (
    <div className="border-b border-border bg-card px-4 py-4 md:px-6">
      <Link href="/projects" className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-3.5" /> プロジェクト一覧
      </Link>
      <div className="mt-2 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="size-3 shrink-0 rounded-full" style={{ backgroundColor: project.color }} />
            <h1 className="truncate text-lg font-semibold tracking-tight md:text-xl">{project.name}</h1>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">{project.description}</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <Badge variant="outline">{project.code}</Badge>
            <Badge variant="outline">{PROJECT_STATUS_LABEL[project.status]}</Badge>
            <HealthBadge health={health} />
            <span className="text-xs text-muted-foreground">
              {format(parseISO(project.startDate), "yyyy/M/d", { locale: ja })} 〜{" "}
              {format(parseISO(project.endDate), "yyyy/M/d", { locale: ja })}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <ProgressBar value={progress} className="w-28" />
          <Button variant="outline" size="sm" onClick={onEdit}>
            <Pencil /> 編集
          </Button>
        </div>
      </div>
    </div>
  );
}
