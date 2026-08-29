"use client";

import Link from "next/link";
import { format, parseISO } from "date-fns";
import { ja } from "date-fns/locale";
import { CheckCircle2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MemberAvatar } from "@/components/domain/member-avatar";
import { PriorityBadge } from "@/components/domain/priority-badge";
import { OverdueTag } from "@/components/domain/overdue-tag";
import { isOverdue } from "@/lib/wbs-utils";
import type { Task } from "@/lib/types";

export function TodayTasksList({ tasks }: { tasks: Task[] }) {
  return (
    <Card className="p-0">
      <CardHeader className="pb-0">
        <CardTitle className="text-base">今日やること</CardTitle>
      </CardHeader>
      <CardContent className="pt-3">
        {tasks.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-8 text-center text-sm text-muted-foreground">
            <CheckCircle2 className="size-8 text-success" />
            今日対応すべきタスクはありません
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {tasks.map((t) => (
              <li key={t.id}>
                <Link
                  href={`/projects/${t.projectId}?tab=wbs&task=${t.id}`}
                  className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0 hover:opacity-80"
                >
                  <MemberAvatar memberId={t.assigneeId} size="xs" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{t.name}</p>
                    <div className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
                      {t.plannedEnd && (
                        <span>{format(parseISO(t.plannedEnd), "M/d(E)", { locale: ja })}まで</span>
                      )}
                      {isOverdue(t) && <OverdueTag />}
                    </div>
                  </div>
                  <PriorityBadge priority={t.priority} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
