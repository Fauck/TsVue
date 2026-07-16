<template>
  <li class="task-item">
    <div class="task-info">
      <!-- 已完成的任務加上刪除線樣式 -->
      <span :class="{ done: task.completed }">{{ task.title }}</span>
      <!-- 用共用工具函式 formatDate 把時間戳記轉成好讀的 YYYY-MM-DD -->
      <small class="task-date">建立於 {{ formatDate(task.createdAt) }}</small>
    </div>

    <div class="task-actions">
      <!-- 用共用元件 BaseButton 當作「完成」按鈕，variant 用預設值 primary -->
      <BaseButton @click="emit('toggle', task.id)">
        {{ task.completed ? '取消完成' : '完成' }}
      </BaseButton>

      <!-- 用 BaseButton 當作「刪除」按鈕，variant 傳 danger 顯示警示色 -->
      <BaseButton variant="danger" @click="emit('delete', task.id)">
        刪除
      </BaseButton>
    </div>
  </li>
</template>

<script setup lang="ts">
// 匯入共用的 Task 型別，確保父子元件對「任務」的資料格式有一致的認知
import type { Task } from '../types/task'
// 匯入共用 UI 元件：完成/刪除按鈕都重用同一個 BaseButton，只是傳入不同的 variant
import BaseButton from './BaseButton.vue'
// 匯入共用工具函式：把時間戳記格式化成 YYYY-MM-DD
import { formatDate } from '../utils/date'

// ---------- Props 型別定義 ----------
// 使用 TypeScript 的 interface 描述這個元件會接收哪些 props、各自的型別是什麼。
interface Props {
  task: Task // 這個子元件只負責顯示「單一一筆」任務資料
}

// 注意：在 <script setup> 中，defineProps 回傳的 props 物件會自動暴露給 template 使用
// （例如 template 中可以直接寫 task.title，不需要寫成 props.task.title）
defineProps<Props>()

// ---------- Emits 型別定義 ----------
// - toggle: 切換完成狀態時觸發，帶出該任務的 id（number）
// - delete: 刪除任務時觸發，同樣帶出該任務的 id（number）
const emit = defineEmits<{
  toggle: [id: number]
  delete: [id: number]
}>()
</script>

<style scoped>
.task-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 0;
  border-bottom: 1px solid #eee;
}

.task-info {
  display: flex;
  flex-direction: column;
}

.task-date {
  color: #999;
}

.task-actions {
  display: flex;
  gap: 8px;
}

.done {
  text-decoration: line-through;
  color: #999;
}
</style>
