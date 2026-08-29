"use client";

import { Plus, Search, ChevronsDownUp, ChevronsUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { WbsFilterPopover, type WbsFilterState } from "./wbs-filter";

export function WbsToolbar({
  onAddTask,
  query,
  onQueryChange,
  onExpandAll,
  onCollapseAll,
  filter,
  onFilterChange,
  extra,
}: {
  onAddTask: () => void;
  query: string;
  onQueryChange: (v: string) => void;
  onExpandAll: () => void;
  onCollapseAll: () => void;
  filter: WbsFilterState;
  onFilterChange: (v: WbsFilterState) => void;
  extra?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-border px-4 py-3 md:px-6">
      <Button onClick={onAddTask} className="shrink-0">
        <Plus /> タスク追加
      </Button>
      <div className="relative w-full max-w-56">
        <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="タスク名で検索"
          className="h-8 pl-8 text-sm"
        />
      </div>
      <WbsFilterPopover value={filter} onChange={onFilterChange} />
      <div className="ml-auto flex flex-wrap items-center gap-1">
        {extra}
        <Button variant="outline" size="sm" onClick={onExpandAll}>
          <ChevronsUpDown /> 全て展開
        </Button>
        <Button variant="outline" size="sm" onClick={onCollapseAll}>
          <ChevronsDownUp /> 折りたたむ
        </Button>
      </div>
    </div>
  );
}
