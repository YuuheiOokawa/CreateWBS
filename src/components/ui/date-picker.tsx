"use client";

import * as React from "react";
import { CalendarIcon } from "lucide-react";
import { format, parseISO, isValid } from "date-fns";
import { ja } from "date-fns/locale";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

function toInputValue(date?: Date | null) {
  if (!date || !isValid(date)) return "";
  return format(date, "yyyy-MM-dd");
}

export function DatePicker({
  value,
  onChange,
  placeholder = "日付を選択",
  className,
  clearable = true,
}: {
  value?: Date | null;
  onChange: (date: Date | null) => void;
  placeholder?: string;
  className?: string;
  clearable?: boolean;
}) {
  const inputRef = React.useRef<HTMLInputElement>(null);

  return (
    <div className={cn("relative inline-flex items-center", className)}>
      <button
        type="button"
        onClick={() => {
          inputRef.current?.showPicker?.();
          inputRef.current?.focus();
        }}
        className={cn(
          "flex h-8 items-center gap-1.5 rounded-md border border-transparent px-2 text-sm hover:border-input hover:bg-accent transition-colors",
          !value && "text-muted-foreground"
        )}
      >
        <CalendarIcon className="size-3.5 shrink-0 opacity-60" />
        <span>{value && isValid(value) ? format(value, "M/d(E)", { locale: ja }) : placeholder}</span>
      </button>
      <input
        ref={inputRef}
        type="date"
        value={toInputValue(value)}
        onChange={(e) => {
          const v = e.target.value;
          if (!v) {
            onChange(null);
            return;
          }
          const d = parseISO(v);
          onChange(isValid(d) ? d : null);
        }}
        className="absolute inset-0 size-full cursor-pointer opacity-0"
        aria-label={placeholder}
      />
      {clearable && value && (
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          className="ml-0.5 text-muted-foreground"
          onClick={(e) => {
            e.stopPropagation();
            onChange(null);
          }}
        >
          ×
        </Button>
      )}
    </div>
  );
}
