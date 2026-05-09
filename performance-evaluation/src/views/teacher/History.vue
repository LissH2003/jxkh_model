<template>
  <div>
    <h2 style="margin:0 0 16px 0;font-size:20px">历史填报记录</h2>
    <el-table :data="historyList" border v-loading="loading" class="data-table" size="large">
      <el-table-column prop="year" label="考核年度" width="100" align="center" />
      <el-table-column label="总积分" width="120" align="center">
        <template #default="{ row }">{{ row.computed?.totalScore?.toFixed(2) || '-' }}</template>
      </el-table-column>
      <el-table-column label="状态" width="110" align="center">
        <template #default="{ row }">
          <el-tag :type="statusType(row.status)" effect="dark" size="small">{{ statusText(row.status) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="审核意见" min-width="200">
        <template #default="{ row }">
          <span v-if="row.reject_reason" class="reject-reason">{{ row.reject_reason }}</span>
          <span v-else class="no-reason">—</span>
        </template>
      </el-table-column>
      <el-table-column prop="submitted_at" label="提交时间" width="170" />
      <el-table-column label="操作" width="200" align="center" fixed="right">
        <template #default="{ row }">
          <el-button type="primary" size="small" :icon="View" @click="viewDetail(row)">查看详情</el-button>
          <el-button v-if="canEdit(row.status)" type="warning" size="small" :icon="Edit" @click="editApp(row)">编辑</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 详情弹窗 -->
    <el-dialog v-model="detailVisible" title="填报详情" width="800px" destroy-on-close>
      <div v-if="currentApp">
        <div class="detail-score-bar">
          <div class="detail-score-item">
            <div class="detail-score-label">教学工作</div>
            <div class="detail-score-value">{{ currentApp.computed?.teachingScore?.toFixed(2) }}</div>
          </div>
          <div class="detail-score-item">
            <div class="detail-score-label">科研工作</div>
            <div class="detail-score-value">{{ currentApp.computed?.researchScore?.toFixed(2) }}</div>
          </div>
          <div class="detail-score-item">
            <div class="detail-score-label">指导学生</div>
            <div class="detail-score-value">{{ currentApp.computed?.competitionScore?.toFixed(2) }}</div>
          </div>
          <div class="detail-score-item">
            <div class="detail-score-label">学科建设</div>
            <div class="detail-score-value">{{ currentApp.computed?.platformScore?.toFixed(2) }}</div>
          </div>
          <div class="detail-score-item">
            <div class="detail-score-label">社会公益</div>
            <div class="detail-score-value">{{ currentApp.computed?.publicServiceScore?.toFixed(2) }}</div>
          </div>
          <div class="detail-score-item total">
            <div class="detail-score-label">总积分</div>
            <div class="detail-score-value">{{ currentApp.computed?.totalScore?.toFixed(2) }}</div>
          </div>
        </div>
        <el-divider />
        <div class="detail-section">
          <div class="detail-section-title">原始填报数据</div>
          <pre class="detail-json">{{ JSON.stringify(currentApp.raw_data, null, 2) }}</pre>
        </div>
        <div v-if="currentApp.reject_reason" class="detail-section">
          <div class="detail-section-title" style="color:#f56c6c">审核意见</div>
          <div class="detail-reject">{{ currentApp.reject_reason }}</div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../../stores/user'
import { getMyApplications } from '../../api/mock'
import { View, Edit } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

const router = useRouter()
const userStore = useUserStore()

const historyList = ref<any[]>([])
const loading = ref(false)
const detailVisible = ref(false)
const currentApp = ref<any>(null)

function statusText(s: string) {
  const map: Record<string, string> = { draft: '草稿', pending: '待审核', approved: '已通过', rejected: '已驳回' }
  return map[s] || s
}
function statusType(s: string) {
  const map: Record<string, any> = { draft: 'info', pending: 'warning', approved: 'success', rejected: 'danger' }
  return map[s] || 'info'
}
function canEdit(s: string) {
  return s === 'draft' || s === 'rejected'
}

function viewDetail(row: any) {
  currentApp.value = row
  detailVisible.value = true
}

function editApp(row: any) {
  // 将数据写回 localStorage 作为当前编辑内容，跳转到填报页
  localStorage.setItem('editing_application', JSON.stringify(row))
  ElMessage.info('已加载历史数据，请修改后重新提交')
  router.push('/teacher/application')
}

onMounted(async () => {
  loading.value = true
  historyList.value = await getMyApplications(userStore.userInfo?.id || 't1')
  loading.value = false
})
</script>

<style scoped>
.data-table { border-radius: 10px; overflow: hidden; }
.data-table :deep(th) { background: #f5f7fa !important; font-weight: 600; }
.reject-reason { color: #f56c6c; font-size: 13px; }
.no-reason { color: #c0c4cc; }

.detail-score-bar {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(110px, 1fr));
  gap: 12px;
}
.detail-score-item {
  background: #f5f7fa;
  border-radius: 8px;
  padding: 12px;
  text-align: center;
}
.detail-score-item.total {
  background: #1a5fb4;
  color: #fff;
}
.detail-score-item.total .detail-score-label { color: rgba(255,255,255,0.85); }
.detail-score-label {
  font-size: 12px;
  color: #606266;
  margin-bottom: 4px;
}
.detail-score-value {
  font-size: 18px;
  font-weight: 700;
}
.detail-section { margin-bottom: 16px; }
.detail-section-title {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 8px;
}
.detail-json {
  background: #f5f7fa;
  padding: 12px;
  border-radius: 6px;
  font-size: 12px;
  max-height: 300px;
  overflow: auto;
}
.detail-reject {
  background: #fef0f0;
  border: 1px solid #fde2e2;
  color: #f56c6c;
  padding: 12px;
  border-radius: 6px;
  font-size: 14px;
}
</style>
