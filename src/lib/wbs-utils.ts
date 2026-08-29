import { differenceInCalendarDays, isBefore, isValid, parseISO } from "date-fns";
import type { Task, TaskStatus } from "./types";

export interface TaskNode extends Task {
  children: TaskNode[];
  depth: number;
}

export function buildTaskTree(tasks: Task[]): TaskNode[] {
  const byParent = new Map<string | null, Task[]>();
  for (const t of tasks) {
    const arr = byParent.get(t.parentTaskId) ?? [];
    arr.push(t);
    byParent.set(t.parentTaskId, arr);
  }
  for (const arr of byParent.values()) {
    arr.sort((a, b) => a.sortOrder - b.sortOrder);
  }

  function build(parentId: string | null, depth: number): TaskNode[] {
    const children = byParent.get(parentId) ?? [];
    return children.map((t) => ({
      ...t,
      depth,
      children: build(t.id, depth + 1),
    }));
  }

  return build(null, 0);
}

/** Prunes a tree, keeping nodes that match the predicate or have a matching descendant. */
export function filterTree(nodes: TaskNode[], predicate: (node: TaskNode) => boolean): TaskNode[] {
  const result: TaskNode[] = [];
  for (const node of nodes) {
    const filteredChildren = filterTree(node.children, predicate);
    if (predicate(node) || filteredChildren.length > 0) {
      result.push({ ...node, children: filteredChildren });
    }
  }
  return result;
}

export function flattenTree(nodes: TaskNode[]): TaskNode[] {
  const out: TaskNode[] = [];
  function walk(list: TaskNode[]) {
    for (const n of list) {
      out.push(n);
      if (n.children.length) walk(n.children);
    }
  }
  walk(nodes);
  return out;
}

/** Recalculate WBS numbers (e.g. 1, 1.1, 1.2, 2, 2.1...) based on current tree order. */
export function recalculateWbsNumbers(tasks: Task[]): Task[] {
  const tree = buildTaskTree(tasks);
  const updates = new Map<string, string>();

  function walk(nodes: TaskNode[], prefix: string) {
    nodes.forEach((node, idx) => {
      const num = prefix ? `${prefix}.${idx + 1}` : `${idx + 1}`;
      updates.set(node.id, num);
      walk(node.children, num);
    });
  }
  walk(tree, "");

  return tasks.map((t) => ({ ...t, wbsNumber: updates.get(t.id) ?? t.wbsNumber }));
}

export function isOverdue(task: Task): boolean {
  if (task.status === "DONE") return false;
  if (!task.plannedEnd) return false;
  const end = parseISO(task.plannedEnd);
  if (!isValid(end)) return false;
  return isBefore(end, new Date(new Date().toDateString()));
}

export function isDueThisWeek(task: Task): boolean {
  if (!task.plannedEnd || task.status === "DONE") return false;
  const end = parseISO(task.plannedEnd);
  if (!isValid(end)) return false;
  const days = differenceInCalendarDays(end, new Date());
  return days >= 0 && days <= 7;
}

/** Computes a task's effective progress: auto mode averages leaf/children progress. */
export function computeAutoProgress(taskId: string, tasksById: Map<string, Task>, childrenOf: Map<string | null, Task[]>): number {
  const task = tasksById.get(taskId);
  if (!task) return 0;
  const children = childrenOf.get(taskId) ?? [];
  if (children.length === 0) return task.progress;
  const total = children.reduce(
    (sum, c) => sum + computeAutoProgress(c.id, tasksById, childrenOf),
    0
  );
  return Math.round(total / children.length);
}

export function withComputedProgress(tasks: Task[]): Task[] {
  const tasksById = new Map(tasks.map((t) => [t.id, t]));
  const childrenOf = new Map<string | null, Task[]>();
  for (const t of tasks) {
    const arr = childrenOf.get(t.parentTaskId) ?? [];
    arr.push(t);
    childrenOf.set(t.parentTaskId, arr);
  }
  return tasks.map((t) => {
    if (t.progressMode === "AUTO_FROM_CHILDREN" && (childrenOf.get(t.id)?.length ?? 0) > 0) {
      return { ...t, progress: computeAutoProgress(t.id, tasksById, childrenOf) };
    }
    return t;
  });
}

