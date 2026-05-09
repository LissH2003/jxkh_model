<template>
  <div>
    <h2 style="margin:0 0 16px 0;font-size:20px">教师申请列表</h2>
    <el-table :data="applications" border v-loading="loading" class="data-table" size="large">
      <el-table-column prop="user_id" label="申请人" width="120" align="center">
        <template #default="{ row }">{{ getUserName(row.user_id) }}</template>
      </el-table-column>
      <el-table-column prop="year" label="考核年度" width="100" align="center" />
      <el-table-column label="总积分" width="120" align="center">
        <template #default="{ row }">{{ row.computed?.totalScore?.toFixed(2) || '-' }}</template>
      </el-table-column>
      <el-table-column label="状态" width="110" align="center">
        <template #default="{ row }">
          <el-tag :type="statusType(row.status)" effect="dark" size="small">{{ statusText(row.status) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="submitted_at" label="提交时间" width="180" />
      <el-table-column label="操作" width="120" align="center" fixed="right">
        <template #default="{ row }">
          <el-button type="primary" size="small" @click="viewDetail(row.id)">审核</el-button>
        </template>
      </el-table-column>
    </el-table>
    <el-empty v-if="applications.length === 0 && !loading" description="暂无待审核申请" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getApplications } from '../../api/mock'

const router = useRouter()
const applications = ref<any[]>([])
const loading = ref(false)

const userMap: Record<string, string> = { t1: '张老师', r1: '李老师', a1: '王老师' }

function getUserName(id: string) { return userMap[id] || id }
function statusText(s: string) {
  const map: Record<string, string> = { draft: '草稿', pending: '待审核', approved: '已通过', rejected: '已驳回' }
  return map[s] || s
}
function statusType(s: string) {
  const map: Record<string, any> = { draft: 'info', pending: 'warning', approved: 'success', rejected: 'danger' }
  return map[s] || 'info'
}
function viewDetail(id: string) { router.push(`/reviewer/detail/${id}`) }

onMounted(async () => {
  loading.value = true
  const all = await getApplications()
  // 只显示非草稿状态的申请
  applications.value = all.filter((a: any) => a.status !== 'draft')
  loading.value = false
})
</script>

<style scoped>
.data-table { border-radius: 10px; overflow: hidden; }
.data-table :deep(th) { background: #f5f7fa !important; font-weight: 600; }
</style>
