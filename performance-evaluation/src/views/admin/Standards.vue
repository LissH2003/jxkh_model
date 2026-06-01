<template>
  <div class="standards-page">
    <div class="page-header">
      <div class="page-title">积分标准表管理</div>
      <div class="page-sub">查看和管理各模块积分计算标准</div>
    </div>

    <div class="standards-card">
      <el-tabs v-model="activeTab" class="standards-tabs">
        <el-tab-pane label="学院公共事务" name="public_affairs">
          <StandardTable :data="standards.public_affairs" :columns="normalColumns" @edit="editItem" @delete="deleteItem" />
        </el-tab-pane>
        <el-tab-pane label="科研工作" name="research">
          <StandardTable :data="standards.research" :columns="normalColumns" @edit="editItem" @delete="deleteItem" />
        </el-tab-pane>
        <el-tab-pane label="教学工作" name="teaching">
          <StandardTable :data="standards.teaching" :columns="normalColumns" @edit="editItem" @delete="deleteItem" />
        </el-tab-pane>
        <el-tab-pane label="教学研究" name="teaching_research">
          <StandardTable :data="standards.teaching_research" :columns="normalColumns" @edit="editItem" @delete="deleteItem" />
        </el-tab-pane>
        <el-tab-pane label="指导竞赛" name="competition">
          <StandardTable :data="standards.competition" :columns="competitionColumns" @edit="editItem" @delete="deleteItem" />
        </el-tab-pane>
        <el-tab-pane label="岗位要求" name="job_requirements">
          <StandardTable :data="standards.job_requirements" :columns="jobColumns" @edit="editItem" @delete="deleteItem" />
        </el-tab-pane>
      </el-tabs>

      <!-- 底部操作栏 -->
      <div class="bottom-bar">
        <div class="bottom-left">
          <el-button type="primary" :icon="Plus" class="btn-gradient-primary" @click="openAdd">新增标准项</el-button>
          <el-button :icon="Upload" @click="triggerImport">导入 Excel</el-button>
          <input ref="fileInput" type="file" accept=".xlsx,.xls" style="display:none" @change="handleFileChange" />
        </div>
        <el-button type="success" :icon="Check" @click="saveAll" :disabled="!isDirty">保存修改</el-button>
      </div>
    </div>

    <!-- 新增/编辑弹窗 -->
    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑标准项' : '新增标准项'" width="520px" align-center>
      <el-form :model="form" label-width="100px" :rules="rules" ref="formRef">
        <template v-if="activeTab === 'competition'">
          <el-form-item label="序号" prop="id"><el-input v-model.number="form.id" type="number" placeholder="请输入序号" /></el-form-item>
          <el-form-item label="竞赛类别" prop="category"><el-input v-model="form.category" placeholder="请输入竞赛类别" /></el-form-item>
        </template>
        <template v-else-if="activeTab === 'job_requirements'">
          <el-form-item label="岗位等级" prop="level"><el-input v-model="form.level" placeholder="如 C1, C2" /></el-form-item>
        </template>
        <template v-else>
          <el-form-item label="序号" prop="id"><el-input v-model.number="form.id" type="number" placeholder="请输入序号" /></el-form-item>
        </template>

        <el-form-item v-if="activeTab !== 'job_requirements'" label="项目名称" prop="name"><el-input v-model="form.name" placeholder="请输入项目名称" /></el-form-item>

        <template v-if="activeTab === 'job_requirements'">
          <el-form-item label="教学研究最低" prop="teaching_min"><el-input v-model.number="form.teaching_min" type="number" placeholder="请输入分值" /></el-form-item>
          <el-form-item label="科研业绩最低" prop="research_min"><el-input v-model.number="form.research_min" type="number" placeholder="请输入分值" /></el-form-item>
          <el-form-item label="公共服务最低" prop="service_min"><el-input v-model.number="form.service_min" type="number" placeholder="请输入分值" /></el-form-item>
        </template>
        <template v-else>
          <el-form-item label="分值" prop="score"><el-input v-model.number="form.score" type="number" placeholder="请输入分值" /></el-form-item>
          <el-form-item label="单位" prop="unit"><el-input v-model="form.unit" placeholder="如 分/项·年" /></el-form-item>
        </template>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmSave">确认</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import * as XLSX from 'xlsx'
import { getStandards, updateStandards } from '../../api/mock'
import { Plus, Check, Upload } from '@element-plus/icons-vue'
import StandardTable from './StandardTable.vue'

const activeTab = ref('public_affairs')
const standards = reactive<any>({
  public_affairs: [],
  research: [],
  teaching: [],
  teaching_research: [],
  competition: [],
  job_requirements: []
})

const original = ref<any>(null)
const isDirty = computed(() => JSON.stringify(standards) !== JSON.stringify(original.value))

