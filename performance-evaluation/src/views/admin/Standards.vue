<template>
  <div>
    <h2>积分标准表管理</h2>
    <el-tabs v-model="activeTab" type="border-card">
      <el-tab-pane label="学院公共事务标准" name="public_affairs">
        <el-table :data="standards.public_affairs" border size="small">
          <el-table-column prop="id" label="序号" width="60" />
          <el-table-column prop="name" label="项目" />
          <el-table-column prop="score" label="分值" width="100" />
          <el-table-column prop="unit" label="单位" width="120" />
        </el-table>
      </el-tab-pane>
      <el-tab-pane label="科研工作标准" name="research">
        <el-table :data="standards.research" border size="small">
          <el-table-column prop="id" label="序号" width="60" />
          <el-table-column prop="name" label="项目" />
          <el-table-column prop="score" label="分值" width="100" />
          <el-table-column prop="unit" label="单位" width="120" />
        </el-table>
      </el-tab-pane>
      <el-tab-pane label="教学工作标准" name="teaching">
        <el-table :data="standards.teaching" border size="small">
          <el-table-column prop="id" label="序号" width="60" />
          <el-table-column prop="name" label="项目" />
          <el-table-column prop="score" label="现分值" width="100" />
          <el-table-column prop="unit" label="单位" width="120" />
        </el-table>
      </el-tab-pane>
      <el-tab-pane label="教学研究标准" name="teaching_research">
        <el-table :data="standards.teaching_research" border size="small">
          <el-table-column prop="id" label="序号" width="60" />
          <el-table-column prop="name" label="项目" />
          <el-table-column prop="score" label="分值" width="100" />
          <el-table-column prop="unit" label="单位" width="120" />
        </el-table>
      </el-tab-pane>
      <el-tab-pane label="指导竞赛标准" name="competition">
        <el-table :data="standards.competition" border size="small">
          <el-table-column prop="id" label="序号" width="60" />
          <el-table-column prop="category" label="竞赛类别" width="100" />
          <el-table-column prop="name" label="项目" />
          <el-table-column prop="score" label="现分值" width="100" />
          <el-table-column prop="unit" label="单位" width="120" />
        </el-table>
      </el-tab-pane>
      <el-tab-pane label="岗位要求标准" name="job_requirements">
        <el-table :data="standards.job_requirements" border size="small">
          <el-table-column prop="level" label="岗位等级" width="100" />
          <el-table-column prop="teaching_min" label="教学研究最低" width="120" />
          <el-table-column prop="research_min" label="科研业绩最低" width="120" />
          <el-table-column prop="service_min" label="公共服务最低" width="120" />
        </el-table>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { getStandards } from '../../api/mock'

const activeTab = ref('public_affairs')
const standards = reactive<any>({
  public_affairs: [],
  research: [],
  teaching: [],
  teaching_research: [],
  competition: [],
  job_requirements: []
})

onMounted(async () => {
  const res = await getStandards()
  Object.assign(standards, res)
})
</script>
