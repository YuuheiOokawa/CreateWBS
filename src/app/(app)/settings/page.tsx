"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useHasMounted } from "@/hooks/use-has-mounted";

export default function SettingsPage() {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useHasMounted();

  return (
    <div className="max-w-2xl space-y-6 p-4 md:p-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">設定</h1>
        <p className="mt-0.5 text-sm text-muted-foreground">アカウントと表示の設定を管理します</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">プロフィール</CardTitle>
          <CardDescription>あなたの表示情報です</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-3">
            <Avatar className="size-14">
              <AvatarFallback className="bg-brand/15 text-lg text-brand">山</AvatarFallback>
            </Avatar>
            <div className="space-y-1">
              <p className="font-medium">山田太郎</p>
              <p className="text-sm text-muted-foreground">yamada@example.com</p>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>表示名</Label>
              <Input defaultValue="山田太郎" />
            </div>
            <div className="space-y-1.5">
              <Label>メールアドレス</Label>
              <Input defaultValue="yamada@example.com" disabled />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">表示設定</CardTitle>
          <CardDescription>アプリの見た目を切り替えます</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between rounded-lg border px-4 py-3">
            <div>
              <p className="text-sm font-medium">ダークモード</p>
              <p className="text-xs text-muted-foreground">画面全体を暗い配色にします</p>
            </div>
            {mounted && (
              <Switch
                checked={resolvedTheme === "dark"}
                onCheckedChange={(v) => setTheme(v ? "dark" : "light")}
              />
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">通知</CardTitle>
          <CardDescription>更新やコメントの通知設定</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between rounded-lg border px-4 py-3">
            <p className="text-sm font-medium">期限超過タスクの通知</p>
            <Switch defaultChecked />
          </div>
          <div className="flex items-center justify-between rounded-lg border px-4 py-3">
            <p className="text-sm font-medium">コメント通知</p>
            <Switch defaultChecked />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