// 表格列定义
const normalColumns = [
  { prop: 'id', label: '序号', width: 90, align: 'center' },
  { prop: 'name', label: '项目', minWidth: 200 },
  { prop: 'score', label: '分值', width: 100, align: 'center', slot: 'score' },
  { prop: 'unit', label: '单位', width: 120, align: 'center' }
]
const competitionColumns = [
  { prop: 'id', label: '序号', width: 90, align: 'center' },
  { prop: 'category', label: '竞赛类别', width: 120, align: 'center' },
  { prop: 'name', label: '项目', minWidth: 180 },
  { prop: 'score', label: '现分值', width: 100, align: 'center', slot: 'score' },
  { prop: 'unit', label: '单位', width: 120, align: 'center' }
]
const jobColumns = [
  { prop: 'level', label: '岗位等级', width: 120, align: 'center' },
  { prop: 'teaching_min', label: '教学研究最低', width: 140, align: 'center', slot: 'score' },
  { prop: 'research_min', label: '科研业绩最低', width: 140, align: 'center', slot: 'score' },
  { prop: 'service_min', label: '公共服务最低', width: 140, align: 'center', slot: 'score' }
]

// 弹窗
const fileInput = ref<HTMLInputElement | null>(null)

const dialogVisible = ref(false)
const isEdit = ref(false)
const editIndex = ref(-1)
const formRef = ref<any>(null)
const form = reactive<any>({ id: '', name: '', score: '', unit: '', category: '', level: '', teaching_min: '', research_min: '', service_min: '' })
const rules = {
  id: [{ required: true, message: '请输入序号', trigger: 'blur' }],
  name: [{ required: true, message: '请输入项目名称', trigger: 'blur' }],
  score: [{ required: true, message: '请输入分值', trigger: 'blur' }],
  unit: [{ required: true, message: '请输入单位', trigger: 'blur' }],
  category: [{ required: true, message: '请输入竞赛类别', trigger: 'blur' }],
  level: [{ required: true, message: '请输入岗位等级', trigger: 'blur' }],
  teaching_min: [{ required: true, message: '请输入教学研究最低分值', trigger: 'blur' }],
  research_min: [{ required: true, message: '请输入科研业绩最低分值', trigger: 'blur' }],
  service_min: [{ required: true, message: '请输入公共服务最低分值', trigger: 'blur' }]
}

onMounted(async () => {
  const res = await getStandards()
  Object.assign(standards, res)
  original.value = JSON.parse(JSON.stringify(res))
})

function resetForm() {
  Object.assign(form, { id: '', name: '', score: '', unit: '', category: '', level: '', teaching_min: '', research_min: '', service_min: '' })
}

function openAdd() {
  isEdit.value = false
  editIndex.value = -1
  resetForm()
  // 自动填充下一个序号
  const list = standards[activeTab.value]
  if (activeTab.value !== 'job_requirements' && list.length > 0) {
    const maxId = Math.max(...list.map((item: any) => Number(item.id) || 0))
    form.id = maxId + 1
  }
  dialogVisible.value = true
}

function editItem(row: any, index: number) {
  isEdit.value = true
  editIndex.value = index
  resetForm()
  Object.assign(form, JSON.parse(JSON.stringify(row)))
  dialogVisible.value = true
}

function confirmSave() {
  formRef.value?.validate((valid: boolean) => {
    if (!valid) return
    const list = standards[activeTab.value]
    const payload: any = {}
    if (activeTab.value === 'job_requirements') {
      payload.level = form.level
      payload.teaching_min = Number(form.teaching_min)
      payload.research_min = Number(form.research_min)
      payload.service_min = Number(form.service_min)
    } else if (activeTab.value === 'competition') {
      payload.id = Number(form.id)
      payload.category = form.category
      payload.name = form.name
      payload.score = Number(form.score)
      payload.unit = form.unit
    } else {
      payload.id = Number(form.id)
      payload.name = form.name
      payload.score = Number(form.score)
      payload.unit = form.unit
    }
    if (isEdit.value && editIndex.value >= 0) {
      list[editIndex.value] = payload
    } else {
      // 检查重复
      const keyField = activeTab.value === 'job_requirements' ? 'level' : 'id'
      const exists = list.find((item: any) => item[keyField] === payload[keyField])
      if (exists && !isEdit.value) {
        ElMessage.warning(activeTab.value === 'job_requirements' ? '该岗位等级已存在' : '该序号已存在')
        return
      }
      list.push(payload)
    }
    dialogVisible.value = false
    ElMessage.success(isEdit.value ? '已更新' : '已添加')
  })
}

async function deleteItem(_row: any, index: number) {
  try {
    await ElMessageBox.confirm('确定删除该标准项吗？', '确认删除', { type: 'warning' })
    standards[activeTab.value].splice(index, 1)
    ElMessage.success('已删除')
  } catch {
    // cancelled
  }
}

async function saveAll() {
  await updateStandards({ ...standards })
  original.value = JSON.parse(JSON.stringify(standards))
  ElMessage.success('标准表已保存')
}

/* ========== 导入 ========== */
function triggerImport() {
  fileInput.value?.click()
}

