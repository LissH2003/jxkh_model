<template>
  <div class="application-page">
    <!-- 整个填报区用一个白色大卡片包裹 -->
    <div class="main-card">
      <!-- ====== 个人信息区域 ====== -->
      <div class="profile-section">
        <div class="profile-left">
          <div class="section-header">
            <el-avatar :size="44" :icon="User" class="section-avatar" />
            <span class="section-title">个人概况</span>
          </div>
          <el-form :model="form.profile" label-width="160px" class="profile-form">
            <el-row :gutter="20">
              <el-col :span="8">
                <el-form-item label="姓名"><el-input v-model="userInfo.name" disabled /></el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="职称"><el-input v-model="userInfo.title" disabled /></el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="岗位等级"><el-input v-model="userInfo.job_level" disabled /></el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="20">
              <el-col :span="8">
                <el-form-item label="上一聘期总积分"><el-input-number v-model="form.profile.prev_total_score" :min="0" :controls="false" style="width:100%" /></el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="有效工作时间（月）"><el-input v-model="effectiveWorkMonths" disabled style="width:100%" /></el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="入职培训时间（月）"><el-input-number v-model="form.profile.training_months" :min="0" :controls="false" style="width:100%" /></el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="20">
              <el-col :span="8">
                <el-form-item label="工程实践时间（月）"><el-input-number v-model="form.profile.engineering_practice_months" :min="0" :controls="false" style="width:100%" /></el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="国内访学时间（月）"><el-input-number v-model="form.profile.domestic_visit_months" :min="0" :controls="false" style="width:100%" /></el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="国外访学时间（月）"><el-input-number v-model="form.profile.abroad_visit_months" :min="0" :controls="false" style="width:100%" /></el-form-item>
              </el-col>
            </el-row>
          </el-form>
        </div>
        <div class="profile-right">
          <div class="summary-card">
            <div class="summary-label">总积分</div>
            <div class="summary-value" style="color:#06495A">{{ scores.totalScore.toFixed(2) }}</div>
          </div>
          <div class="summary-card">
            <div class="summary-label">折算后教学研究</div>
            <div class="summary-value" style="color:#139094">{{ scores.convertedResearch.toFixed(2) }}</div>
          </div>
        </div>
      </div>

      <!-- ====== 模块导航 ====== -->
      <div class="module-nav">
        <div
          v-for="m in modules"
          :key="m.key"
          :class="['nav-card', { active: currentModule === m.key }]"
          @click="currentModule = m.key"
        >
          <div class="nav-icon" :style="{ background: m.bg, color: m.color }">
            <el-icon :size="20"><component :is="m.icon" /></el-icon>
          </div>
          <div class="nav-info">
            <div class="nav-label">{{ m.label }}</div>
            <div class="nav-score" :style="{ color: m.color }">{{ ((scores as any)[m.scoreKey] ?? 0).toFixed(2) }}</div>
          </div>
        </div>
      </div>

      <!-- ====== 当前模块填报区域 ====== -->
      <div class="module-panel">
        <!-- 教学工作 -->
        <div v-if="currentModule === 'teaching'" class="module-forms">
          <div class="sub-module-box">
            <div class="sub-module-header">
              <span class="sub-module-title">2.1 教学工作量积分</span>
              <el-tag type="info" effect="plain" size="small">小计 {{ scores.teachingWorkloadScore.toFixed(2) }}</el-tag>
            </div>
            <el-form label-width="180px">
              <el-row :gutter="20">
                <el-col :span="8"><el-form-item label="本科生授课学时"><el-input-number v-model="form.teaching_workload.undergrad_teaching_hours" :min="0" :controls="false" style="width:100%" /></el-form-item></el-col>
                <el-col :span="8"><el-form-item label="本科生指导学时"><el-input-number v-model="form.teaching_workload.undergrad_guidance_hours" :min="0" :controls="false" style="width:100%" /></el-form-item></el-col>
                <el-col :span="8"><el-form-item label="本科生南校区补贴"><el-input-number v-model="form.teaching_workload.undergrad_subsidy" :min="0" :controls="false" style="width:100%" /></el-form-item></el-col>
              </el-row>
              <el-row :gutter="20">
                <el-col :span="8"><el-form-item label="研究生授课学时"><el-input-number v-model="form.teaching_workload.grad_teaching_hours" :min="0" :controls="false" style="width:100%" /></el-form-item></el-col>
                <el-col :span="8"><el-form-item label="研究生指导学时"><el-input-number v-model="form.teaching_workload.grad_guidance_hours" :min="0" :controls="false" style="width:100%" /></el-form-item></el-col>
                <el-col :span="8"><el-form-item label="研究生补贴"><el-input-number v-model="form.teaching_workload.grad_subsidy" :min="0" :controls="false" style="width:100%" /></el-form-item></el-col>
              </el-row>
              <el-row :gutter="20">
                <el-col :span="8"><el-form-item label="教学法活动参加次数"><el-input-number v-model="form.teaching_workload.teaching_activity_count" :min="0" :controls="false" style="width:100%" /></el-form-item></el-col>
                <el-col :span="8"><el-form-item label="无故不参加次数"><el-input-number v-model="form.teaching_workload.teaching_activity_absent" :min="0" :controls="false" style="width:100%" /></el-form-item></el-col>
              </el-row>
            </el-form>
          </div>
          <div class="sub-module-box">
            <div class="sub-module-header">
              <div style="display:flex;align-items:center;gap:8px">
                <el-button type="primary" text circle size="small" :icon="Plus" @click="addTeachingProject" />
                <span class="sub-module-title">2.2 教学质量工程项目积分</span>
              </div>
            </div>
            <el-table :data="form.teaching_projects" size="small" class="data-table" empty-text="暂无数据">
              <el-table-column label="项目类型" width="180"><template #default="{ row }"><el-select v-model="row.type_id" placeholder="选择" size="small"><el-option v-for="s in standards.teaching_research" :key="s.id" :label="s.name" :value="s.id" /></el-select></template></el-table-column>
              <el-table-column label="年度" width="130"><template #default="{ row }"><el-input v-model="row.year" size="small" /></template></el-table-column>
              <el-table-column label="项目名称" width="260"><template #default="{ row }"><el-input v-model="row.name" size="small" /></template></el-table-column>
              <el-table-column label="负责人" width="100"><template #default="{ row }"><el-input v-model="row.leader" size="small" /></template></el-table-column>
              <el-table-column label="个人积分" width="100"><template #default="{ row }"><el-input-number v-model="row.personal_score" :min="0" :controls="false" size="small" style="width:100%" /></template></el-table-column>
              <el-table-column label="" width="60" align="center"><template #default="{ $index }"><el-button link type="danger" :icon="Delete" @click="removeRow(form.teaching_projects, $index)" /></template></el-table-column>
            </el-table>
          </div>
          <div class="sub-module-box">
            <div class="sub-module-header">
              <div style="display:flex;align-items:center;gap:8px">
                <el-button type="primary" text circle size="small" :icon="Plus" @click="addTeachingAward" />
                <span class="sub-module-title">2.3 教学获奖积分</span>
              </div>
            </div>
            <el-table :data="form.teaching_awards" size="small" class="data-table" empty-text="暂无数据">
              <el-table-column label="奖励等级" width="180"><template #default="{ row }"><el-select v-model="row.level_id" placeholder="选择" size="small"><el-option v-for="s in standards.teaching_research" :key="s.id" :label="s.name" :value="s.id" /></el-select></template></el-table-column>
              <el-table-column label="获奖年月" width="100"><template #default="{ row }"><el-input v-model="row.date" placeholder="2025-06" size="small" /></template></el-table-column>
              <el-table-column label="获奖项目名称" width="260"><template #default="{ row }"><el-input v-model="row.name" size="small" /></template></el-table-column>
              <el-table-column label="授奖单位" width="180"><template #default="{ row }"><el-input v-model="row.org" size="small" /></template></el-table-column>
              <el-table-column label="个人积分" width="100"><template #default="{ row }"><el-input-number v-model="row.personal_score" :min="0" :controls="false" size="small" style="width:100%" /></template></el-table-column>
              <el-table-column label="" width="60" align="center"><template #default="{ $index }"><el-button link type="danger" :icon="Delete" @click="removeRow(form.teaching_awards, $index)" /></template></el-table-column>
            </el-table>
          </div>
        </div>

        <!-- 科研工作 -->
        <div v-if="currentModule === 'research'" class="module-forms">
          <div class="sub-module-box">
            <div class="sub-module-header">
              <div style="display:flex;align-items:center;gap:8px">
                <el-button type="primary" text circle size="small" :icon="Plus" @click="addResearchProject" />
                <span class="sub-module-title">3.1 纵向项目</span>
              </div>
            </div>
            <el-table :data="form.research_projects" size="small" class="data-table" empty-text="暂无数据">
              <el-table-column label="项目级别" width="220"><template #default="{ row }"><el-select v-model="row.level_id" placeholder="选择" size="small"><el-option v-for="s in standards.research" :key="s.id" :label="s.name" :value="s.id" /></el-select></template></el-table-column>
              <el-table-column label="项目名称" width="260"><template #default="{ row }"><el-input v-model="row.name" size="small" /></template></el-table-column>
              <el-table-column label="负责人" width="100"><template #default="{ row }"><el-input v-model="row.leader" size="small" /></template></el-table-column>
              <el-table-column label="个人积分" width="100"><template #default="{ row }"><el-input-number v-model="row.personal_score" :min="0" :controls="false" size="small" style="width:100%" /></template></el-table-column>
              <el-table-column label="" width="60" align="center"><template #default="{ $index }"><el-button link type="danger" :icon="Delete" @click="removeRow(form.research_projects, $index)" /></template></el-table-column>
            </el-table>
          </div>
          <div class="sub-module-box">
            <div class="sub-module-header">
              <div style="display:flex;align-items:center;gap:8px">
                <el-button type="primary" text circle size="small" :icon="Plus" @click="addResearchFunding" />
                <span class="sub-module-title">3.2 横向项目（到款经费）</span>
              </div>
            </div>
            <el-table :data="form.research_funding" size="small" class="data-table" empty-text="暂无数据">
              <el-table-column label="项目名称" width="260"><template #default="{ row }"><el-input v-model="row.name" size="small" /></template></el-table-column>
              <el-table-column label="到款经费（万元）" width="140"><template #default="{ row }"><el-input-number v-model="row.amount" :min="0" :controls="false" size="small" style="width:100%" /></template></el-table-column>
              <el-table-column label="个人到款（万元）" width="140"><template #default="{ row }"><el-input-number v-model="row.personal_amount" :min="0" :controls="false" size="small" style="width:100%" /></template></el-table-column>
              <el-table-column label="积分" width="80" align="center"><template #default="{ row }"><span class="auto-score">{{ (row.personal_amount * 3).toFixed(2) }}</span></template></el-table-column>
              <el-table-column label="" width="60" align="center"><template #default="{ $index }"><el-button link type="danger" :icon="Delete" @click="removeRow(form.research_funding, $index)" /></template></el-table-column>
            </el-table>
          </div>
          <div class="sub-module-box">
            <div class="sub-module-header">
              <div style="display:flex;align-items:center;gap:8px">
                <el-button type="primary" text circle size="small" :icon="Plus" @click="addPatent" />
                <span class="sub-module-title">3.3 专利</span>
              </div>
            </div>
            <el-table :data="form.patents" size="small" class="data-table" empty-text="暂无数据">
              <el-table-column label="专利号" width="120"><template #default="{ row }"><el-input v-model="row.patent_number" size="small" /></template></el-table-column>
              <el-table-column label="发明名称" width="180"><template #default="{ row }"><el-input v-model="row.invention_name" size="small" /></template></el-table-column>
              <el-table-column label="专利类型" width="180"><template #default="{ row }"><el-select v-model="row.type_id" placeholder="选择" size="small"><el-option v-for="s in standards.research" :key="s.id" :label="s.name" :value="s.id" /></el-select></template></el-table-column>
              <el-table-column label="授权公告日" width="110"><template #default="{ row }"><el-input v-model="row.authorization_date" placeholder="2025-06" size="small" /></template></el-table-column>
              <el-table-column label="个人积分" width="100"><template #default="{ row }"><el-input-number v-model="row.personal_score" :min="0" :controls="false" size="small" style="width:100%" /></template></el-table-column>
              <el-table-column label="" width="60" align="center"><template #default="{ $index }"><el-button link type="danger" :icon="Delete" @click="removeRow(form.patents, $index)" /></template></el-table-column>
            </el-table>
          </div>
          <div class="sub-module-box">
            <div class="sub-module-header">
              <div style="display:flex;align-items:center;gap:8px">
                <el-button type="primary" text circle size="small" :icon="Plus" @click="addPublication" />
                <span class="sub-module-title">3.4 出版著作、教材</span>
              </div>
            </div>
            <el-table :data="form.publications" size="small" class="data-table" empty-text="暂无数据">
              <el-table-column label="书名" width="180"><template #default="{ row }"><el-input v-model="row.name" size="small" /></template></el-table-column>
              <el-table-column label="出版时间" width="110"><template #default="{ row }"><el-input v-model="row.publish_date" placeholder="2025-06" size="small" /></template></el-table-column>
              <el-table-column label="出版社类型" width="120"><template #default="{ row }"><el-select v-model="row.publisher_type" placeholder="选择" size="small"><el-option label="A类出版社" value="A" /><el-option label="B类出版社" value="B" /><el-option label="C类出版社" value="C" /></el-select></template></el-table-column>
              <el-table-column label="第一主编姓名" width="110"><template #default="{ row }"><el-input v-model="row.first_editor" size="small" /></template></el-table-column>
              <el-table-column label="个人积分" width="100"><template #default="{ row }"><el-input-number v-model="row.personal_score" :min="0" :controls="false" size="small" style="width:100%" /></template></el-table-column>
              <el-table-column label="" width="60" align="center"><template #default="{ $index }"><el-button link type="danger" :icon="Delete" @click="removeRow(form.publications, $index)" /></template></el-table-column>
            </el-table>
          </div>
          <div class="sub-module-box">
            <div class="sub-module-header">
              <div style="display:flex;align-items:center;gap:8px">
                <el-button type="primary" text circle size="small" :icon="Plus" @click="addPaper" />
                <span class="sub-module-title">3.5 核心期刊论文</span>
              </div>
            </div>
            <el-table :data="form.papers" size="small" class="data-table" empty-text="暂无数据">
              <el-table-column label="论文题目" width="180"><template #default="{ row }"><el-input v-model="row.title" size="small" /></template></el-table-column>
              <el-table-column label="期刊名称" width="150"><template #default="{ row }"><el-input v-model="row.journal" size="small" /></template></el-table-column>
              <el-table-column label="卷（期）" width="90"><template #default="{ row }"><el-input v-model="row.volume_issue" placeholder="Vol.1(2)" size="small" /></template></el-table-column>
              <el-table-column label="发表时间" width="100"><template #default="{ row }"><el-input v-model="row.date" placeholder="2025-06" size="small" /></template></el-table-column>
              <el-table-column label="论文等级" width="220"><template #default="{ row }"><el-select v-model="row.level_id" placeholder="选择" size="small"><el-option v-for="s in standards.research" :key="s.id" :label="s.name" :value="s.id" /></el-select></template></el-table-column>
              <el-table-column label="" width="60" align="center"><template #default="{ $index }"><el-button link type="danger" :icon="Delete" @click="removeRow(form.papers, $index)" /></template></el-table-column>
            </el-table>
          </div>
          <div class="sub-module-box">
            <div class="sub-module-header">
              <div style="display:flex;align-items:center;gap:8px">
                <el-button type="primary" text circle size="small" :icon="Plus" @click="addResearchAward" />
                <span class="sub-module-title">3.6 科研获奖积分</span>
              </div>
            </div>
            <el-table :data="form.research_awards" size="small" class="data-table" empty-text="暂无数据">
              <el-table-column label="获奖项目名称" width="180"><template #default="{ row }"><el-input v-model="row.name" size="small" /></template></el-table-column>
              <el-table-column label="奖励名称" width="140"><template #default="{ row }"><el-input v-model="row.award_name" size="small" /></template></el-table-column>
              <el-table-column label="获奖年月" width="100"><template #default="{ row }"><el-input v-model="row.award_date" placeholder="2025-06" size="small" /></template></el-table-column>
              <el-table-column label="授奖单位" width="140"><template #default="{ row }"><el-input v-model="row.org" size="small" /></template></el-table-column>
              <el-table-column label="获奖级别" width="180"><template #default="{ row }"><el-select v-model="row.level_id" placeholder="选择" size="small"><el-option v-for="s in standards.research" :key="s.id" :label="s.name" :value="s.id" /></el-select></template></el-table-column>
              <el-table-column label="单位排名" width="90"><template #default="{ row }"><el-input v-model="row.unit_rank" placeholder="第1" size="small" /></template></el-table-column>
              <el-table-column label="个人积分" width="100"><template #default="{ row }"><el-input-number v-model="row.personal_score" :min="0" :controls="false" size="small" style="width:100%" /></template></el-table-column>
              <el-table-column label="" width="60" align="center"><template #default="{ $index }"><el-button link type="danger" :icon="Delete" @click="removeRow(form.research_awards, $index)" /></template></el-table-column>
            </el-table>
          </div>
        </div>

        <!-- 指导学生竞赛 -->
        <div v-if="currentModule === 'competition'" class="module-forms">
          <div class="sub-module-box">
            <div class="sub-module-header">
              <div style="display:flex;align-items:center;gap:8px">
                <el-button type="primary" text circle size="small" :icon="Plus" @click="addCompetition" />
                <span class="sub-module-title">竞赛获奖记录</span>
              </div>
            </div>
            <el-table :data="form.competitions" size="small" class="data-table" empty-text="暂无数据">
              <el-table-column label="项目类别" width="100"><template #default="{ row }"><el-select v-model="row.category" placeholder="选择" size="small"><el-option label="一类竞赛" value="一类" /><el-option label="二类竞赛" value="二类" /></el-select></template></el-table-column>
              <el-table-column label="获奖等级" width="180"><template #default="{ row }"><el-select v-model="row.level_id" placeholder="选择" size="small"><el-option v-for="s in filteredCompetition(row.category)" :key="s.id" :label="s.name" :value="s.id" /></el-select></template></el-table-column>
              <el-table-column label="竞赛项目名称" width="260"><template #default="{ row }"><el-input v-model="row.name" size="small" /></template></el-table-column>
              <el-table-column label="指导教师总数" width="130"><template #default="{ row }"><el-input-number v-model="row.total_teachers" :min="1" :controls="false" size="small" style="width:100%" /></template></el-table-column>
              <el-table-column label="本人排名" width="130"><template #default="{ row }"><el-input-number v-model="row.rank" :min="1" :controls="false" size="small" style="width:100%" /></template></el-table-column>
              <el-table-column label="个人积分" width="100"><template #default="{ row }"><el-input-number v-model="row.personal_score" :min="0" :controls="false" size="small" style="width:100%" /></template></el-table-column>
              <el-table-column label="" width="60" align="center"><template #default="{ $index }"><el-button link type="danger" :icon="Delete" @click="removeRow(form.competitions, $index)" /></template></el-table-column>
            </el-table>
          </div>
        </div>

        <!-- 学科建设 -->
        <div v-if="currentModule === 'platform'" class="module-forms">
          <div class="sub-module-box">
            <div class="sub-module-header">
              <div style="display:flex;align-items:center;gap:8px">
                <el-button type="primary" text circle size="small" :icon="Plus" @click="addDiscipline" />
                <span class="sub-module-title">5.1 学科及科研平台建设</span>
              </div>
            </div>
            <el-table :data="form.discipline_platform" size="small" class="data-table" empty-text="暂无数据">
              <el-table-column label="项目类型" width="220"><template #default="{ row }"><el-select v-model="row.type_id" placeholder="选择" size="small"><el-option v-for="s in standards.research" :key="s.id" :label="s.name" :value="s.id" /></el-select></template></el-table-column>
              <el-table-column label="年度" width="130"><template #default="{ row }"><el-input v-model="row.year" size="small" /></template></el-table-column>
              <el-table-column label="项目名称" width="260"><template #default="{ row }"><el-input v-model="row.name" size="small" /></template></el-table-column>
              <el-table-column label="负责人" width="100"><template #default="{ row }"><el-input v-model="row.leader" size="small" /></template></el-table-column>
              <el-table-column label="个人积分" width="100"><template #default="{ row }"><el-input-number v-model="row.personal_score" :min="0" :controls="false" size="small" style="width:100%" /></template></el-table-column>
              <el-table-column label="" width="60" align="center"><template #default="{ $index }"><el-button link type="danger" :icon="Delete" @click="removeRow(form.discipline_platform, $index)" /></template></el-table-column>
            </el-table>
          </div>
          <div class="sub-module-box">
            <div class="sub-module-header">
              <div style="display:flex;align-items:center;gap:8px">
                <el-button type="primary" text circle size="small" :icon="Plus" @click="addTeachingPlatform" />
                <span class="sub-module-title">5.2 教学质量体系及教学实验平台建设</span>
              </div>
            </div>
            <el-table :data="form.teaching_platform" size="small" class="data-table" empty-text="暂无数据">
              <el-table-column label="项目类型" width="220"><template #default="{ row }"><el-select v-model="row.type_id" placeholder="选择" size="small"><el-option v-for="s in standards.teaching_research" :key="s.id" :label="s.name" :value="s.id" /></el-select></template></el-table-column>
              <el-table-column label="年度" width="130"><template #default="{ row }"><el-input v-model="row.year" size="small" /></template></el-table-column>
              <el-table-column label="项目名称" width="260"><template #default="{ row }"><el-input v-model="row.name" size="small" /></template></el-table-column>
              <el-table-column label="负责人" width="100"><template #default="{ row }"><el-input v-model="row.leader" size="small" /></template></el-table-column>
              <el-table-column label="个人积分" width="100"><template #default="{ row }"><el-input-number v-model="row.personal_score" :min="0" :controls="false" size="small" style="width:100%" /></template></el-table-column>
              <el-table-column label="" width="60" align="center"><template #default="{ $index }"><el-button link type="danger" :icon="Delete" @click="removeRow(form.teaching_platform, $index)" /></template></el-table-column>
            </el-table>
          </div>
        </div>

        <!-- 社会公益 -->
        <div v-if="currentModule === 'public_service'" class="module-forms">
          <div class="sub-module-box">
            <div class="sub-module-header">
              <div style="display:flex;align-items:center;gap:8px">
                <el-button type="primary" text circle size="small" :icon="Plus" @click="addPublicService" />
                <span class="sub-module-title">6.1 学院公共服务/一般活动</span>
              </div>
            </div>
            <el-table :data="form.public_services" size="small" class="data-table" empty-text="暂无数据">
              <el-table-column label="活动名称" width="250"><template #default="{ row }"><el-select v-model="row.activity_id" placeholder="选择" size="small"><el-option v-for="s in standards.public_affairs" :key="s.id" :label="s.name" :value="s.id" /></el-select></template></el-table-column>
              <el-table-column label="活动细节" width="180"><template #default="{ row }"><el-input v-model="row.detail" size="small" /></template></el-table-column>
              <el-table-column label="起止时间" width="130"><template #default="{ row }"><el-input v-model="row.start_end_date" placeholder="2025.01-2025.12" size="small" /></template></el-table-column>
              <el-table-column label="数量（次）" width="100"><template #default="{ row }"><el-input-number v-model="row.count" :min="0" :max="46" :controls="false" size="small" style="width:100%" /></template></el-table-column>
              <el-table-column label="" width="60" align="center"><template #default="{ $index }"><el-button link type="danger" :icon="Delete" @click="removeRow(form.public_services, $index)" /></template></el-table-column>
            </el-table>
          </div>
          <div class="sub-module-box">
            <div class="sub-module-header">
              <div style="display:flex;align-items:center;gap:8px">
                <el-button type="primary" text circle size="small" :icon="Plus" @click="addMentorRole" />
                <span class="sub-module-title">6.2 导师、班主任和兼职辅导员</span>
              </div>
            </div>
            <el-table :data="form.mentor_roles" size="small" class="data-table" empty-text="暂无数据">
              <el-table-column label="岗位名称" width="220"><template #default="{ row }"><el-select v-model="row.role_id" placeholder="选择" size="small"><el-option v-for="s in standards.public_affairs" :key="s.id" :label="s.name" :value="s.id" /></el-select></template></el-table-column>
              <el-table-column label="岗位细节" width="150"><template #default="{ row }"><el-input v-model="row.role_detail" size="small" /></template></el-table-column>
              <el-table-column label="任职开始" width="100"><template #default="{ row }"><el-input v-model="row.start_date" placeholder="2025-01" size="small" /></template></el-table-column>
              <el-table-column label="任职结束" width="100"><template #default="{ row }"><el-input v-model="row.end_date" placeholder="2025-12" size="small" /></template></el-table-column>
              <el-table-column label="任职月数" width="100"><template #default="{ row }"><el-input-number v-model="row.months" :min="0" :max="46" :controls="false" size="small" style="width:100%" /></template></el-table-column>
              <el-table-column label="" width="60" align="center"><template #default="{ $index }"><el-button link type="danger" :icon="Delete" @click="removeRow(form.mentor_roles, $index)" /></template></el-table-column>
            </el-table>
          </div>
          <div class="sub-module-box">
            <div class="sub-module-header">
              <span class="sub-module-title">6.3 项目申报未获准</span>
              <el-tag type="warning" effect="dark" size="small">全年累计最高30分</el-tag>
              <el-button type="primary" size="small" plain :icon="Plus" @click="addProjectApp">添加</el-button>
            </div>
            <el-table :data="form.project_applications" size="small" class="data-table" empty-text="暂无数据">
              <el-table-column label="项目类别" width="250"><template #default="{ row }"><el-select v-model="row.type_id" placeholder="选择" size="small"><el-option v-for="s in standards.public_affairs" :key="s.id" :label="s.name" :value="s.id" /></el-select></template></el-table-column>
              <el-table-column label="申报项目名称" width="260"><template #default="{ row }"><el-input v-model="row.name" size="small" /></template></el-table-column>
              <el-table-column label="" width="60" align="center"><template #default="{ $index }"><el-button link type="danger" :icon="Delete" @click="removeRow(form.project_applications, $index)" /></template></el-table-column>
            </el-table>
            <div class="limit-hint">当前该模块积分：{{ scores.projectAppScore.toFixed(2) }}（已计算30分上限）</div>
          </div>
          <div class="sub-module-box">
            <div class="sub-module-header">
              <div style="display:flex;align-items:center;gap:8px">
                <el-button type="primary" text circle size="small" :icon="Plus" @click="addAcademicReport" />
                <span class="sub-module-title">6.4 学术报告情况</span>
              </div>
            </div>
            <el-table :data="form.academic_reports" size="small" class="data-table" empty-text="暂无数据">
              <el-table-column label="报告名称" width="200"><template #default="{ row }"><el-input v-model="row.name" size="small" /></template></el-table-column>
              <el-table-column label="听报告对象" width="140"><template #default="{ row }"><el-input v-model="row.audience" size="small" /></template></el-table-column>
              <el-table-column label="做报告时间" width="110"><template #default="{ row }"><el-input v-model="row.report_date" placeholder="2025-06" size="small" /></template></el-table-column>
              <el-table-column label="报告类型" width="180"><template #default="{ row }"><el-select v-model="row.type_id" placeholder="选择" size="small"><el-option v-for="s in standards.public_affairs" :key="s.id" :label="s.name" :value="s.id" /></el-select></template></el-table-column>
              <el-table-column label="" width="60" align="center"><template #default="{ $index }"><el-button link type="danger" :icon="Delete" @click="removeRow(form.academic_reports, $index)" /></template></el-table-column>
            </el-table>
          </div>
          <div class="sub-module-box">
            <div class="sub-module-header">
              <span class="sub-module-title">6.5 学会兼职情况</span>
              <el-tag type="info" effect="dark" size="small">多个兼职只计最高分</el-tag>
              <el-button type="primary" size="small" plain :icon="Plus" @click="addSocietyRole">添加</el-button>
            </div>
            <el-table :data="form.society_roles" size="small" class="data-table" empty-text="暂无数据">
              <el-table-column label="学会名称" width="180"><template #default="{ row }"><el-input v-model="row.name" size="small" /></template></el-table-column>
              <el-table-column label="任职岗位" width="140"><template #default="{ row }"><el-input v-model="row.position" size="small" /></template></el-table-column>
              <el-table-column label="任职级别" width="180"><template #default="{ row }"><el-select v-model="row.level_id" placeholder="选择" size="small"><el-option v-for="s in standards.public_affairs" :key="s.id" :label="s.name" :value="s.id" /></el-select></template></el-table-column>
              <el-table-column label="任职起止时间" width="140"><template #default="{ row }"><el-input v-model="row.start_end_date" placeholder="2025.01-2025.12" size="small" /></template></el-table-column>
              <el-table-column label="任职月数" width="100"><template #default="{ row }"><el-input-number v-model="row.months" :min="0" :max="46" :controls="false" size="small" style="width:100%" /></template></el-table-column>
              <el-table-column label="" width="60" align="center"><template #default="{ $index }"><el-button link type="danger" :icon="Delete" @click="removeRow(form.society_roles, $index)" /></template></el-table-column>
            </el-table>
          </div>
        </div>

        <!-- 自定义模块 -->
        <div v-for="cm in customModules" :key="cm.key" v-show="currentModule === cm.key" class="module-forms">
          <div v-for="(sub, sIdx) in cm.children" :key="sub.id" class="sub-module-box">
            <div class="sub-module-header">
              <div style="display:flex;align-items:center;gap:8px">
                <el-button type="primary" text circle size="small" :icon="Plus" @click="addCustomRow(cm.key, Number(sIdx))" />
                <span class="sub-module-title">{{ sub.label }}</span>
              </div>
            </div>
            <el-table :data="form.custom[cm.key + '_' + Number(sIdx)] || []" size="small" class="data-table" empty-text="暂无数据">
              <el-table-column label="项目名称" min-width="200"><template #default="{ row }"><el-input v-model="row.name" size="small" /></template></el-table-column>
              <el-table-column label="积分" width="120"><template #default="{ row }"><el-input-number v-model="row.score" :min="0" :controls="false" size="small" style="width:100%" /></template></el-table-column>
              <el-table-column label="" width="60" align="center"><template #default="{ $index }"><el-button link type="danger" :icon="Delete" @click="removeCustomRow(cm.key, Number(sIdx), $index)" /></template></el-table-column>
            </el-table>
          </div>
        </div>
      </div>

      <!-- 自动保存，无需手动保存当前模块 -->
    </div>

    <!-- ====== 右上角操作栏 ====== -->
    <div class="action-bar">
      <el-button class="btn-draft" :icon="DocumentChecked" @click="saveDraft">保存</el-button>
      <el-button class="btn-submit" :icon="Position" @click="submitApp">提交申请</el-button>
      <el-tag v-if="appStatus" :type="statusTagType" effect="dark" round>{{ statusText }}</el-tag>
      <el-tag v-else type="info" effect="plain" round>未保存</el-tag>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, computed, ref, onMounted, markRaw, watch } from 'vue'
