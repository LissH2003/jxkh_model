<template>
  <div v-if="application">
    <el-page-header @back="$router.back()" title="返回列表" :content="'审核详情 - ' + userName" />
    <div style="margin-top:16px;display:flex;align-items:center;gap:12px">
      <el-tag :type="statusType(application.status)" size="large" effect="dark">{{ statusText(application.status) }}</el-tag>
      <span style="color:#909399">提交时间：{{ application.submitted_at || '-' }}</span>
    </div>

    <!-- 积分概览 -->
    <div class="score-board" style="margin-top:20px">
      <div class="score-card" style="border-top-color: #409eff;">
        <div class="score-icon" style="background:#ecf5ff;color:#409eff"><el-icon :size="20"><Reading /></el-icon></div>
        <div class="score-info"><div class="score-label">教学工作</div><div class="score-value">{{ scoreData.teachingScore?.toFixed(2) }}</div></div>
      </div>
      <div class="score-card" style="border-top-color: #e6a23c;">
        <div class="score-icon" style="background:#fdf6ec;color:#e6a23c"><el-icon :size="20"><Collection /></el-icon></div>
        <div class="score-info"><div class="score-label">科研工作</div><div class="score-value">{{ scoreData.researchScore?.toFixed(2) }}</div></div>
      </div>
      <div class="score-card" style="border-top-color: #67c23a;">
        <div class="score-icon" style="background:#f0f9eb;color:#67c23a"><el-icon :size="20"><Trophy /></el-icon></div>
        <div class="score-info"><div class="score-label">指导学生</div><div class="score-value">{{ scoreData.competitionScore?.toFixed(2) }}</div></div>
      </div>
      <div class="score-card" style="border-top-color: #909399;">
        <div class="score-icon" style="background:#f4f4f5;color:#909399"><el-icon :size="20"><OfficeBuilding /></el-icon></div>
        <div class="score-info"><div class="score-label">学科建设</div><div class="score-value">{{ scoreData.platformScore?.toFixed(2) }}</div></div>
      </div>
      <div class="score-card" style="border-top-color: #f56c6c;">
        <div class="score-icon" style="background:#fef0f0;color:#f56c6c"><el-icon :size="20"><Service /></el-icon></div>
        <div class="score-info"><div class="score-label">社会公益</div><div class="score-value">{{ scoreData.publicServiceScore?.toFixed(2) }}</div></div>
      </div>
      <div class="score-card total" style="border-top-color: #1a5fb4;">
        <div class="score-icon" style="background:#1a5fb4;color:#fff"><el-icon :size="22"><StarFilled /></el-icon></div>
        <div class="score-info"><div class="score-label">总积分</div><div class="score-value" style="color:#1a5fb4">{{ scoreData.totalScore?.toFixed(2) }}</div></div>
      </div>
    </div>

    <!-- 结构化数据展示 -->
    <div class="detail-section" style="margin-top:20px">
      <div class="section-header">
        <el-icon :size="18" color="#409eff"><User /></el-icon>
        <span>个人概况</span>
      </div>
      <el-descriptions :column="3" border size="small">
        <el-descriptions-item label="有效工作时间">{{ raw.profile?.effective_work_months }} 月</el-descriptions-item>
        <el-descriptions-item label="入职培训时间">{{ raw.profile?.training_months }} 月</el-descriptions-item>
        <el-descriptions-item label="工程实践时间">{{ raw.profile?.engineering_practice_months }} 月</el-descriptions-item>
        <el-descriptions-item label="国内访学">{{ raw.profile?.domestic_visit_months }} 月</el-descriptions-item>
        <el-descriptions-item label="国外访学">{{ raw.profile?.abroad_visit_months }} 月</el-descriptions-item>
        <el-descriptions-item label="上一聘期总积分">{{ raw.profile?.prev_total_score }}</el-descriptions-item>
      </el-descriptions>
    </div>

    <div class="detail-section">
      <div class="section-header">
        <el-icon :size="18" color="#67c23a"><Reading /></el-icon>
        <span>教学工作积分</span>
        <el-tag type="success" size="small" effect="plain">{{ scoreData.teachingScore?.toFixed(2) }}</el-tag>
      </div>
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
      <div v-if="raw.teaching_projects?.length" style="margin-top:12px">
        <div class="sub-title">教学质量工程项目（{{ raw.teaching_projects.length }} 项）</div>
        <el-table :data="raw.teaching_projects" border size="small">
          <el-table-column prop="name" label="项目名称" />
          <el-table-column prop="year" label="年度" width="80" />
          <el-table-column prop="leader" label="负责人" width="100" />
          <el-table-column prop="personal_score" label="个人积分" width="100" />
        </el-table>
      </div>
      <div v-if="raw.teaching_awards?.length" style="margin-top:12px">
        <div class="sub-title">教学获奖（{{ raw.teaching_awards.length }} 项）</div>
        <el-table :data="raw.teaching_awards" border size="small">
          <el-table-column prop="name" label="获奖项目" />
          <el-table-column prop="date" label="获奖年月" width="100" />
          <el-table-column prop="org" label="授奖单位" />
          <el-table-column prop="personal_score" label="个人积分" width="100" />
        </el-table>
      </div>
    </div>

    <div class="detail-section">
      <div class="section-header">
        <el-icon :size="18" color="#e6a23c"><Collection /></el-icon>
        <span>科研工作积分</span>
        <el-tag type="warning" size="small" effect="plain">{{ scoreData.researchScore?.toFixed(2) }}</el-tag>
      </div>
      <div v-if="raw.research_projects?.length">
        <div class="sub-title">纵向项目（{{ raw.research_projects.length }} 项）</div>
        <el-table :data="raw.research_projects" border size="small">
          <el-table-column prop="name" label="项目名称" />
          <el-table-column prop="leader" label="负责人" width="100" />
          <el-table-column prop="personal_score" label="个人积分" width="100" />
        </el-table>
      </div>
      <div v-if="raw.research_funding?.length" style="margin-top:12px">
        <div class="sub-title">横向项目（{{ raw.research_funding.length }} 项）</div>
        <el-table :data="raw.research_funding" border size="small">
          <el-table-column prop="name" label="项目名称" />
          <el-table-column prop="amount" label="到款经费" width="120" />
          <el-table-column prop="personal_amount" label="个人到款" width="120" />
        </el-table>
      </div>
      <div v-if="raw.patents?.length" style="margin-top:12px">
        <div class="sub-title">专利（{{ raw.patents.length }} 项）</div>
        <el-table :data="raw.patents" border size="small">
          <el-table-column prop="info" label="专利信息" />
          <el-table-column prop="personal_score" label="个人积分" width="100" />
        </el-table>
      </div>
      <div v-if="raw.publications?.length" style="margin-top:12px">
        <div class="sub-title">出版著作（{{ raw.publications.length }} 项）</div>
        <el-table :data="raw.publications" border size="small">
          <el-table-column prop="name" label="书名" />
          <el-table-column prop="publisher_type" label="出版社类型" width="120" />
          <el-table-column prop="personal_score" label="个人积分" width="100" />
        </el-table>
      </div>
      <div v-if="raw.papers?.length" style="margin-top:12px">
        <div class="sub-title">论文（{{ raw.papers.length }} 篇）</div>
        <el-table :data="raw.papers" border size="small">
          <el-table-column prop="title" label="论文题目" />
          <el-table-column prop="journal" label="期刊名称" />
          <el-table-column prop="date" label="发表时间" width="100" />
        </el-table>
      </div>
      <div v-if="raw.research_awards?.length" style="margin-top:12px">
        <div class="sub-title">科研获奖（{{ raw.research_awards.length }} 项）</div>
        <el-table :data="raw.research_awards" border size="small">
          <el-table-column prop="name" label="获奖项目" />
          <el-table-column prop="org" label="授奖单位" />
          <el-table-column prop="personal_score" label="个人积分" width="100" />
        </el-table>
      </div>
    </div>

    <div class="detail-section">
      <div class="section-header">
        <el-icon :size="18" color="#f56c6c"><Trophy /></el-icon>
        <span>指导大学生创新竞赛获奖</span>
        <el-tag type="danger" size="small" effect="plain">{{ scoreData.competitionScore?.toFixed(2) }}</el-tag>
      </div>
      <el-table v-if="raw.competitions?.length" :data="raw.competitions" border size="small">
        <el-table-column prop="name" label="竞赛项目" />
        <el-table-column prop="category" label="类别" width="100" />
        <el-table-column prop="total_teachers" label="教师总数" width="90" />
        <el-table-column prop="rank" label="本人排名" width="90" />
        <el-table-column prop="personal_score" label="个人积分" width="100" />
      </el-table>
      <el-empty v-else description="无数据" />
    </div>

    <div class="detail-section">
      <div class="section-header">
        <el-icon :size="18" color="#43e97b"><OfficeBuilding /></el-icon>
        <span>参与学科、平台建设</span>
        <el-tag type="success" size="small" effect="plain">{{ scoreData.platformScore?.toFixed(2) }}</el-tag>
      </div>
      <el-table v-if="raw.discipline_platform?.length" :data="raw.discipline_platform" border size="small">
        <el-table-column prop="name" label="项目名称" />
        <el-table-column prop="year" label="年度" width="80" />
        <el-table-column prop="leader" label="负责人" width="100" />
        <el-table-column prop="personal_score" label="个人积分" width="100" />
      </el-table>
      <el-empty v-else description="无数据" />
    </div>

    <div class="detail-section">
      <div class="section-header">
        <el-icon :size="18" color="#fa709a"><Service /></el-icon>
        <span>参与社会公益活动</span>
        <el-tag type="info" size="small" effect="plain">{{ scoreData.publicServiceScore?.toFixed(2) }}</el-tag>
      </div>
      <div v-if="raw.public_services?.length">
        <div class="sub-title">一般活动（{{ raw.public_services.length }} 项）</div>
        <el-table :data="raw.public_services" border size="small">
          <el-table-column prop="detail" label="活动细节" />
          <el-table-column prop="count" label="数量" width="80" />
        </el-table>
      </div>
      <div v-if="raw.mentor_roles?.length" style="margin-top:12px">
        <div class="sub-title">导师/班主任/兼职辅导员（{{ raw.mentor_roles.length }} 项）</div>
        <el-table :data="raw.mentor_roles" border size="small">
          <el-table-column prop="start_date" label="开始" width="120" />
          <el-table-column prop="end_date" label="结束" width="120" />
          <el-table-column prop="months" label="月数" width="80" />
        </el-table>
      </div>
      <div v-if="raw.project_applications?.length" style="margin-top:12px">
        <div class="sub-title">项目申报未获准（{{ raw.project_applications.length }} 项）</div>
        <el-table :data="raw.project_applications" border size="small">
          <el-table-column prop="name" label="申报项目" />
        </el-table>
      </div>
      <div v-if="raw.academic_reports?.length" style="margin-top:12px">
        <div class="sub-title">学术报告（{{ raw.academic_reports.length }} 项）</div>
        <el-table :data="raw.academic_reports" border size="small">
          <el-table-column prop="name" label="报告名称" />
          <el-table-column prop="audience" label="听报告对象" />
          <el-table-column prop="date" label="时间" width="100" />
        </el-table>
      </div>
      <div v-if="raw.society_roles?.length" style="margin-top:12px">
        <div class="sub-title">学会兼职（{{ raw.society_roles.length }} 项）</div>
        <el-table :data="raw.society_roles" border size="small">
          <el-table-column prop="name" label="学会名称" />
          <el-table-column prop="months" label="任职月数" width="100" />
        </el-table>
      </div>
    </div>

    <!-- 审核意见 -->
    <div v-if="application.reject_reason" class="detail-section">
      <div class="section-header" style="color:#f56c6c">
        <el-icon :size="18" color="#f56c6c"><Warning /></el-icon>
        <span>审核意见</span>
      </div>
      <div class="reject-box">{{ application.reject_reason }}</div>
    </div>

    <!-- 审核操作 -->
    <div v-if="application.status === 'pending'" class="audit-action-bar">
      <el-button type="success" size="large" @click="handleApprove">通过</el-button>
      <el-button type="danger" size="large" @click="handleReject">驳回</el-button>
    </div>

    <!-- 驳回弹窗 -->
    <el-dialog v-model="rejectVisible" title="驳回申请" width="500px">
      <el-input v-model="rejectComment" type="textarea" :rows="4" placeholder="请输入驳回意见（至少5个字符）" />
      <template #footer>
        <el-button @click="rejectVisible = false">取消</el-button>
        <el-button type="danger" @click="confirmReject">确认驳回</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed as vueComputed } from 'vue'
