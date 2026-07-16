# 專案架構說明

這是一個使用 Vue 3 + TypeScript + Vite 建立的練習專案，目前包含三組練習：
1. 「任務追蹤清單」——練習 Composition API、props/emits 型別定義，並已模組化為 composables／utils／共用 UI 元件，且資料會持久化到 localStorage
2. 「隨機使用者卡片」——練習非同步 API 資料處理（loading / error / data 三種狀態）
3. 共用層（`composables/`、`utils/`、`BaseButton.vue`）——跨元件重複使用的邏輯與 UI，不屬於特定業務功能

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
| `src/types/task.ts` | 定義 `Task` interface：`id` / `title` / `completed` / `createdAt`（建立時間戳記） |
| `src/types/user.ts` | 定義 `User` / `Address` / `Geo` / `Company` interface，對應 jsonplaceholder API 回傳的使用者資料結構 |
| `src/composables/useLocalStorage.ts` | **共用組合式函式**：泛型 `useLocalStorage<T>(key, defaultValue)`，回傳一個會自動讀寫 localStorage 的 `Ref<T>`，任何元件都能拿來做「資料持久化」，不限於任務清單 |
| `src/utils/date.ts` | **共用純函式**：`formatDate(timestamp)` 把毫秒時間戳記轉成 `YYYY-MM-DD` 字串，不依賴 Vue、可單獨測試 |
| `src/components/BaseButton.vue` | **共用 UI 元件**：包一層原生 `<button>`，用 `variant`（`'primary' \| 'danger'`）prop 控制樣式，透過 `withDefaults` 給預設值、`slot` 放按鈕文字、轉發 `click` 事件 |
| `src/App.vue` | **根元件**：用 `useLocalStorage<Task[]>` 管理任務清單（重新整理不遺失），並渲染 `TaskItem`、`RandomUserCard` |
| `src/components/TaskItem.vue` | **業務元件**：顯示單一任務，內部用 `BaseButton`（`variant="primary"`／`variant="danger"`）當作「完成」「刪除」按鈕，用 `formatDate` 顯示建立時間，並在按鈕被點擊時 emit `toggle` / `delete` 通知父元件 |
| `src/components/RandomUserCard.vue` | **獨立元件**：掛載時（`onMounted`）向 `jsonplaceholder.typicode.com/users` 發出非同步請求，隨機挑一位使用者顯示，並自行管理 loading / error / data 三種狀態（不依賴父元件傳入資料，內部自給自足） |

## 資料流與元件架構

```
main.ts
  └─ createApp(App).mount('#app')
       │
       ▼
   App.vue（父元件）
   ├─ state: tasks = useLocalStorage<Task[]>('tasks', ...)（來源，且自動持久化）
   ├─ computed: uncompletedCount（衍生自 tasks）
   ├─ methods: addTask / toggleTask / deleteTask（修改 tasks）
   │
   ├─ v-for 渲染多個 ↓
   │    TaskItem.vue（業務元件）× N
   │    ├─ props: task（唯讀，由父元件傳入單筆資料）
   │    ├─ emits: toggle(id) / delete(id)（通知父元件「使用者做了什麼」）
   │    ├─ 使用 formatDate(task.createdAt) 顯示建立時間
   │    └─ 使用 BaseButton × 2（「完成」variant=primary、「刪除」variant=danger）
   │
   └─ 直接渲染 ↓
        RandomUserCard.vue（獨立元件，無 props/emits）
        ├─ state: user / isLoading / errorMessage（元件內部自己管理，不與父元件溝通）
        └─ onMounted → fetch API → 依結果更新上述三個 state

共用層（被上述元件重複使用，不屬於任何單一功能）：
  useLocalStorage<T>()  ← App.vue 用它管理 tasks
  formatDate()          ← TaskItem.vue 用它格式化時間
  BaseButton.vue        ← TaskItem.vue 用它當完成/刪除按鈕
```

### 任務追蹤清單：單向資料流

1. 資料（`tasks`）只存在父元件 `App.vue` 裡，是唯一的「真相來源（source of truth）」。
2. 父元件透過 `props` 把資料「往下傳」給子元件 `TaskItem`，子元件只能讀取、不能直接修改。
3. 使用者在子元件操作（勾選 checkbox、點刪除）時，子元件透過 `emit` 把「發生了什麼事件」「往上通知」父元件。
4. 父元件收到事件後，才實際修改 `tasks` 這份資料；資料一變，畫面（包含 `computed` 算出的未完成數量）就會自動重新渲染。

這種「props 往下、emit 往上」的模式，是 Vue（以及大多數前端框架）管理元件間溝通的標準做法，好處是資料變更的來源單一、容易追蹤，不會有多個地方同時修改同一份資料造成不一致。

### 隨機使用者卡片：非同步資料的三態管理

`RandomUserCard.vue` 是一個完全自給自足的元件，不需要父元件傳入任何 props，內部用三個 `ref` 管理狀態：

- `user: User | null` — 資料本體，抓到之前是 `null`
- `isLoading: boolean` — 是否正在請求中
- `errorMessage: string | null` — 請求失敗時的錯誤訊息

`onMounted` 觸發 `fetchRandomUser()`：呼叫 `fetch` → 檢查 `response.ok` → 成功則寫入 `user`、失敗則寫入 `errorMessage` → `finally` 關閉 `isLoading`。template 用 `v-if / v-else-if` 依序對應「載入中／錯誤／資料」三種畫面，同一時間只會顯示其中一種。

### 模組化：共用邏輯／共用 UI 與資料持久化

- `useLocalStorage<T>(key, defaultValue)`：進入頁面時先讀 localStorage 還原資料，之後只要回傳的 `Ref<T>` 內容改變（`watch(..., { deep: true })`），就自動寫回 localStorage。`App.vue` 用 `useLocalStorage<Task[]>('tasks', ...)` 取代原本單純的 `ref<Task[]>`，讓任務清單在重新整理頁面後不會消失，且元件本身完全不需要知道「怎麼存」這件事。
- `formatDate(timestamp)`：與 Vue 無關的純函式，`TaskItem.vue` 呼叫它把 `task.createdAt` 轉成 `YYYY-MM-DD` 顯示。
- `BaseButton.vue`：`TaskItem.vue` 裡「完成」「刪除」兩顆按鈕都重用同一個 `BaseButton`，只是傳入不同的 `variant`，樣式、點擊事件轉發的邏輯只需要維護一份。