import { useUserStore } from '../../stores/user'
import { getStandards, getMyApplication, saveApplication, submitApplication, getFieldConfigs } from '../../api/mock'
import { computeScores } from '../../utils/calculator'
import { CURRENT_EVALUATION_YEAR, getStatusTagType, getStatusText } from '../../constants/evaluation'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Reading, Collection, Trophy, OfficeBuilding, Service, User,
  DocumentChecked, Position, Plus, Delete
} from '@element-plus/icons-vue'

const ModuleIcons = {
  Reading: markRaw(Reading),
  Collection: markRaw(Collection),
  Trophy: markRaw(Trophy),
  OfficeBuilding: markRaw(OfficeBuilding),
  Service: markRaw(Service),
}

const userStore = useUserStore()
const userInfo = computed(() => userStore.userInfo || {})

const standards = reactive<any>({
  public_affairs: [],
  research: [],
  teaching: [],
  teaching_research: [],
  competition: [],
  job_requirements: []
})

const fieldConfigs = ref<any[]>([])

onMounted(async () => {
  const res = await getStandards()
  Object.assign(standards, res)

  const configs = await getFieldConfigs()
  fieldConfigs.value = configs
  // 如果当前模块被隐藏，切换到第一个可见模块
  const visibleKeys = modules.value.map((m: any) => m.key)
  if (visibleKeys.length > 0 && !visibleKeys.includes(currentModule.value)) {
    currentModule.value = visibleKeys[0]
  }

  const editing = localStorage.getItem('editing_application')
  if (editing) {
    try {
      const app = JSON.parse(editing)
      if (app.raw_data) Object.assign(form, app.raw_data)
      if (app.computed) appStatus.value = app.status
      if (app.id) currentAppId.value = app.id
      localStorage.removeItem('editing_application')
      ElMessage.info('已加载历史数据，修改后可重新提交')
      return
    } catch {}
  }

  const existing = await getMyApplication(userInfo.value.id, CURRENT_EVALUATION_YEAR)
  if (existing && existing.raw_data) {
    Object.assign(form, existing.raw_data)
    appStatus.value = existing.status
    currentAppId.value = existing.id
  }
})

