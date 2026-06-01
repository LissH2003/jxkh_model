<template>
  <div class="page-container">
    <div class="main-card">
      <div class="card-header">
        <div class="header-title">办公室管理</div>
        <el-button type="primary" :icon="Plus" @click="openAdd">添加办公室</el-button>
      </div>
      <el-table :data="list" size="small" class="data-table" empty-text="暂无数据">
        <el-table-column label="办公室名称" min-width="200"><template #default="{ row }"><span class="row-name">{{ row.name }}</span></template></el-table-column>
        <el-table-column label="描述" min-width="300"><template #default="{ row }">{{ row.description || '-' }}</template></el-table-column>
        <el-table-column label="操作" width="140" align="center">
          <template #default="{ row }">
            <el-button link type="primary" :icon="Edit" @click="openEdit(row)">编辑</el-button>
            <el-button link type="danger" :icon="Delete" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑办公室' : '添加办公室'" width="480px" destroy-on-close>
      <el-form :model="form" label-width="100px">
        <el-form-item label="办公室名称"><el-input v-model="form.name" placeholder="请输入办公室名称" /></el-form-item>
        <el-form-item label="描述"><el-input v-model="form.description" type="textarea" :rows="3" placeholder="请输入描述" /></el-form-item>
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
import { getOffices, saveOffice, deleteOffice } from '../../api/mock'

const list = ref<any[]>([])
const dialogVisible = ref(false)
const isEdit = ref(false)
const form = ref({ id: '', name: '', description: '' })

onMounted(load)

async function load() {
  list.value = await getOffices()
}

function openAdd() {
  isEdit.value = false
  form.value = { id: '', name: '', description: '' }
  dialogVisible.value = true
}

function openEdit(row: any) {
  isEdit.value = true
  form.value = { ...row }
  dialogVisible.value = true
}

async function save() {
  if (!form.value.name.trim()) { ElMessage.warning('请输入办公室名称'); return }
  await saveOffice({ ...form.value })
  ElMessage.success(isEdit.value ? '修改成功' : '添加成功')
  dialogVisible.value = false
  load()
}

async function handleDelete(row: any) {
  await ElMessageBox.confirm(`确定删除办公室「${row.name}」吗？`, '提示', { type: 'warning' })
  await deleteOffice(row.id)
  ElMessage.success('删除成功')
  load()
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
