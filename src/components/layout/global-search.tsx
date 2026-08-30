"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Search, FolderKanban, ListChecks, User, Tag as TagIcon, Inbox } from "lucide-react";

import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/store/app-store";

export function GlobalSearch() {
  const [open, setOpen] = React.useState(false);
  const router = useRouter();
  const projects = useAppStore((s) => s.projects);
  const tasks = useAppStore((s) => s.tasks);
  const members = useAppStore((s) => s.members);
  const tags = useAppStore((s) => s.tags);
  const issues = useAppStore((s) => s.issues);

  React.useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  const go = (href: string) => {
    setOpen(false);
    router.push(href);
  };

  const projectList = Object.values(projects);
  const taskList = Object.values(tasks);
  const memberList = Object.values(members);
  const tagList = Object.values(tags);
  const issueList = Object.values(issues);

  return (
    <>
      <Button
        variant="outline"
        onClick={() => setOpen(true)}
        className="h-9 w-full max-w-sm justify-start gap-2 text-muted-foreground sm:w-64"
      >
        <Search className="size-4" />
        <span className="flex-1 text-left">検索...</span>
        <kbd className="hidden rounded border bg-muted px-1.5 py-0.5 text-[10px] sm:inline">
          ⌘K
        </kbd>
      </Button>
      <CommandDialog open={open} onOpenChange={setOpen} title="検索" description="プロジェクト・タスク・担当者・タグ・課題を検索">
        <CommandInput placeholder="プロジェクト・タスク・担当者・タグ・課題を検索..." />
        <CommandList>
          <CommandEmpty>該当する結果がありません</CommandEmpty>
          <CommandGroup heading="プロジェクト">
            {projectList.map((p) => (
              <CommandItem key={p.id} value={`project-${p.name}-${p.code}-${p.description}`} onSelect={() => go(`/projects/${p.id}`)}>
                <FolderKanban style={{ color: p.color }} />
                {p.name}
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandGroup heading="タスク">
            {taskList.map((t) => (
              <CommandItem
                key={t.id}
                value={`task-${t.name}-${t.wbsNumber}-${t.description ?? ""}-${t.notes ?? ""}`}
                onSelect={() => go(`/projects/${t.projectId}?tab=wbs&task=${t.id}`)}
              >
                <ListChecks />
                <span className="truncate">{t.wbsNumber} {t.name}</span>
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandGroup heading="担当者">
            {memberList.map((m) => (
              <CommandItem key={m.id} value={`member-${m.displayName}`} onSelect={() => go(`/my-tasks`)}>
                <User />
                {m.displayName}
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandGroup heading="タグ">
            {tagList.map((tag) => (
              <CommandItem key={tag.id} value={`tag-${tag.name}`} onSelect={() => setOpen(false)}>
                <TagIcon style={{ color: tag.color }} />
                {tag.name}
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandGroup heading="課題">
            {issueList.map((i) => (
              <CommandItem
                key={i.id}
                value={`issue-${i.title}-${i.description}`}
                onSelect={() => go(`/projects/${i.projectId}?tab=issues&issue=${i.id}`)}
              >
                <Inbox />
                <span className="truncate">{i.title}</span>
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </>
  );
}
