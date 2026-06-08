<template>
  <div class="materials-page">
    <div class="materials-hero">
      <div>
        <div class="eyebrow">我的材料</div>
        <div class="page-title">佐证材料汇总</div>
        <div class="page-sub">按年度和模块集中查看已上传材料，快速发现缺失材料的填报记录。</div>
      </div>
      <div class="hero-stats">
        <div class="stat-box">
          <div class="stat-value">{{ materialRecords.length }}</div>
          <div class="stat-label">已上传材料</div>
        </div>
        <div class="stat-box">
          <div class="stat-value">{{ missingEvidenceCount }}</div>
          <div class="stat-label">缺失材料记录</div>
        </div>
      </div>
    </div>

    <div class="filter-card">
      <el-select v-model="selectedYear" placeholder="全部年度" clearable class="filter-select">
        <el-option v-for="year in years" :key="year" :label="`${year} 年`" :value="year" />
      </el-select>
      <el-select v-model="selectedModule" placeholder="全部模块" clearable class="filter-select">
        <el-option v-for="item in evidenceSourceTables" :key="item.key" :label="item.label" :value="item.key" />
      </el-select>
    </div>

    <div class="materials-panel">
      <div class="panel-head">
        <div>
          <div class="panel-title">材料列表</div>
          <div class="panel-sub">共 {{ filteredMaterials.length }} 份材料</div>
        </div>
      </div>

      <div v-if="filteredMaterials.length" class="material-list">
        <div v-for="item in filteredMaterials" :key="item.key" class="material-item">
          <div class="material-main">
            <div class="material-name">{{ item.file.file_name }}</div>
            <div class="material-meta">
              <span>{{ item.year }} 年</span>
              <span>{{ item.moduleLabel }}</span>
              <span>{{ item.rowTitle }}</span>
              <span>{{ formatFileSize(item.file.file_size) }}</span>
            </div>
          </div>
          <el-button link type="primary" size="small" @click="openMaterial(item.file)">查看/下载</el-button>
        </div>
      </div>
      <el-empty v-else description="暂无佐证材料" :image-size="90" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { getMyApplications, createEvidenceFileUrl } from '../../api'
import { useUserStore } from '../../stores/user'
import { ElMessage } from 'element-plus'

const userStore = useUserStore()
const applications = ref<any[]>([])
const selectedYear = ref<number | undefined>()
const selectedModule = ref<string | undefined>()

const evidenceSourceTables = [
  { key: 'teaching_projects', label: '教学质量工程项目' },
  { key: 'teaching_awards', label: '教学成果与获奖' },
  { key: 'research_projects', label: '纵向科研项目' },
  { key: 'research_funding', label: '横向科研经费' },
  { key: 'patents', label: '知识产权' },
  { key: 'publications', label: '著作教材' },
  { key: 'papers', label: '论文成果' },
  { key: 'research_awards', label: '科研获奖' },
  { key: 'competitions', label: '指导学生竞赛' },
  { key: 'discipline_platform', label: '学科与科研平台建设' },
  { key: 'teaching_platform', label: '教学平台建设' },
  { key: 'public_services', label: '公共服务' },
  { key: 'mentor_roles', label: '导师与兼职辅导' },
  { key: 'project_applications', label: '项目申报' },
  { key: 'academic_reports', label: '学术报告' },
  { key: 'society_roles', label: '学术兼职' }
]

onMounted(async () => {
  applications.value = await getMyApplications(userStore.userInfo?.id || 't1')
})

const years = computed(() => {
  return Array.from(new Set(applications.value.map((item: any) => Number(item.year)).filter(Boolean))).sort((a, b) => b - a)
})

const materialRecords = computed(() => {
  const records: any[] = []
  applications.value.forEach((app: any) => {
    const raw = app.raw_data || {}
    evidenceSourceTables.forEach((table) => {
      const rows = raw[table.key]
      if (!Array.isArray(rows)) return
      rows.forEach((row: any, rowIndex: number) => {
        const files = Array.isArray(row.evidence_files) ? row.evidence_files : []
        files.forEach((file: any, fileIndex: number) => {
          records.push({
            key: `${app.year}-${table.key}-${rowIndex}-${file.id || file.file_path || fileIndex}`,
            year: Number(app.year),
            moduleKey: table.key,
            moduleLabel: table.label,
            rowTitle: getRowTitle(row, rowIndex),
            file
          })
        })
      })
    })
  })
  return records
})

