"use client";

import ExcelJS from "exceljs";
import { format } from "date-fns";
import type { Member, Project, Task } from "@/lib/types";
import { STATUS_LABEL, PRIORITY_LABEL } from "@/lib/types";
import { buildTaskTree, flattenTree, isOverdue } from "@/lib/wbs-utils";

function fmtDate(v: string | null): string {
  if (!v) return "";
  try {
    return format(new Date(v), "yyyy/MM/dd");
  } catch {
    return "";
  }
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

const HEADER_FILL: ExcelJS.Fill = {
  type: "pattern",
  pattern: "solid",
  fgColor: { argb: "FF2B2B31" },
};

const OVERDUE_FILL: ExcelJS.Fill = {
  type: "pattern",
  pattern: "solid",
  fgColor: { argb: "FFFDE7E7" },
};

const THIN_BORDER: Partial<ExcelJS.Borders> = {
  top: { style: "thin", color: { argb: "FFD0D3D8" } },
  left: { style: "thin", color: { argb: "FFD0D3D8" } },
  bottom: { style: "thin", color: { argb: "FFD0D3D8" } },
  right: { style: "thin", color: { argb: "FFD0D3D8" } },
};

export async function exportProjectToExcel(
  project: Project,
  tasks: Task[],
  members: Record<string, Member>
) {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Flowbase";
  workbook.created = new Date();

  const sheet = workbook.addWorksheet("WBS", {
    views: [{ state: "frozen", ySplit: 1, xSplit: 2 }],
    pageSetup: { orientation: "landscape", fitToPage: true, fitToWidth: 1 },
  });

  const columns: Partial<ExcelJS.Column>[] = [
    { header: "WBS番号", key: "wbs", width: 10 },
    { header: "タスク名", key: "name", width: 42 },
    { header: "担当者", key: "assignee", width: 14 },
    { header: "ステータス", key: "status", width: 12 },
    { header: "優先度", key: "priority", width: 10 },
    { header: "開始予定日", key: "plannedStart", width: 13 },
    { header: "終了予定日", key: "plannedEnd", width: 13 },
    { header: "開始実績日", key: "actualStart", width: 13 },
    { header: "終了実績日", key: "actualEnd", width: 13 },
    { header: "進捗率", key: "progress", width: 9 },
    { header: "見積工数", key: "estimatedHours", width: 10 },
    { header: "実績工数", key: "actualHours", width: 10 },
    { header: "備考", key: "notes", width: 30 },
  ];
  sheet.columns = columns;

  const headerRow = sheet.getRow(1);
  headerRow.height = 22;
  headerRow.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: "FFFFFFFF" }, size: 11 };
    cell.fill = HEADER_FILL;
    cell.alignment = { vertical: "middle", horizontal: "center" };
    cell.border = THIN_BORDER;
  });

  const tree = buildTaskTree(tasks);
  const flat = flattenTree(tree);

  for (const t of flat) {
    const assignee = t.assigneeId ? members[t.assigneeId]?.displayName ?? "" : "";
    const row = sheet.addRow({
      wbs: t.wbsNumber,
      name: `${"    ".repeat(t.depth)}${t.name}`,
      assignee,
      status: STATUS_LABEL[t.status],
      priority: PRIORITY_LABEL[t.priority],
      plannedStart: fmtDate(t.plannedStart),
      plannedEnd: fmtDate(t.plannedEnd),
      actualStart: fmtDate(t.actualStart),
      actualEnd: fmtDate(t.actualEnd),
      progress: t.progress / 100,
      estimatedHours: t.estimatedHours ?? "",
      actualHours: t.actualHours ?? "",
      notes: t.notes ?? "",
    });

    row.getCell("progress").numFmt = "0%";
    row.eachCell((cell) => {
      cell.border = THIN_BORDER;
      cell.alignment = { vertical: "middle" };
    });
    row.getCell("name").alignment = { vertical: "middle", indent: t.depth };

    if (isOverdue(t)) {
      row.eachCell((cell) => {
        cell.fill = OVERDUE_FILL;
      });
      row.getCell("plannedEnd").font = { color: { argb: "FFD1291F" }, bold: true };
    }
  }

  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const filename = `${project.name}_WBS_${format(new Date(), "yyyyMMdd")}.xlsx`;
  downloadBlob(blob, filename);
}
