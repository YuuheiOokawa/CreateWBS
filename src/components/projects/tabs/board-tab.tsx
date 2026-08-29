"use client";

import { Kanban } from "lucide-react";
import { EmptyState } from "@/components/empty-state";

export function BoardTab({ projectId }: { projectId: string }) {
  return (
    <div className="p-4 md:p-6">
      <EmptyState
        icon={Kanban}
        title="ボード表示は準備中です"
        description="Phase 4で実装予定です。"
      />
    </div>
  );
}
