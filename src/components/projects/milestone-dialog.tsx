"use client";

import * as React from "react";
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
import { Checkbox } from "@/components/ui/checkbox";
import { useAppStore } from "@/store/app-store";
import type { Milestone } from "@/lib/types";

export function MilestoneDialog({
  projectId,
  open,
  onOpenChange,
  milestone,
}: {
  projectId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  milestone?: Milestone;
}) {
  const addMilestone = useAppStore((s) => s.addMilestone);
  const updateMilestone = useAppStore((s) => s.updateMilestone);

  const [name, setName] = React.useState("");
  const [date, setDate] = React.useState(new Date().toISOString().slice(0, 10));
  const [achieved, setAchieved] = React.useState(false);
  const [description, setDescription] = React.useState("");

  const [prevOpen, setPrevOpen] = React.useState(open);
  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) {
      setName(milestone?.name ?? "");
      setDate(milestone?.date ?? new Date().toISOString().slice(0, 10));
      setAchieved(milestone?.achieved ?? false);
      setDescription(milestone?.description ?? "");
    }
  }

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      if (milestone) {
        updateMilestone(milestone.id, { name: name.trim(), date, achieved, description });
        toast.success("マイルストーンを更新しました");
      } else {
        addMilestone(projectId, { name: name.trim(), date, achieved, description });
        toast.success("マイルストーンを追加しました");
      }
      onOpenChange(false);
    } catch {
      toast.error("保存に失敗しました。もう一度お試しください。");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{milestone ? "マイルストーンを編集" : "マイルストーンを追加"}</DialogTitle>
          <DialogDescription>重要な節目となる日付を設定します。</DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="ms-name">名称</Label>
            <Input id="ms-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="例: 要件確定" autoFocus />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="ms-date">日付</Label>
            <Input id="ms-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="ms-desc">説明</Label>
            <Textarea id="ms-desc" value={description} onChange={(e) => setDescription(e.target.value)} rows={2} />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <Checkbox checked={achieved} onCheckedChange={(v) => setAchieved(!!v)} />
            達成済み
          </label>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>キャンセル</Button>
            <Button type="submit" disabled={!name.trim()}>{milestone ? "更新する" : "追加する"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
