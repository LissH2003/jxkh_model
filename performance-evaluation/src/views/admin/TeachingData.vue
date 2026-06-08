<template>
  <div class="page-container">
    <div class="hero-card">
      <div>
        <div class="eyebrow">数据源管理</div>
        <div class="page-title">本科生授课信息</div>
        <div class="page-sub">模拟学校数据中台导入的本科授课工作量，管理员可复核并修订最终工作量。</div>
      </div>
      <div class="hero-stats">
        <div class="stat-box">
          <div class="stat-value">{{ records.length }}</div>
          <div class="stat-label">当前记录</div>
        </div>
        <div class="stat-box">
          <div class="stat-value">{{ totalWorkload.toFixed(2) }}</div>
          <div class="stat-label">最终工作量</div>
        </div>
        <div class="stat-box">
          <div class="stat-value">{{ adjustedCount }}</div>
          <div class="stat-label">已修订</div>
        </div>
      </div>
    </div>

    <div class="main-card">
      <div class="toolbar">
        <el-input v-model="filters.keyword" placeholder="课程/教师/工号" clearable class="filter-input" />
        <el-select v-model="filters.academic_year" placeholder="学年" clearable class="filter-select">
          <el-option v-for="year in yearOptions" :key="year" :label="year" :value="year" />
        </el-select>
        <el-select v-model="filters.semester" placeholder="学期" clearable class="filter-select">
          <el-option v-for="semester in semesterOptions" :key="semester" :label="semester" :value="semester" />
        </el-select>
        <el-button type="primary" :icon="Search" @click="load">查询</el-button>
        <el-button :icon="Refresh" @click="resetFilters">重置筛选</el-button>
        <el-button :icon="RefreshLeft" @click="resetData">重置演示数据</el-button>
      </div>

      <el-table :data="records" size="small" class="data-table" empty-text="暂无授课数据">
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column label="学年/学期" width="150">
          <template #default="{ row }">
            <div class="strong">{{ row.academic_year }}</div>
            <div class="muted">{{ row.semester }}</div>
          </template>
        </el-table-column>
        <el-table-column label="教师" width="140">
          <template #default="{ row }">
            <div class="strong">{{ row.teacher_name }}</div>
            <div class="muted">{{ row.work_no }}</div>
          </template>
        </el-table-column>
        <el-table-column label="课程" min-width="230">
          <template #default="{ row }">
            <div class="strong">{{ row.course_name }}</div>
            <div class="muted">{{ row.course_code }} · {{ row.class_name || `班号 ${row.class_no}` }}</div>
          </template>
        </el-table-column>
        <el-table-column prop="student_count" label="选课人数" width="90" align="center" />
        <el-table-column prop="lecture_hours" label="讲授" width="80" align="center" />
        <el-table-column prop="experiment_hours" label="实验" width="80" align="center" />
        <el-table-column label="原始/最终" width="150" align="right">
          <template #default="{ row }">
            <div class="workload-main">{{ formatNumber(row.final_workload) }}</div>
            <div class="muted">原始 {{ formatNumber(row.inflated_workload || row.source_workload) }}</div>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="110" align="center">
          <template #default="{ row }">
            <el-tag :type="statusType(row.status)" effect="light" round>{{ statusText(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="130" align="center" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" :icon="Edit" @click="openEdit(row)">修订</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <el-dialog v-model="dialogVisible" title="修订授课工作量" width="620px" destroy-on-close>
      <div v-if="currentRecord" class="record-detail">
        <div class="detail-row"><span>教师</span><strong>{{ currentRecord.teacher_name }}（{{ currentRecord.work_no }}）</strong></div>
        <div class="detail-row"><span>课程</span><strong>{{ currentRecord.course_display }}</strong></div>
        <div class="detail-row"><span>班级</span><strong>{{ currentRecord.class_name || `班号 ${currentRecord.class_no}` }}</strong></div>
      </div>
      <el-form :model="editForm" label-width="120px">
        <el-form-item label="导入工作量">
          <el-input :model-value="formatNumber(currentRecord?.inflated_workload || currentRecord?.source_workload)" disabled />
        </el-form-item>
        <el-form-item label="修订工作量">
          <el-input-number v-model="editForm.adjusted_workload" :min="0" :precision="2" :controls="false" style="width:100%" />
        </el-form-item>
        <el-form-item label="修订原因">
          <el-input v-model="editForm.adjust_reason" type="textarea" :rows="3" placeholder="请输入修订原因，便于后续审计追溯" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button @click="clearAdjustment">清除修订</el-button>
        <el-button type="primary" @click="saveEdit">保存修订</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Edit, Refresh, RefreshLeft, Search } from '@element-plus/icons-vue'
import {
  getUndergraduateTeachingRecords,
  resetUndergraduateTeachingRecords,
  saveUndergraduateTeachingRecord
} from '../../api'
import { useUserStore } from '../../stores/user'
import type { UndergraduateTeachingRecord, TeachingRecordStatus } from '../../types'

const userStore = useUserStore()
const records = ref<UndergraduateTeachingRecord[]>([])
const filters = reactive({ keyword: '', academic_year: '', semester: '' })
const dialogVisible = ref(false)
const currentRecord = ref<UndergraduateTeachingRecord | null>(null)
const editForm = reactive<{ adjusted_workload: number | null; adjust_reason: string }>({
  adjusted_workload: null,
  adjust_reason: ''
})

const totalWorkload = computed(() => records.value.reduce((sum, item) => sum + Number(item.final_workload || 0), 0))
const adjustedCount = computed(() => records.value.filter((item) => item.status === 'adjusted').length)
const yearOptions = computed(() => Array.from(new Set(records.value.map((item) => item.academic_year))).filter(Boolean))
const semesterOptions = computed(() => Array.from(new Set(records.value.map((item) => item.semester))).filter(Boolean))

onMounted(load)

async function load() {
  records.value = await getUndergraduateTeachingRecords({ ...filters })
}

function resetFilters() {
  filters.keyword = ''
  filters.academic_year = ''
  filters.semester = ''
  load()
}

async function resetData() {
  await ElMessageBox.confirm('将恢复系统内置演示授课数据，并清空管理员修订，是否继续？', '提示', { type: 'warning' })
  await resetUndergraduateTeachingRecords()
  ElMessage.success('已恢复演示数据')
  load()
}

function openEdit(row: UndergraduateTeachingRecord) {
  currentRecord.value = row
  editForm.adjusted_workload = row.adjusted_workload ?? row.final_workload
  editForm.adjust_reason = row.adjust_reason || ''
  dialogVisible.value = true
}

async function saveEdit() {
  if (!currentRecord.value) return
  await saveUndergraduateTeachingRecord({
    id: currentRecord.value.id,
    adjusted_workload: editForm.adjusted_workload,
    adjust_reason: editForm.adjust_reason,
    adjusted_by: userStore.name
  })
  ElMessage.success('修订已保存，教师端将按最终工作量汇总')
  dialogVisible.value = false
  load()
}

async function clearAdjustment() {
  if (!currentRecord.value) return
  await saveUndergraduateTeachingRecord({
    id: currentRecord.value.id,
    adjusted_workload: null,
    adjust_reason: '',
    status: 'confirmed'
  })
  ElMessage.success('已清除修订')
  dialogVisible.value = false
  load()
}

function formatNumber(value: unknown) {
  const num = Number(value || 0)
  return Number.isFinite(num) ? num.toFixed(2) : '0.00'
}

function statusText(status: TeachingRecordStatus) {
  const map = { pending: '待核对', confirmed: '已确认', adjusted: '已修订' }
  return map[status] || status
}

function statusType(status: TeachingRecordStatus) {
  const map = { pending: 'warning', confirmed: 'success', adjusted: 'primary' } as const
  return map[status] || 'info'
}
</script>

<style scoped>
.page-container { padding-bottom: 40px; }
.hero-card {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 24px;
  padding: 24px 26px;
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 2px 12px rgba(6,73,90,0.06);
  margin-bottom: 20px;
}
.eyebrow {
  font-size: 13px;
  font-weight: 700;
  color: #139094;
  margin-bottom: 8px;
}
.page-title {
  font-size: 24px;
  font-weight: 800;
  color: #06495A;
  line-height: 1.2;
}
.page-sub {
  margin-top: 8px;
  font-size: 14px;
  color: #6b7280;
}
.hero-stats {
  display: flex;
  gap: 12px;
}
.stat-box {
  min-width: 112px;
  padding: 14px 16px;
  text-align: center;
  border-radius: 10px;
  background: #f2f8f9;
  border: 1px solid #dcecef;
}
.stat-value {
  font-size: 24px;
  font-weight: 800;
  color: #06495A;
}
.stat-label {
  margin-top: 4px;
  font-size: 12px;
  color: #6b7280;
}
.main-card {
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 2px 12px rgba(6,73,90,0.06);
  padding: 20px 24px;
}
.toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 16px;
}
.filter-input { width: 240px; }
.filter-select { width: 150px; }
.data-table {
  border: 1px solid #edf2f7;
  border-radius: 10px;
  overflow: hidden;
  --el-table-border-color: #edf2f7;
}
.data-table :deep(.el-table__inner-wrapper::before) { display: none; }
.data-table :deep(th.el-table__cell) {
  background: #f8fafb !important;
  font-weight: 600;
  color: #4b5563;
  font-size: 12px;
  padding: 8px 10px !important;
  border-bottom: 1px solid #edf2f7 !important;
}
.data-table :deep(td.el-table__cell) {
  padding: 7px 10px !important;
  border-bottom: 1px solid #f3f5f8 !important;
}
.strong {
  font-weight: 650;
  color: #1f2937;
}
.muted {
  margin-top: 2px;
  font-size: 12px;
  color: #8fa3ad;
}
.workload-main {
  font-size: 15px;
  font-weight: 800;
  color: #06495A;
}
.record-detail {
  padding: 12px 14px;
  margin-bottom: 16px;
  border-radius: 10px;
  background: #f8fafb;
  border: 1px solid #edf2f7;
}
.detail-row {
  display: flex;
  gap: 12px;
  line-height: 1.8;
}
.detail-row span {
  width: 64px;
  color: #8fa3ad;
}
.detail-row strong {
  color: #1f2937;
}
</style>
