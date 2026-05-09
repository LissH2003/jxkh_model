<template>
  <el-container class="layout-container">
    <!-- 左侧菜单 -->
    <el-aside width="200px" class="layout-aside">
      <div class="logo-area">
        <div class="logo-icon">
          <el-icon :size="20" color="#fff"><DocumentChecked /></el-icon>
        </div>
        <div class="logo-text">
          <div class="logo-title">教师岗位业绩</div>
          <div class="logo-sub">积分测算系统</div>
        </div>
      </div>
      <el-menu :default-active="activePath" router class="side-menu">
        <el-menu-item index="/teacher/dashboard">
          <el-icon><Grid /></el-icon>
          <span>工作台</span>
        </el-menu-item>
      </el-menu>
    </el-aside>

    <el-container>
      <!-- 顶部导航 -->
      <el-header class="layout-header">
        <div class="header-left">
          <div class="welcome-text">
            <div class="welcome-title">欢迎使用教师岗位业绩积分测算系统</div>
            <div class="welcome-sub">{{ welcomeText }}</div>
          </div>
        </div>
        <div class="header-right">
          <el-avatar :size="36" :icon="UserFilled" class="user-avatar" />
          <div class="user-info">
            <div class="user-name">{{ userStore.name }}</div>
            <div class="user-role">教师</div>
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

      <!-- 主内容 -->
      <el-main class="layout-main">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useUserStore } from '../stores/user'
import { DocumentChecked, Grid, UserFilled, ArrowDown } from '@element-plus/icons-vue'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

const activePath = computed(() => route.path)

const hour = new Date().getHours()
const welcomeText = hour < 12 ? '早上好，开启高效工作的一天！' : hour < 18 ? '下午好，继续加油！' : '晚上好，注意劳逸结合！'

function handleCommand(cmd: string) {
  if (cmd === 'logout') {
    userStore.logout()
    router.push('/login')
  }
}
</script>

<style scoped>
.layout-container { height: 100vh; background: #f0f4f6; }

/* 左侧菜单 */
.layout-aside {
  background: #fff;
  display: flex;
  flex-direction: column;
  box-shadow: 2px 0 16px rgba(6,73,90,0.06);
  z-index: 10;
}
.logo-area {
  height: 64px;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 16px;
  border-bottom: 1px solid #eef2f4;
}
.logo-icon {
  width: 36px;
  height: 36px;
  background: linear-gradient(135deg, #06495A 0%, #139094 100%);
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.logo-title {
  font-size: 14px;
  font-weight: 700;
  color: #1f2937;
  line-height: 1.2;
}
.logo-sub {
  font-size: 11px;
  color: #9ca3af;
  line-height: 1.2;
}

.side-menu {
  border-right: none;
  padding: 8px;
}
.side-menu :deep(.el-menu-item) {
  border-radius: 10px;
  margin-bottom: 4px;
  height: 44px;
  line-height: 44px;
  font-size: 14px;
  color: #6b7280;
}
.side-menu :deep(.el-menu-item.is-active) {
  background: #e6f2f4;
  color: #06495A;
  font-weight: 600;
}
.side-menu :deep(.el-menu-item:hover) {
  background: #f0f4f6;
}
.side-menu :deep(.el-icon) {
  font-size: 18px;
}

/* 顶部导航 */
.layout-header {
  background: #fff;
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  border-bottom: 1px solid #eef2f4;
}
.welcome-title {
  font-size: 18px;
  font-weight: 700;
  color: #1f2937;
}
.welcome-sub {
  font-size: 13px;
  color: #9ca3af;
  margin-top: 2px;
}
.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
}
.user-avatar {
  background: linear-gradient(135deg, #06495A 0%, #139094 100%);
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
  color: #9ca3af;
}
.dropdown-icon {
  font-size: 16px;
  color: #9ca3af;
  cursor: pointer;
}

/* 主内容 */
.layout-main {
  padding: 24px;
  overflow-y: auto;
}
</style>
