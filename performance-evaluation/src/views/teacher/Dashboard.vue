<template>
  <div class="dashboard-page">
    <!-- 个人信息卡片 -->
    <div class="profile-card">
      <div class="profile-left">
        <el-avatar :size="56" :icon="UserFilled" class="profile-avatar" />
        <div class="profile-info">
          <div class="profile-name">{{ userInfo.name }}</div>
          <div class="profile-meta">
            <el-tag size="small" effect="plain">{{ userInfo.title }}</el-tag>
            <el-tag size="small" type="info" effect="plain">岗位等级 {{ userInfo.job_level }}</el-tag>
            <el-tag size="small" type="success" effect="plain">考核年度 2025</el-tag>
          </div>
        </div>
      </div>
      <div class="profile-right">
        <div class="status-label">本年度提交状态</div>
        <div class="status-box" v-if="appStatus">
          <el-tag :type="statusTagType" size="large" effect="dark" round>{{ statusText }}</el-tag>
        </div>
        <div class="status-box" v-else>
          <el-tag type="info" size="large" effect="plain" round>未填报</el-tag>
        </div>
      </div>
    </div>

    <!-- 积分统计卡片 -->
    <div class="stats-row">
      <div class="stat-card">
        <div class="stat-text">
          <div class="stat-label">教学工作积分</div>
          <div class="stat-value">{{ scores.teachingScore?.toFixed(2) || '0.00' }}</div>
        </div>
        <div class="stat-icon" style="background: linear-gradient(135deg, #06495A, #1D6693);">
          <el-icon :size="24" color="#fff"><Reading /></el-icon>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-text">
          <div class="stat-label">科研工作积分</div>
          <div class="stat-value">{{ scores.researchScore?.toFixed(2) || '0.00' }}</div>
        </div>
        <div class="stat-icon" style="background: linear-gradient(135deg, #139094, #1D6693);">
          <el-icon :size="24" color="#fff"><Collection /></el-icon>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-text">
          <div class="stat-label">指导学生竞赛</div>
          <div class="stat-value">{{ scores.competitionScore?.toFixed(2) || '0.00' }}</div>
        </div>
        <div class="stat-icon" style="background: linear-gradient(135deg, #06495A, #139094);">
          <el-icon :size="24" color="#fff"><Trophy /></el-icon>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-text">
          <div class="stat-label">学科建设积分</div>
          <div class="stat-value">{{ scores.platformScore?.toFixed(2) || '0.00' }}</div>
        </div>
        <div class="stat-icon" style="background: linear-gradient(135deg, #1D6693, #139094);">
          <el-icon :size="24" color="#fff"><OfficeBuilding /></el-icon>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-text">
          <div class="stat-label">社会公益积分</div>
          <div class="stat-value">{{ scores.publicServiceScore?.toFixed(2) || '0.00' }}</div>
        </div>
        <div class="stat-icon" style="background: linear-gradient(135deg, #0a7a7e, #139094);">
          <el-icon :size="24" color="#fff"><Service /></el-icon>
        </div>
      </div>
      <div class="stat-card total">
        <div class="stat-text">
          <div class="stat-label">总积分</div>
          <div class="stat-value" style="color: #06495A">{{ scores.totalScore?.toFixed(2) || '0.00' }}</div>
        </div>
        <div class="stat-icon" style="background: linear-gradient(135deg, #06495A, #1D6693);">
          <el-icon :size="24" color="#fff"><StarFilled /></el-icon>
        </div>
      </div>
    </div>

    <!-- 功能入口 -->
    <div class="action-row">
      <div class="action-card" @click="goToApplication">
        <div class="action-icon" style="background: linear-gradient(135deg, #06495A, #139094);">
          <el-icon :size="28" color="#fff"><EditPen /></el-icon>
        </div>
        <div class="action-title">积分填报</div>
        <div class="action-desc">填写或修改岗位业绩积分</div>
      </div>
      <div class="action-card" @click="goToHistory">
        <div class="action-icon" style="background: linear-gradient(135deg, #1D6693, #139094);">
          <el-icon :size="28" color="#fff"><List /></el-icon>
        </div>
        <div class="action-title">历史填报</div>
        <div class="action-desc">查看历史申请与审核记录</div>
      </div>
    </div>

    <!-- 审核意见 -->
    <div class="reject-card" v-if="appData?.reject_reason">
      <div class="reject-header">
        <el-icon :size="18" color="#f56c6c"><Warning /></el-icon>
        <span>审核意见</span>
      </div>
      <div class="reject-content">{{ appData.reject_reason }}</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../../stores/user'
