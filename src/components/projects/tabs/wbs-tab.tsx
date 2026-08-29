"use client";

import { ListTree } from "lucide-react";
import { EmptyState } from "@/components/empty-state";

export function WbsTab({ projectId }: { projectId: string }) {
  return (
    <div className="p-4 md:p-6">
      <EmptyState
        icon={ListTree}
        title="WBS編集は準備中です"
        description="Phase 2で実装予定です。"
      />
    </div>
  );
}