const appStatus = ref('')
const currentModule = ref('teaching')
const currentAppId = ref<string | undefined>(undefined)

// 自动保存防抖定时器
let autoSaveTimer: any

const builtinModules = [
  { key: 'teaching', label: '教学工作积分', scoreKey: 'teachingScore', icon: ModuleIcons.Reading, bg: '#e6f2f4', color: '#06495A' },
  { key: 'research', label: '科研工作积分', scoreKey: 'researchScore', icon: ModuleIcons.Collection, bg: '#e8f4f5', color: '#139094' },
  { key: 'competition', label: '指导学生竞赛', scoreKey: 'competitionScore', icon: ModuleIcons.Trophy, bg: '#e6f2f4', color: '#1D6693' },
  { key: 'platform', label: '学科建设积分', scoreKey: 'platformScore', icon: ModuleIcons.OfficeBuilding, bg: '#e8f4f5', color: '#06495A' },
  { key: 'public_service', label: '社会公益积分', scoreKey: 'publicServiceScore', icon: ModuleIcons.Service, bg: '#e6f2f4', color: '#139094' },
]

const modules = computed(() => {
  const visibleModules: any[] = []
  builtinModules.forEach(bm => {
    const cfg = fieldConfigs.value.find((c: any) => c.moduleKey === bm.key)
    if (!cfg) { visibleModules.push(bm); return }
    const hasVisible = (cfg.children || []).some((sub: any) =>
      (sub.children || []).some((f: any) => f.type !== '隐藏')
    )
    if (hasVisible) visibleModules.push(bm)
  })
  fieldConfigs.value.forEach((cfg: any) => {
    if (cfg.moduleKey === 'profile') return
    if (!cfg.moduleKey || !builtinModules.find(bm => bm.key === cfg.moduleKey)) {
      const hasVisible = (cfg.children || []).some((sub: any) =>
        (sub.children || []).some((f: any) => f.type !== '隐藏')
      )
      if (hasVisible) {
        visibleModules.push({
          key: cfg.id,
          label: cfg.label,
          scoreKey: 'custom_' + cfg.id,
          icon: ModuleIcons.Reading,
          bg: '#e6f2f4',
          color: '#139094',
          isCustom: true,
          children: cfg.children || []
        })
      }
    }
  })
  return visibleModules
})

