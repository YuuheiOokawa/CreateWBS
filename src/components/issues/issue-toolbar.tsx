"use client";

import { Plus, Search, LayoutList, Kanban } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { IssueFilterPopover, type IssueFilterState } from "./issue-filter";

export function IssueToolbar({
  onAddIssue,
  query,
  onQueryChange,
  filter,
  onFilterChange,
  view,
  onViewChange,
}: {
  onAddIssue: () => void;
  query: string;
  onQueryChange: (v: string) => void;
  filter: IssueFilterState;
  onFilterChange: (v: IssueFilterState) => void;
  view: "list" | "board";
  onViewChange: (v: "list" | "board") => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-border px-4 py-3 md:px-6">
      <Button onClick={onAddIssue} className="shrink-0">
        <Plus /> 課題を作成
      </Button>
      <div className="relative w-full max-w-56">
        <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="タイトルで検索"
          className="h-8 pl-8 text-sm"
        />
      </div>
      <IssueFilterPopover value={filter} onChange={onFilterChange} />
      <div className="ml-auto flex items-center gap-1 rounded-lg border p-0.5">
        <Button variant={view === "list" ? "secondary" : "ghost"} size="icon-sm" onClick={() => onViewChange("list")}>
          <LayoutList className="size-4" />
        </Button>
        <Button variant={view === "board" ? "secondary" : "ghost"} size="icon-sm" onClick={() => onViewChange("board")}>
          <Kanban className="size-4" />
        </Button>
      </div>
    </div>
  );
}