import { useRoute } from 'vue-router'
import { getApplicationById, auditApplication } from '../../api/mock'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Reading, Collection, Trophy, OfficeBuilding, Service, StarFilled, User, Warning } from '@element-plus/icons-vue'

const route = useRoute()

const application = ref<any>(null)
const userName = ref('')
const rejectVisible = ref(false)
const rejectComment = ref('')

const userMap: Record<string, string> = { t1: '张老师', r1: '李老师', a1: '王老师' }

const scoreData = vueComputed(() => application.value?.computed || {})
const raw = vueComputed(() => application.value?.raw_data || {})

function statusText(s: string) {
  const map: Record<string, string> = { draft: '草稿', pending: '待审核', approved: '已通过', rejected: '已驳回' }
  return map[s] || s
}
function statusType(s: string) {
  const map: Record<string, any> = { draft: 'info', pending: 'warning', approved: 'success', rejected: 'danger' }
  return map[s] || 'info'
}

onMounted(async () => {
  const res = await getApplicationById(route.params.id as string)
  if (res) {
    application.value = res
    userName.value = userMap[res.user_id] || res.user_id
  }
})

async function handleApprove() {
  await ElMessageBox.confirm('确认通过该申请？', '提示', { type: 'warning' })
  await auditApplication(application.value.id, 'approve', '')
  application.value.status = 'approved'
  ElMessage.success('已通过')
}

