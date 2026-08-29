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
  taskId: string;
  authorId: string;
  content: string;
  createdAt: string;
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
