export interface TemplateTaskDraft {
  name: string;
  children?: TemplateTaskDraft[];
  offsetDays?: number;
  durationDays?: number;
}

export interface ProjectTemplate {
  id: string;
  name: string;
  description: string;
  icon: string;
  tasks: TemplateTaskDraft[];
}

export const PROJECT_TEMPLATES: ProjectTemplate[] = [
  {
    id: "blank",
    name: "空のプロジェクト",
    description: "タスクなしの状態から自由に作成します。",
    icon: "Sparkles",
    tasks: [],
  },
  {
    id: "web-system",
    name: "Webシステム開発",
    description: "要件定義からリリースまでの標準的な開発フロー。",
    icon: "MonitorSmartphone",
    tasks: [
      { name: "要件定義", durationDays: 10 },
      { name: "基本設計", durationDays: 12 },
      { name: "詳細設計", durationDays: 8 },
      { name: "実装", durationDays: 30 },
      { name: "単体テスト", durationDays: 12 },
      { name: "結合テスト", durationDays: 10 },
      { name: "総合テスト", durationDays: 8 },
      { name: "リリース", durationDays: 3 },
    ],
  },
  {
    id: "waterfall",
    name: "ウォーターフォール開発",
    description: "工程を順番に完了させる古典的な進め方。",
    icon: "Waves",
    tasks: [
      { name: "企画", durationDays: 7 },
      { name: "要件定義", durationDays: 10 },
      { name: "設計", durationDays: 15 },
      { name: "開発", durationDays: 25 },
      { name: "テスト", durationDays: 15 },
      { name: "納品・運用移行", durationDays: 5 },
    ],
  },
  {
    id: "agile",
    name: "アジャイル開発",
    description: "スプリント単位で反復的に進める開発。",
    icon: "Repeat",
    tasks: [
      { name: "プロダクトバックログ作成", durationDays: 5 },
      { name: "スプリント1", durationDays: 14 },
      { name: "スプリント2", durationDays: 14 },
      { name: "スプリント3", durationDays: 14 },
      { name: "リリース準備", durationDays: 5 },
    ],
  },
  {
    id: "simple",
    name: "簡易タスク管理",
    description: "階層を持たないシンプルなタスクリスト。",
    icon: "ListChecks",
    tasks: [
      { name: "タスク1", durationDays: 3 },
      { name: "タスク2", durationDays: 3 },
      { name: "タスク3", durationDays: 3 },
    ],
  },
];