const form = reactive({
  profile: { effective_work_months: 12, training_months: 0, engineering_practice_months: 0, domestic_visit_months: 0, abroad_visit_months: 0, prev_total_score: 0 },
  teaching_workload: { undergrad_teaching_hours: 0, undergrad_guidance_hours: 0, undergrad_subsidy: 0, grad_teaching_hours: 0, grad_guidance_hours: 0, grad_subsidy: 0, teaching_activity_count: 0, teaching_activity_absent: 0 },
  teaching_projects: [] as any[],
  teaching_awards: [] as any[],
  research_projects: [] as any[],
  research_funding: [] as any[],
  patents: [] as any[],
  publications: [] as any[],
  papers: [] as any[],
  research_awards: [] as any[],
  competitions: [] as any[],
  discipline_platform: [] as any[],
  teaching_platform: [] as any[],
  public_services: [] as any[],
  mentor_roles: [] as any[],
  project_applications: [] as any[],
  academic_reports: [] as any[],
  society_roles: [] as any[],
  custom: {} as Record<string, any[]>
})

const effectiveWorkMonths = computed(() => {
  const m = 12
    - (form.profile.engineering_practice_months || 0)
    - (form.profile.domestic_visit_months || 0)
    - (form.profile.abroad_visit_months || 0)
    - (form.profile.training_months || 0)
  return Math.max(1, m)
})

