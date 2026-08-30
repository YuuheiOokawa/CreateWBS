import { addDays, formatISO, subDays } from "date-fns";
import type {
  Comment,
  Issue,
  Member,
  Milestone,
  Project,
  ProjectData,
  Tag,
  Task,
} from "./types";
import { recalculateWbsNumbers } from "./wbs-utils";

const today = new Date(new Date().toDateString());
const iso = (d: Date) => formatISO(d, { representation: "date" });
const projectStart = subDays(today, 40);
const projectEnd = addDays(today, 50);

export const MEMBERS: Member[] = [
  {
    id: "m1",
    name: "yamada_taro",
    displayName: "山田太郎",
    email: "yamada@example.com",
    avatarColor: "#6366f1",
    role: "OWNER",
  },
  {
    id: "m2",
    name: "suzuki_hanako",
    displayName: "鈴木花子",
    email: "suzuki@example.com",
    avatarColor: "#0ea5e9",
    role: "MANAGER",
  },
  {
    id: "m3",
    name: "sato_kenji",
    displayName: "佐藤健二",
    email: "sato@example.com",
    avatarColor: "#10b981",
    role: "MEMBER",
  },
  {
    id: "m4",
    name: "takahashi_mika",
    displayName: "高橋美香",
    email: "takahashi@example.com",
    avatarColor: "#f59e0b",
    role: "MEMBER",
  },
  {
    id: "m5",
    name: "ito_ryo",
    displayName: "伊藤涼",
    email: "ito@example.com",
    avatarColor: "#ec4899",
    role: "MEMBER",
  },
];

export const TAGS: Tag[] = [
  { id: "tag1", name: "フロントエンド", color: "#6366f1" },
  { id: "tag2", name: "バックエンド", color: "#0ea5e9" },
  { id: "tag3", name: "インフラ", color: "#10b981" },
  { id: "tag4", name: "重要", color: "#ef4444" },
  { id: "tag5", name: "デザイン", color: "#ec4899" },
];

const PROJECT_ID = "p1";

let seq = 0;
function tid() {
  seq += 1;
  return `t${seq}`;
}

interface Draft {
  id: string;
  name: string;
  parentId: string | null;
  assigneeId: string | null;
  status: Task["status"];
  priority: Task["priority"];
  start: number;
  end: number;
  progress: number;
  est: number | null;
  actual: number | null;
  tagIds: string[];
  dependsOn?: string[];
}

const drafts: Draft[] = [];
function add(d: Omit<Draft, "id">) {
  const id = tid();
  drafts.push({ ...d, id });
  return id;
}

// 1. 要件定義
const reqId = add({
  name: "要件定義",
  parentId: null,
  assigneeId: "m2",
  status: "DONE",
  priority: "HIGH",
  start: -40,
  end: -30,
  progress: 100,
  est: 40,
  actual: 38,
  tagIds: ["tag4"],
});
add({ name: "現行業務整理", parentId: reqId, assigneeId: "m2", status: "DONE", priority: "MEDIUM", start: -40, end: -35, progress: 100, est: 16, actual: 14, tagIds: [] });
add({ name: "要件ヒアリング", parentId: reqId, assigneeId: "m3", status: "DONE", priority: "HIGH", start: -38, end: -33, progress: 100, est: 12, actual: 12, tagIds: [] });
add({ name: "要件レビュー・確定", parentId: reqId, assigneeId: "m1", status: "DONE", priority: "HIGH", start: -33, end: -30, progress: 100, est: 8, actual: 9, tagIds: ["tag4"] });

