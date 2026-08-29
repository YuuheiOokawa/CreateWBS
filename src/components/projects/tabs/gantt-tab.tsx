"use client";

import { GanttChartSquare } from "lucide-react";
import { EmptyState } from "@/components/empty-state";

export function GanttTab({ projectId }: { projectId: string }) {
  return (
    <div className="p-4 md:p-6">
      <EmptyState
        icon={GanttChartSquare}
        title="ガントチャートは準備中です"
        description="Phase 4で実装予定です。"
      />
    </div>
  );
}
