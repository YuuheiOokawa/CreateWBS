"use client";

import * as React from "react";
import { addDays, subDays } from "date-fns";
import { ChevronRight, Diamond } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MemberAvatar } from "@/components/domain/member-avatar";
import { TaskDetailSheet } from "@/components/wbs/task-detail-sheet";
import { GanttHeader } from "./gantt-header";
import { GanttBar, toDate } from "./gantt-bar";
import {
  DAY_WIDTH,
  ROW_HEIGHT,
  buildDayHeader,
  buildWeekHeader,
  buildMonthHeader,
  dateToX,
  getDaysArray,
  type GanttViewMode,
} from "./gantt-utils";
import { useAppStore, useProjectTasks } from "@/store/app-store";
import { buildTaskTree, flattenTree, getEffectiveRange, isOverdue } from "@/lib/wbs-utils";
import { cn } from "@/lib/utils";
import type { TaskNode } from "@/lib/wbs-utils";

const LEFT_WIDTH = 260;

function pruneCollapsed(nodes: TaskNode[], collapsedIds: Set<string>): TaskNode[] {
  return nodes.map((n) => ({
    ...n,
    children: collapsedIds.has(n.id) ? [] : pruneCollapsed(n.children, collapsedIds),
  }));
}

export function GanttChart({ projectId }: { projectId: string }) {
  const tasks = useProjectTasks(projectId);
  const milestones = useAppStore((s) => s.milestones);
  const updateTask = useAppStore((s) => s.updateTask);
  const [viewMode, setViewMode] = React.useState<GanttViewMode>("day");
  const [collapsedIds, setCollapsedIds] = React.useState<Set<string>>(new Set());
  const [selectedTaskId, setSelectedTaskId] = React.useState<string | null>(null);
  const scrollRef = React.useRef<HTMLDivElement>(null);

  const projectMilestones = React.useMemo(
    () => Object.values(milestones).filter((m) => m.projectId === projectId).sort((a, b) => a.date.localeCompare(b.date)),
    [milestones, projectId]
  );

  const tree = React.useMemo(() => buildTaskTree(tasks), [tasks]);
  const displayTree = React.useMemo(() => pruneCollapsed(tree, collapsedIds), [tree, collapsedIds]);
  const rows = React.useMemo(() => flattenTree(displayTree), [displayTree]);

  const { rangeStart, rangeEnd } = React.useMemo(() => {
    const dates: Date[] = [];
    for (const t of tasks) {
      if (t.plannedStart) dates.push(new Date(t.plannedStart));
      if (t.plannedEnd) dates.push(new Date(t.plannedEnd));
    }
    for (const m of projectMilestones) dates.push(new Date(m.date));
    const today = new Date(new Date().toDateString());
    if (dates.length === 0) {
      return { rangeStart: subDays(today, 7), rangeEnd: addDays(today, 30) };
    }
    const min = new Date(Math.min(...dates.map((d) => d.getTime())));
    const max = new Date(Math.max(...dates.map((d) => d.getTime())));
    return { rangeStart: subDays(min, 5), rangeEnd: addDays(max, 5) };
  }, [tasks, projectMilestones]);

  const days = React.useMemo(() => getDaysArray(rangeStart, rangeEnd), [rangeStart, rangeEnd]);
  const dayWidth = DAY_WIDTH[viewMode];
  const totalWidth = days.length * dayWidth;
  const today = new Date(new Date().toDateString());
  const todayX = dateToX(today, rangeStart, dayWidth);

  const headerSegments =
    viewMode === "day" ? buildDayHeader(days, dayWidth) : viewMode === "week" ? buildWeekHeader(days, dayWidth) : buildMonthHeader(days, dayWidth);

  const scrollToToday = () => {
    scrollRef.current?.scrollTo({ left: Math.max(todayX - 200, 0), behavior: "smooth" });
  };

  const totalHeight = (rows.length + (projectMilestones.length > 0 ? projectMilestones.length + 1 : 0)) * ROW_HEIGHT;

  const rowIndexById = React.useMemo(() => {
    const map = new Map<string, number>();
    rows.forEach((r, i) => map.set(r.id, i));
    return map;
  }, [rows]);

  const dependencyEdges = React.useMemo(() => {
    const edges: { id: string; x1: number; y1: number; x2: number; y2: number }[] = [];
    for (const t of rows) {
      const succIndex = rowIndexById.get(t.id);
      if (succIndex === undefined) continue;
      const succRange = getEffectiveRange(t, tasks);
      if (!succRange.start) continue;
      for (const predId of t.dependsOn) {
        const predIndex = rowIndexById.get(predId);
        if (predIndex === undefined) continue;
        const predTask = tasks.find((x) => x.id === predId);
        if (!predTask) continue;
        const predRange = getEffectiveRange(predTask, tasks);
        if (!predRange.end) continue;

        const x1 = dateToX(predRange.end, rangeStart, dayWidth) + dayWidth;
        const y1 = predIndex * ROW_HEIGHT + ROW_HEIGHT / 2;
        const x2 = dateToX(succRange.start, rangeStart, dayWidth);
        const y2 = succIndex * ROW_HEIGHT + ROW_HEIGHT / 2;
        edges.push({ id: `${predId}->${t.id}`, x1, y1, x2, y2 });
      }
    }
    return edges;
  }, [rows, rowIndexById, tasks, rangeStart, dayWidth]);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex flex-wrap items-center gap-2 border-b border-border px-4 py-3 md:px-6">
        <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as GanttViewMode)}>
          <TabsList>
            <TabsTrigger value="day">日</TabsTrigger>
            <TabsTrigger value="week">週</TabsTrigger>
            <TabsTrigger value="month">月</TabsTrigger>
          </TabsList>
        </Tabs>
        <Button variant="outline" size="sm" onClick={scrollToToday}>今日</Button>
        <p className="ml-auto text-xs text-muted-foreground">バーをドラッグして日程を変更できます</p>
      </div>

      <div ref={scrollRef} className="relative flex-1 overflow-auto">
        <div style={{ width: LEFT_WIDTH + totalWidth, minHeight: totalHeight + 36 }}>
          <div className="sticky top-0 z-20 flex bg-background">
            <div className="sticky left-0 z-30 flex h-9 w-[260px] shrink-0 items-center border-r border-b border-border bg-secondary/60 px-3 text-xs font-medium text-muted-foreground">
              タスク
            </div>
            <GanttHeader segments={headerSegments} totalWidth={totalWidth} todayX={todayX} />
          </div>

          <div className="relative">
          {dependencyEdges.length > 0 && (
            <svg
              className="pointer-events-none absolute top-0 z-[5]"
              style={{ left: LEFT_WIDTH, width: totalWidth, height: rows.length * ROW_HEIGHT }}
            >
              <defs>
                <marker id="gantt-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                  <path d="M0,0 L8,4 L0,8 Z" className="fill-muted-foreground/50" />
                </marker>
              </defs>
              {dependencyEdges.map((edge) => {
                const midX = edge.x1 + Math.max((edge.x2 - edge.x1) / 2, 10);
                const path =
                  edge.x2 - edge.x1 > 20
                    ? `M ${edge.x1} ${edge.y1} L ${midX} ${edge.y1} L ${midX} ${edge.y2} L ${edge.x2 - 6} ${edge.y2}`
                    : `M ${edge.x1} ${edge.y1} L ${edge.x1 + 10} ${edge.y1} L ${edge.x1 + 10} ${edge.y2} L ${edge.x2 - 6} ${edge.y2}`;
                return (
                  <path
                    key={edge.id}
                    d={path}
                    fill="none"
                    className="stroke-muted-foreground/50"
                    strokeWidth={1.5}
                    markerEnd="url(#gantt-arrow)"
                  />
                );
              })}
            </svg>
          )}
          {rows.map((node) => {
            const hasChildren = tasks.some((t) => t.parentTaskId === node.id);
            const range = getEffectiveRange(node, tasks);
            const start = range.start;
            const end = range.end;
            return (
              <div key={node.id} className="flex" style={{ height: ROW_HEIGHT }}>
                <div
                  className="sticky left-0 z-10 flex shrink-0 items-center gap-1.5 border-r border-b border-border bg-background px-2 text-sm"
                  style={{ width: LEFT_WIDTH, paddingLeft: 8 + node.depth * 14 }}
                >
                  <button
                    type="button"
                    onClick={() =>
                      setCollapsedIds((prev) => {
                        const next = new Set(prev);
                        if (next.has(node.id)) next.delete(node.id);
                        else next.add(node.id);
                        return next;
                      })
                    }
                    className={cn("flex size-4 shrink-0 items-center justify-center text-muted-foreground", !hasChildren && "invisible")}
                  >
                    <ChevronRight className={cn("size-3.5 transition-transform", !collapsedIds.has(node.id) && "rotate-90")} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedTaskId(node.id)}
                    className="min-w-0 flex-1 truncate text-left hover:underline"
                    title={node.name}
                  >
                    {node.name}
                  </button>
                  <MemberAvatar memberId={node.assigneeId} size="xs" />
                </div>
                <div className="relative border-b border-border" style={{ width: totalWidth }}>
                  <div
                    className="absolute inset-y-0 w-px bg-destructive/40"
                    style={{ left: todayX }}
                  />
                  {start && end && (
                    <GanttBar
                      task={node}
                      start={start}
                      end={end}
                      rangeStart={rangeStart}
                      dayWidth={dayWidth}
                      readOnly={hasChildren}
                      overdue={isOverdue(node)}
                      onCommit={(s, e) => {
                        updateTask(node.id, {
                          plannedStart: s.toISOString().slice(0, 10),
                          plannedEnd: e.toISOString().slice(0, 10),
                        });
                        toast.success("日程を更新しました");
                      }}
                    />
                  )}
                </div>
              </div>
            );
          })}
          </div>

          {projectMilestones.length > 0 && (
            <>
              <div className="flex" style={{ height: ROW_HEIGHT }}>
                <div className="sticky left-0 z-10 flex shrink-0 items-center border-r border-b border-border bg-secondary/40 px-3 text-xs font-medium text-muted-foreground" style={{ width: LEFT_WIDTH }}>
                  マイルストーン
                </div>
                <div className="border-b border-border bg-secondary/40" style={{ width: totalWidth }} />
              </div>
              {projectMilestones.map((m) => {
                const d = toDate(m.date);
                if (!d) return null;
                const x = dateToX(d, rangeStart, dayWidth);
                return (
                  <div key={m.id} className="flex" style={{ height: ROW_HEIGHT }}>
                    <div className="sticky left-0 z-10 flex shrink-0 items-center gap-1.5 border-r border-b border-border bg-background px-3 text-sm" style={{ width: LEFT_WIDTH }}>
                      <Diamond className={cn("size-3 shrink-0", m.achieved ? "fill-success text-success" : "fill-brand text-brand")} />
                      <span className="truncate">{m.name}</span>
                    </div>
                    <div className="relative border-b border-border" style={{ width: totalWidth }}>
                      <div className="absolute inset-y-0 w-px bg-destructive/40" style={{ left: todayX }} />
                      <div
                        className="absolute top-1/2 flex size-4 -translate-x-1/2 -translate-y-1/2 items-center justify-center"
                        style={{ left: x + dayWidth / 2 }}
                        title={m.name}
                      >
                        <Diamond className={cn("size-4", m.achieved ? "fill-success text-success" : "fill-brand text-brand")} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </>
          )}
        </div>
      </div>

      <TaskDetailSheet taskId={selectedTaskId} onOpenChange={(o) => !o && setSelectedTaskId(null)} />
    </div>
  );
}
