<template>
  <li class="task-item">
    <!-- checkbox 顯示與切換完成狀態 -->
    <!-- 這裡不直接改 props，而是在 change 時發出 emit，交由父元件決定如何更新資料 -->
    <input
      type="checkbox"
      :checked="task.completed"
      @change="emit('toggle', task.id)"
    />

    <!-- 已完成的任務加上刪除線樣式 -->
    <span :class="{ done: task.completed }">
      {{ task.title }}
    </span>

    <!-- 刪除按鈕，點擊時發出 delete 事件並帶上這個任務的 id -->
    <button @click="emit('delete', task.id)">刪除</button>
  </li>
</template>

<script setup lang="ts">
// 匯入共用的 Task 型別，確保父子元件對「任務」的資料格式有一致的認知
import type { Task } from '../types/task'

// ---------- Props 型別定義 ----------
// 使用 TypeScript 的 interface 描述這個元件會接收哪些 props、各自的型別是什麼。
// defineProps<Props>() 是「型別限定」寫法（Vue 3.3+ 支援），
// 好處是可以直接沿用既有的 Task 型別，且編輯器會在使用 <TaskItem :task="..." /> 時
// 檢查傳入的物件是否符合 Task 的結構，型別不符會直接在編譯期報錯。
interface Props {
  task: Task // 這個子元件只負責顯示「單一一筆」任務資料
}

// 注意：在 <script setup> 中，defineProps 回傳的 props 物件會自動暴露給 template 使用
// （例如 template 中可以直接寫 task.title，不需要寫成 props.task.title）
defineProps<Props>()

// ---------- Emits 型別定義 ----------
// 使用「函式呼叫簽名」的物件型別來定義這個元件會發出哪些事件、
// 以及每個事件攜帶的參數型別。
// - toggle: 切換完成狀態時觸發，帶出該任務的 id（number）
// - delete: 刪除任務時觸發，同樣帶出該任務的 id（number）
// 這樣一來，若在元件內呼叫 emit('toggle', '1')（傳成字串），
// TypeScript 會立刻報錯，避免父元件收到型別錯誤的資料。
const emit = defineEmits<{
  toggle: [id: number]
  delete: [id: number]
}>()
</script>

<style scoped>
.task-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 0;
}

.done {
  text-decoration: line-through;
  color: #999;
}
</style>
