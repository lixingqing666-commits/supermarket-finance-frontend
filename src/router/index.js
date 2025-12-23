  import { createRouter, createWebHistory } from 'vue-router'
  import { useUserStore } from '../stores/user'

  const routes = [
    {
      path: '/login',
      name: 'Login',
      component: () => import('../views/login/index.vue'),
      meta: { title: '登录' }
    },
    {
      path: '/',
      redirect: '/login'
    },
    {
      path: '/purchaser',
      name: 'Purchaser',
      component: () => import('../views/purchaser/index.vue'),
      meta: { title: '采购员工作台', requiresAuth: true, role: 'PURCHASER' }
    },
    {
      path: '/accountant',
      name: 'Accountant',
      component: () => import('../views/accountant/index.vue'),
      meta: { title: '会计工作台', requiresAuth: true, role: 'ACCOUNTANT' }
    },
    {
      path: '/boss',
      name: 'Boss',
      component: () => import('../views/boss/index.vue'),
      meta: { title: '老板工作台', requiresAuth: true, role: 'BOSS' }
    }
  ]

  const router = createRouter({
    history: createWebHistory(),
    routes
  })

  // 路由守卫
  router.beforeEach((to, from, next) => {
    const userStore = useUserStore()

    // 设置页面标题
    document.title = to.meta.title || '超市财务管理系统'

    // 如果需要登录
    if (to.meta.requiresAuth) {
      // 从localStorage重新读取，确保获取最新状态
      const token = localStorage.getItem('token')
      const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}')
      const role = userInfo.role || ''

      if (!token) {
        next('/login')
        return
      }

      // 检查角色权限
      if (to.meta.role && role !== to.meta.role) {
        // 根据角色跳转到对应页面
        if (role === 'PURCHASER') {
          next('/purchaser')
        } else if (role === 'ACCOUNTANT') {
          next('/accountant')
        } else if (role === 'BOSS') {
          next('/boss')
        } else {
          next('/login')
        }
        return
      }
    }

    next()
  })

  export default router