function handleReject() {
  rejectVisible.value = true
  rejectComment.value = ''
}

async function confirmReject() {
  if (!rejectComment.value || rejectComment.value.length < 5) {
    ElMessage.warning('驳回意见至少5个字符')
    return
  }
  await auditApplication(application.value.id, 'reject', rejectComment.value)
  application.value.status = 'rejected'
  application.value.reject_reason = rejectComment.value
  rejectVisible.value = false
  ElMessage.success('已驳回')
}
</script>

<style scoped>
.score-board {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  gap: 14px;
}
.score-card {
  background: #fff;
  border-radius: 10px;
  padding: 14px;
  display: flex;
  align-items: center;
  gap: 10px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
  border-top: 3px solid #dcdfe6;
}
.score-card.total {
  border-top-width: 4px;
  border-top-color: #1a5fb4;
}
.score-icon {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.score-info { flex: 1; }
.score-label { font-size: 12px; color: #606266; margin-bottom: 2px; }
.score-value { font-size: 20px; font-weight: 700; color: #303133; line-height: 1; }

.detail-section {
  background: #fff;
  padding: 20px;
  border-radius: 10px;
  margin-top: 16px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
}
.section-header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 12px;
}
.sub-title {
  font-size: 13px;
  color: #606266;
  margin-bottom: 8px;
  font-weight: 500;
}
.reject-box {
  background: #fef0f0;
  border: 1px solid #fde2e2;
  color: #f56c6c;
  padding: 14px;
  border-radius: 6px;
  font-size: 14px;
  line-height: 1.6;
}
.audit-action-bar {
  margin-top: 24px;
  display: flex;
  gap: 16px;
  justify-content: center;
  padding: 20px;
}
</style>
