<template>
  <div class="standards-page">
    <div class="page-header">
      <div class="page-title">规则中心</div>
      <div class="page-sub">配置指标字典、分值单位、计算公式、佐证要求与启用状态</div>
    </div>

    <div class="standards-card">
      <div class="module-toolbar">
        <div class="current-module">
          <span class="toolbar-label">当前规则模块</span>
          <strong>{{ activeModuleLabel }}</strong>
        </div>
        <div class="module-actions">
          <el-button class="module-action-btn" :icon="Plus" @click="openModuleDialog()">新增模块</el-button>
          <el-button class="module-action-btn" :icon="EditPen" @click="openModuleDialog(activeModule)">编辑模块</el-button>
          <el-button v-if="activeModule && activeModule.custom" class="module-action-btn" type="danger" plain :icon="Delete" @click="deleteModule">删除模块</el-button>
        </div>
      </div>

      <el-tabs v-model="activeTab" class="standards-tabs">
        <el-tab-pane v-for="mod in ruleModules" :key="mod.key" :label="mod.label" :name="mod.key">
          <StandardTable :data="standards[mod.key] || []" :columns="columnsForModule(mod.key)" @edit="editItem" @delete="deleteItem" />
        </el-tab-pane>
      </el-tabs>

      <!-- 底部操作栏 -->
      <div class="bottom-bar">
        <div class="bottom-left">
          <el-button type="primary" :icon="Plus" class="btn-gradient-primary" @click="openAdd">新增指标</el-button>
          <el-button :icon="Upload" @click="triggerImport">导入 Excel</el-button>
          <input ref="fileInput" type="file" accept=".xlsx,.xls" style="display:none" @change="handleFileChange" />
        </div>
        <el-button type="success" :icon="Check" @click="saveAll" :disabled="!isDirty">保存修改</el-button>
      </div>
    </div>

    <!-- 新增/编辑弹窗 -->
    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑指标规则' : '新增指标规则'" width="760px" align-center>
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
          <el-row :gutter="16">
            <el-col :span="12"><el-form-item label="分值" prop="score"><el-input v-model.number="form.score" type="number" placeholder="请输入分值" /></el-form-item></el-col>
            <el-col :span="12"><el-form-item label="单位" prop="unit"><el-input v-model="form.unit" placeholder="如 分/项·年" /></el-form-item></el-col>
          </el-row>
          <el-row :gutter="16">
            <el-col :span="12">
              <el-form-item label="计算方式">
                <el-select v-model="form.calc_mode" style="width:100%">
                  <el-option v-for="item in calcModeOptions" :key="item.value" :label="item.label" :value="item.value" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="数据来源">
                <el-select v-model="form.source_type" style="width:100%">
                  <el-option label="手动填报" value="manual" />
                  <el-option label="数据同步" value="sync" />
                  <el-option label="双渠道" value="mixed" />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
          <el-form-item label="计算公式">
            <el-input v-model="form.formula" placeholder="如 quantity * score 或 amount * rate" />
          </el-form-item>
          <el-form-item label="引用字段">
            <el-select v-model="form.field_refs" multiple filterable allow-create default-first-option style="width:100%" placeholder="选择或输入公式引用字段">
              <el-option v-for="field in formulaFieldOptions" :key="field" :label="field" :value="field" />
            </el-select>
          </el-form-item>
          <el-row :gutter="16">
            <el-col :span="8"><el-form-item label="启用"><el-switch v-model="form.enabled" /></el-form-item></el-col>
            <el-col :span="8"><el-form-item label="需佐证"><el-switch v-model="form.requires_evidence" /></el-form-item></el-col>
            <el-col :span="8"><el-form-item label="一次奖励"><el-switch v-model="form.one_time_reward" /></el-form-item></el-col>
          </el-row>
          <el-row :gutter="16">
            <el-col :span="8"><el-form-item label="团队项目"><el-switch v-model="form.team_project" /></el-form-item></el-col>
            <el-col :span="8"><el-form-item label="允许填报"><el-switch v-model="form.allow_manual" /></el-form-item></el-col>
            <el-col :span="8"><el-form-item label="小数位"><el-input-number v-model="form.decimal_places" :min="0" :max="4" controls-position="right" style="width:100%" /></el-form-item></el-col>
          </el-row>
          <el-row :gutter="16">
            <el-col :span="12"><el-form-item label="单项上限"><el-input-number v-model="form.max_score" :min="0" :controls="false" style="width:100%" /></el-form-item></el-col>
            <el-col :span="12"><el-form-item label="备注"><el-input v-model="form.rule_note" placeholder="规则说明或口径备注" /></el-form-item></el-col>
          </el-row>
        </template>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmSave">确认</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="moduleDialog.visible" :title="moduleDialog.isEdit ? '编辑规则模块' : '新增规则模块'" width="460px" align-center>
      <el-form :model="moduleDialog.form" label-width="96px">
        <el-form-item label="模块名称"><el-input v-model="moduleDialog.form.label" placeholder="如：党建工作" /></el-form-item>
        <el-form-item label="模块标识"><el-input v-model="moduleDialog.form.key" :disabled="moduleDialog.isEdit" placeholder="英文标识，如 party_work" /></el-form-item>
        <el-form-item label="模块类型">
          <el-select v-model="moduleDialog.form.type" style="width:100%">
            <el-option label="普通指标模块" value="normal" />
            <el-option label="竞赛类模块" value="competition" />
            <el-option label="岗位要求模块" value="job_requirements" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="moduleDialog.visible = false">取消</el-button>
        <el-button type="primary" @click="confirmModule">确认</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import * as XLSX from 'xlsx'
