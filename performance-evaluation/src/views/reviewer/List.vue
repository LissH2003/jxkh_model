<template>
  <div class="review-list">
    <div class="page-header">
      <div class="page-title">教师申请列表</div>
      <div class="page-sub">当前办公室：{{ myOfficeName || '未分配' }}</div>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-row">
      <div class="stat-card">
        <div class="stat-icon" style="background:#fff7ed;color:#f59e0b"><el-icon :size="22"><Clock /></el-icon></div>
        <div class="stat-info">
          <div class="stat-label">待我审核</div>
          <div class="stat-value">{{ myPendingCount }}</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background:#ecfdf5;color:#10b981"><el-icon :size="22"><CircleCheck /></el-icon></div>
        <div class="stat-info">
          <div class="stat-label">我已通过</div>
          <div class="stat-value">{{ myApprovedCount }}</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background:#fef2f2;color:#ef4444"><el-icon :size="22"><CircleClose /></el-icon></div>
        <div class="stat-info">
          <div class="stat-label">我驳回的</div>
          <div class="stat-value">{{ myRejectedCount }}</div>
        </div>
      </div>
    </div>

    <div class="list-card">
      <el-table :data="visibleApps" v-loading="loading" class="data-table" size="default" empty-text="暂无申请">
        <el-table-column label="申请人" width="120" align="center">
          <template #default="{ row }">{{ getUserName(row.user_id) }}</template>
        </el-table-column>
        <el-table-column prop="year" label="考核年度" width="100" align="center" />
        <el-table-column label="总积分" width="120" align="center">
          <template #default="{ row }">
            <span class="score-text">{{ row.computed?.totalScore?.toFixed(2) || '-' }}</span>
          </template>
        </el-table-column>
        <el-table-column label="当前进度" width="180" align="center">
          <template #default="{ row }">
            <el-tag :type="statusType(row)" effect="light" size="small" round>{{ statusText(row) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="提交时间" width="170">
          <template #default="{ row }">
            <span class="time-text">{{ formatTime(row.submitted_at) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120" align="center">
          <template #default="{ row }">
            <el-button v-if="canAudit(row)" link type="primary" size="small" :icon="View" @click="viewDetail(row.id)">审核</el-button>
            <el-button v-else link type="info" size="small" :icon="View" @click="viewDetail(row.id)">查看</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../../stores/user'
import { getApplications, getAuditFlows, getUsers, getOffices } from '../../api/mock'
import { View, Clock, CircleCheck, CircleClose } from '@element-plus/icons-vue'

const router = useRouter()
const userStore = useUserStore()
const allApps = ref<any[]>([])
const loading = ref(false)
const auditFlows = ref<any[]>([])
const allUsers = ref<any[]>([])
const offices = ref<any[]>([])

const myOfficeId = computed(() => userStore.officeId)
const myOfficeName = computed(() => {
  const o = offices.value.find((x: any) => x.id === myOfficeId.value)
  return o?.name || ''
})

function getFlowOfficeId(step: number) {
  const flow = auditFlows.value.find((f: any) => f.step_order === step)
  return flow?.office_id
}

const visibleApps = computed(() => {
  return allApps.value.filter((a: any) => {
    if (a.status === 'draft') return false
    if (a.status === 'pending') {
      const flow = auditFlows.value.find((f: any) => f.step_order === (a.current_step || 0))
      return flow?.office_id === myOfficeId.value
    }
    const trails = a.audit_trail || []
    return trails.some((t: any) => getFlowOfficeId(t.step) === myOfficeId.value)
  })
})

const myPendingCount = computed(() => visibleApps.value.filter((a: any) => a.status === 'pending').length)
const myApprovedCount = computed(() => {
  return visibleApps.value.filter((a: any) => {
    if (a.status !== 'approved') return false
    const trails = a.audit_trail || []
    return trails.some((t: any) => t.action === 'approve' && getFlowOfficeId(t.step) === myOfficeId.value)
  }).length
})
const myRejectedCount = computed(() => {
  return visibleApps.value.filter((a: any) => {
    if (a.status !== 'rejected') return false
    const rejectedFlow = auditFlows.value.find((f: any) => f.step_order === a.rejected_step)
    if (rejectedFlow?.office_id === myOfficeId.value) return true
    const trails = a.audit_trail || []
    return trails.some((t: any) => t.action === 'reject' && getFlowOfficeId(t.step) === myOfficeId.value)
  }).length
})

function canAudit(row: any) {
  if (row.status !== 'pending') return false
  const flow = auditFlows.value.find((f: any) => f.step_order === (row.current_step || 0))
  return flow?.office_id === myOfficeId.value
}

function statusText(row: any) {
  if (row.status === 'pending') {
    const flow = auditFlows.value.find((f: any) => f.step_order === (row.current_step || 0))
    return `待${flow?.module_name || '审核'}`
  }
  const map: Record<string, string> = { approved: '已通过', rejected: '已驳回' }
  return map[row.status] || row.status
}

function statusType(row: any) {
  if (row.status === 'pending') return 'warning'
  const map: Record<string, any> = { approved: 'success', rejected: 'danger' }
  return map[row.status] || 'info'
}

function formatTime(t: string | undefined) {
  if (!t) return '—'
  const d = new Date(t)
  return isNaN(d.getTime()) ? t : d.toLocaleString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
}

function viewDetail(id: string) { router.push(`/admin/review/${id}`) }
function getUserName(id: string) {
  const u = allUsers.value.find((x: any) => x.id === id)
  return u?.name || id
}

onMounted(async () => {
  loading.value = true
  const [all, flows, usersList, officesList] = await Promise.all([
    getApplications(), getAuditFlows(), getUsers(), getOffices()
  ])
  allApps.value = all
  auditFlows.value = flows
  allUsers.value = usersList
  offices.value = officesList
  loading.value = false
})
</script>

<style scoped>
.review-list { padding-bottom: 40px; }
.page-header { margin-bottom: 20px; }
.page-title { font-size: 20px; font-weight: 700; color: #1f2937; }
.page-sub { font-size: 13px; color: #8fa3ad; margin-top: 4px; }

.stats-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  margin-bottom: 20px;
}
.stat-card {
  background: #fff;
  border-radius: 16px;
  padding: 18px 20px;
  display: flex;
  align-items: center;
  gap: 14px;
  box-shadow: 0 2px 12px rgba(6,73,90,0.06);
}
.stat-icon {
  width: 44px; height: 44px; border-radius: 12px;
  display: flex; align-items: center; justify-content: center; flex-shrink: 0;
}
.stat-label { font-size: 12px; color: #8fa3ad; margin-bottom: 4px; }
.stat-value { font-size: 22px; font-weight: 700; color: #1f2937; line-height: 1; }

.list-card {
  background: #fff;
  border-radius: 16px;
  padding: 20px 24px;
  box-shadow: 0 2px 12px rgba(6,73,90,0.06);
}

.data-table { --el-table-border-color: transparent; }
.data-table :deep(.el-table__inner-wrapper::before) { display: none; }
.data-table :deep(th.el-table__cell) {
  background: #f8fafb !important;
  font-weight: 600;
  color: #4b5563;
  font-size: 13px;
  padding: 12px 16px !important;
  border-bottom: 1px solid #f0f2f4 !important;
}
.data-table :deep(td.el-table__cell) {
  padding: 14px 16px !important;
  border-bottom: 1px solid #f6f7f8 !important;
  font-size: 14px;
  color: #1f2937;
}
.data-table :deep(tr:hover > td.el-table__cell) { background: #f8fafb !important; }
.data-table :deep(.el-table__empty-block) { padding: 40px 0; }

.score-text { font-weight: 600; color: #06495A; }
.time-text { font-size: 13px; color: #6b7280; }
</style>
