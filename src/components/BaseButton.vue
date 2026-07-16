<template>
  <button :class="['base-button', `base-button--${variant}`]" @click="emit('click', $event)">
    <!-- 用 slot 讓使用這個元件的地方自行決定按鈕文字/內容（例如「完成」「刪除」） -->
    <slot />
  </button>
</template>

<script setup lang="ts">
// ---------- Props 型別定義 ----------
// variant 用字面量聯合型別（'primary' | 'danger'）限制只能傳這兩種值，
// 這樣呼叫端如果打錯字（例如傳 'primry'），編輯器和編譯期都會直接報錯，
// 而不是等到畫面樣式跑掉才發現。
// 加上 ? 代表這個 prop 是選填的，不傳的話會套用 withDefaults 給的預設值。
interface Props {
  variant?: 'primary' | 'danger'
}

// withDefaults 讓「選填 props」有明確的預設值，
// 同時保留 defineProps<Props>() 的型別檢查能力
// （相較於直接寫 defineProps({ variant: { type: String, default: 'primary' } })，
//  這種寫法可以完全重用已定義好的 TypeScript interface，型別與預設值不會脫節）。
withDefaults(defineProps<Props>(), {
  variant: 'primary',
})

// ---------- Emits 型別定義 ----------
// 把原生 click 事件「轉發」出去，並明確標註事件參數型別是瀏覽器原生的 MouseEvent，
// 讓使用這個元件的父層可以用 @click="handleClick" 並拿到正確型別的 event。
const emit = defineEmits<{
  click: [event: MouseEvent]
}>()
</script>

<style scoped>
.base-button {
  padding: 4px 12px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  color: #fff;
}

.base-button--primary {
  background-color: #3498db;
}

.base-button--danger {
  background-color: #e74c3c;
}
</style>
