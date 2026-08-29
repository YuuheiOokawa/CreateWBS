import { jsPDF, GState } from "jspdf";
import { format, parseISO } from "date-fns";
import { ja } from "date-fns/locale";

import { registerJapaneseFont } from "./pdf-fonts";
import { STATUS_LABEL, PRIORITY_LABEL, type Member, type Milestone, type Project, type Task } from "@/lib/types";
import { buildTaskTree, flattenTree, getEffectiveRange, isOverdue } from "@/lib/wbs-utils";

const PAGE_WIDTH = 297;
const PAGE_HEIGHT = 210;
const MARGIN = 12;
const USABLE_WIDTH = PAGE_WIDTH - MARGIN * 2;
const USABLE_BOTTOM = PAGE_HEIGHT - MARGIN;

const STATUS_RGB: Record<Task["status"], [number, number, number]> = {
  NOT_STARTED: [156, 163, 175],
  IN_PROGRESS: [59, 130, 246],
  IN_REVIEW: [99, 102, 241],
  ON_HOLD: [245, 158, 11],
  DONE: [34, 197, 94],
};

function fmtDate(v: string | null): string {
  if (!v) return "-";
  try {
    return format(parseISO(v), "M/d");
  } catch {
    return "-";
  }
}

function truncateToWidth(pdf: jsPDF, text: string, maxWidth: number): string {
  if (pdf.getTextWidth(text) <= maxWidth) return text;
  let result = text;
  while (result.length > 1 && pdf.getTextWidth(result + "…") > maxWidth) {
    result = result.slice(0, -1);
  }
  return result + "…";
}

interface Column {
  key: string;
  label: string;
  width: number;
  align?: "left" | "center" | "right";
}

const WBS_COLUMNS: Column[] = [
  { key: "wbs", label: "WBS", width: 14 },
  { key: "name", label: "タスク名", width: 62 },
  { key: "assignee", label: "担当", width: 20 },
  { key: "status", label: "ステータス", width: 20 },
  { key: "priority", label: "優先度", width: 14 },
  { key: "plannedStart", label: "開始", width: 18, align: "center" },
  { key: "plannedEnd", label: "終了", width: 18, align: "center" },
  { key: "progress", label: "進捗", width: 14, align: "center" },
  { key: "estimatedHours", label: "見積(h)", width: 17, align: "center" },
  { key: "actualHours", label: "実績(h)", width: 17, align: "center" },
  { key: "notes", label: "備考", width: 59 },
];

class PdfCursor {
  y = MARGIN;
  constructor(public pdf: jsPDF) {}

  ensureSpace(height: number, onNewPage?: () => void) {
    if (this.y + height > USABLE_BOTTOM) {
      this.pdf.addPage("a4", "landscape");
      this.y = MARGIN;
      onNewPage?.();
    }
  }
}

function drawHeader(pdf: jsPDF, project: Project, tasks: Task[]) {
  const progress = tasks.length
    ? Math.round(tasks.reduce((s, t) => s + t.progress, 0) / tasks.length)
    : 0;

  pdf.setFont("NotoSansJP", "bold");
  pdf.setFontSize(18);
  pdf.text(project.name, MARGIN, MARGIN + 6);

  pdf.setFont("NotoSansJP", "normal");
  pdf.setFontSize(10);
  pdf.setTextColor(90);
  pdf.text(project.code, MARGIN, MARGIN + 12);

  const infoY = MARGIN + 19;
  pdf.setFontSize(9.5);
  pdf.setTextColor(30);
  const period = `${format(parseISO(project.startDate), "yyyy/M/d")} 〜 ${format(parseISO(project.endDate), "yyyy/M/d")}`;
  pdf.text(`出力日: ${format(new Date(), "yyyy年M月d日", { locale: ja })}`, MARGIN, infoY);
  pdf.text(`プロジェクト期間: ${period}`, MARGIN + 70, infoY);
  pdf.text(`進捗率: ${progress}%`, MARGIN + 170, infoY);

  pdf.setDrawColor(210);
  pdf.line(MARGIN, infoY + 4, PAGE_WIDTH - MARGIN, infoY + 4);

  return infoY + 10;
}

function drawTableHeader(pdf: jsPDF, y: number, columns: Column[]) {
  pdf.setFillColor(43, 43, 49);
  pdf.rect(MARGIN, y, USABLE_WIDTH, 7, "F");
  pdf.setFont("NotoSansJP", "bold");
  pdf.setFontSize(8.5);
  pdf.setTextColor(255);
  let x = MARGIN;
  for (const col of columns) {
    pdf.text(col.label, x + 2, y + 4.8);
    x += col.width;
  }
  return y + 7;
}

