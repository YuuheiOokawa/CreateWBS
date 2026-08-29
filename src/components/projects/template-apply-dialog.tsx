"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { addDays, formatISO } from "date-fns";
import { toast } from "sonner";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAppStore } from "@/store/app-store";
import { PROJECT_COLORS } from "@/lib/types";
import type { ProjectTemplate } from "@/lib/templates";

export function TemplateApplyDialog({
  template,
  open,
  onOpenChange,
}: {
  template: ProjectTemplate | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const createProject = useAppStore((s) => s.createProject);
  const addTask = useAppStore((s) => s.addTask);
  const [name, setName] = React.useState("");
  const [startDate, setStartDate] = React.useState(new Date().toISOString().slice(0, 10));

  // Reset the form fields whenever the dialog transitions from closed to open,
  // adjusted during render (per React's "adjusting state on prop change" pattern)
  // rather than in an effect, to avoid an extra render pass.
  const [prevOpen, setPrevOpen] = React.useState(open);
  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open && template) {
      setName(template.id === "blank" ? "" : template.name);
      setStartDate(new Date().toISOString().slice(0, 10));
    }
  }

  if (!template) return null;

  const onSubmit = () => {
    if (!name.trim()) return;
    let cursor = new Date(startDate);
    let maxEnd = cursor;

    const projectId = createProject({
      name,
      startDate,
      endDate: startDate,
      color: PROJECT_COLORS[Math.floor(Math.random() * PROJECT_COLORS.length)],
      status: "PLANNING",
    });

    template.tasks.forEach((draft, idx) => {
      const start = cursor;
      const duration = draft.durationDays ?? 5;
      const end = addDays(start, Math.max(duration - 1, 0));
      addTask(projectId, {
        name: draft.name,
        plannedStart: formatISO(start, { representation: "date" }),
        plannedEnd: formatISO(end, { representation: "date" }),
        sortOrder: idx,
      });
      cursor = addDays(end, 1);
      if (end > maxEnd) maxEnd = end;
    });

    if (template.tasks.length > 0) {
      useAppStore.getState().updateProject(projectId, {
        endDate: formatISO(maxEnd, { representation: "date" }),
      });
    }

    toast.success("プロジェクトを作成しました");
    onOpenChange(false);
    router.push(`/projects/${projectId}`);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>「{template.name}」から作成</DialogTitle>
          <DialogDescription>
            プロジェクト名と開始日を入力してください。{template.tasks.length > 0 && `${template.tasks.length}件のタスクが自動生成されます。`}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="tmpl-name">プロジェクト名</Label>
            <Input id="tmpl-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="プロジェクト名を入力" autoFocus />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="tmpl-start">開始日</Label>
            <Input id="tmpl-start" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>キャンセル</Button>
          <Button onClick={onSubmit} disabled={!name.trim()}>作成する</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
