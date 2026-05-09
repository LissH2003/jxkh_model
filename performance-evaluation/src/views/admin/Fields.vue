<template>
  <div>
    <h2>字段可编辑性配置</h2>
    <el-tree
      :data="treeData"
      show-checkbox
      node-key="id"
      default-expand-all
      :default-checked-keys="['profile_name', 'profile_title']"
      :props="{ label: 'label', children: 'children' }"
    >
      <template #default="{ node, data }">
        <span>{{ node.label }}</span>
        <el-tag v-if="data.type" size="small" :type="tagType(data.type)" style="margin-left:8px">{{ data.type }}</el-tag>
      </template>
    </el-tree>
    <div style="margin-top:16px">
      <el-button type="primary">保存配置</el-button>
      <el-button>重置</el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
function tagType(type: string) {
  const map: Record<string, string> = { '自动计算': 'info', '手动填写': 'success', '接口同步': 'warning' }
  return map[type] || 'info'
}

const treeData = [
  {
    id: 'profile',
    label: '个人概况',
    children: [
      { id: 'profile_name', label: '姓名', type: '接口同步' },
      { id: 'profile_title', label: '职称', type: '接口同步' },
      { id: 'profile_level', label: '岗位等级', type: '接口同步' },
      { id: 'profile_prev_score', label: '上一聘期总积分', type: '手动填写' },
      { id: 'profile_work_months', label: '有效工作时间', type: '手动填写' },
      { id: 'profile_avg', label: '平均年积分', type: '自动计算' },
    ]
  },
  {
    id: 'teaching',
    label: '教学工作积分',
    children: [
      { id: 'teach_hours', label: '授课学时', type: '接口同步' },
      { id: 'teach_activity', label: '教学法活动', type: '手动填写' },
      { id: 'teach_project_type', label: '教学质量工程类型', type: '下拉选择' },
      { id: 'teach_award_level', label: '教学获奖等级', type: '下拉选择' },
    ]
  },
  {
    id: 'research',
    label: '科研工作积分',
    children: [
      { id: 'res_project', label: '纵向项目级别', type: '下拉选择' },
      { id: 'res_funding', label: '到款经费', type: '手动填写' },
      { id: 'res_patent', label: '专利类型', type: '下拉选择' },
      { id: 'res_paper', label: '论文等级', type: '下拉选择' },
    ]
  },
  {
    id: 'public_service',
    label: '社会公益活动',
    children: [
      { id: 'pub_activity', label: '活动名称', type: '下拉选择' },
      { id: 'pub_role', label: '岗位名称', type: '下拉选择' },
      { id: 'pub_report', label: '报告类型', type: '下拉选择' },
    ]
  }
]
</script>