import { getStandards, updateStandards } from '../../api'
import { Plus, Check, Upload, EditPen, Delete } from '@element-plus/icons-vue'
import StandardTable from './StandardTable.vue'

const activeTab = ref('public_affairs')
const defaultRuleModules = [
  { key: 'public_affairs', label: '学院公共事务', type: 'normal', custom: false },
  { key: 'research', label: '科研工作', type: 'normal', custom: false },
  { key: 'teaching', label: '教学工作', type: 'normal', custom: false },
  { key: 'teaching_research', label: '教学研究', type: 'normal', custom: false },
  { key: 'competition', label: '指导竞赛', type: 'competition', custom: false },
  { key: 'job_requirements', label: '岗位要求', type: 'job_requirements', custom: false }
]
const ruleModules = ref<any[]>([...defaultRuleModules])
const standards = reactive<any>({
  public_affairs: [],
  research: [],
  teaching: [],
  teaching_research: [],
  competition: [],
  job_requirements: []
})

const original = ref<any>(null)
const currentConfig = computed(() => ({
  ...standards,
  __rule_modules: ruleModules.value
}))
const isDirty = computed(() => JSON.stringify(currentConfig.value) !== JSON.stringify(original.value))
const activeModule = computed(() => ruleModules.value.find((item) => item.key === activeTab.value))
const activeModuleLabel = computed(() => activeModule.value?.label || activeTab.value)

const moduleDialog = reactive({
  visible: false,
  isEdit: false,
  editKey: '',
  form: { key: '', label: '', type: 'normal' }
})

// 表格列定义
const normalColumns = [
  { prop: 'id', label: '序号', width: 90, align: 'center' },
  { prop: 'name', label: '项目', minWidth: 200 },
  { prop: 'score', label: '分值', width: 100, align: 'center', slot: 'score' },
  { prop: 'unit', label: '单位', width: 120, align: 'center' },
  { prop: 'calc_mode', label: '计算方式', width: 130, align: 'center', slot: 'tag' },
  { prop: 'formula', label: '公式', width: 180, slot: 'formula' },
  { prop: 'requires_evidence', label: '佐证', width: 90, align: 'center', slot: 'bool' },
  { prop: 'enabled', label: '启用', width: 90, align: 'center', slot: 'bool' }
]
const competitionColumns = [
  { prop: 'id', label: '序号', width: 90, align: 'center' },
  { prop: 'category', label: '竞赛类别', width: 120, align: 'center' },
  { prop: 'name', label: '项目', minWidth: 180 },
  { prop: 'score', label: '现分值', width: 100, align: 'center', slot: 'score' },
  { prop: 'unit', label: '单位', width: 120, align: 'center' },
  { prop: 'calc_mode', label: '计算方式', width: 130, align: 'center', slot: 'tag' },
  { prop: 'formula', label: '公式', width: 180, slot: 'formula' },
  { prop: 'team_project', label: '团队', width: 90, align: 'center', slot: 'bool' },
  { prop: 'enabled', label: '启用', width: 90, align: 'center', slot: 'bool' }
]
const jobColumns = [
  { prop: 'level', label: '岗位等级', width: 120, align: 'center' },
  { prop: 'teaching_min', label: '教学研究最低', width: 140, align: 'center', slot: 'score' },
  { prop: 'research_min', label: '科研业绩最低', width: 140, align: 'center', slot: 'score' },
  { prop: 'service_min', label: '公共服务最低', width: 140, align: 'center', slot: 'score' }
]

