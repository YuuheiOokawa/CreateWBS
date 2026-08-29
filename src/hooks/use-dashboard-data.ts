"use client";

import { useMemo } from "react";
import { parseISO, isToday, isValid, compareAsc } from "date-fns";
import { useAppStore } from "@/store/app-store";
import { isOverdue, isDueThisWeek, computeProjectHealth } from "@/lib/wbs-utils";
import type { Task } from "@/lib/types";

export function useDashboardData() {
  const projects = useAppStore((s) => s.projects);
  const tasks = useAppStore((s) => s.tasks);

  return useMemo(() => {
    const projectList = Object.values(projects);
    const taskList = Object.values(tasks);

    const activeProjects = projectList.filter((p) => p.status === "ACTIVE");
    const incompleteTasks = taskList.filter((t) => t.status !== "DONE");
    const overdueTasks = taskList.filter(isOverdue);
    const dueThisWeekTasks = taskList.filter(isDueThisWeek);
    const completionRate =
      taskList.length > 0
        ? Math.round(
            (taskList.filter((t) => t.status === "DONE").length / taskList.length) * 100
          )
        : 0;

    const recentProjects = [...projectList]
      .sort((a, b) => compareAsc(parseISO(b.updatedAt), parseISO(a.updatedAt)))
      .slice(0, 5);

    const projectProgress = projectList.map((p) => {
      const pTasks = taskList.filter((t) => t.projectId === p.id);
      const avg =
        pTasks.length > 0
          ? Math.round(pTasks.reduce((s, t) => s + t.progress, 0) / pTasks.length)
          : 0;
      return {
        project: p,
        progress: avg,
        taskCount: pTasks.length,
        overdueCount: pTasks.filter(isOverdue).length,
        health: computeProjectHealth(pTasks),
      };
    });

    const todayTasks: Task[] = taskList
      .filter((t) => {
        if (t.status === "DONE") return false;
        if (t.plannedEnd) {
          const d = parseISO(t.plannedEnd);
          if (isValid(d) && (isToday(d) || isOverdue(t))) return true;
        }
        return false;
      })
      .sort((a, b) => {
        const prioOrder = { URGENT: 0, HIGH: 1, MEDIUM: 2, LOW: 3 };
        return prioOrder[a.priority] - prioOrder[b.priority];
      })
      .slice(0, 8);

    return {
      projectCount: projectList.length,
      activeProjectCount: activeProjects.length,
      incompleteTaskCount: incompleteTasks.length,
      overdueTaskCount: overdueTasks.length,
      dueThisWeekCount: dueThisWeekTasks.length,
      completionRate,
      recentProjects,
      projectProgress,
      todayTasks,
    };
  }, [projects, tasks]);
}