function drawWbsTable(pdf: jsPDF, cursor: PdfCursor, tasks: Task[], members: Record<string, Member>) {
  const tree = buildTaskTree(tasks);
  const flat = flattenTree(tree);
  const rowHeight = 6.4;

  cursor.y = drawTableHeader(pdf, cursor.y, WBS_COLUMNS);

  for (const t of flat) {
    cursor.ensureSpace(rowHeight, () => {
      cursor.y = drawTableHeader(pdf, cursor.y, WBS_COLUMNS);
    });

    const overdue = isOverdue(t);
    if (overdue) {
      pdf.setFillColor(253, 231, 231);
      pdf.rect(MARGIN, cursor.y, USABLE_WIDTH, rowHeight, "F");
    } else if (t.depth === 0) {
      pdf.setFillColor(244, 245, 247);
      pdf.rect(MARGIN, cursor.y, USABLE_WIDTH, rowHeight, "F");
    }
    pdf.setDrawColor(225);
    pdf.rect(MARGIN, cursor.y, USABLE_WIDTH, rowHeight);

    const values: Record<string, string> = {
      wbs: t.wbsNumber,
      name: t.name,
      assignee: t.assigneeId ? members[t.assigneeId]?.displayName ?? "" : "",
      status: STATUS_LABEL[t.status],
      priority: PRIORITY_LABEL[t.priority],
      plannedStart: fmtDate(t.plannedStart),
      plannedEnd: fmtDate(t.plannedEnd),
      progress: `${t.progress}%`,
      estimatedHours: t.estimatedHours != null ? String(t.estimatedHours) : "-",
      actualHours: t.actualHours != null ? String(t.actualHours) : "-",
      notes: t.notes ?? "",
    };

    pdf.setFont("NotoSansJP", "normal");
    pdf.setFontSize(8);
    pdf.setTextColor(overdue ? 190 : 30, overdue ? 30 : 30, 30);

    let x = MARGIN;
    for (const col of WBS_COLUMNS) {
      const indent = col.key === "name" ? t.depth * 3.2 : 0;
      const text = truncateToWidth(pdf, values[col.key] ?? "", col.width - 4 - indent);
      const textX =
        col.align === "center" ? x + col.width / 2 : x + 2 + indent;
      pdf.text(text, textX, cursor.y + 4.3, { align: col.align === "center" ? "center" : "left" });
      x += col.width;
    }
    cursor.y += rowHeight;
  }
}

