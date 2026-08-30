import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";
import { MEMBERS, TAGS, createSampleProjectData } from "../src/lib/mock-data";

async function main() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is not set");
  const adapter = new PrismaNeon({ connectionString });
  const prisma = new PrismaClient({ adapter });

  const { project, tasks, milestones, comments, issues } = createSampleProjectData();

  console.log("Seeding users...");
  for (const m of MEMBERS) {
    await prisma.user.upsert({
      where: { email: m.email },
      update: {},
      create: {
        id: m.id,
        name: m.name,
        displayName: m.displayName,
        email: m.email,
        avatarColor: m.avatarColor,
      },
    });
  }

  console.log("Seeding project...");
  await prisma.project.upsert({
    where: { code: project.code },
    update: {},
    create: {
      id: project.id,
      name: project.name,
      code: project.code,
      description: project.description,
      startDate: new Date(project.startDate),
      endDate: new Date(project.endDate),
      status: project.status,
      color: project.color,
      members: {
        create: project.memberIds.map((userId) => ({ userId, role: "MEMBER" as const })),
      },
    },
  });

  console.log("Seeding tags...");
  for (const t of TAGS) {
    await prisma.tag.upsert({
      where: { id: t.id },
      update: {},
      create: { id: t.id, projectId: project.id, name: t.name, color: t.color },
    });
  }

  console.log(`Seeding ${tasks.length} tasks...`);
  // Two passes: create tasks without parent links first, then set parentTaskId.
  for (const t of tasks) {
    await prisma.task.upsert({
      where: { id: t.id },
      update: {},
      create: {
        id: t.id,
        projectId: t.projectId,
        wbsNumber: t.wbsNumber,
        name: t.name,
        description: t.description,
        sortOrder: t.sortOrder,
        assigneeId: t.assigneeId,
        status: t.status,
        priority: t.priority,
        plannedStart: t.plannedStart ? new Date(t.plannedStart) : null,
        plannedEnd: t.plannedEnd ? new Date(t.plannedEnd) : null,
        actualStart: t.actualStart ? new Date(t.actualStart) : null,
        actualEnd: t.actualEnd ? new Date(t.actualEnd) : null,
        progress: t.progress,
        progressMode: t.progressMode,
        estimatedHours: t.estimatedHours,
        actualHours: t.actualHours,
        notes: t.notes,
        tags: {
          create: t.tagIds.map((tagId) => ({ tagId })),
        },
      },
    });
  }
  for (const t of tasks) {
    if (t.parentTaskId) {
      await prisma.task.update({ where: { id: t.id }, data: { parentTaskId: t.parentTaskId } });
    }
  }

  console.log("Seeding milestones...");
  for (const m of milestones) {
    await prisma.milestone.upsert({
      where: { id: m.id },
      update: {},
      create: {
        id: m.id,
        projectId: m.projectId,
        name: m.name,
        date: new Date(m.date),
        achieved: m.achieved,
        description: m.description ?? "",
      },
    });
  }

  console.log("Seeding comments...");
  // Only task-attached comments are seeded; issue-attached comments have no
  // Prisma model yet (issues currently live client-side only).
  for (const c of comments) {
    if (!c.taskId) continue;
    await prisma.comment.upsert({
      where: { id: c.id },
      update: {},
      create: {
        id: c.id,
        taskId: c.taskId,
        authorId: c.authorId,
        content: c.content,
        createdAt: new Date(c.createdAt),
      },
    });
  }

  console.log(`Seeding ${issues.length} issues...`);
  for (const i of issues) {
    await prisma.issue.upsert({
      where: { id: i.id },
      update: {},
      create: {
        id: i.id,
        projectId: i.projectId,
        type: i.type,
        title: i.title,
        description: i.description,
        status: i.status,
        priority: i.priority,
        reporterId: i.reporterId,
        assigneeId: i.assigneeId,
        dueDate: i.dueDate ? new Date(i.dueDate) : null,
        relatedTaskId: i.relatedTaskId,
        createdAt: new Date(i.createdAt),
      },
    });
  }

  console.log("Seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