function handleFileChange(e: Event) {
  const target = e.target as HTMLInputElement
  const file = target.files?.[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = (evt) => {
    try {
      const data = new Uint8Array(evt.target?.result as ArrayBuffer)
      const workbook = XLSX.read(data, { type: 'array' })
      const sheetName = workbook.SheetNames[0]
      const worksheet = workbook.Sheets[sheetName]
      const json = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as any[][]
      if (json.length < 2) {
        ElMessage.warning('Excel 文件内容为空或格式不正确')
        return
      }
      parseAndImport(json)
    } catch (err) {
      ElMessage.error('文件解析失败，请检查文件格式')
    } finally {
      target.value = ''
    }
  }
  reader.readAsArrayBuffer(file)
}

function parseAndImport(rows: any[][]) {
  const headers = rows[0].map((h: any) => String(h).trim())
  const dataRows = rows.slice(1).filter(r => r.some(c => c !== undefined && c !== ''))
  if (dataRows.length === 0) {
    ElMessage.warning('未检测到有效数据行')
    return
  }

  // 根据当前 Tab 映射字段
  const tab = activeTab.value
  const parsed: any[] = []

  for (const row of dataRows) {
    const item: any = {}
    if (tab === 'job_requirements') {
      item.level = String(getCell(row, headers, '岗位等级')).trim()
      item.teaching_min = Number(getCell(row, headers, '教学研究最低'))
      item.research_min = Number(getCell(row, headers, '科研业绩最低'))
      item.service_min = Number(getCell(row, headers, '公共服务最低'))
      if (!item.level || isNaN(item.teaching_min)) continue
    } else if (tab === 'competition') {
      item.id = Number(getCell(row, headers, '序号'))
      item.category = String(getCell(row, headers, '竞赛类别') || '').trim()
      item.name = String(getCell(row, headers, '项目') || getCell(row, headers, '项目名称') || '').trim()
      item.score = Number(getCell(row, headers, '现分值') || getCell(row, headers, '分值'))
      item.unit = String(getCell(row, headers, '单位') || '').trim()
      if (!item.id || !item.name) continue
    } else {
      item.id = Number(getCell(row, headers, '序号'))
      item.name = String(getCell(row, headers, '项目') || getCell(row, headers, '项目名称') || '').trim()
      item.score = Number(getCell(row, headers, '分值') || getCell(row, headers, '现分值'))
      item.unit = String(getCell(row, headers, '单位') || '').trim()
      if (!item.id || !item.name) continue
    }
    parsed.push(item)
  }

  if (parsed.length === 0) {
    ElMessage.warning('未能解析出有效数据，请检查 Excel 表头是否包含对应字段')
    return
  }

  ElMessageBox.confirm(
    `共解析到 ${parsed.length} 条数据，选择导入方式：`,
    '确认导入',
    {
      distinguishCancelAndClose: true,
      confirmButtonText: '覆盖导入',
      cancelButtonText: '追加导入',
      type: 'warning'
    }
  )
    .then(() => {
      standards[tab] = parsed
      ElMessage.success(`已覆盖导入 ${parsed.length} 条数据`)
    })
    .catch((action: string) => {
      if (action === 'cancel') {
        standards[tab].push(...parsed)
        ElMessage.success(`已追加导入 ${parsed.length} 条数据`)
      }
    })
}

function getCell(row: any[], headers: string[], keyword: string): any {
  const idx = headers.findIndex(h => h.includes(keyword))
  return idx >= 0 ? row[idx] : undefined
}
</script>

<style scoped>
.standards-page { padding-bottom: 40px; }
.page-header {
  margin-bottom: 20px;
}
.page-title {
  font-size: 20px;
  font-weight: 700;
  color: #1f2937;
}
.page-sub {
  font-size: 13px;
  color: #8fa3ad;
  margin-top: 4px;
}
.standards-card {
  background: #fff;
  border-radius: 16px;
  padding: 20px 24px;
  box-shadow: 0 2px 12px rgba(6,73,90,0.06);
}

/* Tabs */
.standards-tabs :deep(.el-tabs__header) {
  margin-bottom: 16px;
}
.standards-tabs :deep(.el-tabs__nav-wrap::after) {
  height: 1px;
  background: #f0f2f4;
}
.standards-tabs :deep(.el-tabs__active-bar) {
  background: #139094;
  height: 3px;
  border-radius: 2px;
}
.standards-tabs :deep(.el-tabs__item) {
  font-size: 14px;
  color: #6b7280;
  padding: 0 20px;
  height: 44px;
  line-height: 44px;
}
.standards-tabs :deep(.el-tabs__item.is-active) {
  color: #06495A;
  font-weight: 600;
}
.standards-tabs :deep(.el-tabs__item:hover) {
  color: #139094;
}

.bottom-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 20px;
  padding-top: 16px;
  border-top: 1px solid #f0f2f4;
}
.bottom-left {
  display: flex;
  gap: 12px;
}
.btn-gradient-primary {
  background: linear-gradient(135deg, #139094 0%, #1D6693 100%);
  border: none;
  color: #fff;
  border-radius: 10px;
  padding: 0 20px;
  height: 36px;
  font-weight: 600;
}
.btn-gradient-primary:hover {
  background: linear-gradient(135deg, #16a8ac 0%, #2277a8 100%);
  color: #fff;
}
</style>
