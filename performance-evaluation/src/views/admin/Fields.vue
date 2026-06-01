<template>
  <div class="fields-page">
    <div class="page-header">
      <div>
        <div class="page-title">字段可编辑性配置</div>
        <div class="page-sub">配置各模块字段的编辑权限与数据来源类型</div>
      </div>
      <el-button type="primary" :icon="Plus" @click="openAddModule">添加大模块</el-button>
    </div>

    <div class="module-list">
      <div v-for="(mod, modIdx) in modules" :key="mod.id" class="module-card">
        <div class="module-header">
          <div class="module-title">
            <el-icon :size="18" color="#139094"><FolderOpened /></el-icon>
            <span>{{ mod.label }}</span>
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
              <span class="submodule-title">{{ sub.label }}</span>
              <div class="submodule-actions">
                <el-button text :icon="Plus" size="small" @click="openAddField(mod, sub)">添加字段</el-button>
                <el-button text :icon="EditPen" size="small" @click="editSubModule(mod, sub)">编辑</el-button>
                <el-button text type="danger" :icon="Delete" size="small" @click="removeSubModule(mod, +subIdx)">删除</el-button>
              </div>
            </div>

            <el-table :data="sub.children || []" size="small" class="field-table" empty-text="暂无字段">
              <el-table-column prop="label" label="字段名称" min-width="200" />
              <el-table-column label="类型" width="160">
                <template #default="{ row }">
                  <el-select v-model="row.type" size="small">
                    <el-option v-for="t in typeOptions" :key="t" :label="t" :value="t" />
                  </el-select>
                </template>
              </el-table-column>
              <el-table-column label="操作" width="80" align="center">
                <template #default="{ $index }">
                  <el-button link type="danger" :icon="Delete" @click="removeField(sub, $index)" />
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
    <el-dialog v-model="fieldDialog.visible" :title="fieldDialog.isEdit ? '编辑字段' : '添加字段'" width="400px" destroy-on-close>
      <el-form :model="fieldDialog.form" label-width="80px">
        <el-form-item label="字段名称"><el-input v-model="fieldDialog.form.label" placeholder="如：本科生授课学时" /></el-form-item>
        <el-form-item label="字段类型">
          <el-select v-model="fieldDialog.form.type" placeholder="选择类型" style="width:100%">
            <el-option v-for="t in typeOptions" :key="t" :label="t" :value="t" />
          </el-select>
        </el-form-item>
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
import { getFieldConfigs, saveFieldConfigData } from '../../api/mock'

const modules = ref<any[]>([])
const saving = ref(false)
const typeOptions = ['接口同步', '手动填写', '自动计算', '下拉选择', '只读', '隐藏']

onMounted(async () => {
  modules.value = await getFieldConfigs()
})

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
const fieldDialog = reactive({ visible: false, isEdit: false, form: { label: '', type: '手动填写' }, parentSub: null as any, editIndex: -1, editObj: null as any })
function openAddField(_mod: any, sub: any) {
  fieldDialog.isEdit = false
  fieldDialog.form = { label: '', type: '手动填写' }
  fieldDialog.parentSub = sub
  fieldDialog.editIndex = -1
  fieldDialog.editObj = null
  fieldDialog.visible = true
}
function editField(sub: any, field: any, idx: number) {
  fieldDialog.isEdit = true
  fieldDialog.form = { label: field.label, type: field.type }
  fieldDialog.parentSub = sub
  fieldDialog.editIndex = idx
  fieldDialog.editObj = field
  fieldDialog.visible = true
}
function confirmField() {
  if (!fieldDialog.form.label) { ElMessage.warning('请输入字段名称'); return }
  if (fieldDialog.isEdit) {
    fieldDialog.editObj.label = fieldDialog.form.label
    fieldDialog.editObj.type = fieldDialog.form.type
  } else {
    if (!fieldDialog.parentSub) { ElMessage.warning('未选择子模块'); return }
    if (!fieldDialog.parentSub.children) fieldDialog.parentSub.children = []
    fieldDialog.parentSub.children.push({
      id: 'field_' + Date.now(),
      label: fieldDialog.form.label,
      type: fieldDialog.form.type
    })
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

.module-list { display: flex; flex-direction: column; gap: 16px; }
.module-card {
  background: #fff;
  border-radius: 16px;
  padding: 20px 24px;
  box-shadow: 0 2px 12px rgba(6,73,90,0.06);
}
.module-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #f0f2f4;
}
.module-title {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 15px;
  font-weight: 600;
  color: #1f2937;
}
.module-actions { display: flex; gap: 8px; }

.submodule-list { display: flex; flex-direction: column; gap: 16px; }
.submodule-box { padding: 12px 16px; background: #f8fafb; border-radius: 10px; }
.submodule-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}
.submodule-title { font-size: 14px; font-weight: 500; color: #4b5563; }
.submodule-actions { display: flex; gap: 6px; }

.field-table {
  border: 1px solid #edf2f7;
  border-radius: 8px;
  overflow: hidden;
  --el-table-border-color: #edf2f7;
}
.field-table :deep(th.el-table__cell) {
  background: #f0f6f8 !important;
  font-weight: 600;
  color: #4b5563;
  font-size: 12px;
  padding: 6px 10px !important;
  border-bottom: 1px solid #edf2f7 !important;
}
.field-table :deep(td.el-table__cell) {
  padding: 4px 10px !important;
  border-bottom: 1px solid #f3f5f8 !important;
  vertical-align: middle;
}
.field-table :deep(.el-select) { width: 100%; }
.field-table :deep(.el-input__wrapper) { padding: 0 6px; }

.add-submodule-bar {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px dashed #e5e7eb;
}

.bottom-action {
  position: fixed;
  bottom: 20px;
  right: 24px;
  display: flex;
  gap: 12px;
  background: #fff;
  padding: 10px 16px;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(6,73,90,0.08);
  z-index: 100;
}
</style>
