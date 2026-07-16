<template>
  <div class="app">
    <h1>任務追蹤清單</h1>

    <!-- 新增任務的輸入區 -->
    <form class="new-task" @submit.prevent="addTask">
      <input
        v-model="newTaskTitle"
        type="text"
        placeholder="輸入新任務名稱..."
      />
      <button type="submit">新增</button>
    </form>

    <!-- 顯示未完成任務數量，來自 computed 的計算結果 -->
    <p>目前還有 {{ uncompletedCount }} 項任務未完成</p>

    <!-- 任務清單：把每一筆 task 資料傳給子元件 TaskItem -->
    <!-- 並監聽子元件發出的 toggle / delete 事件 -->
    <ul>
      <TaskItem
        v-for="task in tasks"
        :key="task.id"
        :task="task"
        @toggle="toggleTask"
        @delete="deleteTask"
      />
    </ul>

    <hr />

    <!-- 練習用：隨機使用者卡片（非同步資料範例），掛在這裡方便直接在瀏覽器預覽 -->
    <RandomUserCard />
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import TaskItem from './components/TaskItem.vue'
import RandomUserCard from './components/RandomUserCard.vue'
import type { Task } from './types/task'
import { useLocalStorage } from './composables/useLocalStorage'

// ---------- 響應式資料（具備持久化） ----------
// 用 useLocalStorage<Task[]> 取代原本的 ref<Task[]>：
// - 泛型參數 <Task[]> 讓這個 composable 回傳的資料維持完整的 Task[] 型別，
//   在 tasks.value 上操作依然享有完整的型別檢查與自動補全。
// - 第一次進入頁面時，若 localStorage 沒有資料，會使用第二個參數（預設值）；
//   之後每次 tasks.value 改變，都會自動寫回 localStorage，重新整理頁面資料也不會消失。
const tasks = useLocalStorage<Task[]>('tasks', [
  { id: 1, title: '學習 Vue 3 Composition API', completed: false, createdAt: Date.now() },
  { id: 2, title: '學習 TypeScript 基礎型別', completed: false, createdAt: Date.now() },
  { id: 3, title: '練習 Props 與 Emits', completed: true, createdAt: Date.now() },
])

// 用來綁定「新增任務」輸入框的內容
const newTaskTitle = ref<string>('')

// ---------- computed 計算屬性 ----------
// computed 會依據 tasks 的內容自動重新計算，並具備快取效果：
// 只有當 tasks 內容真的改變時才會重新執行計算函式。
// 這裡計算「未完成」任務的數量。
const uncompletedCount = computed<number>(() => {
  return tasks.value.filter((task) => !task.completed).length
})

// ---------- 方法 ----------
// 新增任務：從輸入框取值，組成一筆符合 Task 型別的物件後推入陣列
function addTask(): void {
  const title = newTaskTitle.value.trim()
  if (!title) return // 避免新增空白任務

  // id 由現有任務中的最大值 + 1 產生（而不是用一個模組層級的計數器），
  // 這樣即使頁面重新整理、tasks 從 localStorage 還原回來，也不會產生重複的 id。
  const nextId = tasks.value.reduce((max, t) => Math.max(max, t.id), 0) + 1

  tasks.value.push({
    id: nextId,
    title,
    completed: false,
    createdAt: Date.now(),
  })

  newTaskTitle.value = '' // 新增完成後清空輸入框
}

// 切換任務完成狀態：接收子元件 TaskItem 傳來的 id（型別為 number）
function toggleTask(id: number): void {
  const task = tasks.value.find((t) => t.id === id)
  if (task) {
    task.completed = !task.completed
  }
}

// 刪除任務：同樣接收子元件傳來的 id，過濾掉對應的任務
function deleteTask(id: number): void {
  tasks.value = tasks.value.filter((t) => t.id !== id)
}
</script>

<style scoped>
.app {
  max-width: 480px;
  margin: 40px auto;
  font-family: sans-serif;
}

.new-task {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
}

ul {
  list-style: none;
  padding: 0;
}
</style>