// 2. 基本設計
const basicId = add({
  name: "基本設計",
  parentId: null,
  assigneeId: "m2",
  status: "DONE",
  priority: "HIGH",
  start: -30,
  end: -18,
  progress: 100,
  est: 60,
  actual: 65,
  tagIds: [],
  dependsOn: [reqId],
});
add({ name: "画面設計", parentId: basicId, assigneeId: "m4", status: "DONE", priority: "MEDIUM", start: -30, end: -22, progress: 100, est: 24, actual: 26, tagIds: ["tag5", "tag1"] });
add({ name: "DB設計", parentId: basicId, assigneeId: "m3", status: "DONE", priority: "HIGH", start: -28, end: -20, progress: 100, est: 20, actual: 22, tagIds: ["tag2"] });
add({ name: "API設計", parentId: basicId, assigneeId: "m5", status: "DONE", priority: "MEDIUM", start: -24, end: -18, progress: 100, est: 16, actual: 17, tagIds: ["tag2"] });

// 3. 詳細設計
const detailId = add({
  name: "詳細設計",
  parentId: null,
  assigneeId: "m3",
  status: "DONE",
  priority: "MEDIUM",
  start: -18,
  end: -10,
  progress: 100,
  est: 40,
  actual: 40,
  tagIds: [],
  dependsOn: [basicId],
});
add({ name: "画面詳細設計", parentId: detailId, assigneeId: "m4", status: "DONE", priority: "MEDIUM", start: -18, end: -13, progress: 100, est: 16, actual: 15, tagIds: ["tag1"] });
add({ name: "バッチ処理設計", parentId: detailId, assigneeId: "m5", status: "DONE", priority: "LOW", start: -15, end: -10, progress: 100, est: 12, actual: 13, tagIds: ["tag2"] });
add({ name: "外部連携設計", parentId: detailId, assigneeId: "m3", status: "DONE", priority: "MEDIUM", start: -14, end: -10, progress: 100, est: 12, actual: 12, tagIds: ["tag2", "tag3"] });

// 4. 実装
const implId = add({
  name: "実装",
  parentId: null,
  assigneeId: null,
  status: "IN_PROGRESS",
  priority: "HIGH",
  start: -10,
  end: 20,
  progress: 55,
  est: 200,
  actual: 110,
  tagIds: [],
  dependsOn: [detailId],
});
add({ name: "認証機能実装", parentId: implId, assigneeId: "m5", status: "DONE", priority: "HIGH", start: -10, end: -2, progress: 100, est: 24, actual: 25, tagIds: ["tag2", "tag4"] });
add({ name: "プロジェクト管理画面実装", parentId: implId, assigneeId: "m4", status: "IN_PROGRESS", priority: "HIGH", start: -5, end: 5, progress: 70, est: 32, actual: 24, tagIds: ["tag1"] });
add({ name: "WBS/ガント機能実装", parentId: implId, assigneeId: "m4", status: "IN_PROGRESS", priority: "URGENT", start: -2, end: 12, progress: 40, est: 48, actual: 20, tagIds: ["tag1", "tag4"] });
add({ name: "ダッシュボードAPI実装", parentId: implId, assigneeId: "m5", status: "IN_PROGRESS", priority: "MEDIUM", start: 0, end: 8, progress: 30, est: 24, actual: 8, tagIds: ["tag2"] });
add({ name: "Excel/PDF出力実装", parentId: implId, assigneeId: "m3", status: "NOT_STARTED", priority: "MEDIUM", start: 6, end: 14, progress: 0, est: 20, actual: null, tagIds: ["tag2"] });
add({ name: "通知機能実装", parentId: implId, assigneeId: "m5", status: "ON_HOLD", priority: "LOW", start: 10, end: 20, progress: 0, est: 16, actual: null, tagIds: ["tag2"] });
add({ name: "インフラ構築(Vercel/Neon)", parentId: implId, assigneeId: "m3", status: "IN_PROGRESS", priority: "HIGH", start: -8, end: -1, progress: 90, est: 16, actual: 15, tagIds: ["tag3"] });

