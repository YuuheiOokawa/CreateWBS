"use client";

import Link from "next/link";
import { formatDistanceToNow, parseISO } from "date-fns";
import { ja } from "date-fns/locale";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Project } from "@/lib/types";

export function RecentProjectsList({ projects }: { projects: Project[] }) {
  return (
    <Card className="p-0">
      <CardHeader className="pb-0">
        <CardTitle className="text-base">最近の更新</CardTitle>
      </CardHeader>
      <CardContent className="pt-3">
        {projects.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">まだ更新はありません</p>
        ) : (
          <ul className="divide-y divide-border">
            {projects.map((p) => (
              <li key={p.id}>
                <Link
                  href={`/projects/${p.id}`}
                  className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0 hover:opacity-80"
                >
                  <span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: p.color }} />
                  <span className="min-w-0 flex-1 truncate text-sm font-medium">{p.name}</span>
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {formatDistanceToNow(parseISO(p.updatedAt), { addSuffix: true, locale: ja })}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
