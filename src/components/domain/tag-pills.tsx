"use client";

import * as React from "react";
import { Tag as TagIcon, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/store/app-store";

export function TagPills({ tagIds, className }: { tagIds: string[]; className?: string }) {
  const tags = useAppStore((s) => s.tags);
  if (tagIds.length === 0) return null;
  return (
    <div className={className}>
      {tagIds.map((id) => {
        const tag = tags[id];
        if (!tag) return null;
        return (
          <Badge
            key={id}
            variant="outline"
            className="mr-1 mb-1 border-transparent"
            style={{ backgroundColor: `${tag.color}18`, color: tag.color }}
          >
            {tag.name}
          </Badge>
        );
      })}
    </div>
  );
}

export function TagPicker({
  value,
  onChange,
}: {
  value: string[];
  onChange: (tagIds: string[]) => void;
}) {
  const tags = useAppStore((s) => s.tags);
  const tagList = Object.values(tags);

  const toggle = (id: string) => {
    onChange(value.includes(id) ? value.filter((v) => v !== id) : [...value, id]);
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className="h-7 gap-1 text-xs">
          <TagIcon className="size-3.5" /> タグ
          {value.length > 0 && <Badge variant="secondary" className="ml-1">{value.length}</Badge>}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-56" align="start">
        <div className="space-y-1">
          {tagList.map((tag) => (
            <label key={tag.id} className="flex cursor-pointer items-center gap-2 rounded-md px-1.5 py-1.5 text-sm hover:bg-accent">
              <Checkbox checked={value.includes(tag.id)} onCheckedChange={() => toggle(tag.id)} />
              <span className="size-2.5 rounded-full" style={{ backgroundColor: tag.color }} />
              {tag.name}
            </label>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}

export function TagChip({ id, onRemove }: { id: string; onRemove?: () => void }) {
  const tag = useAppStore((s) => s.tags[id]);
  if (!tag) return null;
  return (
    <Badge
      variant="outline"
      className="gap-1 border-transparent"
      style={{ backgroundColor: `${tag.color}18`, color: tag.color }}
    >
      {tag.name}
      {onRemove && (
        <button type="button" onClick={onRemove} className="ml-0.5 hover:opacity-70">
          <X className="size-3" />
        </button>
      )}
    </Badge>
  );
}
