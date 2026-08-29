"use client";

import * as React from "react";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

const PRESETS = [0, 25, 50, 75, 100];

export function ProgressBar({ value, className }: { value: number; className?: string }) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <Progress
        value={value}
        className="h-1.5 w-16"
        indicatorClassName={value >= 100 ? "bg-success" : undefined}
      />
      <span className="w-9 shrink-0 text-xs tabular-nums text-muted-foreground">{value}%</span>
    </div>
  );
}

export function ProgressPicker({
  value,
  onChange,
  disabled,
}: {
  value: number;
  onChange: (v: number) => void;
  disabled?: boolean;
}) {
  const [open, setOpen] = React.useState(false);
  const [draft, setDraft] = React.useState(String(value));

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        if (next) setDraft(String(value));
        setOpen(next);
      }}
    >
      <PopoverTrigger asChild disabled={disabled}>
        <button
          type="button"
          className="rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring/30 disabled:opacity-60"
          onClick={(e) => e.stopPropagation()}
        >
          <ProgressBar value={value} className="hover:opacity-80" />
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-56 space-y-3" onClick={(e) => e.stopPropagation()}>
        <div className="grid grid-cols-5 gap-1">
          {PRESETS.map((p) => (
            <Button
              key={p}
              size="sm"
              variant={value === p ? "default" : "outline"}
              className="px-0 text-xs"
              onClick={() => {
                onChange(p);
                setOpen(false);
              }}
            >
              {p}%
            </Button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <Input
            type="number"
            min={0}
            max={100}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            className="h-8"
          />
          <Button
            size="sm"
            onClick={() => {
              const n = Math.max(0, Math.min(100, Number(draft) || 0));
              onChange(n);
              setOpen(false);
            }}
          >
            設定
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
