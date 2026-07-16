<template>
  <div class="user-card">
    <h2>隨機使用者卡片</h2>

    <!-- 狀態一：載入中 -->
    <!-- isLoading 為 true 時顯示，此時 user / errorMessage 都還沒有值 -->
    <p v-if="isLoading">載入中...</p>

    <!-- 狀態二：發生錯誤 -->
    <!-- errorMessage 有值時顯示錯誤訊息，並提供重試按鈕 -->
    <div v-else-if="errorMessage">
      <p class="error">發生錯誤：{{ errorMessage }}</p>
      <button @click="fetchRandomUser">重試</button>
    </div>

    <!-- 狀態三：成功取得資料 -->
    <!-- 只有 user 有值（不是 null）時才顯示，TypeScript 也會因為這個 v-if
         而在下方的 {{ user.xxx }} 縮小型別，不會抱怨 user 可能是 null -->
    <div v-else-if="user">
      <p><strong>姓名：</strong>{{ user.name }}（@{{ user.username }}）</p>
      <p><strong>Email：</strong>{{ user.email }}</p>
      <p><strong>電話：</strong>{{ user.phone }}</p>
      <p><strong>網站：</strong>{{ user.website }}</p>
      <p><strong>地址：</strong>{{ user.address.city }} {{ user.address.street }}</p>
      <p><strong>公司：</strong>{{ user.company.name }}</p>
      <button @click="fetchRandomUser">換一位使用者</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import type { User } from '../types/user'

// ---------- 響應式狀態宣告 ----------
// 這裡示範了處理非同步資料時最常見的三個 ref：
// 1. user：實際的資料本體，一開始還沒抓到資料，所以初始值是 null。
//    型別寫成 User | null（聯合型別），代表它「可能還沒有資料，也可能是一個 User」。
//    如果只寫 ref<User>(null as any) 或乾脆不標註型別，會讓 TypeScript 誤以為
//    user.value 一定是 User，之後在還沒抓到資料時存取 user.value.name 就會在執行期出錯，
//    但編譯期卻檢查不出來——這是最容易犯的錯誤。
const user = ref<User | null>(null)

// 2. isLoading：是否正在載入中，用來控制畫面顯示 loading 狀態
const isLoading = ref<boolean>(false)

// 3. errorMessage：錯誤訊息，型別同樣是 string | null，
//    沒有錯誤時是 null，抓資料失敗時才會被賦值成字串
const errorMessage = ref<string | null>(null)

// ---------- 呼叫 API 的函式 ----------
async function fetchRandomUser(): Promise<void> {
  isLoading.value = true
  errorMessage.value = null // 每次重新請求前，先清掉上一次的錯誤訊息
  user.value = null // 顯示新的載入狀態時，先清空舊資料（可依需求決定要不要保留）

  try {
    const response = await fetch('https://jsonplaceholder.typicode.com/users')

    // fetch 在網路層失敗（例如斷線）才會讓 await 拋出例外；
    // 如果是 API 回傳 4xx / 5xx，fetch 不會自動視為錯誤，
    // 所以要自己檢查 response.ok，手動 throw 出去讓下面的 catch 處理。
    if (!response.ok) {
      throw new Error(`API 回應狀態碼異常：${response.status}`)
    }

    // response.json() 的回傳型別預設是 any，
    // 這裡用 as User[] 明確告訴 TypeScript：這份 JSON 會符合 User 陣列的結構。
    // 這是一種型別斷言（type assertion）——TypeScript 不會真的去檢查資料內容，
    // 只是相信我們的宣告，所以要確保這裡的型別跟 API 實際回傳的結構一致。
    const users = (await response.json()) as User[]

    // jsonplaceholder 固定回傳 10 筆使用者資料，這裡隨機挑一筆來模擬「隨機使用者卡片」
    const randomIndex = Math.floor(Math.random() * users.length)
    user.value = users[randomIndex]
  } catch (error) {
    // error 在 TypeScript 中預設型別是 unknown，不能直接當作 Error 使用，
    // 所以要先用 instanceof 判斷，才能安全地讀取 error.message
    errorMessage.value = error instanceof Error ? error.message : '未知的錯誤'
  } finally {
    // 不管成功或失敗，最後都要把 loading 狀態關掉
    isLoading.value = false
  }
}

// ---------- 生命週期勾子 ----------
// 元件掛載完成後（畫面第一次渲染出來後）自動呼叫一次，取得初始資料
onMounted(() => {
  fetchRandomUser()
})
</script>

<style scoped>
.user-card {
  max-width: 360px;
  margin: 24px auto;
  padding: 16px;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-family: sans-serif;
}

.error {
  color: #c0392b;
}
</style>
