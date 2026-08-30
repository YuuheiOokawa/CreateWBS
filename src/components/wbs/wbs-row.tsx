"use client";

import * as React from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  ChevronRight,
  GripVertical,
  MoreHorizontal,
  Plus,
  Copy,
  Trash2,
  Indent,
  Outdent,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { Checkbox } from "@/components/ui/checkbox";
import { StatusPicker } from "@/components/domain/status-picker";
import { AssigneePicker } from "@/components/domain/member-avatar";
import { ProgressPicker } from "@/components/domain/progress-picker";
import { DatePicker } from "@/components/ui/date-picker";
import { OverdueTag } from "@/components/domain/overdue-tag";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { isOverdue } from "@/lib/wbs-utils";
import type { TaskNode } from "@/lib/wbs-utils";
import { useAppStore } from "@/store/app-store";
import { format, parseISO } from "date-fns";

function toDate(v: string | null) {
  return v ? parseISO(v) : null;
}
function toIso(d: Date | null) {
  return d ? format(d, "yyyy-MM-dd") : null;
}

export type DropPosition = "before" | "after" | "inside";

export const ROW_GRID =
  "grid grid-cols-[22px_28px_28px_minmax(0,1fr)_120px_112px_100px_100px_150px] items-center gap-1.5";

