"use client";

import * as React from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { notFound } from "next/navigation";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { ProjectHeader } from "@/components/projects/project-header";
import { ProjectFormDialog } from "@/components/projects/project-form-dialog";
import { OverviewTab } from "@/components/projects/tabs/overview-tab";
import { MembersTab } from "@/components/projects/tabs/members-tab";
import { ProjectSettingsTab } from "@/components/projects/tabs/project-settings-tab";
import { WbsTab } from "@/components/projects/tabs/wbs-tab";
import { GanttTab } from "@/components/projects/tabs/gantt-tab";
import { BoardTab } from "@/components/projects/tabs/board-tab";
import { IssuesTab } from "@/components/projects/tabs/issues-tab";
import { useAppStore } from "@/store/app-store";
import { computeProjectHealth } from "@/lib/wbs-utils";

const TABS = ["overview", "wbs", "gantt", "board", "issues", "members", "settings"] as const;

export default function ProjectDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const searchParams = useSearchParams();
  const hydrated = useAppStore((s) => s.hydrated);
  const project = useAppStore((s) => s.projects[params.id]);
  const allTasks = useAppStore((s) => s.tasks);
  const allMilestones = useAppStore((s) => s.milestones);
  const [editOpen, setEditOpen] = React.useState(false);

  const tabParam = searchParams.get("tab");
  const tab = (TABS as readonly string[]).includes(tabParam ?? "") ? tabParam! : "overview";

  const setTab = (t: string) => {
    const sp = new URLSearchParams(searchParams.toString());
    sp.set("tab", t);
    router.replace(`/projects/${params.id}?${sp.toString()}`, { scroll: false });
  };

  if (!hydrated) {
    return (
      <div className="space-y-4 p-6">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (!project) {
    notFound();
  }

  const tasks = Object.values(allTasks).filter((t) => t.projectId === project.id);
  const milestones = Object.values(allMilestones).filter((m) => m.projectId === project.id);
  const progress = tasks.length
    ? Math.round(tasks.reduce((s, t) => s + t.progress, 0) / tasks.length)
    : 0;
  const health = computeProjectHealth(tasks);

  return (
    <div className="flex min-h-full flex-col">
      <ProjectHeader project={project} progress={progress} health={health} onEdit={() => setEditOpen(true)} />

      <Tabs value={tab} onValueChange={setTab} className="flex-1 gap-0">
        <div className="border-b border-border bg-card px-4 md:px-6">
          <TabsList className="h-11 w-full justify-start bg-transparent p-0">
            <TabsTrigger value="overview" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-brand rounded-none">概要</TabsTrigger>
            <TabsTrigger value="wbs" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-brand rounded-none">WBS</TabsTrigger>
            <TabsTrigger value="gantt" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-brand rounded-none">ガント</TabsTrigger>
            <TabsTrigger value="board" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-brand rounded-none">ボード</TabsTrigger>
            <TabsTrigger value="issues" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-brand rounded-none">課題</TabsTrigger>
            <TabsTrigger value="members" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-brand rounded-none">メンバー</TabsTrigger>
            <TabsTrigger value="settings" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-brand rounded-none">設定</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="overview"><OverviewTab project={project} tasks={tasks} milestones={milestones} /></TabsContent>
        <TabsContent value="wbs" className="min-h-0"><WbsTab projectId={project.id} /></TabsContent>
        <TabsContent value="gantt" className="min-h-0"><GanttTab projectId={project.id} /></TabsContent>
        <TabsContent value="board" className="min-h-0"><BoardTab projectId={project.id} /></TabsContent>
        <TabsContent value="issues" className="min-h-0"><IssuesTab projectId={project.id} /></TabsContent>
        <TabsContent value="members"><MembersTab project={project} /></TabsContent>
        <TabsContent value="settings"><ProjectSettingsTab project={project} /></TabsContent>
      </Tabs>

      <ProjectFormDialog open={editOpen} onOpenChange={setEditOpen} project={project} />
    </div>
  );
}
