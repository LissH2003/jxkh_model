<template>
  <el-table :data="data" size="default" class="data-table" empty-text="暂无数据">
    <el-table-column
      v-for="col in columns"
      :key="col.prop"
      :prop="col.prop"
      :label="col.label"
      :width="col.width"
      :min-width="col.minWidth"
      :align="col.align || 'left'"
    >
      <template #default="{ row }" v-if="col.slot === 'score'">
        <span class="score-text">{{ row[col.prop] }}</span>
      </template>
      <template #default="{ row }" v-else-if="col.slot === 'tag'">
        <el-tag size="small" effect="plain">{{ row[col.prop] || '-' }}</el-tag>
      </template>
      <template #default="{ row }" v-else-if="col.slot === 'bool'">
        <el-tag :type="row[col.prop] === false ? 'info' : 'success'" size="small" effect="light">
          {{ row[col.prop] === false ? '否' : '是' }}
        </el-tag>
      </template>
      <template #default="{ row }" v-else-if="col.slot === 'formula'">
        <span class="formula-text">{{ row[col.prop] || '-' }}</span>
      </template>
    </el-table-column>
    <el-table-column label="操作" width="120" align="center">
      <template #default="{ row, $index }">
        <el-button link type="primary" size="small" :icon="Edit" @click="$emit('edit', row, $index)">编辑</el-button>
        <el-button link type="danger" size="small" :icon="Delete" @click="$emit('delete', row, $index)">删除</el-button>
      </template>
    </el-table-column>
  </el-table>
</template>

<script setup lang="ts">
import { Edit, Delete } from '@element-plus/icons-vue'

defineProps<{
  data: any[]
  columns: { prop: string; label: string; width?: number; minWidth?: number; align?: string; slot?: string }[]
}>()

defineEmits(['edit', 'delete'])
</script>

<style scoped>
.data-table :deep(td.el-table__cell:first-child) { white-space: nowrap; }
.data-table {
  --el-table-border-color: transparent;
}
.data-table :deep(.el-table__inner-wrapper::before) { display: none; }
.data-table :deep(th.el-table__cell) {
  background: #f8fafb !important;
  font-weight: 600;
  color: #4b5563;
  font-size: 13px;
  padding: 12px 16px !important;
  border-bottom: 1px solid #f0f2f4 !important;
}
.data-table :deep(td.el-table__cell) {
  padding: 14px 16px !important;
  border-bottom: 1px solid #f6f7f8 !important;
  font-size: 14px;
  color: #1f2937;
}
.data-table :deep(tr:hover > td.el-table__cell) { background: #f8fafb !important; }
.data-table :deep(.el-table__empty-block) { padding: 40px 0; }

.score-text { font-weight: 600; color: #06495A; }
.formula-text {
  display: inline-block;
  max-width: 220px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: #4b5563;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 12px;
}
</style>
