"use client";

import * as React from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { formatISO } from "date-fns";
import type {
  Comment,
  Issue,
  IssueStatus,
  IssueType,
  Member,
  Milestone,
  Project,
  ProjectStatus,
  Tag,
  Task,
  TaskPriority,
  TaskStatus,
} from "@/lib/types";
import { ISSUE_STATUSES, ISSUE_TYPES } from "@/lib/types";
import {
  MEMBERS,
  TAGS,
  createSampleProjectData,
  createSecondSampleProject,
  createThirdSampleProject,
} from "@/lib/mock-data";
import { getDescendantIds, recalculateWbsNumbers } from "@/lib/wbs-utils";

function nowIso() {
  return formatISO(new Date());
}

function genId(prefix: string) {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36)}`;
}

export type SaveState = "idle" | "saving" | "saved";

interface AppState {
  projects: Record<string, Project>;
  tasks: Record<string, Task>;
  milestones: Record<string, Milestone>;
  comments: Record<string, Comment>;
  members: Record<string, Member>;
  tags: Record<string, Tag>;
  issues: Record<string, Issue>;
  saveState: SaveState;
  hydrated: boolean;

  _touch: () => void;
  hydrate: () => void;

  // Project CRUD
  createProject: (input: Partial<Project> & { name: string }) => string;
  updateProject: (id: string, patch: Partial<Project>) => void;
  deleteProject: (id: string) => void;
  duplicateProject: (id: string, newName?: string) => string;

  // Task CRUD
  addTask: (
    projectId: string,
    input: Partial<Task> & { name?: string },
    opts?: { after?: string; asChildOf?: string | null }
  ) => string;
  updateTask: (id: string, patch: Partial<Task>) => void;
  deleteTask: (id: string) => Task[]; // returns removed tasks (for undo)
  restoreTasks: (tasks: Task[]) => void;
  duplicateTask: (id: string) => string | null;
  indentTask: (id: string) => void;
  outdentTask: (id: string) => void;
  moveTask: (id: string, targetParentId: string | null, index: number) => void;
  reorderWithinParent: (parentId: string | null, orderedIds: string[]) => void;

  // Milestone CRUD
  addMilestone: (projectId: string, input: Partial<Milestone> & { name: string; date: string }) => string;
  updateMilestone: (id: string, patch: Partial<Milestone>) => void;
  deleteMilestone: (id: string) => void;

  // Comment
  addComment: (taskId: string, authorId: string, content: string) => string;
  addIssueComment: (issueId: string, authorId: string, content: string) => string;

  // Tags
  addTag: (name: string, color: string) => string;

  // Issue (依頼・不具合・レビュー指摘・その他 の統一課題管理)
  addIssue: (
    projectId: string,
    input: Partial<Issue> & { title: string }
  ) => string;
  updateIssue: (id: string, patch: Partial<Issue>) => void;
  deleteIssue: (id: string) => Issue | null;
  restoreIssue: (issue: Issue) => void;
}

function normalizeSortOrders(tasks: Record<string, Task>, parentId: string | null): Record<string, Task> {
  const siblings = Object.values(tasks)
    .filter((t) => t.parentTaskId === parentId)
    .sort((a, b) => a.sortOrder - b.sortOrder);
  const next = { ...tasks };
  siblings.forEach((t, idx) => {
    next[t.id] = { ...next[t.id], sortOrder: idx };
  });
  return next;
}

function reWbs(tasks: Record<string, Task>, projectId: string): Record<string, Task> {
  const projectTasks = Object.values(tasks).filter((t) => t.projectId === projectId);
  const renumbered = recalculateWbsNumbers(projectTasks);
  const next = { ...tasks };
  for (const t of renumbered) next[t.id] = t;
  return next;
}

let saveTimeout: ReturnType<typeof setTimeout> | null = null;

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      projects: {},
      tasks: {},
      milestones: {},
      comments: {},
      members: Object.fromEntries(MEMBERS.map((m) => [m.id, m])),
      tags: Object.fromEntries(TAGS.map((t) => [t.id, t])),
      issues: {},
      saveState: "idle",
      hydrated: false,

      _touch: () => {
        set({ saveState: "saving" });
        if (saveTimeout) clearTimeout(saveTimeout);
        saveTimeout = setTimeout(() => {
          set({ saveState: "saved" });
        }, 450);
      },

      hydrate: () => {
        if (get().hydrated) return;
        if (Object.keys(get().projects).length > 0) {
          set({ hydrated: true });
          return;
        }
        const sample = createSampleProjectData();
        const p2 = createSecondSampleProject();
        const p3 = createThirdSampleProject();
        const projects: Record<string, Project> = {
          [sample.project.id]: sample.project,
          [p2.id]: p2,
          [p3.id]: p3,
        };
        const tasks = Object.fromEntries(sample.tasks.map((t) => [t.id, t]));
        const milestones = Object.fromEntries(sample.milestones.map((m) => [m.id, m]));
        const comments = Object.fromEntries(sample.comments.map((c) => [c.id, c]));
        const issues = Object.fromEntries(sample.issues.map((i) => [i.id, i]));
        set({ projects, tasks, milestones, comments, issues, hydrated: true });
      },

      createProject: (input) => {
        const id = genId("proj");
        const project: Project = {
          id,
          name: input.name,
          code: input.code ?? `PRJ-${id.slice(-5).toUpperCase()}`,
          description: input.description ?? "",
          startDate: input.startDate ?? nowIso().slice(0, 10),
          endDate: input.endDate ?? nowIso().slice(0, 10),
          status: input.status ?? "PLANNING",
          color: input.color ?? "#6366f1",
          memberIds: input.memberIds ?? [],
          createdAt: nowIso(),
          updatedAt: nowIso(),
        };
        set((s) => ({ projects: { ...s.projects, [id]: project } }));
        get()._touch();
        return id;
      },

      updateProject: (id, patch) => {
        set((s) => {
          const existing = s.projects[id];
          if (!existing) return s;
          return {
            projects: {
              ...s.projects,
              [id]: { ...existing, ...patch, updatedAt: nowIso() },
            },
          };
        });
        get()._touch();
      },

      deleteProject: (id) => {
        set((s) => {
          const projects = { ...s.projects };
          delete projects[id];
          const tasks = Object.fromEntries(
            Object.entries(s.tasks).filter(([, t]) => t.projectId !== id)
          );
          const milestones = Object.fromEntries(
            Object.entries(s.milestones).filter(([, m]) => m.projectId !== id)
          );
          return { projects, tasks, milestones };
        });
        get()._touch();
      },

      duplicateProject: (id, newName) => {
        const s = get();
        const src = s.projects[id];
        if (!src) return "";
        const newId = genId("proj");
        const idMap = new Map<string, string>();
        const srcTasks = Object.values(s.tasks).filter((t) => t.projectId === id);
        for (const t of srcTasks) idMap.set(t.id, genId("task"));

        const newTasks: Record<string, Task> = {};
        for (const t of srcTasks) {
          const newTaskId = idMap.get(t.id)!;
          newTasks[newTaskId] = {
            ...t,
            id: newTaskId,
            projectId: newId,
            parentTaskId: t.parentTaskId ? idMap.get(t.parentTaskId) ?? null : null,
            status: "NOT_STARTED",
            progress: 0,
            actualStart: null,
            actualEnd: null,
            actualHours: null,
            createdAt: nowIso(),
            updatedAt: nowIso(),
          };
        }

        const newProject: Project = {
          ...src,
          id: newId,
          name: newName ?? `${src.name} (コピー)`,
          code: `${src.code}-COPY`,
          status: "PLANNING",
          createdAt: nowIso(),
          updatedAt: nowIso(),
        };

        set((s2) => ({
          projects: { ...s2.projects, [newId]: newProject },
          tasks: { ...s2.tasks, ...newTasks },
        }));
        get()._touch();
        return newId;
      },

      addTask: (projectId, input, opts) => {
        const id = genId("task");
        const parentId = opts?.asChildOf ?? input.parentTaskId ?? null;
        const s = get();
        const siblings = Object.values(s.tasks)
          .filter((t) => t.projectId === projectId && t.parentTaskId === parentId)
          .sort((a, b) => a.sortOrder - b.sortOrder);

        const afterTask = opts?.after ? s.tasks[opts.after] : undefined;
        const insertIndex =
          afterTask && afterTask.parentTaskId === parentId
            ? siblings.findIndex((t) => t.id === afterTask.id) + 1
            : siblings.length;
        const sortOrder = insertIndex;

        const task: Task = {
          id,
          projectId,
          wbsNumber: "",
          name: input.name ?? "新しいタスク",
          description: input.description ?? "",
          parentTaskId: parentId,
          sortOrder,
          assigneeId: input.assigneeId ?? null,
          status: input.status ?? "NOT_STARTED",
          priority: input.priority ?? "MEDIUM",
          plannedStart: input.plannedStart ?? null,
          plannedEnd: input.plannedEnd ?? null,
          actualStart: input.actualStart ?? null,
          actualEnd: input.actualEnd ?? null,
          progress: input.progress ?? 0,
          progressMode: input.progressMode ?? "MANUAL",
          estimatedHours: input.estimatedHours ?? null,
          actualHours: input.actualHours ?? null,
          dependsOn: input.dependsOn ?? [],
          tagIds: input.tagIds ?? [],
          notes: input.notes ?? "",
          createdAt: nowIso(),
          updatedAt: nowIso(),
        };

        set((s2) => {
          const tasks = { ...s2.tasks };
          for (const sib of siblings) {
            if (sib.sortOrder >= insertIndex) {
              tasks[sib.id] = { ...tasks[sib.id], sortOrder: tasks[sib.id].sortOrder + 1 };
            }
          }
          tasks[id] = task;
          return { tasks: reWbs(tasks, projectId) };
        });
        get()._touch();
        return id;
      },

      updateTask: (id, patch) => {
        set((s) => {
          const existing = s.tasks[id];
          if (!existing) return s;
          const updated = { ...existing, ...patch, updatedAt: nowIso() };
          let tasks = { ...s.tasks, [id]: updated };
          if (patch.parentTaskId !== undefined || patch.sortOrder !== undefined) {
            tasks = reWbs(tasks, existing.projectId);
          }
          return { tasks };
        });
        get()._touch();
      },

      deleteTask: (id) => {
        const s = get();
        const task = s.tasks[id];
        if (!task) return [];
        const descendantIds = getDescendantIds(id, Object.values(s.tasks).filter(t => t.projectId === task.projectId));
        const allIds = [id, ...descendantIds];
        const removed = allIds.map((tid) => s.tasks[tid]).filter(Boolean);

        set((s2) => {
          const tasks = { ...s2.tasks };
          for (const rid of allIds) delete tasks[rid];
          return { tasks: reWbs(tasks, task.projectId) };
        });
        get()._touch();
        return removed;
      },

      restoreTasks: (tasksToRestore) => {
        if (tasksToRestore.length === 0) return;
        set((s) => {
          const tasks = { ...s.tasks };
          for (const t of tasksToRestore) tasks[t.id] = t;
          return { tasks: reWbs(tasks, tasksToRestore[0].projectId) };
        });
        get()._touch();
      },

      duplicateTask: (id) => {
        const s = get();
        const src = s.tasks[id];
        if (!src) return null;
        const newId = genId("task");
        const siblings = Object.values(s.tasks).filter(
          (t) => t.projectId === src.projectId && t.parentTaskId === src.parentTaskId
        );
        const copy: Task = {
          ...src,
          id: newId,
          name: `${src.name} のコピー`,
          sortOrder: siblings.length,
          createdAt: nowIso(),
          updatedAt: nowIso(),
        };
        set((s2) => {
          const tasks = { ...s2.tasks, [newId]: copy };
          return { tasks: reWbs(tasks, src.projectId) };
        });
        get()._touch();
        return newId;
      },

      indentTask: (id) => {
        const s = get();
        const task = s.tasks[id];
        if (!task) return;
        const siblings = Object.values(s.tasks)
          .filter((t) => t.projectId === task.projectId && t.parentTaskId === task.parentTaskId)
          .sort((a, b) => a.sortOrder - b.sortOrder);
        const idx = siblings.findIndex((t) => t.id === id);
        if (idx <= 0) return; // no previous sibling to become parent
        const newParent = siblings[idx - 1];
        const newParentChildren = Object.values(s.tasks).filter(
          (t) => t.projectId === task.projectId && t.parentTaskId === newParent.id
        );
        set((s2) => {
          let tasks = {
            ...s2.tasks,
            [id]: { ...task, parentTaskId: newParent.id, sortOrder: newParentChildren.length, updatedAt: nowIso() },
          };
          tasks = normalizeSortOrders(tasks, task.parentTaskId);
          tasks = reWbs(tasks, task.projectId);
          return { tasks };
        });
        get()._touch();
      },

      outdentTask: (id) => {
        const s = get();
        const task = s.tasks[id];
        if (!task || !task.parentTaskId) return;
        const parent = s.tasks[task.parentTaskId];
        if (!parent) return;
        const grandParentId = parent.parentTaskId;
        const newSiblings = Object.values(s.tasks).filter(
          (t) => t.projectId === task.projectId && t.parentTaskId === grandParentId
        );
        const parentIndex = newSiblings.sort((a,b)=>a.sortOrder-b.sortOrder).findIndex(t => t.id === parent.id);
        set((s2) => {
          let tasks = {
            ...s2.tasks,
            [id]: { ...task, parentTaskId: grandParentId, sortOrder: parentIndex + 1, updatedAt: nowIso() },
          };
          tasks = normalizeSortOrders(tasks, task.parentTaskId);
          tasks = normalizeSortOrders(tasks, grandParentId);
          tasks = reWbs(tasks, task.projectId);
          return { tasks };
        });
        get()._touch();
      },

      moveTask: (id, targetParentId, index) => {
        const s = get();
        const task = s.tasks[id];
        if (!task) return;
        // prevent moving into own descendant
        const descendants = getDescendantIds(id, Object.values(s.tasks).filter(t => t.projectId === task.projectId));
        if (targetParentId && (targetParentId === id || descendants.includes(targetParentId))) return;

        set((s2) => {
          let tasks = { ...s2.tasks };
          const destSiblings = Object.values(tasks)
            .filter((t) => t.projectId === task.projectId && t.parentTaskId === targetParentId && t.id !== id)
            .sort((a, b) => a.sortOrder - b.sortOrder);
          destSiblings.splice(index, 0, { ...task, parentTaskId: targetParentId });
          destSiblings.forEach((t, i) => {
            tasks[t.id] = { ...tasks[t.id], parentTaskId: targetParentId, sortOrder: i, updatedAt: nowIso() };
          });
          tasks = normalizeSortOrders(tasks, task.parentTaskId);
          tasks = reWbs(tasks, task.projectId);
          return { tasks };
        });
        get()._touch();
      },

      reorderWithinParent: (parentId, orderedIds) => {
        set((s) => {
          const tasks = { ...s.tasks };
          let projectId: string | undefined;
          orderedIds.forEach((id, idx) => {
            if (tasks[id]) {
              projectId = tasks[id].projectId;
              tasks[id] = { ...tasks[id], sortOrder: idx, updatedAt: nowIso() };
            }
          });
          return projectId ? { tasks: reWbs(tasks, projectId) } : { tasks };
        });
        get()._touch();
      },

      addMilestone: (projectId, input) => {
        const id = genId("ms");
        const milestone: Milestone = {
          id,
          projectId,
          name: input.name,
          date: input.date,
          achieved: input.achieved ?? false,
          description: input.description ?? "",
        };
        set((s) => ({ milestones: { ...s.milestones, [id]: milestone } }));
        get()._touch();
        return id;
      },

      updateMilestone: (id, patch) => {
        set((s) => {
          const existing = s.milestones[id];
          if (!existing) return s;
          return { milestones: { ...s.milestones, [id]: { ...existing, ...patch } } };
        });
        get()._touch();
      },

      deleteMilestone: (id) => {
        set((s) => {
          const milestones = { ...s.milestones };
          delete milestones[id];
          return { milestones };
        });
        get()._touch();
      },

      addComment: (taskId, authorId, content) => {
        const id = genId("cmt");
        const comment: Comment = { id, taskId, authorId, content, createdAt: nowIso() };
        set((s) => ({ comments: { ...s.comments, [id]: comment } }));
        get()._touch();
        return id;
      },

      addIssueComment: (issueId, authorId, content) => {
        const id = genId("cmt");
        const comment: Comment = { id, issueId, authorId, content, createdAt: nowIso() };
        set((s) => ({ comments: { ...s.comments, [id]: comment } }));
        get()._touch();
        return id;
      },

      addTag: (name, color) => {
        const id = genId("tag");
        set((s) => ({ tags: { ...s.tags, [id]: { id, name, color } } }));
        return id;
      },

      addIssue: (projectId, input) => {
        const id = genId("issue");
        const issue: Issue = {
          id,
          projectId,
          type: input.type ?? "REQUEST",
          title: input.title,
          description: input.description ?? "",
          status: input.status ?? "OPEN",
          priority: input.priority ?? "MEDIUM",
          reporterId: input.reporterId ?? null,
          assigneeId: input.assigneeId ?? null,
          dueDate: input.dueDate ?? null,
          relatedTaskId: input.relatedTaskId ?? null,
          createdAt: nowIso(),
          updatedAt: nowIso(),
        };
        set((s) => ({ issues: { ...s.issues, [id]: issue } }));
        get()._touch();
        return id;
      },

      updateIssue: (id, patch) => {
        set((s) => {
          const existing = s.issues[id];
          if (!existing) return s;
          return { issues: { ...s.issues, [id]: { ...existing, ...patch, updatedAt: nowIso() } } };
        });
        get()._touch();
      },

      deleteIssue: (id) => {
        const existing = get().issues[id];
        if (!existing) return null;
        set((s) => {
          const issues = { ...s.issues };
          delete issues[id];
          return { issues };
        });
        get()._touch();
        return existing;
      },

      restoreIssue: (issue) => {
        set((s) => ({ issues: { ...s.issues, [issue.id]: issue } }));
        get()._touch();
      },
    }),
    {
      name: "wbs-app-storage",
      version: 1,
    }
  )
);

function compareWbsNumber(a: string, b: string): number {
  const as = a.split(".").map(Number);
  const bs = b.split(".").map(Number);
  const len = Math.max(as.length, bs.length);
  for (let i = 0; i < len; i++) {
    const diff = (as[i] ?? 0) - (bs[i] ?? 0);
    if (diff !== 0) return diff;
  }
  return 0;
}

export function useProjectTasks(projectId: string): Task[] {
  // Select the raw records object (stable reference until the store actually
  // changes) and derive the filtered/sorted array in a memo, rather than
  // returning a freshly-allocated array from the zustand selector itself —
  // the latter reports a "changed" snapshot on every call and loops forever.
  const tasksRecord = useAppStore((s) => s.tasks);
  return React.useMemo(
    () =>
      Object.values(tasksRecord)
        .filter((t) => t.projectId === projectId)
        .sort((a, b) => compareWbsNumber(a.wbsNumber, b.wbsNumber)),
    [tasksRecord, projectId]
  );
}

export const STATUS_SET: TaskStatus[] = ["NOT_STARTED", "IN_PROGRESS", "IN_REVIEW", "ON_HOLD", "DONE"];
export const PRIORITY_SET: TaskPriority[] = ["LOW", "MEDIUM", "HIGH", "URGENT"];
export const PROJECT_STATUS_SET: ProjectStatus[] = ["PLANNING", "ACTIVE", "ON_HOLD", "COMPLETED", "ARCHIVED"];
export const ISSUE_STATUS_SET: IssueStatus[] = ISSUE_STATUSES;
export const ISSUE_TYPE_SET: IssueType[] = ISSUE_TYPES;

export function useProjectIssues(projectId: string) {
  const issuesRecord = useAppStore((s) => s.issues);
  return React.useMemo(
    () =>
      Object.values(issuesRecord)
        .filter((i) => i.projectId === projectId)
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
    [issuesRecord, projectId]
  );
}
