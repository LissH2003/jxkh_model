import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useUserStore = defineStore('user', () => {
  const token = ref(localStorage.getItem('token') || '')
  const userInfo = ref<any>(null)

  const role = computed(() => userInfo.value?.role || '')
  const name = computed(() => userInfo.value?.name || '')
  const officeId = computed(() => userInfo.value?.office_id || '')

  function setLogin(info: any, tk: string) {
    userInfo.value = info
    token.value = tk
    localStorage.setItem('token', tk)
    localStorage.setItem('userInfo', JSON.stringify(info))
  }

  function logout() {
    userInfo.value = null
    token.value = ''
    localStorage.removeItem('token')
    localStorage.removeItem('userInfo')
  }

  function restore() {
    const saved = localStorage.getItem('userInfo')
    if (saved) {
      try { userInfo.value = JSON.parse(saved) } catch {}
    }
  }

  restore()
  return { token, userInfo, role, name, officeId, setLogin, logout }
})
