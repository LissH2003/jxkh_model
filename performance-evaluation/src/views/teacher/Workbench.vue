<template>
  <div class="workbench-page">
    <div class="page-nav">
      <el-button class="page-back-button" text :icon="ArrowLeft" @click="goBack">返回上一页</el-button>
    </div>

    <div class="workbench-header">
      <div class="teacher-summary">
        <el-avatar :size="52" :icon="UserFilled" class="profile-avatar" />
        <div>
          <div class="eyebrow">{{ activeYear }} 年度工作量核算</div>
          <div class="teacher-name">{{ userInfo.name || '未登录教师' }}</div>
          <div class="profile-meta">
            <el-tag size="small" effect="plain">{{ userInfo.title || '教师' }}</el-tag>
            <el-tag size="small" type="info" effect="plain">岗位等级 {{ userInfo.job_level || '-' }}</el-tag>
          </div>
        </div>
      </div>

      <div class="status-panel">
        <div class="status-label">当前状态</div>
        <el-tag :type="statusTagType" size="large" effect="dark" round>{{ statusText }}</el-tag>
        <div class="status-note">{{ statusNote }}</div>
      </div>
    </div>

    <div class="primary-row">
      <div class="total-card">
        <div>
          <div class="card-label">已核算工作量</div>
          <div class="total-value">{{ formatScore(scores.totalScore) }}</div>
          <div class="total-sub">系统根据已填报内容自动测算，最终结果以审核归档为准</div>
        </div>
        <div class="total-actions">
          <el-button class="primary-action-button" type="primary" size="large" :icon="EditPen" @click="goToApplication">{{ primaryActionText }}</el-button>
        </div>
      </div>

      <div class="timeline-card">
        <div class="card-label">办理进度</div>
        <div class="step-list">
          <div v-for="step in reviewSteps" :key="step.key" class="step-item" :class="{ active: step.active, done: step.done }">
            <div class="step-dot" />
            <div class="step-text">{{ step.label }}</div>
          </div>
        </div>
      </div>
    </div>

    <el-alert
      v-if="application?.reject_reason"
      type="error"
      show-icon
      :closable="false"
      class="reject-alert"
      title="申请被退回，请根据审核意见修改后重新提交"
      :description="application.reject_reason"
    />

    <el-empty v-if="!hasApplication" description="本年度还没有填报记录" class="empty-state" />

    <template v-else>
      <div class="section-title">模块工作量</div>
      <div class="module-grid">
        <div v-for="mod in moduleCards" :key="mod.key" class="module-card">
          <div class="module-top">
            <div class="module-icon" :style="{ background: mod.bg }">
              <el-icon :size="20" color="#fff"><component :is="mod.icon" /></el-icon>
            </div>
            <div class="module-score">{{ formatScore(mod.score) }}</div>
          </div>
          <div class="module-name">{{ mod.label }}</div>
          <div class="module-meta">
            <span>{{ mod.count }} 条记录</span>
            <span>{{ mod.score > 0 ? '已填报' : '待完善' }}</span>
          </div>
        </div>
      </div>

      <div class="tips-card">
        <div class="tips-title">
          <el-icon :size="18"><Warning /></el-icon>
          <span>填报提醒</span>
        </div>
        <div class="tips-list">
          <div>每项工作量需要上传佐证材料，缺少材料的记录后续不能进入终审归档。</div>
          <div>团队项目由负责人分配工作量，重复成果或只奖励一次的项目会在核算时去重。</div>
          <div>手动填报请尽量在成果产生后及时录入，逾期录入会影响有效工作量比例。</div>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '../../stores/user'
import { getMyApplication, getStandards } from '../../api'
import { computeScores } from '../../utils/calculator'
import { CURRENT_EVALUATION_YEAR, getStatusTagType, getStatusText } from '../../constants/evaluation'
import {
  UserFilled, Reading, Collection, Trophy, OfficeBuilding, Service,
  EditPen, ArrowLeft, Warning
} from '@element-plus/icons-vue'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()
const userInfo = computed(() => userStore.userInfo || {})

const standards = ref<any>({})
const application = ref<any>(null)

const activeYear = computed(() => {
  const year = Number(route.query.year || CURRENT_EVALUATION_YEAR)
  return Number.isFinite(year) && year > 0 ? year : CURRENT_EVALUATION_YEAR
})

async function loadApplication() {
  application.value = await getMyApplication(userInfo.value.id, activeYear.value)
}

onMounted(async () => {
  standards.value = await getStandards()
  await loadApplication()
})

