"use client";

import * as React from "react";
import { toast } from "sonner";
import { FileSpreadsheet, FileText, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useAppStore, useProjectTasks } from "@/store/app-store";

export function ExportMenu({ projectId }: { projectId: string }) {
  const project = useAppStore((s) => s.projects[projectId]);
  const members = useAppStore((s) => s.members);
  const milestonesRecord = useAppStore((s) => s.milestones);
  const tasks = useProjectTasks(projectId);
  const [busy, setBusy] = React.useState<"excel" | "pdf" | null>(null);

  if (!project) return null;

  const milestones = Object.values(milestonesRecord).filter((m) => m.projectId === projectId);

  const handleExcel = async () => {
    setBusy("excel");
    try {
      const { exportProjectToExcel } = await import("@/lib/export/excel-export");
      await exportProjectToExcel(project, tasks, members);
      toast.success("Excelファイルを出力しました");
    } catch {
      toast.error("出力に失敗しました。もう一度お試しください。");
    } finally {
      setBusy(null);
    }
  };

  const handlePdf = async () => {
    setBusy("pdf");
    try {
      const { exportReportToPdf } = await import("@/lib/export/pdf-export");
      await exportReportToPdf(project, tasks, members, milestones);
      toast.success("PDFファイルを出力しました");
    } catch {
      toast.error("出力に失敗しました。もう一度お試しください。");
    } finally {
      setBusy(null);
    }
  };

  return (
    <>
      <Button variant="outline" size="sm" onClick={handleExcel} disabled={busy !== null}>
        {busy === "excel" ? <Loader2 className="animate-spin" /> : <FileSpreadsheet />}
        Excel出力
      </Button>
      <Button variant="outline" size="sm" onClick={handlePdf} disabled={busy !== null}>
        {busy === "pdf" ? <Loader2 className="animate-spin" /> : <FileText />}
        PDF出力
      </Button>
    </>
  );
}
