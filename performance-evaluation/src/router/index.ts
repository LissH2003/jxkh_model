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
        { path: 'workbench', name: 'TeacherWorkbench', component: () => import('../views/teacher/Workbench.vue') },
        { path: 'application', name: 'TeacherApplication', component: () => import('../views/teacher/Application.vue') },
        { path: 'materials', name: 'TeacherMaterials', component: () => import('../views/teacher/Materials.vue') },
        { path: 'history', name: 'TeacherHistory', component: () => import('../views/teacher/History.vue') },
        { path: 'rules', name: 'TeacherRules', component: () => import('../views/teacher/Rules.vue') }
      ]
    },
    {
      path: '/admin',
      component: () => import('../layouts/AdminLayout.vue'),
      meta: { role: ['admin', 'center_reviewer', 'office_reviewer', 'leader', 'reviewer'] },
      children: [
        { path: '', redirect: '/admin/review' },
        { path: 'review', name: 'AdminReview', component: () => import('../views/reviewer/List.vue') },
        { path: 'review/:id', name: 'AdminReviewDetail', component: () => import('../views/reviewer/Detail.vue') },
        { path: 'standards', name: 'AdminStandards', component: () => import('../views/admin/Standards.vue') },
        { path: 'fields', name: 'AdminFields', component: () => import('../views/admin/Fields.vue') },
        { path: 'teaching-data', name: 'AdminTeachingData', component: () => import('../views/admin/TeachingData.vue') },
        { path: 'offices', name: 'AdminOffices', component: () => import('../views/admin/Offices.vue') },
        { path: 'users', name: 'AdminUsers', component: () => import('../views/admin/Users.vue') },
        { path: 'audit-flow', name: 'AdminAuditFlow', component: () => import('../views/admin/AuditFlow.vue') }
      ]
    }
  ]
})

router.beforeEach((to, _from, next) => {
  const userStore = useUserStore()
  if (to.path === '/login') { next(); return }
  if (!userStore.token) { next('/login'); return }
  const allowed = to.meta.role
  if (allowed) {
    const roles = Array.isArray(allowed) ? allowed : [allowed]
    if (!roles.includes(userStore.role)) { next('/login'); return }
  }
  next()
})

export default router
