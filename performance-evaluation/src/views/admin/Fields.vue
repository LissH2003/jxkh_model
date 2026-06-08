<template>
  <div class="fields-page">
    <div class="page-header">
      <div>
        <div class="page-title">表单设计</div>
        <div class="page-sub">配置模块、子模块、字段引用、数据来源、校验规则与导出范围</div>
      </div>
      <el-button class="btn-gradient-primary" type="primary" :icon="Plus" @click="openAddModule">添加大模块</el-button>
    </div>

    <div class="module-list">
      <div v-for="(mod, modIdx) in modules" :key="mod.id" class="module-card">
        <div class="module-header">
          <div class="module-title">
            <div class="module-icon"><el-icon :size="18"><FolderOpened /></el-icon></div>
            <div>
              <div class="module-name">{{ mod.label }}</div>
              <div class="module-meta">{{ mod.children?.length || 0 }} 个子模块 · {{ countFields(mod) }} 个字段</div>
            </div>
            <el-tag v-if="!mod.moduleKey" size="small" type="info">自定义</el-tag>
          </div>
          <div class="module-actions">
            <el-button text :icon="EditPen" size="small" @click="editModule(mod)">编辑</el-button>
            <el-button text type="danger" :icon="Delete" size="small" @click="removeModule(modIdx)">删除</el-button>
          </div>
        </div>

        <div class="submodule-list">
          <div v-for="(sub, subIdx) in mod.children" :key="sub.id" class="submodule-box">
            <div class="submodule-header">
              <div>
                <div class="submodule-title">{{ sub.label }}</div>
                <div class="submodule-meta">{{ sub.children?.length || 0 }} 个字段</div>
              </div>
              <div class="submodule-actions">
                <el-button text :icon="Plus" size="small" @click="openAddField(mod, sub)">添加字段</el-button>
                <el-button text :icon="EditPen" size="small" @click="editSubModule(mod, sub)">编辑</el-button>
                <el-button text type="danger" :icon="Delete" size="small" @click="removeSubModule(mod, +subIdx)">删除</el-button>
              </div>
            </div>

            <el-table :data="sub.children || []" size="small" class="field-table" empty-text="暂无字段">
              <el-table-column prop="label" label="字段名称" min-width="160" />
              <el-table-column prop="key" label="字段Key" width="150" />
              <el-table-column prop="path" label="绑定路径" min-width="180" />
              <el-table-column label="类型" width="160">
                <template #default="{ row }">
                  <el-select v-model="row.type" size="small">
                    <el-option v-for="t in typeOptions" :key="t" :label="t" :value="t" />
                  </el-select>
                </template>
              </el-table-column>
              <el-table-column label="数据来源" width="130">
                <template #default="{ row }">
                  <el-tag size="small" effect="plain">{{ row.dataSource || 'manual' }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column label="必填" width="80" align="center">
                <template #default="{ row }"><el-tag :type="row.required ? 'danger' : 'info'" size="small" effect="light">{{ row.required ? '是' : '否' }}</el-tag></template>
              </el-table-column>
              <el-table-column label="参与计算" width="100" align="center">
                <template #default="{ row }"><el-tag :type="row.calcField ? 'success' : 'info'" size="small" effect="light">{{ row.calcField ? '是' : '否' }}</el-tag></template>
              </el-table-column>
              <el-table-column label="操作" width="80" align="center">
                <template #default="{ row, $index }">
                  <div class="row-actions">
                    <el-button link type="primary" size="small" :icon="EditPen" @click="editField(sub, row, $index)">编辑</el-button>
                    <el-button link type="danger" size="small" :icon="Delete" @click="removeField(sub, $index)">删除</el-button>
                  </div>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </div>

        <div class="add-submodule-bar">
          <el-button text :icon="Plus" @click="openAddSubModule(mod)">添加子模块</el-button>
        </div>
      </div>
    </div>

    <div class="bottom-action">
      <el-button type="primary" :icon="Check" :loading="saving" @click="save">保存配置</el-button>
      <el-button :icon="RefreshRight" @click="reset">重置</el-button>
    </div>

    <!-- 模块弹窗 -->
    <el-dialog v-model="moduleDialog.visible" :title="moduleDialog.isEdit ? '编辑模块' : '添加大模块'" width="400px" destroy-on-close>
      <el-form :model="moduleDialog.form" label-width="80px">
        <el-form-item label="模块名称"><el-input v-model="moduleDialog.form.label" placeholder="如：教学工作积分" /></el-form-item>
        <el-form-item label="模块标识"><el-input v-model="moduleDialog.form.moduleKey" placeholder="英文标识，如 teaching" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="moduleDialog.visible = false">取消</el-button>
        <el-button type="primary" @click="confirmModule">确定</el-button>
      </template>
    </el-dialog>

    <!-- 子模块弹窗 -->
    <el-dialog v-model="subDialog.visible" :title="subDialog.isEdit ? '编辑子模块' : '添加子模块'" width="400px" destroy-on-close>
      <el-form :model="subDialog.form" label-width="80px">
        <el-form-item label="子模块名称"><el-input v-model="subDialog.form.label" placeholder="如：2.1 教学工作量积分" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="subDialog.visible = false">取消</el-button>
        <el-button type="primary" @click="confirmSubModule">确定</el-button>
      </template>
    </el-dialog>

    <!-- 字段弹窗 -->
    <el-dialog v-model="fieldDialog.visible" :title="fieldDialog.isEdit ? '编辑字段' : '添加字段'" width="720px" destroy-on-close>
      <el-form :model="fieldDialog.form" label-width="96px">
        <el-row :gutter="16">
          <el-col :span="12"><el-form-item label="字段名称"><el-input v-model="fieldDialog.form.label" placeholder="如：本科生授课学时" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="字段Key"><el-input v-model="fieldDialog.form.key" placeholder="如 undergrad_teaching_hours" /></el-form-item></el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12"><el-form-item label="绑定路径"><el-input v-model="fieldDialog.form.path" placeholder="如 teaching_workload.undergrad_teaching_hours" /></el-form-item></el-col>
          <el-col :span="12">
            <el-form-item label="字段类型">
              <el-select v-model="fieldDialog.form.type" placeholder="选择类型" style="width:100%">
                <el-option v-for="t in typeOptions" :key="t" :label="t" :value="t" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="数据来源">
              <el-select v-model="fieldDialog.form.dataSource" style="width:100%">
                <el-option label="手动填报" value="manual" />
                <el-option label="数据中台" value="sync" />
                <el-option label="系统计算" value="computed" />
                <el-option label="字典选项" value="dictionary" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12"><el-form-item label="选项来源"><el-input v-model="fieldDialog.form.optionSource" placeholder="如 indicator:teaching_research" /></el-form-item></el-col>
        </el-row>
        <el-form-item label="校验规则">
          <el-input v-model="fieldDialog.form.validation" placeholder="如 required|min:0|max:999 或 yyyy-MM" />
        </el-form-item>
        <el-row :gutter="16">
          <el-col :span="6"><el-form-item label="必填"><el-switch v-model="fieldDialog.form.required" /></el-form-item></el-col>
          <el-col :span="6"><el-form-item label="参与计算"><el-switch v-model="fieldDialog.form.calcField" /></el-form-item></el-col>
          <el-col :span="6"><el-form-item label="审核可见"><el-switch v-model="fieldDialog.form.auditVisible" /></el-form-item></el-col>
          <el-col :span="6"><el-form-item label="报表导出"><el-switch v-model="fieldDialog.form.exportable" /></el-form-item></el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button @click="fieldDialog.visible = false">取消</el-button>
        <el-button type="primary" @click="confirmField">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, reactive } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Delete, EditPen, Check, RefreshRight, FolderOpened } from '@element-plus/icons-vue'