watch(activeYear, async () => {
  await loadApplication()
})

const scores = computed(() => {
  if (!application.value?.raw_data) {
    return {
      teachingScore: 0,
      researchScore: 0,
      competitionScore: 0,
      platformScore: 0,
      publicServiceScore: 0,
      totalScore: 0,
      avgTotal: 0
    }
  }
  return computeScores(application.value.raw_data, standards.value, userInfo.value.job_level || 'C3')
})

const appStatus = computed(() => application.value?.status || '')
const hasApplication = computed(() => Boolean(application.value))
const statusText = computed(() => appStatus.value ? getStatusText(appStatus.value) : '未填报')
const statusTagType = computed(() => getStatusTagType(appStatus.value))

const statusNote = computed(() => {
  const map: Record<string, string> = {
    draft: '草稿可继续编辑，提交后进入中心初审',
    pending: '已提交，等待中心负责人初审',
    submitted: '已提交，等待中心负责人初审',
    center_review: '中心负责人正在审核当前申请',
    office_review: '学院办公室正在复查当前申请',
    leader_review: '学院领导正在进行终审',
    archived: '申请已归档，可在历史记录查看结果',
    rejected: '申请已退回，请修改后重新提交'
  }
  return map[appStatus.value] || '请先完成本年度工作量填报'
})

const primaryActionText = computed(() => {
  if (!hasApplication.value) return '开始填报'
  if (appStatus.value === 'rejected') return '修改后重提'
  if (['pending', 'submitted', 'center_review', 'office_review', 'leader_review', 'archived'].includes(appStatus.value)) {
    return '查看填报'
  }
  return '继续填报'
})

const moduleCards = computed(() => {
  const raw = application.value?.raw_data || {}
  return [
    {
      key: 'teaching',
      label: '教学工作量',
      score: scores.value.teachingScore || 0,
      icon: Reading,
      bg: 'linear-gradient(135deg, #06495A, #1D6693)',
      count: countRecords(raw, ['teaching_projects', 'teaching_awards']) + countFilled(raw.teaching_workload)
    },
    {
      key: 'research',
      label: '科研工作量',
      score: scores.value.researchScore || 0,
      icon: Collection,
      bg: 'linear-gradient(135deg, #139094, #1D6693)',
      count: countRecords(raw, ['research_projects', 'research_funding', 'patents', 'publications', 'papers', 'research_awards'])
    },
    {
      key: 'competition',
      label: '学生竞赛指导',
      score: scores.value.competitionScore || 0,
      icon: Trophy,
      bg: 'linear-gradient(135deg, #06495A, #139094)',
      count: countRecords(raw, ['competitions'])
    },
    {
      key: 'platform',
      label: '学科与平台建设',
      score: scores.value.platformScore || 0,
      icon: OfficeBuilding,
      bg: 'linear-gradient(135deg, #1D6693, #139094)',
      count: countRecords(raw, ['discipline_platform', 'teaching_platform'])
    },
    {
      key: 'public_service',
      label: '公共服务',
      score: scores.value.publicServiceScore || 0,
      icon: Service,
      bg: 'linear-gradient(135deg, #0a7a7e, #139094)',
      count: countRecords(raw, ['public_services', 'mentor_roles', 'project_applications', 'academic_reports', 'society_roles'])
    }
  ]
})

const reviewSteps = computed(() => {
  const status = appStatus.value
  const steps = [
    { key: 'draft', label: '填报' },
    { key: 'center', label: '中心初审' },
    { key: 'office', label: '办公室复查' },
    { key: 'leader', label: '领导终审' },
    { key: 'archive', label: '归档' }
  ]

  const statusIndexMap: Record<string, number> = {
    draft: 0,
    pending: 1,
    submitted: 1,
    center_review: 1,
    office_review: 2,
    leader_review: 3,
    archived: 4
  }
  const activeIndex = statusIndexMap[status] ?? 0

  return steps.map((step, index) => ({
    ...step,
    active: status !== 'archived' && status !== 'rejected' && index === activeIndex,
    done: status === 'archived' ? true : index < activeIndex
  }))
})

function countRecords(raw: any, keys: string[]) {
  return keys.reduce((sum, key) => sum + (Array.isArray(raw?.[key]) ? raw[key].length : 0), 0)
}

function countFilled(obj: Record<string, any> | undefined) {
  if (!obj) return 0
  return Object.values(obj).filter(value => Number(value) > 0).length
}

function formatScore(value: number | undefined) {
  return (value || 0).toFixed(2)
}

function goToApplication() {
  router.push({ path: '/teacher/application', query: { year: String(activeYear.value) } })
}

