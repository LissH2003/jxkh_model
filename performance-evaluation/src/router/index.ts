import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '../stores/user'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/login' },
    { path: '/login', name: 'Login', component: () => import('../views/Login.vue') },
    {
      path: '/teacher',
      component: () => import('../layouts/TeacherLayout.vue'),
      meta: { role: 'teacher' },
      children: [
        { path: '', redirect: '/teacher/dashboard' },
        { path: 'dashboard', name: 'TeacherDashboard', component: () => import('../views/teacher/Dashboard.vue') },
        { path: 'application', name: 'TeacherApplication', component: () => import('../views/teacher/Application.vue') },
        { path: 'history', name: 'TeacherHistory', component: () => import('../views/teacher/History.vue') }
      ]
    },
    {
      path: '/reviewer',
      component: () => import('../layouts/ReviewerLayout.vue'),
      meta: { role: 'reviewer' },
      children: [
        { path: '', redirect: '/reviewer/list' },
        { path: 'list', name: 'ReviewerList', component: () => import('../views/reviewer/List.vue') },
        { path: 'detail/:id', name: 'ReviewerDetail', component: () => import('../views/reviewer/Detail.vue') }
      ]
    },
    {
      path: '/admin',
      component: () => import('../layouts/AdminLayout.vue'),
      meta: { role: 'admin' },
      children: [
        { path: '', redirect: '/admin/standards' },
        { path: 'standards', name: 'AdminStandards', component: () => import('../views/admin/Standards.vue') },
        { path: 'fields', name: 'AdminFields', component: () => import('../views/admin/Fields.vue') }
      ]
    }
  ]
})

router.beforeEach((to, _from, next) => {
  const userStore = useUserStore()
  if (to.path === '/login') { next(); return }
  if (!userStore.token) { next('/login'); return }
  if (to.meta.role && userStore.role !== to.meta.role) { next('/login'); return }
  next()
})

export default router
