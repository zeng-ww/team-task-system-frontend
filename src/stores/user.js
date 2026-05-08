import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { getUserInfo } from '@/api/auth'

export const useUserStore = defineStore('user', () => {
  const user = ref(null)
  const token = ref(localStorage.getItem('token') || '')

  const isLogin = computed(() => !!token.value)

  function setUser(userData) {
    user.value = userData
  }

  function clearUser() {
    user.value = null
  }

  function getToken() {
    return token.value || localStorage.getItem('token')
  }

  function setToken(newToken) {
    token.value = newToken
    localStorage.setItem('token', newToken)
  }

  function removeToken() {
    token.value = ''
    localStorage.removeItem('token')
  }

  async function fetchUserInfo() {
    try {
      const res = await getUserInfo()
      user.value = res.data
      return res.data
    } catch (error) {
      user.value = null
      throw error
    }
  }

  function logout() {
    clearUser()
    removeToken()
  }

  return {
    user,
    token,
    isLogin,
    setUser,
    clearUser,
    fetchUserInfo,
    getToken,
    setToken,
    removeToken,
    logout
  }
})