<template>
  <div class="dashboard-page">
    <div class="overview-card">
      <div class="overview-main">
        <div class="overview-eyebrow">{{ CURRENT_EVALUATION_YEAR }} 年度教师工作量总览</div>
        <div class="overview-title">{{ SCHOOL_PROFILE.collegeName }}年度填报</div>
        <div class="overview-sub">先选择年度卡片，再进入对应年度工作台查看填报、核算和审核进度。</div>
      </div>
      <div class="overview-stats">
        <div class="stat-pill">
          <div class="stat-pill-value">{{ filledYearsCount }}</div>
          <div class="stat-pill-label">已填报年度</div>
        </div>
        <div class="stat-pill">
          <div class="stat-pill-value">{{ yearCards.length }}</div>
          <div class="stat-pill-label">可查看年度</div>
        </div>
      </div>
    </div>

    <div class="cards-panel">
      <div class="panel-head">
        <div class="panel-title">年度卡片</div>
        <div class="panel-sub">按年度查看填报情况，状态一眼可见</div>
      </div>

      <div class="year-grid">
        <button
          v-for="item in yearCards"
          :key="item.year"
          type="button"
          class="year-card"
          @click="openWorkbench(item.year)"
        >
          <div class="card-top">
            <div class="card-year">{{ item.year }} 年</div>
            <el-tag :type="item.tagType" size="small" effect="light" round>{{ item.statusText }}</el-tag>
          </div>

          <div class="card-score-wrap">
            <div class="card-score">{{ formatScore(item.totalScore) }}</div>
            <div class="card-score-label">当前核算工作量</div>
          </div>

          <div class="card-divider" />

          <div class="card-footer">
            <div class="footer-item">
              <span class="footer-label">填报情况</span>
              <span class="footer-value">{{ item.hasData ? '已填报' : '未填报' }}</span>
            </div>
            <div class="footer-item">
              <span class="footer-label">最近提交</span>
              <span class="footer-value">{{ item.submittedAt ? formatDate(item.submittedAt) : '暂无' }}</span>
            </div>
          </div>

          <div class="card-action">
            <span>{{ item.hasData ? '进入工作台' : '开始填报' }}</span>
            <span class="card-action-arrow">></span>
          </div>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { getMyApplications } from '../../api'
import { useUserStore } from '../../stores/user'
import { CURRENT_EVALUATION_YEAR, getStatusTagType, getStatusText } from '../../constants/evaluation'
import { SCHOOL_PROFILE } from '../../config/school'

const router = useRouter()
const userStore = useUserStore()
const applications = ref<any[]>([])

onMounted(async () => {
  applications.value = await getMyApplications(userStore.userInfo?.id || 't1')
})

const yearCards = computed(() => {
  const appYears = applications.value.map((item: any) => Number(item.year)).filter(Boolean)
  const baseYears = [CURRENT_EVALUATION_YEAR, CURRENT_EVALUATION_YEAR - 1, CURRENT_EVALUATION_YEAR - 2, CURRENT_EVALUATION_YEAR - 3]
  const mergedYears = Array.from(new Set([...baseYears, ...appYears])).sort((a, b) => b - a)
  return mergedYears.map((year) => {
    const app = applications.value.find((item: any) => Number(item.year) === year)
    const status = app?.status || ''
    return {
      year,
      hasData: Boolean(app),
      statusText: status ? getStatusText(status) : '未填报',
      tagType: status ? getStatusTagType(status) : 'info',
      totalScore: app?.computed?.totalScore || 0,
      submittedAt: app?.submitted_at || ''
    }
  })
})

const filledYearsCount = computed(() => yearCards.value.filter((item) => item.hasData).length)

function formatScore(value: number | undefined) {
  return (value || 0).toFixed(2)
}

function formatDate(value: string | undefined) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString('zh-CN')
}

function openWorkbench(year: number) {
  router.push({ path: '/teacher/workbench', query: { year: String(year) } })
}
</script>