import { getFieldConfigs, saveFieldConfigData } from '../../api'

const modules = ref<any[]>([])
const saving = ref(false)
const typeOptions = ['文本', '数字', '日期', '金额', '下拉选择', '人员选择', '文件上传', '接口同步', '手动填写', '自动计算', '只读', '隐藏']
const defaultFieldForm = {
  label: '',
  key: '',
  path: '',
  type: '手动填写',
  dataSource: 'manual',
  optionSource: '',
  validation: '',
  required: false,
  calcField: false,
  auditVisible: true,
  exportable: true
}

onMounted(async () => {
  modules.value = await getFieldConfigs()
})

function countFields(mod: any) {
  return (mod.children || []).reduce((sum: number, sub: any) => sum + (sub.children?.length || 0), 0)
}

// 模块弹窗
const moduleDialog = reactive({ visible: false, isEdit: false, form: { label: '', moduleKey: '' }, editIndex: -1, editObj: null as any })
function openAddModule() {
  moduleDialog.isEdit = false
  moduleDialog.form = { label: '', moduleKey: '' }
  moduleDialog.editIndex = -1
  moduleDialog.editObj = null
  moduleDialog.visible = true
}
function editModule(mod: any) {
  moduleDialog.isEdit = true
  moduleDialog.form = { label: mod.label, moduleKey: mod.moduleKey || '' }
  moduleDialog.editIndex = modules.value.indexOf(mod)
  moduleDialog.editObj = mod
  moduleDialog.visible = true
}
function confirmModule() {
  if (!moduleDialog.form.label) { ElMessage.warning('请输入模块名称'); return }
  if (moduleDialog.isEdit) {
    moduleDialog.editObj.label = moduleDialog.form.label
    moduleDialog.editObj.moduleKey = moduleDialog.form.moduleKey
  } else {
    modules.value.push({
      id: 'mod_' + Date.now(),
      label: moduleDialog.form.label,
      moduleKey: moduleDialog.form.moduleKey || undefined,
      children: []
    })
  }
  moduleDialog.visible = false
}
async function removeModule(idx: number) {
  await ElMessageBox.confirm('确定删除该模块吗？模块下的所有子模块和字段将一并删除。', '提示', { type: 'warning' })
  modules.value.splice(idx, 1)
}