// 5. 単体テスト (has an overdue task on purpose)
const utId = add({
  name: "単体テスト",
  parentId: null,
  assigneeId: null,
  status: "IN_PROGRESS",
  priority: "MEDIUM",
  start: -3,
  end: 15,
  progress: 25,
  est: 60,
  actual: 12,
  tagIds: [],
  dependsOn: [implId],
});
add({ name: "画面系単体テスト", parentId: utId, assigneeId: "m4", status: "IN_PROGRESS", priority: "MEDIUM", start: -3, end: -1, progress: 60, est: 20, actual: 10, tagIds: ["tag1"] });
add({ name: "API単体テスト", parentId: utId, assigneeId: "m5", status: "ON_HOLD", priority: "MEDIUM", start: -1, end: 6, progress: 10, est: 20, actual: 2, tagIds: ["tag2"] });
add({ name: "バッチ単体テスト", parentId: utId, assigneeId: "m3", status: "NOT_STARTED", priority: "LOW", start: 2, end: 15, progress: 0, est: 20, actual: null, tagIds: [] });

// 6. 結合テスト
const itId = add({
  name: "結合テスト",
  parentId: null,
  assigneeId: "m2",
  status: "NOT_STARTED",
  priority: "MEDIUM",
  start: 16,
  end: 28,
  progress: 0,
  est: 48,
  actual: null,
  tagIds: [],
  dependsOn: [utId],
});
add({ name: "シナリオ作成", parentId: itId, assigneeId: "m2", status: "IN_REVIEW", priority: "MEDIUM", start: 10, end: 16, progress: 80, est: 16, actual: 14, tagIds: [] });
add({ name: "結合テスト実施", parentId: itId, assigneeId: "m3", status: "NOT_STARTED", priority: "MEDIUM", start: 16, end: 26, progress: 0, est: 32, actual: null, tagIds: [] });

// 7. 総合テスト・リリース準備 (deliberately overdue example)
const uatId = add({
  name: "総合テスト",
  parentId: null,
  assigneeId: "m1",
  status: "NOT_STARTED",
  priority: "HIGH",
  start: -4,
  end: -1,
  progress: 0,
  est: 24,
  actual: null,
  tagIds: ["tag4"],
  dependsOn: [itId],
});
add({ name: "受入テスト計画", parentId: uatId, assigneeId: "m1", status: "ON_HOLD", priority: "HIGH", start: -4, end: -2, progress: 20, est: 8, actual: 2, tagIds: [] });
add({ name: "受入テスト実施", parentId: uatId, assigneeId: "m2", status: "NOT_STARTED", priority: "HIGH", start: -2, end: -1, progress: 0, est: 16, actual: null, tagIds: ["tag4"] });

// 8. リリース
const relId = add({
  name: "リリース",
  parentId: null,
  assigneeId: "m1",
  status: "NOT_STARTED",
  priority: "URGENT",
  start: 29,
  end: 32,
  progress: 0,
  est: 16,
  actual: null,
  tagIds: ["tag3", "tag4"],
  dependsOn: [uatId],
});
add({ name: "本番環境準備", parentId: relId, assigneeId: "m3", status: "NOT_STARTED", priority: "HIGH", start: 29, end: 30, progress: 0, est: 8, actual: null, tagIds: ["tag3"] });
add({ name: "本番リリース作業", parentId: relId, assigneeId: "m1", status: "NOT_STARTED", priority: "URGENT", start: 31, end: 32, progress: 0, est: 8, actual: null, tagIds: ["tag4"] });

function draftToTask(d: Draft): Task {
  return {
    id: d.id,
    projectId: PROJECT_ID,
    wbsNumber: "",
    name: d.name,
    description: "",
    parentTaskId: d.parentId,
    sortOrder: 0,
    assigneeId: d.assigneeId,
    status: d.status,
    priority: d.priority,
    plannedStart: iso(addDays(today, d.start)),
    plannedEnd: iso(addDays(today, d.end)),
    actualStart: d.progress > 0 ? iso(addDays(today, d.start)) : null,
    actualEnd: d.status === "DONE" ? iso(addDays(today, d.end)) : null,
    progress: d.progress,
    progressMode: "MANUAL",
    estimatedHours: d.est,
    actualHours: d.actual,
    dependsOn: d.dependsOn ?? [],
    tagIds: d.tagIds,
    notes: "",
    createdAt: iso(projectStart),
    updatedAt: iso(today),
  };
}