export function getDescendantIds(taskId: string, tasks: Task[]): string[] {
  const childrenOf = new Map<string | null, Task[]>();
  for (const t of tasks) {
    const arr = childrenOf.get(t.parentTaskId) ?? [];
    arr.push(t);
    childrenOf.set(t.parentTaskId, arr);
  }
  const out: string[] = [];
  function walk(id: string) {
    for (const c of childrenOf.get(id) ?? []) {
      out.push(c.id);
      walk(c.id);
    }
  }
  walk(taskId);
  return out;
}

/** Returns [start, end] date range spanning a task's own dates or (if it has children) its descendants'. */
export function getEffectiveRange(
  task: Task,
  tasks: Task[]
): { start: Date | null; end: Date | null } {
  const descendantIds = getDescendantIds(task.id, tasks);
  if (descendantIds.length === 0) {
    const start = task.plannedStart ? parseISO(task.plannedStart) : null;
    const end = task.plannedEnd ? parseISO(task.plannedEnd) : null;
    return { start: start && isValid(start) ? start : null, end: end && isValid(end) ? end : null };
  }
  const relevant = tasks.filter((t) => descendantIds.includes(t.id));
  const starts = relevant
    .map((t) => (t.plannedStart ? parseISO(t.plannedStart) : null))
    .filter((d): d is Date => !!d && isValid(d));
  const ends = relevant
    .map((t) => (t.plannedEnd ? parseISO(t.plannedEnd) : null))
    .filter((d): d is Date => !!d && isValid(d));
  const start = starts.length ? new Date(Math.min(...starts.map((d) => d.getTime()))) : null;
  const end = ends.length ? new Date(Math.max(...ends.map((d) => d.getTime()))) : null;
  return { start, end };
}

export type ProjectHealth = "EXCELLENT" | "GOOD" | "WARNING" | "CRITICAL";

export const HEALTH_LABEL: Record<ProjectHealth, string> = {
  EXCELLENT: "順調",
  GOOD: "良好",
  WARNING: "注意",
  CRITICAL: "危険",
};

export function computeProjectHealth(tasks: Task[]): ProjectHealth {
  if (tasks.length === 0) return "GOOD";
  const overdueCount = tasks.filter(isOverdue).length;
  const overdueRatio = overdueCount / tasks.length;
  const avgProgress =
    tasks.reduce((sum, t) => sum + t.progress, 0) / tasks.length;
  const dueSoonNotStarted = tasks.filter(
    (t) => isDueThisWeek(t) && t.status === "NOT_STARTED"
  ).length;

  let score = 100;
  score -= overdueRatio * 100 * 1.2;
  score -= dueSoonNotStarted * 4;
  score += (avgProgress - 50) * 0.2;

  if (score >= 85) return "EXCELLENT";
  if (score >= 65) return "GOOD";
  if (score >= 40) return "WARNING";
  return "CRITICAL";
}

/** Very simple rule-based schedule forecast: estimates slip in days from overdue + pace. */
export function estimateScheduleSlip(tasks: Task[]): number {
  const active = tasks.filter((t) => t.status !== "DONE" && t.plannedEnd);
  if (active.length === 0) return 0;
  const today = new Date();
  let totalSlipDays = 0;
  let counted = 0;
  for (const t of active) {
    const end = t.plannedEnd ? parseISO(t.plannedEnd) : null;
    if (!end || !isValid(end)) continue;
    const totalSpan =
      t.plannedStart && isValid(parseISO(t.plannedStart))
        ? differenceInCalendarDays(end, parseISO(t.plannedStart))
        : 10;
    const expectedProgress = totalSpan > 0
      ? Math.min(100, Math.max(0, ((totalSpan - differenceInCalendarDays(end, today)) / totalSpan) * 100))
      : 100;
    const gap = expectedProgress - t.progress;
    if (gap > 0) {
      const slipDays = (gap / 100) * Math.max(totalSpan, 1);
      totalSlipDays += slipDays;
      counted++;
    }
  }
  if (counted === 0) return 0;
  return Math.round(totalSlipDays / counted);
}

export const STATUS_DOT_CLASS: Record<TaskStatus, string> = {
  NOT_STARTED: "bg-muted-foreground/40",
  IN_PROGRESS: "bg-info",
  IN_REVIEW: "bg-brand",
  ON_HOLD: "bg-warning",
  DONE: "bg-success",
};