const customModules = computed(() => {
  return modules.value.filter((m: any) => m.isCustom)
})

const scores = computed(() => computeScores(form as any, standards, userInfo.value.job_level || 'C3'))

// 监听表单变化，自动保存草稿
watch(() => JSON.parse(JSON.stringify(form)), () => {
  clearTimeout(autoSaveTimer)
  autoSaveTimer = setTimeout(() => {
    autoSaveDraft()
  }, 1500)
}, { deep: true })

async function autoSaveDraft() {
  // 非草稿状态不自动保存，避免覆盖提交/审核后的状态
  if (appStatus.value && appStatus.value !== 'draft') return
  const id = currentAppId.value || Date.now().toString()
  const payload = { id, user_id: userInfo.value.id, year: CURRENT_EVALUATION_YEAR, status: 'draft', raw_data: JSON.parse(JSON.stringify(form)), computed: JSON.parse(JSON.stringify(scores.value)) }
  const res = await saveApplication(payload)
  if (!currentAppId.value) currentAppId.value = res.data?.id || id
  appStatus.value = 'draft'
}

const statusText = computed(() => getStatusText(appStatus.value))
const statusTagType = computed(() => getStatusTagType(appStatus.value))

function removeRow(arr: any[], idx: number) { arr.splice(idx, 1) }
function addTeachingProject() { form.teaching_projects.push({ type_id: null, year: '', name: '', leader: '', personal_score: 0 }) }
function addTeachingAward() { form.teaching_awards.push({ level_id: null, name: '', date: '', org: '', personal_score: 0 }) }
function addResearchProject() { form.research_projects.push({ level_id: null, name: '', leader: '', personal_score: 0 }) }
function addResearchFunding() { form.research_funding.push({ name: '', amount: 0, personal_amount: 0 }) }
function addPatent() { form.patents.push({ patent_number: '', invention_name: '', type_id: null, authorization_date: '', personal_score: 0 }) }
function addPublication() { form.publications.push({ name: '', publish_date: '', publisher_type: 'A', first_editor: '', personal_score: 0 }) }
function addPaper() { form.papers.push({ title: '', journal: '', volume_issue: '', date: '', level_id: null }) }
function addResearchAward() { form.research_awards.push({ name: '', award_name: '', award_date: '', org: '', level_id: null, unit_rank: '', personal_score: 0 }) }
function addCompetition() { form.competitions.push({ category: '一类', level_id: null, name: '', total_teachers: 1, rank: 1, personal_score: 0 }) }
function addDiscipline() { form.discipline_platform.push({ type_id: null, year: '', name: '', leader: '', personal_score: 0 }) }
function addTeachingPlatform() { form.teaching_platform.push({ type_id: null, year: '', name: '', leader: '', personal_score: 0 }) }
function addPublicService() { form.public_services.push({ activity_id: null, detail: '', start_end_date: '', count: 1 }) }
function addMentorRole() { form.mentor_roles.push({ role_id: null, role_detail: '', start_date: '', end_date: '', months: 12 }) }
function addProjectApp() { form.project_applications.push({ type_id: null, name: '' }) }
function addAcademicReport() { form.academic_reports.push({ name: '', audience: '', report_date: '', type_id: null }) }
function addSocietyRole() { form.society_roles.push({ name: '', position: '', level_id: null, start_end_date: '', months: 12 }) }

