import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      redirect: '/projects'
    },
    {
      path: '/login',
      name: 'Login',
      component: () => import('@/views/Login.vue')
    },
    {
      path: '/register',
      name: 'Register',
      component: () => import('@/views/Register.vue')
    },
    {
      path: '/projects',
      name: 'ProjectList',
      component: () => import('@/views/ProjectList.vue')
    },
    {
      path: '/projects/:projectId/tasks',
      name: 'TaskList',
      component: () => import('@/views/TaskList.vue')
    }
  ]
})

// 路由守卫：没有 token 就重定向到 /login
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token')

  // 登录页和注册页不需要 token
  if (to.path === '/login' || to.path === '/register') {
    next()
    return
  }

  if (!token) {
    // 没有 token，重定向到登录页
    next('/login')
  } else {
    // 有 token，继续访问
    next()
  }
})

export default router