"use client";

import { Link2, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useAppStore } from "@/store/app-store";
import { getDescendantIds } from "@/lib/wbs-utils";
import type { Task } from "@/lib/types";

export function DependencyPicker({
  task,
  onChange,
}: {
  task: Task;
  onChange: (dependsOn: string[]) => void;
}) {
  const tasks = useAppStore((s) => s.tasks);
  const projectTasks = Object.values(tasks)
    .filter((t) => t.projectId === task.projectId)
    .sort((a, b) => a.wbsNumber.localeCompare(b.wbsNumber, undefined, { numeric: true }));

  const descendantIds = new Set(getDescendantIds(task.id, projectTasks));
  const candidates = projectTasks.filter((t) => t.id !== task.id && !descendantIds.has(t.id));

  const toggle = (id: string) => {
    onChange(
      task.dependsOn.includes(id)
        ? task.dependsOn.filter((v) => v !== id)
        : [...task.dependsOn, id]
    );
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className="h-7 gap-1 text-xs">
          <Link2 className="size-3.5" /> 依存タスク
          {task.dependsOn.length > 0 && (
            <Badge variant="secondary" className="ml-1">{task.dependsOn.length}</Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-72" align="start">
        <div className="max-h-64 space-y-0.5 overflow-y-auto">
          {candidates.length === 0 && (
            <p className="py-3 text-center text-xs text-muted-foreground">選択できるタスクがありません</p>
          )}
          {candidates.map((t) => (
            <label key={t.id} className="flex cursor-pointer items-center gap-2 rounded-md px-1.5 py-1.5 text-sm hover:bg-accent">
              <Checkbox checked={task.dependsOn.includes(t.id)} onCheckedChange={() => toggle(t.id)} />
              <span className="truncate">
                <span className="text-muted-foreground">{t.wbsNumber}</span> {t.name}
              </span>
            </label>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}

export function DependencyChips({ dependsOn, onRemove }: { dependsOn: string[]; onRemove: (id: string) => void }) {
  const tasks = useAppStore((s) => s.tasks);
  if (dependsOn.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-1.5">
      {dependsOn.map((id) => {
        const t = tasks[id];
        if (!t) return null;
        return (
          <Badge key={id} variant="secondary" className="gap-1">
            {t.wbsNumber} {t.name}
            <button type="button" onClick={() => onRemove(id)} className="hover:opacity-70">
              <X className="size-3" />
            </button>
          </Badge>
        );
      })}
    </div>
  );
}