function addCustomRow(moduleKey: string, subIdx: number) {
  const key = moduleKey + '_' + subIdx
  if (!form.custom[key]) form.custom[key] = []
  form.custom[key].push({ name: '', score: 0 })
}
function removeCustomRow(moduleKey: string, subIdx: number, idx: number) {
  const key = moduleKey + '_' + subIdx
  if (form.custom[key]) form.custom[key].splice(idx, 1)
}

function filteredCompetition(category: string) {
  if (!standards.competition) return []
  return standards.competition.filter((c: any) => c.category === category)
}

async function saveDraft() {
  const id = currentAppId.value || Date.now().toString()
  const payload = { id, user_id: userInfo.value.id, year: CURRENT_EVALUATION_YEAR, status: 'draft', raw_data: JSON.parse(JSON.stringify(form)), computed: JSON.parse(JSON.stringify(scores.value)) }
  await saveApplication(payload)
  if (!currentAppId.value) currentAppId.value = id
  appStatus.value = 'draft'
  ElMessage.success('已保存')
}

async function submitApp() {
  await ElMessageBox.confirm('提交后申请表将进入审核流程，是否确认？', '提示', { type: 'warning' })
  // 清除自动保存定时器，防止提交后被自动保存覆盖状态
  clearTimeout(autoSaveTimer)
  const id = currentAppId.value || Date.now().toString()
  const payload = { id, user_id: userInfo.value.id, year: CURRENT_EVALUATION_YEAR, status: 'pending', raw_data: JSON.parse(JSON.stringify(form)), computed: JSON.parse(JSON.stringify(scores.value)) }
  const res = await saveApplication(payload)
  const savedId = res.data?.id || id
  if (!currentAppId.value) currentAppId.value = savedId
  await submitApplication(savedId)
  appStatus.value = 'pending'
  ElMessage.success('申请已提交')
}
</script>