// 子模块弹窗
const subDialog = reactive({ visible: false, isEdit: false, form: { label: '' }, parentMod: null as any, editIndex: -1, editObj: null as any })
function openAddSubModule(mod: any) {
  subDialog.isEdit = false
  subDialog.form = { label: '' }
  subDialog.parentMod = mod
  subDialog.editIndex = -1
  subDialog.editObj = null
  subDialog.visible = true
}
function editSubModule(mod: any, sub: any) {
  subDialog.isEdit = true
  subDialog.form = { label: sub.label }
  subDialog.parentMod = mod
  subDialog.editIndex = mod.children.indexOf(sub)
  subDialog.editObj = sub
  subDialog.visible = true
}
function confirmSubModule() {
  if (!subDialog.form.label) { ElMessage.warning('请输入子模块名称'); return }
  if (subDialog.isEdit) {
    subDialog.editObj.label = subDialog.form.label
  } else {
    subDialog.parentMod.children.push({ id: 'sub_' + Date.now(), label: subDialog.form.label, children: [] })
  }
  subDialog.visible = false
}
async function removeSubModule(mod: any, idx: number) {
  await ElMessageBox.confirm('确定删除该子模块吗？子模块下的所有字段将一并删除。', '提示', { type: 'warning' })
  mod.children.splice(idx, 1)
}

// 字段弹窗
const fieldDialog = reactive({ visible: false, isEdit: false, form: { ...defaultFieldForm }, parentSub: null as any, editIndex: -1, editObj: null as any })
function openAddField(_mod: any, sub: any) {
  fieldDialog.isEdit = false
  fieldDialog.form = { ...defaultFieldForm }
  fieldDialog.parentSub = sub
  fieldDialog.editIndex = -1
  fieldDialog.editObj = null
  fieldDialog.visible = true
}
function editField(sub: any, field: any, idx: number) {
  fieldDialog.isEdit = true
  fieldDialog.form = normalizeField(field)
  fieldDialog.parentSub = sub
  fieldDialog.editIndex = idx
  fieldDialog.editObj = field
  fieldDialog.visible = true
}
function normalizeField(field: any) {
  return {
    ...defaultFieldForm,
    ...field,
    key: field.key || field.id || '',
    path: field.path || '',
    dataSource: field.dataSource || field.source || 'manual',
    optionSource: field.optionSource || '',
    validation: field.validation || '',
    required: Boolean(field.required),
    calcField: Boolean(field.calcField),
    auditVisible: field.auditVisible !== false,
    exportable: field.exportable !== false
  }
}
function confirmField() {
  if (!fieldDialog.form.label) { ElMessage.warning('请输入字段名称'); return }
  const payload = {
    ...fieldDialog.form,
    id: fieldDialog.editObj?.id || fieldDialog.form.key || 'field_' + Date.now()
  }
  if (fieldDialog.isEdit) {
    Object.assign(fieldDialog.editObj, payload)
  } else {
    if (!fieldDialog.parentSub) { ElMessage.warning('未选择子模块'); return }
    if (!fieldDialog.parentSub.children) fieldDialog.parentSub.children = []
    fieldDialog.parentSub.children.push(payload)
  }
  fieldDialog.visible = false
}
function removeField(sub: any, idx: number) {
  sub.children.splice(idx, 1)
}