const sortSeq: Record<string, number> = {};
function nextSort(parentId: string | null) {
  const key = parentId ?? "root";
  sortSeq[key] = (sortSeq[key] ?? 0) + 1;
  return sortSeq[key];
}

export function createSampleProjectData(): ProjectData {
  const tasks = drafts.map((d) => {
    const t = draftToTask(d);
    t.sortOrder = nextSort(d.parentId);
    return t;
  });
  const numbered = recalculateWbsNumbers(tasks);

  const project: Project = {
    id: PROJECT_ID,
    name: "新規Webシステム開発",
    code: "WEB-2026-01",
    description:
      "社内基幹システムを刷新するWebシステム開発プロジェクト。要件定義からリリースまでを一気通貫で推進する。",
    startDate: iso(projectStart),
    endDate: iso(projectEnd),
    status: "ACTIVE",
    color: "#6366f1",
    memberIds: MEMBERS.map((m) => m.id),
    createdAt: iso(projectStart),
    updatedAt: iso(today),
  };

  const milestones: Milestone[] = [
    { id: "ms1", projectId: PROJECT_ID, name: "要件確定", date: iso(addDays(today, -30)), achieved: true },
    { id: "ms2", projectId: PROJECT_ID, name: "基本設計完了", date: iso(addDays(today, -18)), achieved: true },
    { id: "ms3", projectId: PROJECT_ID, name: "総合テスト完了", date: iso(addDays(today, 28)), achieved: false },
    { id: "ms4", projectId: PROJECT_ID, name: "本番稼働", date: iso(addDays(today, 32)), achieved: false, description: "本番環境でのサービス開始" },
  ];

  const comments: Comment[] = [
    {
      id: "c1",
      taskId: numbered.find((t) => t.name === "WBS/ガント機能実装")!.id,
      authorId: "m2",
      content: "ドラッグ&ドロップでの日付変更、来週頭までにお願いします。",
      createdAt: iso(subDays(today, 2)),
    },
    {
      id: "c2",
      taskId: numbered.find((t) => t.name === "WBS/ガント機能実装")!.id,
      authorId: "m4",
      content: "承知しました。まずは表示側から着手します。",
      createdAt: iso(subDays(today, 1)),
    },
    {
      id: "c3",
      taskId: numbered.find((t) => t.name === "受入テスト実施")!.id,
      authorId: "m1",
      content: "遅延気味なので、テスト観点の優先順位を整理しましょう。",
      createdAt: iso(subDays(today, 3)),
    },
  ];

  const findTask = (name: string) => numbered.find((t) => t.name === name)?.id ?? null;

  const issues: Issue[] = [
    {
      id: "iss1",
      projectId: PROJECT_ID,
      type: "REQUEST",
      title: "画面設計書に決裁印欄を追加してほしい",
      description: "社内稟議フローに合わせて、各画面設計書のフッターに承認欄を追加してください。",
      status: "IN_PROGRESS",
      priority: "MEDIUM",
      reporterId: "m1",
      assigneeId: "m4",
      dueDate: iso(addDays(today, 3)),
      relatedTaskId: findTask("画面設計"),
      createdAt: iso(subDays(today, 4)),
      updatedAt: iso(subDays(today, 1)),
    },
    {
      id: "iss2",
      projectId: PROJECT_ID,
      type: "BUG",
      title: "ログイン画面でエラーメッセージが多重表示される",
      description: "パスワード誤入力時、エラーメッセージが2回表示されることがある。Chrome/Safariで再現確認済み。",
      status: "OPEN",
      priority: "HIGH",
      reporterId: "m2",
      assigneeId: "m5",
      dueDate: iso(subDays(today, 1)),
      relatedTaskId: findTask("認証機能実装"),
      createdAt: iso(subDays(today, 5)),
      updatedAt: iso(subDays(today, 5)),
    },
    {
      id: "iss3",
      projectId: PROJECT_ID,
      type: "REVIEW",
      title: "WBS/ガント機能のコードレビュー指摘",
      description: "ドラッグ処理のイベントリスナーがクリーンアップされていない箇所があります。useEffectの依存配列を見直してください。",
      status: "IN_REVIEW",
      priority: "MEDIUM",
      reporterId: "m2",
      assigneeId: "m4",
      dueDate: iso(addDays(today, 1)),
      relatedTaskId: findTask("WBS/ガント機能実装"),
      createdAt: iso(subDays(today, 2)),
      updatedAt: iso(today),
    },
    {
      id: "iss4",
      projectId: PROJECT_ID,
      type: "BUG",
      title: "ダッシュボードの期限超過件数が実際と合わない",
      description: "タイムゾーンの扱いにより、日付境界付近のタスクが期限超過にカウントされない場合がある。",
      status: "OPEN",
      priority: "URGENT",
      reporterId: "m1",
      assigneeId: null,
      dueDate: iso(today),
      relatedTaskId: findTask("ダッシュボードAPI実装"),
      createdAt: iso(subDays(today, 1)),
      updatedAt: iso(subDays(today, 1)),
    },
    {
      id: "iss5",
      projectId: PROJECT_ID,
      type: "REQUEST",
      title: "本番リリース日の役員向け説明資料を依頼",
      description: "本番稼働マイルストーンに合わせて、役員会向けの1枚サマリー資料を準備してほしい。",
      status: "DONE",
      priority: "LOW",
      reporterId: "m1",
      assigneeId: "m2",
      dueDate: iso(subDays(today, 6)),
      relatedTaskId: null,
      createdAt: iso(subDays(today, 12)),
      updatedAt: iso(subDays(today, 6)),
    },
    {
      id: "iss6",
      projectId: PROJECT_ID,
      type: "OTHER",
      title: "Neonの無料枠上限について確認したい",
      description: "本番移行前に、Neonの無料プランの接続数上限と課金プランへの移行タイミングを確認する。",
      status: "REJECTED",
      priority: "LOW",
      reporterId: "m3",
      assigneeId: "m3",
      dueDate: null,
      relatedTaskId: findTask("インフラ構築(Vercel/Neon)"),
      createdAt: iso(subDays(today, 8)),
      updatedAt: iso(subDays(today, 7)),
    },
  ];

  return { project, tasks: numbered, milestones, comments, issues };
}

export function createSecondSampleProject(): Project {
  return {
    id: "p2",
    name: "社内ポータルリニューアル",
    code: "PORTAL-2026",
    description: "社内向け情報ポータルサイトのUI/UX刷新プロジェクト。",
    startDate: iso(subDays(today, 10)),
    endDate: iso(addDays(today, 70)),
    status: "PLANNING",
    color: "#0ea5e9",
    memberIds: ["m2", "m4"],
    createdAt: iso(subDays(today, 10)),
    updatedAt: iso(today),
  };
}

export function createThirdSampleProject(): Project {
  return {
    id: "p3",
    name: "モバイルアプリ開発(iOS/Android)",
    code: "MOBILE-2025",
    description: "既存顧客向けモバイルアプリの新規開発。",
    startDate: iso(subDays(today, 120)),
    endDate: iso(subDays(today, 5)),
    status: "COMPLETED",
    color: "#10b981",
    memberIds: ["m1", "m3", "m5"],
    createdAt: iso(subDays(today, 120)),
    updatedAt: iso(subDays(today, 5)),
  };
}
