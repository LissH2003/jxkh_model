<template>
  <div class="history-page">
    <div class="page-header">
      <div class="page-title">历史填报记录</div>
      <div class="page-sub">查看和管理您的积分填报历史</div>
    </div>

    <div class="history-card">
      <el-table :data="historyList" v-loading="loading" class="data-table" size="default" empty-text="暂无填报记录">
        <el-table-column prop="year" label="考核年度" width="110" align="center" />
        <el-table-column label="总积分" width="120" align="center">
          <template #default="{ row }">
            <span class="score-text">{{ row.computed?.totalScore?.toFixed(2) || '-' }}</span>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="110" align="center">
          <template #default="{ row }">
            <el-tag :type="statusType(row.status)" effect="light" size="small" round>{{ statusText(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="审核意见" min-width="200">
          <template #default="{ row }">
            <span v-if="row.reject_reason" class="reject-reason">{{ row.reject_reason }}</span>
            <span v-else class="no-reason">—</span>
          </template>
        </el-table-column>
        <el-table-column label="提交时间" width="180">
          <template #default="{ row }">
            <span class="time-text">{{ formatTime(row.submitted_at) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="220" align="center" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" :icon="View" @click="viewDetail(row)">查看</el-button>
            <el-button v-if="canEdit(row.status)" link type="warning" size="small" :icon="Edit" @click="editApp(row)">编辑</el-button>
            <el-button v-if="canDelete(row.status)" link type="danger" size="small" :icon="Delete" @click="deleteApp(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 详情弹窗 -->
    <el-dialog v-model="detailVisible" title="填报详情" width="960px" destroy-on-close class="detail-dialog" :close-on-click-modal="false">
      <div v-if="currentApp" class="detail-body">
        <!-- 个人信息 -->
        <div class="profile-bar">
          <div class="profile-left">
            <el-avatar :size="48" :icon="UserFilled" class="profile-avatar" />
            <div class="profile-info">
              <div class="profile-name">{{ userStore.name }}</div>
              <div class="profile-meta">
                <span>考核年度：{{ currentApp.year }}</span>
                <el-divider direction="vertical" />
                <span>提交时间：{{ formatTime(currentApp.submitted_at) }}</span>
              </div>
            </div>
          </div>
          <div class="profile-right">
            <div class="summary-card">
              <div class="summary-label">总积分</div>
              <div class="summary-value">{{ currentApp.computed?.totalScore?.toFixed(2) }}</div>
            </div>
          </div>
        </div>

        <!-- 当前节点 -->
        <div v-if="currentNode" class="current-node-bar">
          <el-icon :size="16"><Timer /></el-icon>
          <span>{{ currentNode }}</span>
        </div>

        <!-- 模块导航（带审核状态） -->
        <div class="module-nav">
          <div
            v-for="m in modules"
            :key="m.key"
            :class="['nav-card', { active: currentModule === m.key }]"
            @click="currentModule = m.key"
          >
            <div class="nav-status" :class="moduleStatusClass(m.key)">{{ moduleStatusText(m.key) }}</div>
            <div class="nav-icon" :style="{ background: m.bg, color: m.color }">
              <el-icon :size="18"><component :is="m.icon" /></el-icon>
            </div>
            <div class="nav-info">
              <div class="nav-label">{{ m.label }}</div>
              <div class="nav-score" :style="{ color: m.color }">{{ getModuleScore(m.key) }}</div>
            </div>
          </div>
        </div>

        <!-- 当前模块内容 -->
        <div class="module-panel">
          <!-- 教学工作 -->
          <div v-if="currentModule === 'teaching'" class="module-forms">
            <div class="sub-module-box">
              <div class="sub-module-header"><span class="sub-module-title">2.1 教学工作量积分</span><el-tag type="info" effect="plain" size="small">小计 {{ currentApp.computed?.teachingWorkloadScore?.toFixed(2) }}</el-tag></div>
              <el-descriptions :column="2" border size="small">
                <el-descriptions-item label="本科生授课学时">{{ raw.teaching_workload?.undergrad_teaching_hours }}</el-descriptions-item>
                <el-descriptions-item label="本科生指导学时">{{ raw.teaching_workload?.undergrad_guidance_hours }}</el-descriptions-item>
                <el-descriptions-item label="本科生补贴">{{ raw.teaching_workload?.undergrad_subsidy }}</el-descriptions-item>
                <el-descriptions-item label="研究生授课学时">{{ raw.teaching_workload?.grad_teaching_hours }}</el-descriptions-item>
                <el-descriptions-item label="研究生指导学时">{{ raw.teaching_workload?.grad_guidance_hours }}</el-descriptions-item>
                <el-descriptions-item label="研究生补贴">{{ raw.teaching_workload?.grad_subsidy }}</el-descriptions-item>
                <el-descriptions-item label="教学法活动参加">{{ raw.teaching_workload?.teaching_activity_count }} 次</el-descriptions-item>
                <el-descriptions-item label="无故不参加">{{ raw.teaching_workload?.teaching_activity_absent }} 次</el-descriptions-item>
              </el-descriptions>
            </div>
            <div v-if="raw.teaching_projects?.length" class="sub-module-box">
              <div class="sub-module-header"><span class="sub-module-title">2.2 教学质量工程项目积分（{{ raw.teaching_projects.length }} 项）</span></div>
              <el-table :data="raw.teaching_projects" size="small" class="sub-table">
                <el-table-column prop="name" label="项目名称" min-width="180" />
                <el-table-column prop="year" label="年度" width="70" />
                <el-table-column prop="leader" label="负责人" width="80" />
                <el-table-column prop="personal_score" label="个人积分" width="80" />
              </el-table>
            </div>
            <div v-if="raw.teaching_awards?.length" class="sub-module-box">
              <div class="sub-module-header"><span class="sub-module-title">2.3 教学获奖积分（{{ raw.teaching_awards.length }} 项）</span></div>
              <el-table :data="raw.teaching_awards" size="small" class="sub-table">
                <el-table-column prop="name" label="获奖项目" min-width="180" />
                <el-table-column prop="date" label="获奖年月" width="90" />
                <el-table-column prop="org" label="授奖单位" min-width="120" />
                <el-table-column prop="personal_score" label="个人积分" width="80" />
              </el-table>
            </div>
          </div>

          <!-- 科研工作 -->
          <div v-if="currentModule === 'research'" class="module-forms">
            <div v-if="raw.research_projects?.length" class="sub-module-box">
              <div class="sub-module-header"><span class="sub-module-title">3.1 纵向项目（{{ raw.research_projects.length }} 项）</span></div>
              <el-table :data="raw.research_projects" size="small" class="sub-table">
                <el-table-column prop="name" label="项目名称" min-width="180" />
                <el-table-column prop="leader" label="负责人" width="80" />
                <el-table-column prop="personal_score" label="个人积分" width="80" />
              </el-table>
            </div>
            <div v-if="raw.research_funding?.length" class="sub-module-box">
              <div class="sub-module-header"><span class="sub-module-title">3.2 横向项目（{{ raw.research_funding.length }} 项）</span></div>
              <el-table :data="raw.research_funding" size="small" class="sub-table">
                <el-table-column prop="name" label="项目名称" min-width="180" />
                <el-table-column prop="amount" label="到款经费" width="100" />
                <el-table-column prop="personal_amount" label="个人到款" width="100" />
              </el-table>
            </div>
            <div v-if="raw.patents?.length" class="sub-module-box">
              <div class="sub-module-header"><span class="sub-module-title">3.3 专利（{{ raw.patents.length }} 项）</span></div>
              <el-table :data="raw.patents" size="small" class="sub-table">
                <el-table-column prop="info" label="专利信息" min-width="220" />
                <el-table-column prop="personal_score" label="个人积分" width="80" />
              </el-table>
            </div>
            <div v-if="raw.publications?.length" class="sub-module-box">
              <div class="sub-module-header"><span class="sub-module-title">3.4 出版著作（{{ raw.publications.length }} 项）</span></div>
              <el-table :data="raw.publications" size="small" class="sub-table">
                <el-table-column prop="name" label="书名" min-width="180" />
                <el-table-column prop="publisher_type" label="出版社类型" width="100" />
                <el-table-column prop="personal_score" label="个人积分" width="80" />
              </el-table>
            </div>
            <div v-if="raw.papers?.length" class="sub-module-box">
              <div class="sub-module-header"><span class="sub-module-title">3.5 论文（{{ raw.papers.length }} 篇）</span></div>
              <el-table :data="raw.papers" size="small" class="sub-table">
                <el-table-column prop="title" label="论文题目" min-width="180" />
                <el-table-column prop="journal" label="期刊名称" min-width="120" />
                <el-table-column prop="date" label="发表时间" width="90" />
              </el-table>
            </div>
            <div v-if="raw.research_awards?.length" class="sub-module-box">
              <div class="sub-module-header"><span class="sub-module-title">3.6 科研获奖（{{ raw.research_awards.length }} 项）</span></div>
              <el-table :data="raw.research_awards" size="small" class="sub-table">
                <el-table-column prop="name" label="获奖项目" min-width="180" />
                <el-table-column prop="org" label="授奖单位" min-width="120" />
                <el-table-column prop="personal_score" label="个人积分" width="80" />
              </el-table>
            </div>
          </div>

          <!-- 指导学生竞赛 -->
          <div v-if="currentModule === 'competition'" class="module-forms">
            <div v-if="raw.competitions?.length" class="sub-module-box">
              <div class="sub-module-header"><span class="sub-module-title">竞赛获奖记录（{{ raw.competitions.length }} 项）</span></div>
              <el-table :data="raw.competitions" size="small" class="sub-table">
                <el-table-column prop="name" label="竞赛项目" min-width="180" />
                <el-table-column prop="category" label="类别" width="80" />
                <el-table-column prop="total_teachers" label="教师总数" width="80" />
                <el-table-column prop="rank" label="本人排名" width="80" />
                <el-table-column prop="personal_score" label="个人积分" width="80" />
              </el-table>
            </div>
            <div v-else class="empty-hint">无数据</div>
          </div>

          <!-- 学科建设 -->
          <div v-if="currentModule === 'platform'" class="module-forms">
            <div v-if="raw.discipline_platform?.length" class="sub-module-box">
              <div class="sub-module-header"><span class="sub-module-title">5.1 学科及科研平台建设（{{ raw.discipline_platform.length }} 项）</span></div>
              <el-table :data="raw.discipline_platform" size="small" class="sub-table">
                <el-table-column prop="name" label="项目名称" min-width="180" />
                <el-table-column prop="year" label="年度" width="70" />
                <el-table-column prop="leader" label="负责人" width="80" />
                <el-table-column prop="personal_score" label="个人积分" width="80" />
              </el-table>
            </div>
            <div v-else class="empty-hint">无数据</div>
            <div v-if="raw.teaching_platform?.length" class="sub-module-box">
              <div class="sub-module-header"><span class="sub-module-title">5.2 教学质量体系及教学实验平台建设（{{ raw.teaching_platform.length }} 项）</span></div>
              <el-table :data="raw.teaching_platform" size="small" class="sub-table">
                <el-table-column prop="name" label="项目名称" min-width="180" />
                <el-table-column prop="year" label="年度" width="70" />
                <el-table-column prop="leader" label="负责人" width="80" />
                <el-table-column prop="personal_score" label="个人积分" width="80" />
              </el-table>
            </div>
          </div>

          <!-- 社会公益 -->
          <div v-if="currentModule === 'public_service'" class="module-forms">
            <div v-if="raw.public_services?.length" class="sub-module-box">
              <div class="sub-module-header"><span class="sub-module-title">6.1 学院公共服务/一般活动（{{ raw.public_services.length }} 项）</span></div>
              <el-table :data="raw.public_services" size="small" class="sub-table">
                <el-table-column prop="detail" label="活动细节" min-width="220" />
                <el-table-column prop="count" label="数量" width="70" />
              </el-table>
            </div>
            <div v-if="raw.mentor_roles?.length" class="sub-module-box">
              <div class="sub-module-header"><span class="sub-module-title">6.2 导师/班主任/兼职辅导员（{{ raw.mentor_roles.length }} 项）</span></div>
              <el-table :data="raw.mentor_roles" size="small" class="sub-table">
                <el-table-column prop="start_date" label="开始" width="110" />
                <el-table-column prop="end_date" label="结束" width="110" />
                <el-table-column prop="months" label="月数" width="70" />
              </el-table>
            </div>
            <div v-if="raw.project_applications?.length" class="sub-module-box">
              <div class="sub-module-header"><span class="sub-module-title">6.3 项目申报未获准（{{ raw.project_applications.length }} 项）</span></div>
              <el-table :data="raw.project_applications" size="small" class="sub-table">
                <el-table-column prop="name" label="申报项目" min-width="240" />
              </el-table>
            </div>
            <div v-if="raw.academic_reports?.length" class="sub-module-box">
              <div class="sub-module-header"><span class="sub-module-title">6.4 学术报告（{{ raw.academic_reports.length }} 项）</span></div>
              <el-table :data="raw.academic_reports" size="small" class="sub-table">
                <el-table-column prop="name" label="报告名称" min-width="160" />
                <el-table-column prop="audience" label="听报告对象" min-width="120" />
                <el-table-column prop="date" label="时间" width="90" />
              </el-table>
            </div>
            <div v-if="raw.society_roles?.length" class="sub-module-box">
              <div class="sub-module-header"><span class="sub-module-title">6.5 学会兼职（{{ raw.society_roles.length }} 项）</span></div>
              <el-table :data="raw.society_roles" size="small" class="sub-table">
                <el-table-column prop="name" label="学会名称" min-width="220" />
                <el-table-column prop="months" label="任职月数" width="90" />
              </el-table>
            </div>
          </div>

          <!-- 个人概况 -->
          <div v-if="currentModule === 'profile'" class="module-forms">
            <div class="sub-module-box">
              <div class="sub-module-header"><span class="sub-module-title">个人概况</span></div>
              <el-descriptions :column="3" border size="small">
                <el-descriptions-item label="有效工作时间">{{ raw.profile?.effective_work_months }} 月</el-descriptions-item>
                <el-descriptions-item label="入职培训时间">{{ raw.profile?.training_months }} 月</el-descriptions-item>
                <el-descriptions-item label="工程实践时间">{{ raw.profile?.engineering_practice_months }} 月</el-descriptions-item>
                <el-descriptions-item label="国内访学">{{ raw.profile?.domestic_visit_months }} 月</el-descriptions-item>
                <el-descriptions-item label="国外访学">{{ raw.profile?.abroad_visit_months }} 月</el-descriptions-item>
                <el-descriptions-item label="上一聘期总积分">{{ raw.profile?.prev_total_score }}</el-descriptions-item>
              </el-descriptions>
            </div>
          </div>
        </div>

        <!-- 审核意见 -->
        <div v-if="currentApp.reject_reason" class="reject-box">
          <el-icon :size="16" color="#dc2626"><Warning /></el-icon>
          <span>审核意见：{{ currentApp.reject_reason }}</span>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed, markRaw } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../../stores/user'
import { getMyApplications, deleteApplication, getAuditFlows, getOffices } from '../../api/mock'
import { getStatusTagType, getStatusText } from '../../constants/evaluation'
import {
  View, Edit, Delete, User, Reading, Collection, Trophy, OfficeBuilding, Service, Warning, Timer, UserFilled
} from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const router = useRouter()
const userStore = useUserStore()

const historyList = ref<any[]>([])
const loading = ref(false)
const detailVisible = ref(false)
const currentApp = ref<any>(null)
const currentModule = ref('profile')
const auditFlows = ref<any[]>([])
const offices = ref<any[]>([])

const raw = computed(() => currentApp.value?.raw_data || {})

const ModuleIcons = {
  Reading: markRaw(Reading),
  Collection: markRaw(Collection),
  Trophy: markRaw(Trophy),
  OfficeBuilding: markRaw(OfficeBuilding),
  Service: markRaw(Service),
}

const modules = [
  { key: 'teaching', label: '教学工作积分', scoreKey: 'teachingScore', icon: ModuleIcons.Reading, bg: '#e6f2f4', color: '#06495A' },
  { key: 'research', label: '科研工作积分', scoreKey: 'researchScore', icon: ModuleIcons.Collection, bg: '#e8f4f5', color: '#139094' },
  { key: 'competition', label: '指导学生竞赛', scoreKey: 'competitionScore', icon: ModuleIcons.Trophy, bg: '#e6f2f4', color: '#1D6693' },
  { key: 'platform', label: '学科建设积分', scoreKey: 'platformScore', icon: ModuleIcons.OfficeBuilding, bg: '#e8f4f5', color: '#06495A' },
  { key: 'public_service', label: '社会公益积分', scoreKey: 'publicServiceScore', icon: ModuleIcons.Service, bg: '#e6f2f4', color: '#139094' },
]

const currentNode = computed(() => {
  if (!currentApp.value) return ''
  const app = currentApp.value
  if (app.status === 'approved') return '✅ 审批已全部通过'
  if (app.status === 'rejected') {
    const flow = auditFlows.value.find((f: any) => f.step_order === app.rejected_step)
    const office = offices.value.find((o: any) => o.id === flow?.office_id)
    return `❌ 已在「${flow?.module_name || '某步骤'}」被 ${office?.name || ''} 驳回`
  }
  if (app.status === 'pending') {
    const flow = auditFlows.value.find((f: any) => f.step_order === (app.current_step || 0))
    const office = offices.value.find((o: any) => o.id === flow?.office_id)
    return `⏳ 当前节点：${flow?.module_name || '审核'}（${office?.name || ''}）`
  }
  return ''
})

function getModuleScore(key: string) {
  const m = modules.find(x => x.key === key)
  return currentApp.value?.computed?.[m?.scoreKey || '']?.toFixed(2) || '0.00'
}

function moduleStatusText(moduleKey: string) {
  if (!currentApp.value) return ''
  const flow = auditFlows.value.find((f: any) => f.module_key === moduleKey)
  if (!flow) return ''
  const step = flow.step_order
  const trails = currentApp.value.audit_trail || []
  const trail = trails.find((t: any) => t.step === step)
  if (trail) return trail.action === 'approve' ? '已通过' : '已驳回'
  if (currentApp.value.status === 'approved') return '已通过'
  const currentStep = currentApp.value.current_step || 0
  if (currentApp.value.status === 'pending' && step === currentStep) return '审核中'
  if (step < currentStep) return '已通过'
  return '待审核'
}

function moduleStatusClass(moduleKey: string) {
  const text = moduleStatusText(moduleKey)
  const map: Record<string, string> = { '已通过': 'success', '已驳回': 'danger', '审核中': 'warning', '待审核': 'info' }
  return map[text] || 'info'
}

function statusText(s: string) {
  return getStatusText(s)
}
function statusType(s: string) {
  return getStatusTagType(s)
}
function canEdit(s: string) { return s === 'draft' || s === 'rejected' }
function canDelete(s: string) { return s === 'draft' || s === 'rejected' }
function formatTime(t: string | undefined) {
  if (!t) return '—'
  const d = new Date(t)
  return isNaN(d.getTime()) ? t : d.toLocaleString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
}

async function viewDetail(row: any) {
  currentApp.value = row
  currentModule.value = 'profile'
  const [flows, officesList] = await Promise.all([getAuditFlows(), getOffices()])
  auditFlows.value = flows
  offices.value = officesList
  detailVisible.value = true
}

function editApp(row: any) {
  localStorage.setItem('editing_application', JSON.stringify(row))
  ElMessage.info('已加载历史数据，请修改后重新提交')
  router.push('/teacher/application')
}

async function deleteApp(row: any) {
  try {
    await ElMessageBox.confirm('确定删除该填报记录吗？此操作不可恢复。', '确认删除', { type: 'warning' })
    await deleteApplication(row.id)
    historyList.value = historyList.value.filter(item => item.id !== row.id)
    ElMessage.success('记录已删除')
  } catch {}
}

onMounted(async () => {
  loading.value = true
  historyList.value = await getMyApplications(userStore.userInfo?.id || 't1')
  loading.value = false
})
</script>

<style scoped>
.history-page { padding-bottom: 40px; }
.page-header { margin-bottom: 20px; }
.page-title { font-size: 20px; font-weight: 700; color: #1f2937; }
.page-sub { font-size: 13px; color: #8fa3ad; margin-top: 4px; }

.history-card {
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
.reject-reason { color: #f56c6c; font-size: 13px; }
.no-reason { color: #c0c4cc; }

/* 详情弹窗 */
.detail-dialog :deep(.el-dialog__header) {
  border-bottom: 1px solid #f0f2f4;
  padding: 20px 24px;
  margin-right: 0;
}
.detail-dialog :deep(.el-dialog__body) { padding: 20px 24px; }
.detail-body { max-height: 70vh; overflow-y: auto; padding-right: 4px; }
.detail-body::-webkit-scrollbar { width: 4px; }
.detail-body::-webkit-scrollbar-thumb { background: #d1d5db; border-radius: 2px; }

/* 个人信息 */
.profile-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 16px;
  border-bottom: 1px solid #f0f2f4;
  margin-bottom: 12px;
}
.profile-left { display: flex; align-items: center; gap: 14px; }
.profile-avatar {
  background: linear-gradient(135deg, #06495A 0%, #139094 100%);
  box-shadow: 0 4px 12px rgba(6,73,90,0.15);
}
.profile-name { font-size: 16px; font-weight: 700; color: #1f2937; }
.profile-meta { font-size: 13px; color: #8fa3ad; margin-top: 4px; display: flex; align-items: center; gap: 4px; }
.profile-right { text-align: right; }
.summary-card { text-align: center; padding: 10px 16px; background: #f8fbfc; border-radius: 12px; }
.summary-label { font-size: 12px; color: #8fa3ad; margin-bottom: 4px; }
.summary-value { font-size: 24px; font-weight: 700; color: #06495A; }

/* 当前节点 */
.current-node-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  background: #f0f6f8;
  padding: 10px 16px;
  border-radius: 10px;
  margin-bottom: 12px;
  font-size: 14px;
  color: #06495A;
  font-weight: 500;
}

/* 模块导航 */
.module-nav {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 10px;
  padding: 10px;
  border-bottom: 1px solid #f0f2f4;
  background: #fafcfd;
  border-radius: 12px;
  margin-bottom: 16px;
}
.nav-card {
  border-radius: 10px;
  padding: 12px 10px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
  border: none;
  position: relative;
}
.nav-card:hover { background: #f0f6f8; }
.nav-card.active { background: #e6f2f4; }
.nav-status {
  position: absolute;
  top: 4px;
  right: 4px;
  font-size: 10px;
  padding: 1px 6px;
  border-radius: 8px;
  font-weight: 600;
}
.nav-status.success { background: #d1fae5; color: #059669; }
.nav-status.warning { background: #fef3c7; color: #d97706; }
.nav-status.danger { background: #fee2e2; color: #dc2626; }
.nav-status.info { background: #e5e7eb; color: #6b7280; }
.nav-icon {
  width: 32px; height: 32px; border-radius: 8px;
  display: flex; align-items: center; justify-content: center;
}
.nav-label { font-size: 12px; color: #8fa3ad; }
.nav-score { font-size: 18px; font-weight: 700; }

/* 模块内容 */
.module-panel { min-height: 200px; }
.module-forms { animation: fadeIn 0.25s ease; }
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: translateY(0); }
}

.sub-module-box { margin-bottom: 20px; }
.sub-module-box:last-child { margin-bottom: 0; }
.sub-module-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
  padding-bottom: 8px;
  border-bottom: 1px solid #f0f2f4;
}
.sub-module-title { font-size: 14px; font-weight: 600; color: #1f2937; }
.empty-hint { text-align: center; padding: 24px 0; color: #c0c4cc; font-size: 13px; }

.sub-table { --el-table-border-color: transparent; }
.sub-table :deep(.el-table__inner-wrapper::before) { display: none; }
.sub-table :deep(th.el-table__cell) {
  background: #f8fafb !important;
  font-weight: 600;
  color: #4b5563;
  font-size: 12px;
  padding: 8px 10px !important;
  border-bottom: 1px solid #f0f2f4 !important;
}
.sub-table :deep(td.el-table__cell) {
  padding: 8px 10px !important;
  font-size: 13px;
  color: #1f2937;
  border-bottom: 1px solid #f6f7f8 !important;
}
.sub-table :deep(tr:hover > td.el-table__cell) { background: #f8fafb !important; }

.reject-box {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 16px;
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #dc2626;
  padding: 14px;
  border-radius: 10px;
  font-size: 14px;
}
</style>
