"use client";

import { GanttChart } from "@/components/gantt/gantt-chart";

export function GanttTab({ projectId }: { projectId: string }) {
  return <GanttChart projectId={projectId} />;
}
