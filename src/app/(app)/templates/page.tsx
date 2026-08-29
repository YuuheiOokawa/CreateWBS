"use client";

import * as React from "react";
import {
  Sparkles,
  MonitorSmartphone,
  Waves,
  Repeat,
  ListChecks,
  type LucideIcon,
} from "lucide-react";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PROJECT_TEMPLATES, type ProjectTemplate } from "@/lib/templates";
import { TemplateApplyDialog } from "@/components/projects/template-apply-dialog";

const ICONS: Record<string, LucideIcon> = {
  Sparkles,
  MonitorSmartphone,
  Waves,
  Repeat,
  ListChecks,
};

export default function TemplatesPage() {
  const [selected, setSelected] = React.useState<ProjectTemplate | null>(null);
  const [open, setOpen] = React.useState(false);

  return (
    <div className="space-y-4 p-4 md:p-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">テンプレート</h1>
        <p className="mt-0.5 text-sm text-muted-foreground">
          テンプレートを選ぶと、標準的なタスク構成のプロジェクトをすぐに作成できます。
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {PROJECT_TEMPLATES.map((t) => {
          const Icon = ICONS[t.icon] ?? Sparkles;
          return (
            <Card key={t.id} className="gap-3 p-5">
              <div className="flex size-10 items-center justify-center rounded-xl bg-brand/12 text-brand">
                <Icon className="size-5" />
              </div>
              <div>
                <p className="font-medium">{t.name}</p>
                <p className="mt-1 text-sm text-muted-foreground">{t.description}</p>
              </div>
              {t.tasks.length > 0 && (
                <p className="text-xs text-muted-foreground">{t.tasks.length}個のタスクを自動生成</p>
              )}
              <Button
                variant="outline"
                className="mt-1 w-full"
                onClick={() => { setSelected(t); setOpen(true); }}
              >
                このテンプレートで作成
              </Button>
            </Card>
          );
        })}
      </div>

      <TemplateApplyDialog template={selected} open={open} onOpenChange={setOpen} />
    </div>
  );
}
