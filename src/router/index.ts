import { createRouter, createWebHistory, RouteRecordRaw } from 'vue-router'
import type { Router } from 'vue-router'
import { useUserStore } from '@/stores/user'

const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/login/index.vue'),
    meta: { title: '登录', requiresAuth: false }
  },
  {
    path: '/',
    name: 'Layout',
    component: () => import('@/layouts/MainLayout.vue'),
    redirect: '/dashboard',
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/dashboard/index.vue'),
        meta: { title: '设备监控仪表盘', icon: 'Monitor', requiresAuth: true }
      },
      {
        path: 'patients',
        name: 'Patients',
        component: () => import('@/views/patients/index.vue'),
        meta: { title: '患者数据中心', icon: 'User', requiresAuth: true }
      },
      {
        path: 'devices',
        name: 'Devices',
        component: () => import('@/views/devices/index.vue'),
        meta: { title: '设备生命周期', icon: 'Setting', requiresAuth: true }
      },
      {
        path: 'permissions',
        name: 'Permissions',
        component: () => import('@/views/permissions/index.vue'),
        meta: { title: '权限管理', icon: 'Lock', requiresAuth: true, adminOnly: true }
      }
    ]
  }
]

const router: Router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, _from, next) => {
  document.title = `${to.meta.title || '医疗器械管理系统'} - 医疗管理平台`
  
  const userStore = useUserStore()
  const token = localStorage.getItem('token')
  
  if (to.meta.requiresAuth !== false && !token) {
    next('/login')
    return
  }
  
  if (to.meta.adminOnly && !userStore.isAdmin) {
    next('/dashboard')
    return
  }
  
  if (to.path === '/login' && token) {
    next('/dashboard')
    return
  }
  
  next()
})

router.afterEach(() => {
})

export default router
