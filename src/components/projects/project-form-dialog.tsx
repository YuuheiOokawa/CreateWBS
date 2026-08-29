"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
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
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { MemberAvatar } from "@/components/domain/member-avatar";
import { useAppStore } from "@/store/app-store";
import { PROJECT_COLORS, PROJECT_STATUS_LABEL, type Project } from "@/lib/types";
import { PROJECT_STATUS_SET } from "@/store/app-store";
import { cn } from "@/lib/utils";

const schema = z
  .object({
    name: z.string().min(1, "プロジェクト名を入力してください").max(100),
    code: z.string().min(1, "プロジェクトコードを入力してください").max(30),
    description: z.string().max(500).optional(),
    startDate: z.string().min(1, "開始日を入力してください"),
    endDate: z.string().min(1, "終了予定日を入力してください"),
    status: z.enum(["PLANNING", "ACTIVE", "ON_HOLD", "COMPLETED", "ARCHIVED"]),
    color: z.string(),
    memberIds: z.array(z.string()),
  })
  .refine((v) => v.endDate >= v.startDate, {
    message: "終了予定日は開始日以降にしてください",
    path: ["endDate"],
  });

type FormValues = z.infer<typeof schema>;

export function ProjectFormDialog({
  open,
  onOpenChange,
  project,
  onCreated,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  project?: Project;
  onCreated?: (id: string) => void;
}) {
  const members = useAppStore((s) => s.members);
  const createProject = useAppStore((s) => s.createProject);
  const updateProject = useAppStore((s) => s.updateProject);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: project
      ? {
          name: project.name,
          code: project.code,
          description: project.description,
          startDate: project.startDate,
          endDate: project.endDate,
          status: project.status,
          color: project.color,
          memberIds: project.memberIds,
        }
      : {
          name: "",
          code: "",
          description: "",
          startDate: new Date().toISOString().slice(0, 10),
          endDate: new Date().toISOString().slice(0, 10),
          status: "PLANNING",
          color: PROJECT_COLORS[0],
          memberIds: [],
        },
  });

  React.useEffect(() => {
    if (open) {
      reset(
        project
          ? {
              name: project.name,
              code: project.code,
              description: project.description,
              startDate: project.startDate,
              endDate: project.endDate,
              status: project.status,
              color: project.color,
              memberIds: project.memberIds,
            }
          : {
              name: "",
              code: "",
              description: "",
              startDate: new Date().toISOString().slice(0, 10),
              endDate: new Date().toISOString().slice(0, 10),
              status: "PLANNING",
              color: PROJECT_COLORS[0],
              memberIds: [],
            }
      );
    }
  }, [open, project, reset]);

  const color = watch("color");
  const status = watch("status");
  const memberIds = watch("memberIds");

  const onSubmit = (values: FormValues) => {
    try {
      if (project) {
        updateProject(project.id, values);
        toast.success("プロジェクトを更新しました");
      } else {
        const id = createProject(values);
        toast.success("プロジェクトを作成しました");
        onCreated?.(id);
      }
      onOpenChange(false);
    } catch {
      toast.error("保存に失敗しました。もう一度お試しください。");
    }
  };

  const toggleMember = (id: string) => {
    const next = memberIds.includes(id)
      ? memberIds.filter((m) => m !== id)
      : [...memberIds, id];
    setValue("memberIds", next);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{project ? "プロジェクトを編集" : "新規プロジェクト作成"}</DialogTitle>
          <DialogDescription>
            プロジェクトの基本情報を入力してください。
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="name">プロジェクト名</Label>
            <Input id="name" {...register("name")} placeholder="例: 新規Webシステム開発" />
            {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="code">プロジェクトコード</Label>
              <Input id="code" {...register("code")} placeholder="例: WEB-2026-01" />
              {errors.code && <p className="text-xs text-destructive">{errors.code.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label>ステータス</Label>
              <Select value={status} onValueChange={(v) => setValue("status", v as FormValues["status"])}>
                <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {PROJECT_STATUS_SET.map((s) => (
                    <SelectItem key={s} value={s}>{PROJECT_STATUS_LABEL[s]}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="description">説明</Label>
            <Textarea id="description" {...register("description")} rows={3} placeholder="プロジェクトの概要を入力" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="startDate">開始日</Label>
              <Input id="startDate" type="date" {...register("startDate")} />
              {errors.startDate && <p className="text-xs text-destructive">{errors.startDate.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="endDate">終了予定日</Label>
              <Input id="endDate" type="date" {...register("endDate")} />
              {errors.endDate && <p className="text-xs text-destructive">{errors.endDate.message}</p>}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>プロジェクトカラー</Label>
            <div className="flex flex-wrap gap-2">
              {PROJECT_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setValue("color", c)}
                  className={cn(
                    "size-7 rounded-full ring-offset-2 ring-offset-background transition-all",
                    color === c && "ring-2 ring-foreground"
                  )}
                  style={{ backgroundColor: c }}
                  aria-label={c}
                />
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>メンバー</Label>
            <div className="grid grid-cols-2 gap-1.5 rounded-lg border p-2">
              {Object.values(members).map((m) => (
                <label
                  key={m.id}
                  className="flex cursor-pointer items-center gap-2 rounded-md px-1.5 py-1 text-sm hover:bg-accent"
                >
                  <Checkbox
                    checked={memberIds.includes(m.id)}
                    onCheckedChange={() => toggleMember(m.id)}
                  />
                  <MemberAvatar memberId={m.id} size="xs" />
                  <span className="truncate">{m.displayName}</span>
                </label>
              ))}
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              キャンセル
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {project ? "更新する" : "作成する"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
