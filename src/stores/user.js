  import { defineStore } from 'pinia'
  import { login } from '../api/auth'

  export const useUserStore = defineStore('user', {
    state: () => ({
      token: localStorage.getItem('token') || '',
      userInfo: JSON.parse(localStorage.getItem('userInfo') || '{}'),
    }),

    getters: {
      // 是否已登录
      isLoggedIn: (state) => !!state.token,

      // 获取用户角色
      userRole: (state) => state.userInfo.role || '',

      // 判断角色
      isPurchaser: (state) => state.userInfo.role === 'PURCHASER',
      isAccountant: (state) => state.userInfo.role === 'ACCOUNTANT',
      isBoss: (state) => state.userInfo.role === 'BOSS',
    },

    actions: {
      // 登录
      async login(loginForm) {
        try {
          const res = await login(loginForm)
          const { token, guid, username, realName, role, roleDesc } = res.data

          this.token = token
          this.userInfo = { guid, username, realName, role, roleDesc }

          // 保存到localStorage
          localStorage.setItem('token', token)
          localStorage.setItem('userInfo', JSON.stringify(this.userInfo))

          return { success: true }
        } catch (error) {
          return { success: false, message: error.message }
        }
      },

      // 登出
      logout() {
        this.token = ''
        this.userInfo = {}
        localStorage.removeItem('token')
        localStorage.removeItem('userInfo')
      },
    },
  })