export const WbsRow = React.memo(function WbsRow({
  node,
  hasChildren,
  expanded,
  onToggleExpand,
  onOpenDetail,
  onAddChild,
  onDuplicate,
  onDelete,
  onIndent,
  onOutdent,
  onAddSiblingAfterEdit,
  autoEdit,
  selected,
  onToggleSelect,
  dropPosition,
}: {
  node: TaskNode;
  hasChildren: boolean;
  expanded: boolean;
  onToggleExpand: () => void;
  onOpenDetail: () => void;
  onAddChild: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onIndent: () => void;
  onOutdent: () => void;
  onAddSiblingAfterEdit: (name: string) => void;
  autoEdit?: boolean;
  selected?: boolean;
  onToggleSelect?: (e: React.MouseEvent) => void;
  dropPosition?: DropPosition | null;
}) {
  const updateTask = useAppStore((s) => s.updateTask);
  const [nameDraft, setNameDraft] = React.useState(node.name);
  // Lazily seeded from `autoEdit` at mount time only: a freshly-added task row
  // mounts once with autoEdit=true so its name field starts in edit mode.
  const [editing, setEditing] = React.useState(() => !!autoEdit);

  // Keep the draft in sync with external name changes (e.g. undo) while not
  // editing, adjusted during render rather than in an effect.
  const [prevName, setPrevName] = React.useState(node.name);
  if (!editing && node.name !== prevName) {
    setPrevName(node.name);
    setNameDraft(node.name);
  }

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: node.id,
  });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const commitName = () => {
    setEditing(false);
    const trimmed = nameDraft.trim();
    if (trimmed && trimmed !== node.name) {
      updateTask(node.id, { name: trimmed });
    } else if (!trimmed) {
      setNameDraft(node.name);
    }
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        ROW_GRID,
        "group relative border-b border-border px-2 py-1.5 text-sm hover:bg-accent/40",
        isDragging && "bg-accent/60",
        selected && "bg-brand/5",
        dropPosition === "inside" && "bg-brand/10 outline outline-2 -outline-offset-2 outline-brand/50"
      )}
      onClick={onOpenDetail}
    >
      {dropPosition === "before" && (
        <div className="pointer-events-none absolute inset-x-2 top-0 z-10 h-0.5 rounded-full bg-brand" />
      )}
      {dropPosition === "after" && (
        <div className="pointer-events-none absolute inset-x-2 bottom-0 z-10 h-0.5 rounded-full bg-brand" />
      )}

      <div onClick={(e) => e.stopPropagation()} className="flex items-center justify-center">
        <Checkbox
          checked={!!selected}
          onCheckedChange={() => {}}
          onClick={(e) => onToggleSelect?.(e as unknown as React.MouseEvent)}
          className={cn(!selected && "opacity-0 group-hover:opacity-100")}
          aria-label="タスクを選択"
        />
      </div>

      <button
        type="button"
        className="flex size-6 shrink-0 cursor-grab items-center justify-center rounded text-muted-foreground/50 opacity-0 hover:bg-accent group-hover:opacity-100 active:cursor-grabbing"
        onClick={(e) => e.stopPropagation()}
        {...attributes}
        {...listeners}
        aria-label="ドラッグして並び替え"
      >
        <GripVertical className="size-3.5" />
      </button>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onToggleExpand();
        }}
        className={cn(
          "flex size-6 shrink-0 items-center justify-center rounded text-muted-foreground hover:bg-accent",
          !hasChildren && "invisible"
        )}
      >
        <ChevronRight className={cn("size-3.5 transition-transform", expanded && "rotate-90")} />
      </button>

      <div className="flex min-w-0 items-center gap-1.5" style={{ paddingLeft: node.depth * 18 }}>
        <span className="shrink-0 text-xs tabular-nums text-muted-foreground">{node.wbsNumber}</span>
        {editing ? (
          <input
            autoFocus
            value={nameDraft}
            onClick={(e) => e.stopPropagation()}
            onChange={(e) => setNameDraft(e.target.value)}
            onBlur={commitName}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                commitName();
                onAddSiblingAfterEdit(nameDraft.trim() || node.name);
              } else if (e.key === "Escape") {
                setNameDraft(node.name);
                setEditing(false);
              } else if (e.key === "Tab") {
                e.preventDefault();
                commitName();
                if (e.shiftKey) onOutdent();
                else onIndent();
              }
            }}
            className="min-w-0 flex-1 rounded border border-brand bg-background px-1.5 py-0.5 text-sm outline-none"
          />
        ) : (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setEditing(true);
            }}
            className="min-w-0 flex-1 truncate rounded px-1.5 py-0.5 text-left hover:bg-accent"
            title={node.name}
          >
            {node.name}
          </button>
        )}
        {isOverdue(node) && <OverdueTag className="hidden shrink-0 lg:inline-flex" />}
      </div>

      <div onClick={(e) => e.stopPropagation()}>
        <AssigneePicker value={node.assigneeId} onChange={(v) => updateTask(node.id, { assigneeId: v })} />
      </div>
      <div onClick={(e) => e.stopPropagation()}>
        <StatusPicker value={node.status} onChange={(v) => updateTask(node.id, { status: v })} />
      </div>
      <div onClick={(e) => e.stopPropagation()} className="hidden sm:block">
        <DatePicker value={toDate(node.plannedStart)} onChange={(d) => updateTask(node.id, { plannedStart: toIso(d) })} placeholder="開始" />
      </div>
      <div onClick={(e) => e.stopPropagation()} className="hidden sm:block">
        <DatePicker value={toDate(node.plannedEnd)} onChange={(d) => updateTask(node.id, { plannedEnd: toIso(d) })} placeholder="終了" />
      </div>

      <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
        <ProgressPicker
          value={node.progress}
          disabled={node.progressMode === "AUTO_FROM_CHILDREN"}
          onChange={(v) => updateTask(node.id, { progress: v })}
        />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="ml-auto flex size-6 shrink-0 items-center justify-center rounded text-muted-foreground opacity-0 hover:bg-accent group-hover:opacity-100">
              <MoreHorizontal className="size-4" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onSelect={onAddChild}><Plus /> 子タスク追加</DropdownMenuItem>
            <DropdownMenuItem onSelect={onDuplicate}><Copy /> 複製</DropdownMenuItem>
            <DropdownMenuItem onSelect={onIndent}><Indent /> インデント</DropdownMenuItem>
            <DropdownMenuItem onSelect={onOutdent}><Outdent /> アウトデント</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" onSelect={onDelete}><Trash2 /> 削除</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
},
function areEqual(prev, next) {
  // Ignore callback identity (they're recreated every parent render but are
  // behaviorally stable per row id) so a row only re-renders when its own
  // data actually changed, not whenever an unrelated sibling/state updates.
  return (
    prev.node === next.node &&
    prev.hasChildren === next.hasChildren &&
    prev.expanded === next.expanded &&
    prev.autoEdit === next.autoEdit &&
    prev.selected === next.selected &&
    prev.dropPosition === next.dropPosition
  );
});
