// 定義「任務」的資料結構
// 使用 interface 讓 TypeScript 知道一個任務物件應該長什麼樣子，
// 之後在元件中使用 Task 型別時，編輯器就能提供自動補全與型別檢查。
export interface Task {
  id: number // 任務的唯一識別碼，用來區分不同任務（例如刪除、切換狀態時都靠它）
  title: string // 任務標題文字
  completed: boolean // 任務是否已完成
  createdAt: number // 任務建立時間（時間戳記，毫秒），顯示時用 formatDate 轉成 YYYY-MM-DD
}