function drawGanttSection(
  pdf: jsPDF,
  cursor: PdfCursor,
  tasks: Task[],
  milestones: Milestone[]
) {
  pdf.addPage("a4", "landscape");
  cursor.y = MARGIN;
  pdf.setFont("NotoSansJP", "bold");
  pdf.setFontSize(14);
  pdf.setTextColor(20);
  pdf.text("ガントチャート", MARGIN, cursor.y + 5);
  cursor.y += 11;

  const dates: Date[] = [];
  for (const t of tasks) {
    if (t.plannedStart) dates.push(new Date(t.plannedStart));
    if (t.plannedEnd) dates.push(new Date(t.plannedEnd));
  }
  for (const m of milestones) dates.push(new Date(m.date));
  if (dates.length === 0) {
    pdf.setFont("NotoSansJP", "normal");
    pdf.setFontSize(10);
    pdf.text("表示できる日程データがありません", MARGIN, cursor.y + 5);
    return;
  }

  const rangeStart = new Date(Math.min(...dates.map((d) => d.getTime())));
  const rangeEnd = new Date(Math.max(...dates.map((d) => d.getTime())));
  const totalDays = Math.max(
    Math.round((rangeEnd.getTime() - rangeStart.getTime()) / 86400000) + 1,
    1
  );

  const labelWidth = 55;
  const timelineWidth = USABLE_WIDTH - labelWidth;
  const mmPerDay = timelineWidth / totalDays;
  const dayToX = (d: Date) =>
    MARGIN + labelWidth + (Math.round((d.getTime() - rangeStart.getTime()) / 86400000)) * mmPerDay;

  // Month header
  const headerY = cursor.y;
  pdf.setDrawColor(210);
  pdf.line(MARGIN, headerY + 6, PAGE_WIDTH - MARGIN, headerY + 6);
  pdf.setFont("NotoSansJP", "normal");
  pdf.setFontSize(7.5);
  pdf.setTextColor(90);
  let cursorDate = new Date(rangeStart);
  cursorDate.setDate(1);
  while (cursorDate <= rangeEnd) {
    const x = dayToX(cursorDate < rangeStart ? rangeStart : cursorDate);
    if (x >= MARGIN + labelWidth) {
      pdf.text(format(cursorDate, "yyyy/M"), x, headerY + 4);
      pdf.setDrawColor(230);
      pdf.line(x, headerY + 6, x, PAGE_HEIGHT - MARGIN);
    }
    cursorDate = new Date(cursorDate.getFullYear(), cursorDate.getMonth() + 1, 1);
  }
  cursor.y = headerY + 9;

  // Today line (drawn per-page in the row loop instead, since pages repeat)
  const today = new Date(new Date().toDateString());
  const todayX = dayToX(today);
  const drawTodayLine = (fromY: number, toY: number) => {
    if (todayX >= MARGIN + labelWidth && todayX <= PAGE_WIDTH - MARGIN) {
      pdf.setDrawColor(220, 38, 38);
      pdf.setLineWidth(0.4);
      pdf.line(todayX, fromY, todayX, toY);
      pdf.setLineWidth(0.2);
    }
  };

  const tree = buildTaskTree(tasks);
  const flat = flattenTree(tree);
  const rowHeight = 6;

  const redrawGanttPageHeader = () => {
    cursor.y = MARGIN;
    pdf.setFont("NotoSansJP", "bold");
    pdf.setFontSize(11);
    pdf.setTextColor(20);
    pdf.text("ガントチャート（続き）", MARGIN, cursor.y + 5);
    cursor.y += 10;
  };

  const rowsStartY = cursor.y;
  for (const t of flat) {
    cursor.ensureSpace(rowHeight, redrawGanttPageHeader);

    pdf.setDrawColor(240);
    pdf.line(MARGIN, cursor.y + rowHeight, PAGE_WIDTH - MARGIN, cursor.y + rowHeight);

    pdf.setFont("NotoSansJP", "normal");
    pdf.setFontSize(7.5);
    pdf.setTextColor(30);
    const label = truncateToWidth(pdf, t.name, labelWidth - 2 - t.depth * 2.5);
    pdf.text(label, MARGIN + t.depth * 2.5, cursor.y + 4.2);

    const range = getEffectiveRange(t, tasks);
    if (range.start && range.end) {
      const hasChildren = tasks.some((x) => x.parentTaskId === t.id);
      const x1 = dayToX(range.start);
      const x2 = dayToX(range.end) + mmPerDay;
      const [r, g, b] = STATUS_RGB[t.status];
      if (hasChildren) pdf.setGState(new GState({ opacity: 0.5 }));
      pdf.setFillColor(r, g, b);
      pdf.roundedRect(x1, cursor.y + 1, Math.max(x2 - x1, 1.5), rowHeight - 2, 0.8, 0.8, "F");
      if (hasChildren) pdf.setGState(new GState({ opacity: 1 }));
    }
    cursor.y += rowHeight;
  }
  drawTodayLine(rowsStartY, cursor.y);

  if (milestones.length > 0) {
    cursor.ensureSpace(rowHeight * (milestones.length + 1), redrawGanttPageHeader);
    pdf.setFont("NotoSansJP", "bold");
    pdf.setFontSize(8.5);
    pdf.setTextColor(20);
    pdf.text("マイルストーン", MARGIN, cursor.y + 4.2);
    cursor.y += rowHeight;

    for (const m of milestones) {
      cursor.ensureSpace(rowHeight, redrawGanttPageHeader);
      const d = parseISO(m.date);
      const x = dayToX(d);
      pdf.setFont("NotoSansJP", "normal");
      pdf.setFontSize(7.5);
      pdf.setTextColor(m.achieved ? 34 : 99, m.achieved ? 150 : 102, m.achieved ? 90 : 241);
      pdf.text("◆", x - 1.5, cursor.y + 4.2);
      pdf.setTextColor(30);
      pdf.text(truncateToWidth(pdf, m.name, timelineWidth - (x - MARGIN - labelWidth) - 6), x + 3, cursor.y + 4.2);
      cursor.y += rowHeight;
    }
  }
}

export async function exportReportToPdf(project: Project, tasks: Task[], members: Record<string, Member>, milestones: Milestone[]) {
  const pdf = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
  await registerJapaneseFont(pdf);

  const cursor = new PdfCursor(pdf);
  cursor.y = drawHeader(pdf, project, tasks);
  drawWbsTable(pdf, cursor, tasks, members);
  drawGanttSection(pdf, cursor, tasks, milestones);

  const filename = `${project.name}_WBS_${format(new Date(), "yyyyMMdd")}.pdf`;
  pdf.save(filename);
}