<style scoped>
.application-page { padding-bottom: 40px; }

/* 整个填报区一个大白色卡片 */
.main-card {
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 2px 12px rgba(6,73,90,0.06);
  overflow: hidden;
  margin-bottom: 16px;
}

/* ====== 个人信息区域 ====== */
.profile-section {
  padding: 20px 24px;
  display: flex;
  gap: 28px;
  border-bottom: 1px solid #f0f2f4;
}
.profile-left { flex: 1; }
.profile-right {
  width: 180px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  justify-content: center;
  border-left: 1px solid #f0f2f4;
  padding-left: 24px;
}
.section-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 16px;
}
.section-avatar {
  background: linear-gradient(135deg, #06495A, #139094);
}
.section-title {
  font-size: 16px;
  font-weight: 700;
  color: #1f2937;
}
.profile-form :deep(.el-form-item__label) {
  color: #4b5563;
  font-size: 13px;
}
.profile-form :deep(.el-input__wrapper),
.profile-form :deep(.el-input-number .el-input__wrapper) {
  border-radius: 8px;
  max-width: 240px;
}
.profile-form :deep(.el-form-item__content) {
  justify-content: flex-start;
}
.profile-form :deep(.el-input__inner) {
  height: 36px;
}
.profile-form :deep(.el-input-number .el-input__inner) {
  height: 36px;
}

.summary-card {
  text-align: center;
  padding: 14px 10px;
  background: #f8fbfc;
  border-radius: 12px;
}
.summary-label {
  font-size: 12px;
  color: #8fa3ad;
  margin-bottom: 6px;
}
.summary-value {
  font-size: 26px;
  font-weight: 700;
}

/* ====== 模块导航 ====== */
.module-nav {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 0;
  padding: 10px;
  border-bottom: 1px solid #f0f2f4;
  background: #fafcfd;
}
.nav-card {
  border-radius: 10px;
  padding: 12px 14px;
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  transition: all 0.2s ease;
  border: none;
  margin: 0 4px;
}
.nav-card:hover {
  background: #f0f6f8;
}
.nav-card.active {
  background: #e6f2f4;
}
.nav-icon {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.nav-info { flex: 1; }
.nav-label {
  font-size: 12px;
  color: #8fa3ad;
  margin-bottom: 2px;
  display: flex;
  align-items: center;
  gap: 6px;
}
.nav-score {
  font-size: 18px;
  font-weight: 700;
}

/* ====== 模块填报面板 ====== */
.module-panel {
  padding: 20px 24px;
  background: #fff;
}
.module-forms {
  animation: fadeIn 0.25s ease;
}
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: translateY(0); }
}

