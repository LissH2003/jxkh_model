<template>
  <div class="page-container">
    <div class="main-card">
      <div class="card-header">
        <div class="header-title">审批流程配置</div>
        <el-button type="primary" :icon="Plus" @click="openAdd">添加审批步骤</el-button>
      </div>
      <el-table ref="tableRef" :data="list" size="small" class="data-table" empty-text="暂无数据" row-key="id">
        <el-table-column width="50" align="center">
          <template #default>
            <div class="drag-handle">
              <el-icon :size="16"><Grid /></el-icon>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="顺序" width="70" align="center">
          <template #default="{ $index }">
            <el-tag size="small" effect="plain" type="info">{{ $index + 1 }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="模块" min-width="180"><template #default="{ row }"><span class="row-name">{{ row.module_name }}</span></template></el-table-column>
        <el-table-column label="负责办公室" min-width="180"><template #default="{ row }">{{ getOfficeName(row.office_id) }}</template></el-table-column>
        <el-table-column label="操作" width="100" align="center">
          <template #default="{ row }">
            <el-button link type="danger" :icon="Delete" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      <div class="drag-hint">
        <el-icon :size="14" color="#9ca3af"><InfoFilled /></el-icon>
        <span>拖拽左侧手柄可调整审批顺序</span>
      </div>
    </div>

    <el-dialog v-model="dialogVisible" title="添加审批步骤" width="480px" destroy-on-close>
      <el-form :model="form" label-width="100px">
        <el-form-item label="审核模块">
          <el-select v-model="form.module_key" placeholder="选择模块" style="width:100%">
            <el-option v-for="m in moduleOptions" :key="m.key" :label="m.name" :value="m.key" />
          </el-select>
        </el-form-item>
        <el-form-item label="负责办公室">
          <el-select v-model="form.office_id" placeholder="选择办公室" style="width:100%">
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
import { Plus, Delete, Grid, InfoFilled } from '@element-plus/icons-vue'
import Sortable from 'sortablejs'
import { getAuditFlows, saveAuditFlow, deleteAuditFlow, getOffices } from '../../api/mock'

const list = ref<any[]>([])
const offices = ref<any[]>([])
const dialogVisible = ref(false)
const form = ref({ module_key: '', office_id: '' })
const tableRef = ref<any>(null)
const sortableInstance = ref<Sortable | null>(null)

const moduleOptions = [
  { key: 'teaching', name: '教学工作积分' },
  { key: 'research', name: '科研工作积分' },
  { key: 'competition', name: '指导学生竞赛' },
  { key: 'platform', name: '学科建设积分' },
  { key: 'public_service', name: '社会公益积分' },
  { key: 'final', name: '终审汇总' }
]

onMounted(async () => {
  offices.value = await getOffices()
  await load()
  initSortable()
})

async function load() {
  list.value = await getAuditFlows()
}

function initSortable() {
  const tbody = tableRef.value?.$el.querySelector('.el-table__body tbody')
  if (!tbody) return
  if (sortableInstance.value) sortableInstance.value.destroy()
  sortableInstance.value = new Sortable(tbody, {
    handle: '.drag-handle',
    animation: 200,
    ghostClass: 'sortable-ghost',
    chosenClass: 'sortable-chosen',
    onEnd: async (evt) => {
      const { oldIndex, newIndex } = evt
      if (oldIndex === undefined || newIndex === undefined || oldIndex === newIndex) return
      // 更新数据顺序
      const item = list.value.splice(oldIndex, 1)[0]
      list.value.splice(newIndex, 0, item)
      // 更新 step_order 并保存
      for (let i = 0; i < list.value.length; i++) {
        list.value[i].step_order = i
        await saveAuditFlow(list.value[i])
      }
      ElMessage.success('顺序已更新')
      await load()
    }
  })
}

function openAdd() {
  form.value = { module_key: '', office_id: '' }
  dialogVisible.value = true
}

async function save() {
  if (!form.value.module_key) { ElMessage.warning('请选择审核模块'); return }
  if (!form.value.office_id) { ElMessage.warning('请选择负责办公室'); return }
  const mo = moduleOptions.find(m => m.key === form.value.module_key)
  const maxOrder = list.value.length > 0 ? Math.max(...list.value.map((f: any) => f.step_order)) : -1
  await saveAuditFlow({
    module_key: form.value.module_key,
    module_name: mo?.name || '',
    office_id: form.value.office_id,
    step_order: maxOrder + 1
  })
  ElMessage.success('添加成功')
  dialogVisible.value = false
  load()
}

async function handleDelete(row: any) {
  await ElMessageBox.confirm(`确定删除「${row.module_name}」这一审批步骤吗？`, '提示', { type: 'warning' })
  await deleteAuditFlow(row.id)
  // 重新排序
  const flows = list.value.filter((f: any) => f.id !== row.id).sort((a: any, b: any) => a.step_order - b.step_order)
  for (let i = 0; i < flows.length; i++) {
    flows[i].step_order = i
    await saveAuditFlow(flows[i])
  }
  ElMessage.success('删除成功')
  load()
}

function getOfficeName(id: string) {
  const o = offices.value.find((x: any) => x.id === id)
  return o?.name || '-'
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

.drag-handle {
  cursor: grab;
  color: #c0c4cc;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 4px;
  border-radius: 4px;
  transition: all 0.2s;
}
.drag-handle:hover {
  color: #139094;
  background: #e6f2f4;
}
.sortable-chosen .drag-handle {
  color: #139094;
}
.sortable-ghost {
  opacity: 0.4;
  background: #e6f2f4 !important;
}
.drag-hint {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 12px;
  color: #9ca3af;
  font-size: 12px;
}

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