<style scoped>
.dashboard-page {
  padding-bottom: 32px;
}

.overview-card {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 24px;
  padding: 24px 26px;
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 2px 12px rgba(6,73,90,0.06);
  margin-bottom: 20px;
}
.overview-main {
  min-width: 0;
}
.overview-eyebrow {
  font-size: 13px;
  font-weight: 700;
  color: #139094;
  margin-bottom: 8px;
}
.overview-title {
  font-size: 24px;
  line-height: 1.2;
  font-weight: 700;
  color: #06495A;
  margin-bottom: 8px;
}
.overview-sub {
  max-width: 700px;
  font-size: 14px;
  line-height: 1.7;
  color: #6b7280;
}
.overview-stats {
  display: flex;
  gap: 12px;
  flex-shrink: 0;
}
.stat-pill {
  min-width: 132px;
  padding: 16px 18px;
  border-radius: 12px;
  background: linear-gradient(180deg, #f8fbfc 0%, #eef7f8 100%);
  border: 1px solid #e3eff1;
  text-align: center;
}
.stat-pill-value {
  font-size: 28px;
  line-height: 1;
  font-weight: 800;
  color: #06495A;
}
.stat-pill-label {
  margin-top: 6px;
  font-size: 12px;
  color: #6b7280;
}

.cards-panel {
  background: #fff;
  border-radius: 14px;
  padding: 22px 24px 26px;
  box-shadow: 0 2px 14px rgba(6,73,90,0.06);
}
.panel-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin-bottom: 16px;
}
.panel-title {
  font-size: 17px;
  font-weight: 800;
  color: #1f2937;
}
.panel-sub {
  font-size: 13px;
  color: #8fa3ad;
}

.year-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
}
.year-card {
  appearance: none;
  width: 100%;
  font: inherit;
  color: inherit;
  position: relative;
  overflow: hidden;
  border: 1px solid #e5eff1;
  background: linear-gradient(180deg, #ffffff 0%, #fbfdfd 100%);
  border-radius: 12px;
  padding: 18px;
  text-align: left;
  cursor: pointer;
  transition: transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease;
}
.year-card::after {
  content: '';
  position: absolute;
  inset: 0 auto 0 0;
  width: 4px;
  background: linear-gradient(180deg, #139094 0%, #1D6693 100%);
  opacity: 0;
  transition: opacity 0.18s ease;
}
.year-card:hover {
  transform: translateY(-2px);
  border-color: #139094;
  box-shadow: 0 10px 24px rgba(6,73,90,0.1);
}
.year-card:hover::after {
  opacity: 1;
}
.card-top {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 18px;
}
.card-year {
  font-size: 18px;
  font-weight: 800;
  color: #1f2937;
}
.card-score-wrap {
  position: relative;
  z-index: 1;
  padding: 8px 0 4px;
}
.card-score {
  font-size: 32px;
  line-height: 1;
  font-weight: 800;
  color: #06495A;
}
.card-score-label {
  margin-top: 8px;
  font-size: 12px;
  color: #7b8790;
}
.card-divider {
  position: relative;
  z-index: 1;
  height: 1px;
  background: #edf2f4;
  margin: 16px 0 14px;
}
.card-footer {
  position: relative;
  z-index: 1;
  display: grid;
  gap: 10px;
}
.footer-item {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  font-size: 13px;
}
.footer-label {
  color: #8fa3ad;
}
.footer-value {
  color: #1f2937;
  font-weight: 600;
}
.card-action {
  position: relative;
  z-index: 1;
  margin-top: 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 13px;
  font-weight: 700;
  color: #139094;
}
.card-action-arrow {
  font-size: 16px;
  line-height: 1;
}

@media (max-width: 1200px) {
  .year-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 768px) {
  .overview-card,
  .panel-head {
    flex-direction: column;
    align-items: flex-start;
  }
  .overview-stats {
    width: 100%;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .year-grid {
    grid-template-columns: 1fr;
  }
}
</style>
