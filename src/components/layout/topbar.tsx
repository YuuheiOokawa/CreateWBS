"use client";

import { Bell, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

import { Button } from "@/components/ui/button";
import { GlobalSearch } from "./global-search";
import { SaveIndicator } from "@/components/save-indicator";
import { useHasMounted } from "@/hooks/use-has-mounted";

export function Topbar() {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useHasMounted();

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border bg-background/85 px-4 backdrop-blur md:px-6">
      <div className="flex flex-1 items-center gap-3">
        <GlobalSearch />
      </div>
      <div className="flex items-center gap-1.5">
        <SaveIndicator className="mr-1 hidden sm:flex" />
        <Button
          variant="ghost"
          size="icon"
          aria-label="通知"
          className="text-muted-foreground"
        >
          <Bell className="size-4" />
        </Button>
        {mounted && (
          <Button
            variant="ghost"
            size="icon"
            aria-label="テーマ切り替え"
            className="text-muted-foreground"
            onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
          >
            {resolvedTheme === "dark" ? (
              <Sun className="size-4" />
            ) : (
              <Moon className="size-4" />
            )}
          </Button>
        )}
      </div>
    </header>
  );
}
