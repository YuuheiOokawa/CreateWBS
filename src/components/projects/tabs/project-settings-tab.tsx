"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Copy, Trash2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { ProjectFormDialog } from "@/components/projects/project-form-dialog";
import { useAppStore } from "@/store/app-store";
import type { Project } from "@/lib/types";

export function ProjectSettingsTab({ project }: { project: Project }) {
  const router = useRouter();
  const duplicateProject = useAppStore((s) => s.duplicateProject);
  const deleteProject = useAppStore((s) => s.deleteProject);
  const [editOpen, setEditOpen] = React.useState(false);

  return (
    <div className="max-w-2xl space-y-6 p-4 md:p-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">プロジェクト情報</CardTitle>
          <CardDescription>名称・期間・メンバーなどの基本情報を編集します</CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="outline" onClick={() => setEditOpen(true)}>編集する</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">プロジェクトの複製</CardTitle>
          <CardDescription>このプロジェクトのWBS構成をベースに新規プロジェクトを作成します</CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            variant="outline"
            onClick={() => {
              const id = duplicateProject(project.id);
              toast.success("プロジェクトを複製しました");
              router.push(`/projects/${id}`);
            }}
          >
            <Copy /> このプロジェクトを複製
          </Button>
        </CardContent>
      </Card>

      <Card className="border-destructive/30">
        <CardHeader>
          <CardTitle className="text-base text-destructive">危険な操作</CardTitle>
          <CardDescription>プロジェクトを削除すると元に戻せません</CardDescription>
        </CardHeader>
        <CardContent>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive"><Trash2 /> プロジェクトを削除</Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>本当に削除しますか？</AlertDialogTitle>
                <AlertDialogDescription>
                  「{project.name}」とすべての関連タスクが完全に削除されます。この操作は元に戻せません。
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>キャンセル</AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => {
                    deleteProject(project.id);
                    toast.success("プロジェクトを削除しました");
                    router.push("/projects");
                  }}
                >
                  削除する
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </CardContent>
      </Card>

      <ProjectFormDialog open={editOpen} onOpenChange={setEditOpen} project={project} />
    </div>
  );
}
