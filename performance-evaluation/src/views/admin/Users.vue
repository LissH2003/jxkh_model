<template>
  <div class="page-container">
    <div class="main-card">
      <div class="card-header">
        <div class="header-title">人员管理</div>
        <el-button type="primary" :icon="Plus" @click="openAdd">添加人员</el-button>
      </div>
      <el-table :data="list" size="small" class="data-table" empty-text="暂无数据">
        <el-table-column label="姓名" min-width="120"><template #default="{ row }"><span class="row-name">{{ row.name }}</span></template></el-table-column>
        <el-table-column label="角色" width="120"><template #default="{ row }"><el-tag size="small" :type="roleTagType(row.role)">{{ roleText(row.role) }}</el-tag></template></el-table-column>
        <el-table-column label="职称" width="140"><template #default="{ row }">{{ row.title || '-' }}</template></el-table-column>
        <el-table-column label="所属办公室" min-width="160"><template #default="{ row }">{{ getOfficeName(row.office_id) || '-' }}</template></el-table-column>
        <el-table-column label="操作" width="140" align="center">
          <template #default="{ row }">
            <el-button link type="primary" :icon="Edit" @click="openEdit(row)">编辑</el-button>
            <el-button link type="danger" :icon="Delete" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑人员' : '添加人员'" width="520px" destroy-on-close>
      <el-form :model="form" label-width="100px">
        <el-form-item label="姓名"><el-input v-model="form.name" placeholder="请输入姓名" /></el-form-item>
        <el-form-item label="角色">
          <el-select v-model="form.role" placeholder="选择角色" style="width:100%">
            <el-option label="教师" value="teacher" />
            <el-option label="审核人" value="reviewer" />
            <el-option label="管理员" value="admin" />
          </el-select>
        </el-form-item>
        <el-form-item label="职称"><el-input v-model="form.title" placeholder="请输入职称" /></el-form-item>
        <el-form-item label="岗位等级" v-if="form.role === 'teacher'"><el-input v-model="form.job_level" placeholder="如 C3" /></el-form-item>
        <el-form-item label="所属办公室">
          <el-select v-model="form.office_id" placeholder="选择办公室（可选）" clearable style="width:100%">
            <el-option v-for="o in offices" :key="o.id" :label="o.name" :value="o.id" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="save">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Edit, Delete } from '@element-plus/icons-vue'
import { getUsers, saveUser, deleteUser, getOffices } from '../../api/mock'

const list = ref<any[]>([])
const offices = ref<any[]>([])
const dialogVisible = ref(false)
const isEdit = ref(false)
const form = ref<any>({ id: '', name: '', role: 'teacher', title: '', job_level: '', office_id: '' })

onMounted(async () => {
  offices.value = await getOffices()
  load()
})

async function load() {
  list.value = await getUsers()
}

function openAdd() {
  isEdit.value = false
  form.value = { id: '', name: '', role: 'teacher', title: '', job_level: '', office_id: '' }
  dialogVisible.value = true
}

function openEdit(row: any) {
  isEdit.value = true
  form.value = { ...row }
  dialogVisible.value = true
}

async function save() {
  if (!form.value.name.trim()) { ElMessage.warning('请输入姓名'); return }
  await saveUser({ ...form.value })
  ElMessage.success(isEdit.value ? '修改成功' : '添加成功')
  dialogVisible.value = false
  load()
}

async function handleDelete(row: any) {
  await ElMessageBox.confirm(`确定删除人员「${row.name}」吗？`, '提示', { type: 'warning' })
  await deleteUser(row.id)
  ElMessage.success('删除成功')
  load()
}

function getOfficeName(id: string) {
  const o = offices.value.find((x: any) => x.id === id)
  return o?.name
}

function roleText(role: string) {
  const map: Record<string, string> = { teacher: '教师', reviewer: '审核人', admin: '管理员' }
  return map[role] || role
}

function roleTagType(role: string) {
  const map: Record<string, any> = { teacher: 'info', reviewer: 'warning', admin: 'success' }
  return map[role] || 'info'
}
</script>

<style scoped>
.page-container { padding-bottom: 40px; }
.main-card {
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 2px 12px rgba(6,73,90,0.06);
  padding: 20px 24px;
}
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}
.header-title {
  font-size: 16px;
  font-weight: 700;
  color: #1f2937;
}
.row-name { font-weight: 600; color: #1f2937; }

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
  padding: 6px 10px !important;
  border-bottom: 1px solid #f3f5f8 !important;
}
.data-table :deep(tr:hover > td.el-table__cell) { background: #f8fafb !important; }
</style>
