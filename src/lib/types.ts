export type TaskStatus =
  | "NOT_STARTED"
  | "IN_PROGRESS"
  | "IN_REVIEW"
  | "ON_HOLD"
  | "DONE";

export const TASK_STATUSES: TaskStatus[] = [
  "NOT_STARTED",
  "IN_PROGRESS",
  "IN_REVIEW",
  "ON_HOLD",
  "DONE",
];

export const STATUS_LABEL: Record<TaskStatus, string> = {
  NOT_STARTED: "未着手",
  IN_PROGRESS: "進行中",
  IN_REVIEW: "レビュー中",
  ON_HOLD: "保留",
  DONE: "完了",
};

export type TaskPriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";

export const TASK_PRIORITIES: TaskPriority[] = ["LOW", "MEDIUM", "HIGH", "URGENT"];

export const PRIORITY_LABEL: Record<TaskPriority, string> = {
  LOW: "低",
  MEDIUM: "中",
  HIGH: "高",
  URGENT: "緊急",
};

export type ProjectStatus = "PLANNING" | "ACTIVE" | "ON_HOLD" | "COMPLETED" | "ARCHIVED";

export const PROJECT_STATUS_LABEL: Record<ProjectStatus, string> = {
  PLANNING: "計画中",
  ACTIVE: "進行中",
  ON_HOLD: "保留",
  COMPLETED: "完了",
  ARCHIVED: "アーカイブ",
};

export type ProjectRole = "OWNER" | "MANAGER" | "MEMBER" | "VIEWER";

export const ROLE_LABEL: Record<ProjectRole, string> = {
  OWNER: "オーナー",
  MANAGER: "マネージャー",
  MEMBER: "メンバー",
  VIEWER: "閲覧者",
};

export interface Member {
  id: string;
  name: string;
  displayName: string;
  email: string;
  avatarColor: string;
  role: ProjectRole;
}

export interface Tag {
  id: string;
  name: string;
  color: string;
}

export interface Comment {
  id: string;
  /** Exactly one of taskId / issueId is set, identifying what this comment is attached to. */
  taskId?: string;
  issueId?: string;
  authorId: string;
  content: string;
  createdAt: string;
}

export type IssueType = "REQUEST" | "BUG" | "REVIEW" | "OTHER";

export const ISSUE_TYPES: IssueType[] = ["REQUEST", "BUG", "REVIEW", "OTHER"];

export const ISSUE_TYPE_LABEL: Record<IssueType, string> = {
  REQUEST: "依頼",
  BUG: "不具合",
  REVIEW: "レビュー指摘",
  OTHER: "その他",
};

export type IssueStatus = "OPEN" | "IN_PROGRESS" | "IN_REVIEW" | "DONE" | "REJECTED";

export const ISSUE_STATUSES: IssueStatus[] = ["OPEN", "IN_PROGRESS", "IN_REVIEW", "DONE", "REJECTED"];

export const ISSUE_STATUS_LABEL: Record<IssueStatus, string> = {
  OPEN: "未対応",
  IN_PROGRESS: "対応中",
  IN_REVIEW: "確認待ち",
  DONE: "完了",
  REJECTED: "却下",
};

export interface Issue {
  id: string;
  projectId: string;
  type: IssueType;
  title: string;
  description: string;
  status: IssueStatus;
  priority: TaskPriority;
  reporterId: string | null;
  assigneeId: string | null;
  dueDate: string | null;
  relatedTaskId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Milestone {
  id: string;
  projectId: string;
  name: string;
  date: string;
  achieved: boolean;
  description?: string;
}

export interface TaskDependency {
  predecessorId: string;
  successorId: string;
}

export type ProgressMode = "MANUAL" | "AUTO_FROM_CHILDREN";

export interface Task {
  id: string;
  projectId: string;
  wbsNumber: string;
  name: string;
  description?: string;
  parentTaskId: string | null;
  sortOrder: number;
  assigneeId: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  plannedStart: string | null;
  plannedEnd: string | null;
  actualStart: string | null;
  actualEnd: string | null;
  progress: number;
  progressMode: ProgressMode;
  estimatedHours: number | null;
  actualHours: number | null;
  dependsOn: string[];
  tagIds: string[];
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Project {
  id: string;
  name: string;
  code: string;
  description: string;
  startDate: string;
  endDate: string;
  status: ProjectStatus;
  color: string;
  memberIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface ProjectData {
  project: Project;
  tasks: Task[];
  milestones: Milestone[];
  comments: Comment[];
  issues: Issue[];
}

export const PROJECT_COLORS = [
  "#6366f1",
  "#0ea5e9",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#ec4899",
  "#14b8a6",
];
