// 純函式：輸入時間戳記（毫秒），輸出 YYYY-MM-DD 格式的字串。
// 「純函式」代表它不依賴外部狀態、也不修改任何東西，同樣的輸入永遠得到同樣的輸出，
// 這種函式最適合抽到 utils 裡，方便在任何元件中重複使用與單獨測試。
export function formatDate(timestamp: number): string {
  const date = new Date(timestamp)

  const year = date.getFullYear()
  // getMonth() 回傳 0~11，所以要 +1；padStart 補零確保永遠是兩位數（例如 "03"）
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}