const filteredMaterials = computed(() => {
  return materialRecords.value.filter((item) => {
    if (selectedYear.value && item.year !== selectedYear.value) return false
    if (selectedModule.value && item.moduleKey !== selectedModule.value) return false
    return true
  })
})

const missingEvidenceCount = computed(() => {
  return applications.value.reduce((count: number, app: any) => {
    const raw = app.raw_data || {}
    return count + evidenceSourceTables.reduce((sum, table) => {
      const rows = raw[table.key]
      if (!Array.isArray(rows)) return sum
      return sum + rows.filter((row: any) => !Array.isArray(row.evidence_files) || row.evidence_files.length === 0).length
    }, 0)
  }, 0)
})

function getRowTitle(row: any, index: number) {
  return row?.name || row?.title || row?.detail || row?.invention_name || row?.role_detail || `第 ${index + 1} 条记录`
}

function formatFileSize(size: number | undefined) {
  if (!size) return ''
  if (size < 1024) return `${size} B`
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`
  return `${(size / 1024 / 1024).toFixed(1)} MB`
}

async function openMaterial(file: any) {
  try {
    const fileUrl = await createEvidenceFileUrl(file.file_path)
    if (!fileUrl) {
      ElMessage.warning('暂无可查看的佐证材料地址')
      return
    }
    window.open(fileUrl, '_blank', 'noopener,noreferrer')
  } catch (error: any) {
    ElMessage.error(error.message || '打开佐证材料失败')
  }
}
</script>

<style scoped>
.materials-page {
  padding-bottom: 32px;
}

.materials-hero,
.filter-card,
.materials-panel {
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(6,73,90,0.06);
}

.materials-hero {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding: 24px 26px;
  margin-bottom: 16px;
}

.eyebrow {
  font-size: 13px;
  font-weight: 700;
  color: #139094;
  margin-bottom: 8px;
}

.page-title {
  font-size: 24px;
  line-height: 1.2;
  font-weight: 800;
  color: #06495A;
}

.page-sub {
  margin-top: 8px;
  font-size: 14px;
  color: #6b7280;
}

.hero-stats {
  display: flex;
  gap: 12px;
  flex-shrink: 0;
}

.stat-box {
  min-width: 132px;
  padding: 16px 18px;
  border-radius: 12px;
  background: linear-gradient(180deg, #f8fbfc 0%, #eef7f8 100%);
  border: 1px solid #e3eff1;
  text-align: center;
}

.stat-value {
  font-size: 28px;
  line-height: 1;
  font-weight: 800;
  color: #06495A;
}

.stat-label {
  margin-top: 6px;
  font-size: 12px;
  color: #6b7280;
}

.filter-card {
  display: flex;
  gap: 12px;
  padding: 16px;
  margin-bottom: 16px;
}

.filter-select {
  width: 220px;
}

.materials-panel {
  padding: 20px 22px;
}

.panel-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 14px;
}

.panel-title {
  color: #1f2937;
  font-size: 17px;
  font-weight: 800;
}

.panel-sub {
  margin-top: 4px;
  color: #8fa3ad;
  font-size: 13px;
}

.material-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.material-item {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  border: 1px solid #e5edf0;
  border-radius: 10px;
  background: #f8fbfc;
}

.material-main {
  min-width: 0;
}

.material-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: #06495A;
  font-size: 14px;
  font-weight: 700;
}

.material-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 5px;
  color: #8a98a5;
  font-size: 12px;
}

@media (max-width: 768px) {
  .materials-hero {
    align-items: flex-start;
    flex-direction: column;
  }

  .hero-stats,
  .filter-card {
    width: 100%;
    display: grid;
    grid-template-columns: 1fr;
  }

  .filter-select {
    width: 100%;
  }
}
</style>
