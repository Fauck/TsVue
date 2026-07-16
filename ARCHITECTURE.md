# 專案架構說明

這是一個使用 Vue 3 + TypeScript + Vite 建立的「任務追蹤清單」練習專案。

## 檔案總覽

### 設定檔（專案骨架，通常不需要修改）

| 檔案 | 用途 |
|---|---|
| `package.json` | 定義專案依賴套件（vue、vite、typescript...）與指令（`npm run dev` / `build` / `preview`） |
| `index.html` | 網頁進入點，瀏覽器實際載入的 HTML，裡面有一個 `<div id="app">` 作為 Vue 掛載的位置，並載入 `src/main.ts` |
| `vite.config.ts` | Vite 建置工具的設定，這裡註冊了 `@vitejs/plugin-vue`，讓 Vite 認得 `.vue` 檔案 |
| `tsconfig.json` | TypeScript 編譯選項，套用在 `src` 底下的程式碼（`.ts` / `.vue`） |
| `tsconfig.node.json` | 給 `vite.config.ts` 這類「在 Node 環境執行」的設定檔用的獨立 TypeScript 設定 |

### 原始碼（`src/`，實際邏輯所在）

| 檔案 | 用途 |
|---|---|
| `src/main.ts` | 應用程式進入點：建立 Vue app 實例，把根元件 `App.vue` 掛載到 `index.html` 的 `#app` 上 |
| `src/env.d.ts` | 型別宣告檔，讓 TypeScript 知道如何處理 `.vue` 檔案的 import（否則 TS 不認得 `.vue` 副檔名） |
| `src/types/task.ts` | 定義 `Task` interface，描述一筆任務資料的結構（`id` / `title` / `completed`） |
| `src/App.vue` | **父元件（根元件）**：管理整份任務清單的資料與邏輯（新增、切換完成、刪除），並渲染多個 `TaskItem` 子元件 |
| `src/components/TaskItem.vue` | **子元件**：負責顯示「單一一筆」任務，並在使用者操作（勾選、刪除）時，透過 emit 通知父元件 |

## 資料流與元件架構

```
main.ts
  └─ createApp(App).mount('#app')
       │
       ▼
   App.vue（父元件）
   ├─ state: tasks（Task[]，來源）
   ├─ computed: uncompletedCount（衍生自 tasks）
   ├─ methods: addTask / toggleTask / deleteTask（修改 tasks）
   │
   └─ v-for 渲染多個 ↓
        TaskItem.vue（子元件）× N
        ├─ props: task（唯讀，由父元件傳入單筆資料）
        └─ emits: toggle(id) / delete(id)（通知父元件「使用者做了什麼」）
```

核心概念是 **單向資料流**：

1. 資料（`tasks`）只存在父元件 `App.vue` 裡，是唯一的「真相來源（source of truth）」。
2. 父元件透過 `props` 把資料「往下傳」給子元件 `TaskItem`，子元件只能讀取、不能直接修改。
3. 使用者在子元件操作（勾選 checkbox、點刪除）時，子元件透過 `emit` 把「發生了什麼事件」「往上通知」父元件。
4. 父元件收到事件後，才實際修改 `tasks` 這份資料；資料一變，畫面（包含 `computed` 算出的未完成數量）就會自動重新渲染。

這種「props 往下、emit 往上」的模式，是 Vue（以及大多數前端框架）管理元件間溝通的標準做法，好處是資料變更的來源單一、容易追蹤，不會有多個地方同時修改同一份資料造成不一致。