/* 子模块 */
.sub-module-box {
  margin-bottom: 28px;
}
.sub-module-box:last-child { margin-bottom: 0; }
.sub-module-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  padding-bottom: 10px;
  border-bottom: 1px solid #f0f2f4;
}
.sub-module-title {
  font-size: 14px;
  font-weight: 600;
  color: #1f2937;
}
.limit-hint {
  margin-top: 10px;
  color: #f56c6c;
  font-size: 13px;
  font-weight: 500;
}

/* 表格现代化 */
.data-table {
  border: 1px solid #edf2f7;
  border-radius: 10px;
  overflow: hidden;
  --el-table-border-color: #edf2f7;
}
.data-table :deep(.el-table__inner-wrapper::before) { display: none; }
.data-table :deep(th.el-table__cell) {
  background: #f8fafb !important;
  font-weight: 600;
  color: #4b5563;
  font-size: 12px;
  padding: 8px 10px !important;
  border-bottom: 1px solid #edf2f7 !important;
}
.data-table :deep(td.el-table__cell) {
  padding: 6px 10px !important;
  border-bottom: 1px solid #f3f5f8 !important;
  vertical-align: middle;
}
.data-table :deep(tr:hover > td.el-table__cell) { background: #f8fafb !important; }
.data-table :deep(.el-table__empty-block) { padding: 28px 0; }
.data-table :deep(.el-table__empty-text) {
  color: #c0c4cc;
  font-size: 13px;
}
.auto-score { color: #139094; font-weight: 600; font-size: 13px; }

/* 模块表单输入框 */
.module-forms :deep(.el-input__wrapper),
.module-forms :deep(.el-input-number .el-input__wrapper) {
  max-width: 240px;
  border-radius: 8px;
}
.module-forms :deep(.el-form-item__content) {
  justify-content: flex-start;
}
.module-forms :deep(.el-input__inner) {
  height: 36px;
}
.module-forms :deep(.el-input-number .el-input__inner) {
  height: 36px;
}

/* 表格内元素 - 强制占满 */
.data-table :deep(.el-select),
.data-table :deep(.el-select .el-input),
.data-table :deep(.el-select .el-input__wrapper),
.data-table :deep(.el-input),
.data-table :deep(.el-input__wrapper),
.data-table :deep(.el-input-number),
.data-table :deep(.el-input-number .el-input__wrapper) {
  width: 100% !important;
}
.data-table :deep(.el-input__wrapper),
.data-table :deep(.el-select .el-input__wrapper) {
  padding: 0 6px;
  border-radius: 6px;
}
.data-table :deep(.el-input__inner) {
  height: 32px;
  font-size: 13px;
}
.data-table :deep(.el-input-number .el-input__inner) {
  height: 32px;
}
.data-table :deep(.el-select .el-input__inner) {
  height: 32px;
}

/* 添加按钮（标题左侧加号） */
.sub-module-header :deep(.el-button.is-circle) {
  width: 24px;
  height: 24px;
  padding: 0;
  font-size: 14px;
  border: 1px dashed #139094;
  color: #139094;
  background: transparent;
}
.sub-module-header :deep(.el-button.is-circle:hover) {
  background: #e6f2f4;
  border-color: #06495A;
  color: #06495A;
}

/* 删除文字链接 */
.data-table :deep(.el-button.el-button--link) {
  color: #9ca3af;
  font-size: 12px;
  padding: 2px 4px;
}
.data-table :deep(.el-button.el-button--link:hover) {
  color: #ef4444;
}

/* ====== 右上角操作栏 ====== */
.action-bar {
  position: fixed;
  top: 64px;
  right: 24px;
  z-index: 100;
  display: flex;
  align-items: center;
  gap: 10px;
  background: #fff;
  padding: 10px 16px;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(6,73,90,0.08);
}

.btn-draft {
  background: linear-gradient(135deg, #1D6693, #139094);
  border: none;
  color: #fff;
  font-weight: 600;
  border-radius: 8px;
  padding: 8px 18px;
}
.btn-draft:hover {
  background: linear-gradient(135deg, #164e6e, #0d7275);
  color: #fff;
}
.btn-submit {
  background: linear-gradient(135deg, #06495A, #0a7a7e);
  border: none;
  color: #fff;
  font-weight: 600;
  border-radius: 8px;
  padding: 8px 18px;
}
.btn-submit:hover {
  background: linear-gradient(135deg, #043542, #085e61);
  color: #fff;
}
</style>