import { getMyApplication, getStandards } from '../../api/mock'
import { computeScores } from '../../utils/calculator'
import {
  UserFilled, Reading, Collection, Trophy, OfficeBuilding, Service, StarFilled,
  EditPen, List, Warning
} from '@element-plus/icons-vue'

const router = useRouter()
const userStore = useUserStore()
const userInfo = computed(() => userStore.userInfo || {})

const appData = ref<any>(null)
const standards = ref<any>({})
const hasData = ref(false)

onMounted(async () => {
  standards.value = await getStandards()
  const app = await getMyApplication(userInfo.value.id, 2025)
  if (app && app.raw_data) {
    appData.value = app
    hasData.value = true
  }
})

const scores = computed(() => {
  if (!appData.value?.raw_data) {
    return { teachingScore: 0, researchScore: 0, competitionScore: 0, platformScore: 0, publicServiceScore: 0, totalScore: 0, avgTotal: 0 }
  }
  return computeScores(appData.value.raw_data, standards.value, userInfo.value.job_level || 'C3')
})

const appStatus = computed(() => appData.value?.status || '')
const statusText = computed(() => {
  const map: Record<string, string> = { draft: '草稿', pending: '待审核', approved: '已通过', rejected: '已驳回' }
  return map[appStatus.value] || ''
})
const statusTagType = computed(() => {
  const map: Record<string, any> = { draft: 'info', pending: 'warning', approved: 'success', rejected: 'danger' }
  return map[appStatus.value] || 'info'
})

function goToApplication() { router.push('/teacher/application') }
function goToHistory() { router.push('/teacher/history') }
</script>

<style scoped>
.dashboard-page { width: 100%; }

/* 个人信息卡片 */
.profile-card {
  background: #fff;
  border-radius: 16px;
  padding: 20px 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 2px 12px rgba(6,73,90,0.06);
  margin-bottom: 20px;
}
.profile-left {
  display: flex;
  align-items: center;
  gap: 16px;
}
.profile-avatar {
  background: linear-gradient(135deg, #06495A, #139094);
}
.profile-name {
  font-size: 18px;
  font-weight: 700;
  color: #1f2937;
}
.profile-meta {
  display: flex;
  gap: 8px;
  margin-top: 6px;
}
.profile-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 6px;
}
.status-label {
  font-size: 12px;
  color: #9ca3af;
}
.status-box {
  display: flex;
  align-items: center;
}

/* 积分统计卡片 */
.stats-row {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 16px;
  margin-bottom: 20px;
}
.stat-card {
  background: #fff;
  border-radius: 16px;
  padding: 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 2px 12px rgba(6,73,90,0.06);
  transition: transform 0.2s, box-shadow 0.2s;
}
.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(6,73,90,0.1);
}
.stat-label {
  font-size: 13px;
  color: #6b7280;
  margin-bottom: 6px;
}
.stat-value {
  font-size: 24px;
  font-weight: 700;
  color: #1f2937;
}
.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* 功能入口 */
.action-row {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}
.action-card {
  background: #fff;
  border-radius: 16px;
  padding: 28px 24px;
  text-align: center;
  box-shadow: 0 2px 12px rgba(6,73,90,0.06);
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
}
.action-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 32px rgba(6,73,90,0.12);
}
.action-icon {
  width: 64px;
  height: 64px;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 14px;
}
.action-title {
  font-size: 16px;
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 4px;
}
.action-desc {
  font-size: 13px;
  color: #9ca3af;
}

/* 审核意见 */
.reject-card {
  background: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: 16px;
  padding: 16px 20px;
  margin-top: 20px;
}
.reject-header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 15px;
  font-weight: 600;
  color: #dc2626;
  margin-bottom: 8px;
}
.reject-content {
  font-size: 14px;
  color: #991b1b;
  line-height: 1.6;
}
</style>