function columnsForModule(key: string) {
  const mod = ruleModules.value.find((item) => item.key === key)
  if (mod?.type === 'job_requirements' || key === 'job_requirements') return jobColumns
  if (mod?.type === 'competition' || key === 'competition') return competitionColumns
  return normalColumns
}

const calcModeOptions = [
  { label: '固定分值', value: 'fixed' },
  { label: '数量 × 分值', value: 'quantity_x_score' },
  { label: '金额 × 系数', value: 'amount_x_rate' },
  { label: '月数折算', value: 'months_prorated' },
  { label: '排名折算', value: 'rank_factor' },
  { label: '团队分配', value: 'team_split' },
  { label: '自定义公式', value: 'formula' }
]

const formulaFieldOptions = ['quantity', 'score', 'amount', 'rate', 'months', 'rank', 'teacher_count', 'base_score']

// 弹窗
const fileInput = ref<HTMLInputElement | null>(null)

const dialogVisible = ref(false)
const isEdit = ref(false)
const editIndex = ref(-1)
const formRef = ref<any>(null)
const defaultRuleForm = {
  id: '',
  name: '',
  score: '',
  unit: '',
  category: '',
  level: '',
  teaching_min: '',
  research_min: '',
  service_min: '',
  calc_mode: 'fixed',
  source_type: 'manual',
  formula: 'score',
  field_refs: [] as string[],
  enabled: true,
  requires_evidence: true,
  one_time_reward: false,
  team_project: false,
  allow_manual: true,
  decimal_places: 2,
  max_score: undefined as number | undefined,
  rule_note: ''
}
const form = reactive<any>({ ...defaultRuleForm })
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
  const normalized = normalizeStandards(res)
  ruleModules.value = normalizeRuleModules(normalized)
  Object.assign(standards, normalized)
  original.value = JSON.parse(JSON.stringify(currentConfig.value))
})

function normalizeStandards(data: any) {
  const result = JSON.parse(JSON.stringify(data || {}))
  delete result.__rule_modules
  Object.keys(result).forEach((key) => {
    if (key === 'job_requirements') return
    if (!Array.isArray(result[key])) result[key] = []
    result[key] = result[key].map((item: any) => normalizeRuleItem(item))
  })
  return result
}

function normalizeRuleModules(data: any) {
  const configured = Array.isArray(data?.__rule_modules) ? data.__rule_modules : []
  const configuredKeys = new Set(configured.map((item: any) => item.key))
  const modules = defaultRuleModules.map((item) => {
    const configuredItem = configured.find((cfg: any) => cfg.key === item.key)
    return configuredItem ? { ...item, ...configuredItem, custom: false } : item
  })

  configured
    .filter((item: any) => item?.key && !defaultRuleModules.some((mod) => mod.key === item.key))
    .forEach((item: any) => modules.push({ type: 'normal', custom: true, ...item }))

  Object.keys(data || {})
    .filter((key) => key !== '__rule_modules' && !configuredKeys.has(key) && !defaultRuleModules.some((item) => item.key === key))
    .forEach((key) => modules.push({ key, label: key, type: 'normal', custom: true }))

  return modules
}

function resetForm() {
  Object.assign(form, { ...defaultRuleForm, field_refs: [] })
}

function normalizeRuleItem(item: any) {
  return {
    ...item,
    calc_mode: item.calc_mode || 'fixed',
    source_type: item.source_type || 'manual',
    formula: item.formula || defaultFormula(item.calc_mode || 'fixed'),
    field_refs: Array.isArray(item.field_refs) ? item.field_refs : defaultFieldRefs(item.calc_mode || 'fixed'),
    enabled: item.enabled !== false,
    requires_evidence: item.requires_evidence !== false,
    one_time_reward: Boolean(item.one_time_reward),
    team_project: Boolean(item.team_project),
    allow_manual: item.allow_manual !== false,
    decimal_places: Number.isFinite(Number(item.decimal_places)) ? Number(item.decimal_places) : 2,
    max_score: item.max_score,
    rule_note: item.rule_note || ''
  }
}

function defaultFormula(mode: string) {
  const map: Record<string, string> = {
    fixed: 'score',
    quantity_x_score: 'quantity * score',
    amount_x_rate: 'amount * rate',
    months_prorated: 'score * months / 12',
    rank_factor: 'score * rank_factor',
    team_split: 'score * split_ratio',
    formula: ''
  }
  return map[mode] || 'score'
}

