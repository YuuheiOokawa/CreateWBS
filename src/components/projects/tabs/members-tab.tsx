"use client";

import * as React from "react";
import { UserPlus, X } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MemberAvatar } from "@/components/domain/member-avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAppStore } from "@/store/app-store";
import { ROLE_LABEL, type Project } from "@/lib/types";

export function MembersTab({ project }: { project: Project }) {
  const members = useAppStore((s) => s.members);
  const updateProject = useAppStore((s) => s.updateProject);
  const allMembers = Object.values(members);
  const projectMembers = project.memberIds.map((id) => members[id]).filter(Boolean);
  const availableMembers = allMembers.filter((m) => !project.memberIds.includes(m.id));

  return (
    <div className="space-y-4 p-4 md:p-6">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-muted-foreground">
          メンバー ({projectMembers.length}名)
        </h2>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button size="sm" variant="outline" disabled={availableMembers.length === 0}>
              <UserPlus /> メンバーを追加
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {availableMembers.map((m) => (
              <DropdownMenuItem
                key={m.id}
                onSelect={() =>
                  updateProject(project.id, { memberIds: [...project.memberIds, m.id] })
                }
              >
                <MemberAvatar memberId={m.id} size="xs" />
                {m.displayName}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {projectMembers.map((m) => (
          <Card key={m.id} className="flex-row items-center gap-3 p-4">
            <MemberAvatar memberId={m.id} size="md" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{m.displayName}</p>
              <p className="truncate text-xs text-muted-foreground">{m.email}</p>
            </div>
            <Badge variant="outline">{ROLE_LABEL[m.role]}</Badge>
            <Button
              variant="ghost"
              size="icon-sm"
              className="text-muted-foreground"
              onClick={() =>
                updateProject(project.id, {
                  memberIds: project.memberIds.filter((id) => id !== m.id),
                })
              }
            >
              <X className="size-4" />
            </Button>
          </Card>
        ))}
      </div>
    </div>
  );
}