function goBack() {
  if (window.history.length > 1) {
    router.back()
    return
  }
  router.push('/teacher/dashboard')
}
</script>

<style scoped>
.workbench-page { width: 100%; padding-bottom: 32px; }

.page-nav {
  display: flex;
  align-items: center;
  margin: -4px 0 12px;
}

.page-back-button {
  height: 32px;
  padding: 0 8px;
  color: #6b7f89;
  font-weight: 600;
}

.page-back-button:hover {
  color: #06495A;
  background: #eef8f9;
}

.workbench-header {
  background: #fff;
  border-radius: 12px;
  padding: 20px 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 2px 12px rgba(6,73,90,0.06);
  margin-bottom: 20px;
}
.teacher-summary {
  display: flex;
  align-items: center;
  gap: 16px;
}
.profile-avatar {
  background: linear-gradient(135deg, #06495A, #139094);
}
.eyebrow {
  font-size: 13px;
  color: #139094;
  font-weight: 600;
  margin-bottom: 4px;
}
.teacher-name {
  font-size: 18px;
  font-weight: 700;
  color: #1f2937;
}
.profile-meta {
  display: flex;
  gap: 8px;
  margin-top: 6px;
}
.status-panel {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 6px;
  max-width: 360px;
}
.status-label {
  font-size: 12px;
  color: #9ca3af;
}
.status-note {
  font-size: 12px;
  color: #6b7280;
  text-align: right;
}

.primary-row {
  display: grid;
  grid-template-columns: minmax(0, 1.3fr) minmax(320px, 0.7fr);
  gap: 16px;
  margin-bottom: 20px;
}
.total-card,
.timeline-card,
.tips-card {
  background: #fff;
  border-radius: 12px;
  padding: 22px 24px;
  box-shadow: 0 2px 12px rgba(6,73,90,0.06);
}
.total-card {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 24px;
}
.card-label {
  font-size: 13px;
  color: #6b7280;
  margin-bottom: 8px;
}
.total-value {
  font-size: 38px;
  line-height: 1;
  font-weight: 800;
  color: #06495A;
}
.total-sub {
  font-size: 13px;
  color: #6b7280;
  margin-top: 10px;
}
.total-actions {
  display: flex;
  gap: 10px;
  flex-shrink: 0;
}
.primary-action-button {
  min-width: 128px;
  border: none;
  border-radius: 10px;
  background: linear-gradient(135deg, #139094 0%, #06495A 100%);
  box-shadow: 0 8px 18px rgba(19, 144, 148, 0.18);
  font-weight: 700;
}
.primary-action-button:hover {
  background: linear-gradient(135deg, #16a8ac 0%, #07566a 100%);
}

.step-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.step-item {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #9ca3af;
  font-size: 13px;
}
.step-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #d1d5db;
}
.step-item.done {
  color: #06495A;
  font-weight: 600;
}
.step-item.done .step-dot {
  background: #139094;
}
.step-item.active {
  color: #d97706;
  font-weight: 600;
}
.step-item.active .step-dot {
  background: #f59e0b;
  box-shadow: 0 0 0 4px #fef3c7;
}

.reject-alert,
.empty-state {
  margin-bottom: 20px;
}

.section-title {
  font-size: 16px;
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 12px;
}
.module-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 16px;
  margin-bottom: 20px;
}
.module-card {
  background: #fff;
  border-radius: 12px;
  padding: 18px;
  box-shadow: 0 2px 12px rgba(6,73,90,0.06);
  min-height: 142px;
}
.module-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}
.module-icon {
  width: 42px;
  height: 42px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.module-score {
  font-size: 22px;
  font-weight: 800;
  color: #06495A;
}
.module-name {
  font-size: 14px;
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 10px;
}
.module-meta {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
  color: #6b7280;
}
.tips-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 700;
  color: #06495A;
  margin-bottom: 12px;
}
.tips-list {
  display: grid;
  gap: 8px;
  font-size: 13px;
  color: #4b5563;
  line-height: 1.7;
}

@media (max-width: 1200px) {
  .module-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .primary-row { grid-template-columns: 1fr; }
}

@media (max-width: 768px) {
  .workbench-header,
  .total-card {
    align-items: flex-start;
    flex-direction: column;
  }
  .status-panel {
    align-items: flex-start;
    max-width: none;
  }
  .status-note { text-align: left; }
  .module-grid { grid-template-columns: 1fr; }
  .total-actions { width: 100%; }
  .total-actions .el-button { flex: 1; }
}
</style>
