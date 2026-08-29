"use client";

import { format, parseISO } from "date-fns";
import { ja } from "date-fns/locale";
import { Card } from "@/components/ui/card";
import { StatusBadge } from "@/components/domain/status-badge";
import { MemberAvatar } from "@/components/domain/member-avatar";
import { ProgressBar } from "@/components/domain/progress-picker";
import { OverdueTag } from "@/components/domain/overdue-tag";
import { isOverdue } from "@/lib/wbs-utils";
import type { TaskNode } from "@/lib/wbs-utils";
import { cn } from "@/lib/utils";

export function WbsMobileList({
  nodes,
  onOpen,
}: {
  nodes: TaskNode[];
  onOpen: (id: string) => void;
}) {
  return (
    <div className="space-y-2 p-3">
      {nodes.map((node) => (
        <Card
          key={node.id}
          onClick={() => onOpen(node.id)}
          className={cn("gap-2 p-3.5 active:scale-[0.99]", node.depth > 0 && "ml-3 border-l-2")}
          style={node.depth > 0 ? { marginLeft: node.depth * 12 } : undefined}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">{node.wbsNumber}</p>
              <p className="truncate text-sm font-medium">{node.name}</p>
            </div>
            <MemberAvatar memberId={node.assigneeId} size="xs" />
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <StatusBadge status={node.status} />
            {isOverdue(node) && <OverdueTag />}
            {node.plannedEnd && (
              <span className="text-xs text-muted-foreground">
                〜{format(parseISO(node.plannedEnd), "M/d(E)", { locale: ja })}
              </span>
            )}
          </div>
          <ProgressBar value={node.progress} />
        </Card>
      ))}
    </div>
  );
}
