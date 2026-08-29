"use client";

import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useAppStore } from "@/store/app-store";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { UserRound } from "lucide-react";

function initials(name: string) {
  return name.slice(0, 1);
}

export function MemberAvatar({
  memberId,
  size = "sm",
  showName = false,
}: {
  memberId: string | null;
  size?: "xs" | "sm" | "md";
  showName?: boolean;
}) {
  const member = useAppStore((s) => (memberId ? s.members[memberId] : undefined));
  const sizeClass = size === "xs" ? "size-6 text-[10px]" : size === "md" ? "size-9 text-sm" : "size-7 text-xs";

  if (!member) {
    return (
      <div className="flex items-center gap-2">
        <Avatar className={sizeClass}>
          <AvatarFallback className="bg-muted text-muted-foreground">
            <UserRound className="size-3.5" />
          </AvatarFallback>
        </Avatar>
        {showName && <span className="text-sm text-muted-foreground">未割当</span>}
      </div>
    );
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <div className="flex items-center gap-2">
          <Avatar className={sizeClass}>
            <AvatarFallback
              style={{ backgroundColor: `${member.avatarColor}22`, color: member.avatarColor }}
            >
              {initials(member.displayName)}
            </AvatarFallback>
          </Avatar>
          {showName && <span className="truncate text-sm">{member.displayName}</span>}
        </div>
      </TooltipTrigger>
      <TooltipContent>{member.displayName}</TooltipContent>
    </Tooltip>
  );
}

export function AssigneePicker({
  value,
  onChange,
}: {
  value: string | null;
  onChange: (memberId: string | null) => void;
}) {
  const members = useAppStore((s) => s.members);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring/30"
        onClick={(e) => e.stopPropagation()}
      >
        <MemberAvatar memberId={value} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-48">
        <DropdownMenuItem onSelect={() => onChange(null)}>
          <UserRound className="size-4" /> 未割当
        </DropdownMenuItem>
        {Object.values(members).map((m) => (
          <DropdownMenuItem key={m.id} onSelect={() => onChange(m.id)} className={cn(value === m.id && "bg-accent")}>
            <MemberAvatar memberId={m.id} size="xs" />
            {m.displayName}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
