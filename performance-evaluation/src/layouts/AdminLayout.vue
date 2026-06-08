<template>
  <el-container class="layout-container">
    <el-aside :width="isCollapsed ? '64px' : '220px'" class="layout-aside" :class="{ collapsed: isCollapsed }">
      <div class="logo-area">
        <div class="logo-icon">
          <el-icon :size="22" color="#fff"><DocumentChecked /></el-icon>
        </div>
        <div v-show="!isCollapsed" class="logo-text">
          <div class="logo-title">{{ SCHOOL_PROFILE.collegeName }}</div>
          <div class="logo-sub">{{ SCHOOL_PROFILE.systemName }}</div>
        </div>
      </div>
      <el-menu :default-active="activePath" router class="side-menu" :collapse="isCollapsed">
        <el-menu-item index="/admin/review">
          <el-icon><List /></el-icon>
          <span>申请列表</span>
        </el-menu-item>
        <el-menu-item index="/admin/standards">
          <el-icon><Setting /></el-icon>
          <span>规则中心</span>
        </el-menu-item>
        <el-menu-item index="/admin/fields">
          <el-icon><Edit /></el-icon>
          <span>表单设计</span>
        </el-menu-item>
        <el-menu-item index="/admin/teaching-data">
          <el-icon><Reading /></el-icon>
          <span>教学数据管理</span>
        </el-menu-item>
        <el-menu-item index="/admin/offices">
          <el-icon><OfficeBuilding /></el-icon>
          <span>办公室管理</span>
        </el-menu-item>
        <el-menu-item index="/admin/users">
          <el-icon><User /></el-icon>
          <span>人员管理</span>
        </el-menu-item>
        <el-menu-item index="/admin/audit-flow">
          <el-icon><Connection /></el-icon>
          <span>审批流程配置</span>
        </el-menu-item>
      </el-menu>
    </el-aside>
    <el-container>
      <el-header class="layout-header">
        <div class="header-left">
          <el-button link class="collapse-btn" @click="isCollapsed = !isCollapsed">
            <el-icon :size="18"><component :is="isCollapsed ? Expand : Fold" /></el-icon>
          </el-button>
          <el-button link class="home-btn" @click="goHome">
            <el-icon :size="16"><HomeFilled /></el-icon>
            <span>回到主页</span>
          </el-button>
          <div class="welcome-text">
            <div class="welcome-title">{{ SCHOOL_PROFILE.systemName }}管理后台</div>
            <div class="welcome-sub">审核申请、规则维护与系统配置</div>
          </div>
        </div>
        <div class="header-right">
          <el-avatar :size="36" :icon="UserFilled" class="user-avatar" />
          <div class="user-info">
            <div class="user-name">{{ userStore.name }}</div>
            <div class="user-role">{{ roleText }}</div>
          </div>
          <el-dropdown @command="handleCommand">
            <el-icon class="dropdown-icon"><ArrowDown /></el-icon>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="logout">退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>
      <el-main class="layout-main">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useUserStore } from '../stores/user'
import { SCHOOL_PROFILE } from '../config/school'
import { DocumentChecked, Setting, Edit, List, UserFilled, ArrowDown, Fold, Expand, HomeFilled, OfficeBuilding, User, Connection, Reading } from '@element-plus/icons-vue'
const router = useRouter()
const route = useRoute()
const userStore = useUserStore()
const activePath = computed(() => route.path)
const roleText = computed(() => {
  const map: Record<string, string> = { admin: '管理员', reviewer: '审核人' }
  return map[userStore.role] || userStore.role
})

const isCollapsed = ref(false)

function goHome() {
  router.push('/admin/review')
}

function handleCommand(cmd: string) {
  if (cmd === 'logout') { userStore.logout(); router.push('/login') }
}
</script>

<style scoped>
.layout-container { height: 100vh; background: #f0f4f6; }

/* ========== 左侧侧边栏（浅色） ========== */
.layout-aside {
  background: #fff;
  display: flex;
  flex-direction: column;
  box-shadow: 2px 0 16px rgba(6,73,90,0.06);
  z-index: 10;
  transition: width 0.3s ease;
}
.layout-aside.collapsed .logo-area {
  justify-content: center;
  padding: 0;
}
.logo-area {
  height: 64px;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 20px;
  border-bottom: 1px solid #eef2f4;
}
.logo-icon {
  width: 40px;
  height: 40px;
  background: linear-gradient(135deg, #139094 0%, #1D6693 100%);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 12px rgba(19,144,148,0.2);
}
.logo-title {
  font-size: 15px;
  font-weight: 700;
  color: #1f2937;
  line-height: 1.3;
  letter-spacing: 0.3px;
}
.logo-sub {
  font-size: 11px;
  color: #9ca3af;
  line-height: 1.3;
}

.side-menu {
  border-right: none;
  padding: 12px;
}
.side-menu :deep(.el-menu-item) {
  border-radius: 10px;
  margin-bottom: 6px;
  height: 48px;
  line-height: 48px;
  font-size: 14px;
  color: #6b7280;
  transition: all 0.25s ease;
}
.side-menu :deep(.el-menu-item.is-active) {
  background: #e6f2f4;
  color: #06495A;
  font-weight: 600;
  box-shadow: inset 3px 0 0 #139094;
}
.side-menu :deep(.el-menu-item:hover) {
  background: #f0f4f6;
  color: #06495A;
}
.side-menu :deep(.el-icon) {
  font-size: 18px;
  color: inherit;
}

/* ========== 顶部导航栏 ========== */
.layout-header {
  background: #fff;
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 28px;
  border-bottom: 1px solid #eef2f4;
}
.header-left {
  display: flex;
  align-items: center;
}
.welcome-title {
  font-size: 18px;
  font-weight: 700;
  color: #06495A;
  letter-spacing: 0.3px;
}
.welcome-sub {
  font-size: 13px;
  color: #8fa3ad;
  margin-top: 2px;
}
.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
}
.user-avatar {
  background: linear-gradient(135deg, #06495A 0%, #139094 100%);
  box-shadow: 0 2px 8px rgba(6,73,90,0.15);
}
.user-info {
  text-align: right;
}
.user-name {
  font-size: 14px;
  font-weight: 600;
  color: #1f2937;
}
.user-role {
  font-size: 12px;
  color: #8fa3ad;
}
.dropdown-icon {
  font-size: 16px;
  color: #8fa3ad;
  cursor: pointer;
  transition: color 0.2s;
}
.dropdown-icon:hover {
  color: #06495A;
}

.collapse-btn {
  color: #8fa3ad;
  padding: 6px;
  margin-right: 4px;
}
.collapse-btn:hover {
  color: #06495A;
}
.home-btn {
  color: #8fa3ad;
  font-size: 13px;
  padding: 6px 10px;
  margin-right: 12px;
}
.home-btn:hover {
  color: #06495A;
}
.home-btn span {
  margin-left: 4px;
}

.layout-main {
  padding: 24px;
  overflow-y: auto;
}
</style>
