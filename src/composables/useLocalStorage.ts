import { ref, watch } from 'vue'
import type { Ref } from 'vue'

// 使用泛型 <T> 封裝一個「會自動同步到 localStorage」的響應式資料。
// 泛型的好處是：呼叫端傳入什麼型別（例如 Task[]、string、number），
// 這個函式回傳的 ref 就會是對應的型別，而不是把所有資料都當成 any 處理，
// 失去型別檢查的保護。
export function useLocalStorage<T>(key: string, defaultValue: T): Ref<T> {
  // 讀取階段：先看 localStorage 裡有沒有舊資料
  const storedValue = localStorage.getItem(key)

  // 如果有舊資料，嘗試解析成 JSON；解析失敗（例如資料格式損毀）就退回預設值，
  // 避免整個 App 因為一筆壞掉的 localStorage 資料而直接掛掉。
  let initialValue: T = defaultValue
  if (storedValue !== null) {
    try {
      initialValue = JSON.parse(storedValue) as T
    } catch {
      initialValue = defaultValue
    }
  }

  // 建立響應式資料。這裡用 as Ref<T> 是因為 Vue 的 ref() 型別推導
  // 在搭配泛型參數時，不一定能 100% 對應到我們指定的 T，用型別斷言明確標註結果型別。
  const state = ref(initialValue) as Ref<T>

  // 監看資料變化：只要 state.value 改變（包含物件內部深層的變化），
  // 就把最新的值序列化成 JSON 字串寫回 localStorage。
  watch(
    state,
    (newValue) => {
      localStorage.setItem(key, JSON.stringify(newValue))
    },
    { deep: true }
  )

  return state
}
