"use client";

import Link from "next/link";
import { format, parseISO } from "date-fns";
import { ja } from "date-fns/locale";
import { MoreHorizontal, Copy, Pencil, Trash2, Users } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ProgressBar } from "@/components/domain/progress-picker";
import { HealthBadge } from "@/components/domain/health-badge";
import { MemberAvatar } from "@/components/domain/member-avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { PROJECT_STATUS_LABEL, type Project } from "@/lib/types";
import type { ProjectHealth } from "@/lib/wbs-utils";
import { cn } from "@/lib/utils";

interface ProjectCardProps {
  project: Project;
  progress: number;
  taskCount: number;
  health: ProjectHealth;
  onEdit: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
}

export function ProjectCard({ project, progress, taskCount, health, onEdit, onDuplicate, onDelete }: ProjectCardProps) {
  return (
    <Card className="group relative gap-3 p-0 transition-shadow hover:shadow-md">
      <div className="h-1.5 rounded-t-xl" style={{ backgroundColor: project.color }} />
      <div className="px-5 pt-3">
        <div className="flex items-start justify-between gap-2">
          <Link href={`/projects/${project.id}`} className="min-w-0 flex-1">
            <p className="truncate font-semibold hover:underline">{project.name}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">{project.code}</p>
          </Link>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon-sm" className="opacity-0 group-hover:opacity-100 data-[state=open]:opacity-100">
                <MoreHorizontal className="size-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onSelect={onEdit}><Pencil /> 編集</DropdownMenuItem>
              <DropdownMenuItem onSelect={onDuplicate}><Copy /> 複製</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive" onSelect={onDelete}><Trash2 /> 削除</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">
          {project.description || "説明はありません"}
        </p>
      </div>

      <div className="space-y-3 px-5 pb-5">
        <div className="flex items-center gap-2">
          <Badge variant="outline">{PROJECT_STATUS_LABEL[project.status]}</Badge>
          <HealthBadge health={health} />
        </div>
        <ProgressBar value={progress} className="w-full" />
        <div className="flex items-center justify-between">
          <div className="flex -space-x-1.5">
            {project.memberIds.slice(0, 4).map((id) => (
              <div key={id} className="rounded-full ring-2 ring-card">
                <MemberAvatar memberId={id} size="xs" />
              </div>
            ))}
            {project.memberIds.length === 0 && (
              <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                <Users className="size-3.5" /> 未アサイン
              </span>
            )}
          </div>
          <span className="text-xs text-muted-foreground">タスク {taskCount}件</span>
        </div>
        <p className="text-xs text-muted-foreground">
          {format(parseISO(project.startDate), "yyyy/M/d", { locale: ja })} 〜{" "}
          {format(parseISO(project.endDate), "yyyy/M/d", { locale: ja })}
        </p>
      </div>
    </Card>
  );
}

export function ProjectListRow({ project, progress, taskCount, health, onEdit, onDuplicate, onDelete }: ProjectCardProps) {
  return (
    <div className={cn("group flex items-center gap-4 rounded-xl border border-border bg-card px-4 py-3 shadow-soft")}>
      <span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: project.color }} />
      <Link href={`/projects/${project.id}`} className="min-w-0 flex-1">
        <p className="truncate font-medium hover:underline">{project.name}</p>
        <p className="text-xs text-muted-foreground">{project.code}</p>
      </Link>
      <Badge variant="outline" className="hidden sm:inline-flex">{PROJECT_STATUS_LABEL[project.status]}</Badge>
      <HealthBadge health={health} className="hidden md:inline-flex" />
      <ProgressBar value={progress} className="hidden w-32 sm:flex" />
      <span className="hidden w-20 shrink-0 text-xs text-muted-foreground lg:inline">タスク {taskCount}件</span>
      <div className="flex -space-x-1.5">
        {project.memberIds.slice(0, 3).map((id) => (
          <div key={id} className="rounded-full ring-2 ring-card">
            <MemberAvatar memberId={id} size="xs" />
          </div>
        ))}
      </div>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon-sm">
            <MoreHorizontal className="size-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onSelect={onEdit}><Pencil /> 編集</DropdownMenuItem>
          <DropdownMenuItem onSelect={onDuplicate}><Copy /> 複製</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" onSelect={onDelete}><Trash2 /> 削除</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