function defaultFieldRefs(mode: string) {
  const map: Record<string, string[]> = {
    fixed: ['score'],
    quantity_x_score: ['quantity', 'score'],
    amount_x_rate: ['amount', 'rate'],
    months_prorated: ['score', 'months'],
    rank_factor: ['score', 'rank'],
    team_split: ['score', 'teacher_count']
  }
  return map[mode] || []
}

function buildRulePayload(payload: any) {
  return {
    ...payload,
    calc_mode: form.calc_mode || 'fixed',
    source_type: form.source_type || 'manual',
    formula: form.formula || defaultFormula(form.calc_mode),
    field_refs: Array.isArray(form.field_refs) ? [...form.field_refs] : [],
    enabled: form.enabled !== false,
    requires_evidence: form.requires_evidence !== false,
    one_time_reward: Boolean(form.one_time_reward),
    team_project: Boolean(form.team_project),
    allow_manual: form.allow_manual !== false,
    decimal_places: Number(form.decimal_places ?? 2),
    max_score: form.max_score === undefined || form.max_score === '' ? undefined : Number(form.max_score),
    rule_note: form.rule_note || ''
  }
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
  Object.assign(form, normalizeRuleItem(JSON.parse(JSON.stringify(row))))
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
    const finalPayload = activeTab.value === 'job_requirements' ? payload : buildRulePayload(payload)
    if (isEdit.value && editIndex.value >= 0) {
      list[editIndex.value] = finalPayload
    } else {
      // 检查重复
      const keyField = activeTab.value === 'job_requirements' ? 'level' : 'id'
      const exists = list.find((item: any) => item[keyField] === finalPayload[keyField])
      if (exists && !isEdit.value) {
        ElMessage.warning(activeTab.value === 'job_requirements' ? '该岗位等级已存在' : '该序号已存在')
        return
      }
      list.push(finalPayload)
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
  await updateStandards(currentConfig.value)
  original.value = JSON.parse(JSON.stringify(currentConfig.value))
  ElMessage.success('标准表已保存')
}

function openModuleDialog(mod?: any) {
  moduleDialog.isEdit = Boolean(mod)
  moduleDialog.editKey = mod?.key || ''
  moduleDialog.form = mod
    ? { key: mod.key, label: mod.label, type: mod.type || 'normal' }
    : { key: '', label: '', type: 'normal' }
  moduleDialog.visible = true
}

function normalizeModuleKey(value: string) {
  return value.trim().replace(/\s+/g, '_').replace(/[^\w-]/g, '').toLowerCase()
}

function confirmModule() {
  const key = normalizeModuleKey(moduleDialog.form.key)
  if (!moduleDialog.form.label.trim()) {
    ElMessage.warning('请输入模块名称')
    return
  }
  if (!key) {
    ElMessage.warning('请输入有效的模块标识')
    return
  }
  const exists = ruleModules.value.some((item) => item.key === key && item.key !== moduleDialog.editKey)
  if (exists) {
    ElMessage.warning('模块标识已存在')
    return
  }

  if (moduleDialog.isEdit) {
    const mod = ruleModules.value.find((item) => item.key === moduleDialog.editKey)
    if (mod) {
      mod.label = moduleDialog.form.label.trim()
      mod.type = moduleDialog.form.type
    }
  } else {
    ruleModules.value.push({
      key,
      label: moduleDialog.form.label.trim(),
      type: moduleDialog.form.type,
      custom: true
    })
    standards[key] = []
    activeTab.value = key
  }
  moduleDialog.visible = false
}

async function deleteModule() {
  if (!activeModule.value?.custom) return
  await ElMessageBox.confirm(`确定删除「${activeModule.value.label}」模块及其全部规则吗？`, '确认删除', { type: 'warning' })
  const key = activeModule.value.key
  ruleModules.value = ruleModules.value.filter((item) => item.key !== key)
  delete standards[key]
  activeTab.value = ruleModules.value[0]?.key || 'public_affairs'
  ElMessage.success('模块已删除')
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
    parsed.push(tab === 'job_requirements' ? item : normalizeRuleItem(item))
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

.module-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 14px 16px;
  margin-bottom: 16px;
  border: 1px solid #e5eff1;
  border-radius: 12px;
  background: linear-gradient(180deg, #f8fbfc 0%, #f3f8f9 100%);
}

.current-module {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
  color: #06495A;
}

.current-module strong {
  font-size: 16px;
  font-weight: 800;
}

.toolbar-label {
  color: #8fa3ad;
  font-size: 13px;
}

.module-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}

.module-action-btn {
  height: 34px;
  border-radius: 9px;
  font-weight: 600;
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
