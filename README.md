# Flowbase — WBS・プロジェクト管理アプリ

Notion / Linear のようなモダンなUIで、WBS・ガントチャート・タスク管理・進捗管理を行えるプロジェクト管理Webアプリです。

## 技術構成

- Next.js 16 (App Router) / React 19 / TypeScript
- Tailwind CSS v4 + shadcn/ui相当のコンポーネント(手動実装)
- zustand（アプリ状態管理、localStorage永続化）
- Prisma 7 + PostgreSQL（Neon想定、`@prisma/adapter-neon`）
- react-hook-form + zod
- @dnd-kit（ドラッグ&ドロップ）
- ExcelJS（.xlsx出力）/ jsPDF + 埋め込み日本語フォント（PDF出力）

## 現在のデータ構成について

このアプリはブラウザの `localStorage` を利用した zustand ストアを実データストアとして動作し、初回起動時にサンプルプロジェクト（新規Webシステム開発）を自動生成します。DB接続なしでもすべての機能（WBS編集・ガント・ボード・Excel/PDF出力など）が完全に動作します。

`prisma/schema.prisma` には本番用のデータベーススキーマ（User / Project / ProjectMember / Task / TaskDependency / Comment / Tag / TaskTag / Milestone）を用意しています。実際のPostgreSQL（Neon等）に接続してAPI経由での永続化に切り替える場合は、`src/lib/prisma.ts` のPrisma Clientを使ってAPI Route / Server Actionを実装し、zustandストアの各アクションをAPI呼び出しに置き換えてください。

## ローカル開発

```bash
npm install
npm run dev
```

http://localhost:3000 を開いてください。

## データベースを使う場合（任意）

1. [Neon](https://neon.tech) 等でPostgreSQLデータベースを作成
2. `.env.example` を `.env` にコピーし、`DATABASE_URL` を設定
3. スキーマを反映

   ```bash
   npm run db:push
   ```

4. サンプルデータを投入する場合

   ```bash
   npm run db:seed
   ```

## Vercelへのデプロイ

1. このリポジトリをGitHubにpush
2. [Vercel](https://vercel.com/new) でリポジトリをインポート
3. データベースを利用する場合のみ、Vercelプロジェクトの環境変数に `DATABASE_URL`（Neon利用時は `DIRECT_URL` も）を設定
4. Deploy

`npm run build` は `prisma generate && next build` を実行するため、`DATABASE_URL` が未設定でもビルドは成功します（Prismaクライアントの生成にはDB接続は不要なため）。

## 主な機能

- プロジェクト管理（作成・編集・複製・削除、テンプレートからの作成）
- WBS（Excelライクな階層編集、ドラッグ&ドロップ、インデント/アウトデント、フィルター）
- ガントチャート（日/週/月表示、ドラッグでの日程変更）
- Kanbanボード（ドラッグ&ドロップでのステータス変更）
- タスク詳細（担当・進捗・日程・工数・タグ・依存タスク・コメント）
- マイルストーン管理
- ダッシュボード（プロジェクト進捗・期限超過・今日やること）
- Excel出力（.xlsx）/ PDF出力（A4横向き、日本語対応）
- ダークモード対応 / モバイル専用UI