async function save() {
  saving.value = true
  await saveFieldConfigData(modules.value)
  saving.value = false
  ElMessage.success('保存成功')
}
async function reset() {
  await ElMessageBox.confirm('确定重置为默认配置吗？所有自定义修改将丢失。', '提示', { type: 'warning' })
  modules.value = await getFieldConfigs()
  ElMessage.success('已重置')
}
</script>

<style scoped>
.fields-page { padding-bottom: 40px; }
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}
.page-title { font-size: 20px; font-weight: 700; color: #1f2937; }
.page-sub { font-size: 13px; color: #8fa3ad; margin-top: 4px; }
.btn-gradient-primary {
  border: none;
  border-radius: 10px;
  background: linear-gradient(135deg, #139094 0%, #1D6693 100%);
  box-shadow: 0 8px 18px rgba(19, 144, 148, 0.16);
  font-weight: 700;
}
.btn-gradient-primary:hover {
  background: linear-gradient(135deg, #16a8ac 0%, #2277a8 100%);
}

.module-list { display: flex; flex-direction: column; gap: 18px; }
.module-card {
  background: #fff;
  border-radius: 16px;
  padding: 18px 20px 20px;
  box-shadow: 0 2px 12px rgba(6,73,90,0.06);
  border: 1px solid #edf2f4;
}
.module-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  margin: -2px 0 16px;
  padding: 12px 14px;
  border: 1px solid #e5eff1;
  border-radius: 12px;
  background: linear-gradient(180deg, #f8fbfc 0%, #f3f8f9 100%);
}
.module-title {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}
.module-icon {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #139094;
  background: #e6f2f4;
}
.module-name {
  color: #06495A;
  font-size: 16px;
  font-weight: 800;
  line-height: 1.2;
}
.module-meta {
  margin-top: 4px;
  color: #8fa3ad;
  font-size: 12px;
}
.module-actions { display: flex; gap: 8px; }
.module-actions :deep(.el-button) {
  font-weight: 600;
}

.submodule-list { display: flex; flex-direction: column; gap: 16px; }
.submodule-box {
  padding: 14px 16px;
  background: #fbfdfd;
  border: 1px solid #edf2f4;
  border-radius: 12px;
}
.submodule-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}
.submodule-title { font-size: 15px; font-weight: 800; color: #1f2937; }
.submodule-meta { margin-top: 4px; font-size: 12px; color: #8fa3ad; }
.submodule-actions { display: flex; gap: 6px; }
.submodule-actions :deep(.el-button) {
  font-weight: 600;
}

.field-table {
  border: 1px solid #edf2f7;
  border-radius: 10px;
  overflow: hidden;
  --el-table-border-color: #edf2f7;
}
.field-table :deep(th.el-table__cell) {
  background: #f3f8f9 !important;
  font-weight: 600;
  color: #4b5563;
  font-size: 12px;
  padding: 10px 12px !important;
  border-bottom: 1px solid #edf2f7 !important;
}
.field-table :deep(td.el-table__cell) {
  padding: 8px 12px !important;
  border-bottom: 1px solid #f3f5f8 !important;
  vertical-align: middle;
}
.field-table :deep(.el-select) { width: 100%; }
.field-table :deep(.el-input__wrapper) { padding: 0 6px; }
.row-actions {
  display: grid;
  gap: 2px;
  justify-items: center;
}

.add-submodule-bar {
  margin-top: 14px;
  padding: 10px 12px 0;
  border-top: 1px dashed #dbe8eb;
}

.bottom-action {
  position: fixed;
  bottom: 20px;
  right: 24px;
  display: flex;
  gap: 12px;
  background: #fff;
  padding: 10px 14px;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(6,73,90,0.08);
  z-index: 100;
  border: 1px solid #edf2f4;
}
</style>
