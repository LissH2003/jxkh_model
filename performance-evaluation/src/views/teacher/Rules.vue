<template>
  <div class="rules-page">
    <div class="rules-hero">
      <div>
        <div class="eyebrow">{{ SCHOOL_PROFILE.shortName }}定制规则</div>
        <div class="page-title">工作量核算与填报说明</div>
        <div class="page-sub">查看填报流程、佐证材料要求、核算口径和常见注意事项。</div>
      </div>
      <el-tag type="success" effect="light" round>当前年度 {{ CURRENT_EVALUATION_YEAR }}</el-tag>
    </div>

    <div class="rules-grid">
      <section class="rule-card">
        <div class="card-head">
          <el-icon><Stamp /></el-icon>
          <span>填报流程</span>
        </div>
        <div class="flow-list">
          <div v-for="item in flowSteps" :key="item" class="flow-item">
            <span class="flow-dot" />
            <span>{{ item }}</span>
          </div>
        </div>
      </section>

      <section class="rule-card">
        <div class="card-head">
          <el-icon><FolderChecked /></el-icon>
          <span>佐证材料要求</span>
        </div>
        <div class="plain-list">
          <div>每项工作量均需上传对应佐证材料。</div>
          <div>材料可包括证书、正式文件、截图、合同、系统记录等。</div>
          <div>提交前系统会检查缺失材料的填报项，缺失时不能提交。</div>
        </div>
      </section>

      <section class="rule-card wide">
        <div class="card-head">
          <el-icon><Operation /></el-icon>
          <span>核算口径</span>
        </div>
        <div class="rule-table">
          <div v-for="item in ruleItems" :key="item.title" class="rule-row">
            <div class="rule-title">{{ item.title }}</div>
            <div class="rule-desc">{{ item.desc }}</div>
          </div>
        </div>
      </section>

      <section class="rule-card wide">
        <div class="card-head">
          <el-icon><Warning /></el-icon>
          <span>填报注意事项</span>
        </div>
        <div class="notice-grid">
          <div v-for="item in notices" :key="item.title" class="notice-item">
            <div class="notice-title">{{ item.title }}</div>
            <div class="notice-desc">{{ item.desc }}</div>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { CURRENT_EVALUATION_YEAR } from '../../constants/evaluation'
import { SCHOOL_PROFILE } from '../../config/school'
import { FolderChecked, Operation, Stamp, Warning } from '@element-plus/icons-vue'

const flowSteps = ['教师填报', '中心初审', '办公室复查', '领导终审', '归档']

const ruleItems = [
  { title: '自动核算', desc: '选择指标、等级、数量后由系统计算工作量，核算结果不允许手动修改。' },
  { title: '一次奖励', desc: '标注只奖励一次的项目，在所有核算中只计算一次。' },
  { title: '团队项目', desc: '团队项目由负责人分配工作量，管理员可根据实际情况调整负责人。' },
  { title: '现金/工作量二选一', desc: '部分指标存在现金奖励和工作量奖励二选一，按规则选择后核算。' },
  { title: '逾期录入折算', desc: '手动填报按成果时间和录入时间差折算有效工作量，越早录入有效比例越高。' },
  { title: '扣减规则', desc: '系统支持正向奖励和未达标反向扣减，最终结果以审核归档数据为准。' }
]

const notices = [
  { title: '先选年度', desc: '请先在年度工作台选择对应年度，再进入填报或查看进度。' },
  { title: '及时保存', desc: '填报页支持草稿保存，建议分模块录入后及时保存。' },
  { title: '材料命名', desc: '建议文件名包含项目名称、年度和材料类型，便于审核人核验。' },
  { title: '退回修改', desc: '如被退回，请根据审核意见补充材料或修改填报内容后重新提交。' }
]
</script>

<style scoped>
.rules-page {
  padding-bottom: 32px;
}

.rules-hero {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding: 24px 26px;
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 2px 12px rgba(6,73,90,0.06);
  margin-bottom: 20px;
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

.rules-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.rule-card {
  background: #fff;
  border-radius: 12px;
  padding: 20px 22px;
  box-shadow: 0 2px 12px rgba(6,73,90,0.06);
}

.rule-card.wide {
  grid-column: 1 / -1;
}

.card-head {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
  color: #06495A;
  font-size: 16px;
  font-weight: 800;
}

.flow-list,
.plain-list {
  display: grid;
  gap: 12px;
  color: #4b5563;
  font-size: 14px;
  line-height: 1.7;
}

.flow-item {
  display: flex;
  align-items: center;
  gap: 10px;
}

.flow-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #139094;
  box-shadow: 0 0 0 4px #e6f2f4;
}

.rule-table {
  display: grid;
  border: 1px solid #edf2f4;
  border-radius: 10px;
  overflow: hidden;
}

.rule-row {
  display: grid;
  grid-template-columns: 180px minmax(0, 1fr);
  border-bottom: 1px solid #edf2f4;
}

.rule-row:last-child {
  border-bottom: none;
}

.rule-title,
.rule-desc {
  padding: 13px 14px;
  font-size: 14px;
  line-height: 1.6;
}

.rule-title {
  background: #f8fbfc;
  color: #06495A;
  font-weight: 700;
}

.rule-desc {
  color: #4b5563;
}

.notice-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}

.notice-item {
  padding: 14px;
  border-radius: 10px;
  background: #f8fbfc;
  border: 1px solid #edf2f4;
}

.notice-title {
  color: #06495A;
  font-size: 14px;
  font-weight: 800;
  margin-bottom: 8px;
}

.notice-desc {
  color: #6b7280;
  font-size: 13px;
  line-height: 1.7;
}

@media (max-width: 1200px) {
  .notice-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 768px) {
  .rules-hero {
    align-items: flex-start;
    flex-direction: column;
  }

  .rules-grid,
  .notice-grid {
    grid-template-columns: 1fr;
  }

  .rule-row {
    grid-template-columns: 1fr;
  }
}
</style>
