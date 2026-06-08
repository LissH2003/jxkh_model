<template>
  <div class="application-page" :class="{ 'is-readonly': isReadOnly }">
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
                <el-form-item label="历史核算参考值"><el-input-number v-model="form.profile.prev_total_score" :min="0" :controls="false" style="width:100%" /></el-form-item>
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
            <div class="summary-label">总工作量</div>
            <div class="summary-value" style="color:#06495A">{{ scores.totalScore.toFixed(2) }}</div>
          </div>
          <div class="summary-card">
            <div class="summary-label">折算后教学科研</div>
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
              <span class="sub-module-title">2.1 教学工作量</span>
              <el-tag type="info" effect="plain" size="small">小计 {{ scores.teachingWorkloadScore.toFixed(2) }}</el-tag>
            </div>
            <el-form label-width="180px">
              <el-row :gutter="20">
                <el-col :span="8"><el-form-item label="本科生授课工作量"><el-input-number v-model="form.teaching_workload.undergrad_teaching_hours" :min="0" :controls="false" disabled style="width:100%" /></el-form-item></el-col>
                <el-col :span="8"><el-form-item label="本科生指导学时"><el-input-number v-model="form.teaching_workload.undergrad_guidance_hours" :min="0" :controls="false" style="width:100%" /></el-form-item></el-col>
              </el-row>
              <el-row :gutter="20">
                <el-col :span="8"><el-form-item label="研究生授课学时"><el-input-number v-model="form.teaching_workload.grad_teaching_hours" :min="0" :controls="false" style="width:100%" /></el-form-item></el-col>
                <el-col :span="8"><el-form-item label="研究生指导学时"><el-input-number v-model="form.teaching_workload.grad_guidance_hours" :min="0" :controls="false" style="width:100%" /></el-form-item></el-col>
              </el-row>
              <el-row :gutter="20">
                <el-col :span="8"><el-form-item label="教学法活动参加次数"><el-input-number v-model="form.teaching_workload.teaching_activity_count" :min="0" :controls="false" style="width:100%" /></el-form-item></el-col>
                <el-col :span="8"><el-form-item label="无故不参加次数"><el-input-number v-model="form.teaching_workload.teaching_activity_absent" :min="0" :controls="false" style="width:100%" /></el-form-item></el-col>
              </el-row>
            </el-form>
            <div class="source-panel">
              <div class="source-head">
                <div>
                  <div class="source-title">本科生授课数据源</div>
                  <div class="source-sub">来自管理员端“教学数据管理”，按工号/姓名自动关联，最终工作量参与教学工作量汇总。</div>
                </div>
                <div class="source-total">{{ undergradTeachingSummary.total.toFixed(2) }}</div>
              </div>
              <el-table :data="undergradTeachingSummary.records" size="small" class="source-table" empty-text="暂无关联授课数据">
                <el-table-column prop="semester" label="学期" width="110" />
                <el-table-column prop="course_name" label="课程" min-width="180" />
                <el-table-column prop="student_count" label="人数" width="70" align="center" />
                <el-table-column prop="lecture_hours" label="讲授" width="70" align="center" />
                <el-table-column prop="experiment_hours" label="实验" width="70" align="center" />
                <el-table-column label="最终工作量" width="100" align="right">
                  <template #default="{ row }">{{ formatResult(row.final_workload) }}</template>
                </el-table-column>
                <el-table-column label="状态" width="90" align="center">
                  <template #default="{ row }">
                    <el-tag size="small" :type="row.status === 'adjusted' ? 'primary' : row.status === 'confirmed' ? 'success' : 'warning'" effect="light">
                      {{ row.status === 'adjusted' ? '已修订' : row.status === 'confirmed' ? '已确认' : '待核对' }}
                    </el-tag>
                  </template>
                </el-table-column>
              </el-table>
            </div>
          </div>
          <div class="sub-module-box">
            <div class="sub-module-header">
              <div style="display:flex;align-items:center;gap:8px">
                <el-button type="primary" text circle size="small" :icon="Plus" @click="addTeachingProject" />
                <span class="sub-module-title">2.2 教学质量工程项目</span>
              </div>
            </div>
            <el-table :data="form.teaching_projects" size="small" class="data-table" empty-text="暂无数据">
              <el-table-column label="项目类型" width="180"><template #default="{ row }"><el-select v-model="row.type_id" placeholder="选择" size="small"><el-option v-for="s in standards.teaching_research" :key="s.id" :label="s.name" :value="s.id" /></el-select></template></el-table-column>
              <el-table-column label="年度" width="130"><template #default="{ row }"><el-input v-model="row.year" size="small" /></template></el-table-column>
              <el-table-column label="项目名称" width="260"><template #default="{ row }"><el-input v-model="row.name" size="small" /></template></el-table-column>
              <el-table-column label="负责人" width="100"><template #default="{ row }"><el-input v-model="row.leader" size="small" /></template></el-table-column>
              <el-table-column label="核算结果" width="100" align="center"><template #default="{ row }"><span class="readonly-result">{{ formatResult(row.personal_score) }}</span></template></el-table-column>
              <el-table-column label="佐证材料" width="110" align="center"><template #default="{ row }"><el-button link type="primary" size="small" :icon="Upload" @click="openEvidence(row)">{{ evidenceText(row) }}</el-button></template></el-table-column>
              <el-table-column label="" width="60" align="center"><template #default="{ $index }"><el-button link type="danger" :icon="Delete" @click="removeRow(form.teaching_projects, $index)" /></template></el-table-column>
            </el-table>
          </div>
          <div class="sub-module-box">
            <div class="sub-module-header">
              <div style="display:flex;align-items:center;gap:8px">
                <el-button type="primary" text circle size="small" :icon="Plus" @click="addTeachingAward" />
                <span class="sub-module-title">2.3 教学成果与获奖</span>
              </div>
            </div>
            <el-table :data="form.teaching_awards" size="small" class="data-table" empty-text="暂无数据">
              <el-table-column label="奖励等级" width="180"><template #default="{ row }"><el-select v-model="row.level_id" placeholder="选择" size="small"><el-option v-for="s in standards.teaching_research" :key="s.id" :label="s.name" :value="s.id" /></el-select></template></el-table-column>
              <el-table-column label="获奖年月" width="100"><template #default="{ row }"><el-input v-model="row.date" placeholder="2025-06" size="small" /></template></el-table-column>
              <el-table-column label="获奖项目名称" width="260"><template #default="{ row }"><el-input v-model="row.name" size="small" /></template></el-table-column>
              <el-table-column label="授奖单位" width="180"><template #default="{ row }"><el-input v-model="row.org" size="small" /></template></el-table-column>
              <el-table-column label="核算结果" width="100" align="center"><template #default="{ row }"><span class="readonly-result">{{ formatResult(row.personal_score) }}</span></template></el-table-column>
              <el-table-column label="佐证材料" width="110" align="center"><template #default="{ row }"><el-button link type="primary" size="small" :icon="Upload" @click="openEvidence(row)">{{ evidenceText(row) }}</el-button></template></el-table-column>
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
              <el-table-column label="核算结果" width="100" align="center"><template #default="{ row }"><span class="readonly-result">{{ formatResult(row.personal_score) }}</span></template></el-table-column>
              <el-table-column label="佐证材料" width="110" align="center"><template #default="{ row }"><el-button link type="primary" size="small" :icon="Upload" @click="openEvidence(row)">{{ evidenceText(row) }}</el-button></template></el-table-column>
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
              <el-table-column label="核算结果" width="80" align="center"><template #default="{ row }"><span class="auto-score">{{ (row.personal_amount * 3).toFixed(2) }}</span></template></el-table-column>
              <el-table-column label="佐证材料" width="110" align="center"><template #default="{ row }"><el-button link type="primary" size="small" :icon="Upload" @click="openEvidence(row)">{{ evidenceText(row) }}</el-button></template></el-table-column>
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
              <el-table-column label="核算结果" width="100" align="center"><template #default="{ row }"><span class="readonly-result">{{ formatResult(row.personal_score) }}</span></template></el-table-column>
              <el-table-column label="佐证材料" width="110" align="center"><template #default="{ row }"><el-button link type="primary" size="small" :icon="Upload" @click="openEvidence(row)">{{ evidenceText(row) }}</el-button></template></el-table-column>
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
              <el-table-column label="核算结果" width="100" align="center"><template #default="{ row }"><span class="readonly-result">{{ formatResult(row.personal_score) }}</span></template></el-table-column>
              <el-table-column label="佐证材料" width="110" align="center"><template #default="{ row }"><el-button link type="primary" size="small" :icon="Upload" @click="openEvidence(row)">{{ evidenceText(row) }}</el-button></template></el-table-column>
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
              <el-table-column label="佐证材料" width="110" align="center"><template #default="{ row }"><el-button link type="primary" size="small" :icon="Upload" @click="openEvidence(row)">{{ evidenceText(row) }}</el-button></template></el-table-column>
              <el-table-column label="" width="60" align="center"><template #default="{ $index }"><el-button link type="danger" :icon="Delete" @click="removeRow(form.papers, $index)" /></template></el-table-column>
            </el-table>
          </div>
          <div class="sub-module-box">
            <div class="sub-module-header">
              <div style="display:flex;align-items:center;gap:8px">
                <el-button type="primary" text circle size="small" :icon="Plus" @click="addResearchAward" />
                <span class="sub-module-title">3.6 科研获奖</span>
              </div>
            </div>
            <el-table :data="form.research_awards" size="small" class="data-table" empty-text="暂无数据">
              <el-table-column label="获奖项目名称" width="180"><template #default="{ row }"><el-input v-model="row.name" size="small" /></template></el-table-column>
              <el-table-column label="奖励名称" width="140"><template #default="{ row }"><el-input v-model="row.award_name" size="small" /></template></el-table-column>
              <el-table-column label="获奖年月" width="100"><template #default="{ row }"><el-input v-model="row.award_date" placeholder="2025-06" size="small" /></template></el-table-column>
              <el-table-column label="授奖单位" width="140"><template #default="{ row }"><el-input v-model="row.org" size="small" /></template></el-table-column>
              <el-table-column label="获奖级别" width="180"><template #default="{ row }"><el-select v-model="row.level_id" placeholder="选择" size="small"><el-option v-for="s in standards.research" :key="s.id" :label="s.name" :value="s.id" /></el-select></template></el-table-column>
              <el-table-column label="单位排名" width="90"><template #default="{ row }"><el-input v-model="row.unit_rank" placeholder="第1" size="small" /></template></el-table-column>
              <el-table-column label="核算结果" width="100" align="center"><template #default="{ row }"><span class="readonly-result">{{ formatResult(row.personal_score) }}</span></template></el-table-column>
              <el-table-column label="佐证材料" width="110" align="center"><template #default="{ row }"><el-button link type="primary" size="small" :icon="Upload" @click="openEvidence(row)">{{ evidenceText(row) }}</el-button></template></el-table-column>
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
              <el-table-column label="核算结果" width="100" align="center"><template #default="{ row }"><span class="readonly-result">{{ formatResult(row.personal_score) }}</span></template></el-table-column>
              <el-table-column label="佐证材料" width="110" align="center"><template #default="{ row }"><el-button link type="primary" size="small" :icon="Upload" @click="openEvidence(row)">{{ evidenceText(row) }}</el-button></template></el-table-column>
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
              <el-table-column label="核算结果" width="100" align="center"><template #default="{ row }"><span class="readonly-result">{{ formatResult(row.personal_score) }}</span></template></el-table-column>
              <el-table-column label="佐证材料" width="110" align="center"><template #default="{ row }"><el-button link type="primary" size="small" :icon="Upload" @click="openEvidence(row)">{{ evidenceText(row) }}</el-button></template></el-table-column>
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
              <el-table-column label="核算结果" width="100" align="center"><template #default="{ row }"><span class="readonly-result">{{ formatResult(row.personal_score) }}</span></template></el-table-column>
              <el-table-column label="佐证材料" width="110" align="center"><template #default="{ row }"><el-button link type="primary" size="small" :icon="Upload" @click="openEvidence(row)">{{ evidenceText(row) }}</el-button></template></el-table-column>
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
              <el-table-column label="佐证材料" width="110" align="center"><template #default="{ row }"><el-button link type="primary" size="small" :icon="Upload" @click="openEvidence(row)">{{ evidenceText(row) }}</el-button></template></el-table-column>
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
              <el-table-column label="佐证材料" width="110" align="center"><template #default="{ row }"><el-button link type="primary" size="small" :icon="Upload" @click="openEvidence(row)">{{ evidenceText(row) }}</el-button></template></el-table-column>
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
              <el-table-column label="佐证材料" width="110" align="center"><template #default="{ row }"><el-button link type="primary" size="small" :icon="Upload" @click="openEvidence(row)">{{ evidenceText(row) }}</el-button></template></el-table-column>
              <el-table-column label="" width="60" align="center"><template #default="{ $index }"><el-button link type="danger" :icon="Delete" @click="removeRow(form.project_applications, $index)" /></template></el-table-column>
            </el-table>
            <div class="limit-hint">当前模块核算值：{{ scores.projectAppScore.toFixed(2) }}（已计算上限）</div>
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
              <el-table-column label="佐证材料" width="110" align="center"><template #default="{ row }"><el-button link type="primary" size="small" :icon="Upload" @click="openEvidence(row)">{{ evidenceText(row) }}</el-button></template></el-table-column>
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
              <el-table-column label="佐证材料" width="110" align="center"><template #default="{ row }"><el-button link type="primary" size="small" :icon="Upload" @click="openEvidence(row)">{{ evidenceText(row) }}</el-button></template></el-table-column>
              <el-table-column label="" width="60" align="center"><template #default="{ $index }"><el-button link type="danger" :icon="Delete" @click="removeRow(form.society_roles, $index)" /></template></el-table-column>
            </el-table>
          </div>
        </div>

      </div>

      <!-- 自动保存，无需手动保存当前模块 -->
    </div>

    <el-dialog v-model="evidenceDialogVisible" title="佐证材料" width="560px" destroy-on-close>
      <div class="evidence-dialog">
        <el-upload
          v-if="!isReadOnly"
          drag
          multiple
          :show-file-list="false"
          :http-request="uploadEvidence"
          class="evidence-uploader"
        >
          <el-icon class="el-icon--upload"><Upload /></el-icon>
          <div class="el-upload__text">拖拽文件到这里，或点击上传</div>
        </el-upload>

        <div class="evidence-list" v-if="currentEvidenceFiles.length">
          <div v-for="file in currentEvidenceFiles" :key="file.id || file.file_path" class="evidence-item">
            <div class="evidence-name">{{ file.file_name }}</div>
            <div class="evidence-meta">{{ formatFileSize(file.file_size) }}</div>
            <el-button link type="primary" size="small" @click="previewEvidence(file)">查看/下载</el-button>
            <el-button v-if="!isReadOnly" link type="danger" size="small" @click="removeEvidence(file)">移除</el-button>
          </div>
        </div>
        <el-empty v-else description="暂无佐证材料" :image-size="80" />
      </div>
    </el-dialog>

    <!-- ====== 右上角操作栏 ====== -->
    <div class="action-bar">
      <el-button v-if="!isReadOnly" class="btn-draft" :icon="DocumentChecked" @click="saveDraft">保存</el-button>
      <el-button v-if="!isReadOnly" class="btn-submit" :icon="Position" @click="submitApp">提交申请</el-button>
      <el-tag v-if="appStatus" :type="statusTagType" effect="dark" round>{{ statusText }}</el-tag>
      <el-tag v-else type="info" effect="plain" round>未保存</el-tag>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, computed, ref, onMounted, markRaw, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useUserStore } from '../../stores/user'
import { getStandards, getMyApplication, saveApplication, submitApplication, getFieldConfigs, uploadEvidenceFile, deleteEvidenceFile, createEvidenceFileUrl, getTeacherUndergraduateTeachingSummary } from '../../api'
import { computeScores } from '../../utils/calculator'
import { CURRENT_EVALUATION_YEAR, getStatusTagType, getStatusText } from '../../constants/evaluation'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Reading, Collection, Trophy, OfficeBuilding, Service, User,
  DocumentChecked, Position, Plus, Delete, Upload
} from '@element-plus/icons-vue'

const ModuleIcons = {
  Reading: markRaw(Reading),
  Collection: markRaw(Collection),
  Trophy: markRaw(Trophy),
  OfficeBuilding: markRaw(OfficeBuilding),
  Service: markRaw(Service),
}

const route = useRoute()
const userStore = useUserStore()
const userInfo = computed(() => userStore.userInfo || {})
const activeYear = computed(() => {
  const year = Number(route.query.year || CURRENT_EVALUATION_YEAR)
  return Number.isFinite(year) && year > 0 ? year : CURRENT_EVALUATION_YEAR
})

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
      await loadUndergraduateTeachingSummary()
      localStorage.removeItem('editing_application')
      ElMessage.info('已加载历史数据，修改后可重新提交')
      return
    } catch {}
  }

  const existing = await getMyApplication(userInfo.value.id, activeYear.value)
  if (existing && existing.raw_data) {
    Object.assign(form, existing.raw_data)
    appStatus.value = existing.status
    currentAppId.value = existing.id
  }
  await loadUndergraduateTeachingSummary()
})

const appStatus = ref('')
const currentModule = ref('teaching')
const currentAppId = ref<string | undefined>(undefined)
const evidenceDialogVisible = ref(false)
const currentEvidenceRow = ref<any>(null)
const uploadingEvidence = ref(false)
const undergradTeachingSummary = reactive({
  records: [] as any[],
  total: 0,
  count: 0,
  pendingCount: 0,
  adjustedCount: 0
})

const currentEvidenceFiles = computed(() => {
  const files = currentEvidenceRow.value?.evidence_files
  return Array.isArray(files) ? files : []
})

async function loadUndergraduateTeachingSummary() {
  const summary = await getTeacherUndergraduateTeachingSummary({
    userId: userInfo.value.id,
    workNo: userInfo.value.work_no,
    teacherName: userInfo.value.name,
    year: activeYear.value
  })
  undergradTeachingSummary.records = summary.records || []
  undergradTeachingSummary.total = Number(summary.total || 0)
  undergradTeachingSummary.count = Number(summary.count || 0)
  undergradTeachingSummary.pendingCount = Number(summary.pendingCount || 0)
  undergradTeachingSummary.adjustedCount = Number(summary.adjustedCount || 0)
  form.teaching_workload.undergrad_teaching_hours = undergradTeachingSummary.total
}

// 自动保存防抖定时器
let autoSaveTimer: any

const builtinModules = [
  { key: 'teaching', label: '教学工作量', scoreKey: 'teachingScore', icon: ModuleIcons.Reading, bg: '#e6f2f4', color: '#06495A' },
  { key: 'research', label: '科研工作量', scoreKey: 'researchScore', icon: ModuleIcons.Collection, bg: '#e8f4f5', color: '#139094' },
  { key: 'competition', label: '指导学生竞赛', scoreKey: 'competitionScore', icon: ModuleIcons.Trophy, bg: '#e6f2f4', color: '#1D6693' },
  { key: 'platform', label: '学科与平台建设', scoreKey: 'platformScore', icon: ModuleIcons.OfficeBuilding, bg: '#e8f4f5', color: '#06495A' },
  { key: 'public_service', label: '公共服务', scoreKey: 'publicServiceScore', icon: ModuleIcons.Service, bg: '#e6f2f4', color: '#139094' },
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
  const payload = { id, user_id: userInfo.value.id, year: activeYear.value, status: 'draft', raw_data: JSON.parse(JSON.stringify(form)), computed: JSON.parse(JSON.stringify(scores.value)) }
  const res = await saveApplication(payload)
  if (!currentAppId.value) currentAppId.value = res.data?.id || id
  appStatus.value = 'draft'
}

const statusText = computed(() => getStatusText(appStatus.value))
const statusTagType = computed(() => getStatusTagType(appStatus.value))
const editableStatuses = ['', 'draft', 'rejected']
const isReadOnly = computed(() => !editableStatuses.includes(appStatus.value))

function removeRow(arr: any[], idx: number) {
  if (isReadOnly.value) return
  arr.splice(idx, 1)
}
function baseWorkloadItem() {
  return {
    project_key: '',
    evidence_files: [] as any[]
  }
}

function addTeachingProject() { form.teaching_projects.push({ ...baseWorkloadItem(), type_id: null, year: '', name: '', leader: '', personal_score: 0 }) }
function addTeachingAward() { form.teaching_awards.push({ ...baseWorkloadItem(), level_id: null, name: '', date: '', org: '', personal_score: 0 }) }
function addResearchProject() { form.research_projects.push({ ...baseWorkloadItem(), level_id: null, name: '', leader: '', personal_score: 0 }) }
function addResearchFunding() { form.research_funding.push({ ...baseWorkloadItem(), name: '', amount: 0, personal_amount: 0 }) }
function addPatent() { form.patents.push({ ...baseWorkloadItem(), patent_number: '', invention_name: '', type_id: null, authorization_date: '', personal_score: 0 }) }
function addPublication() { form.publications.push({ ...baseWorkloadItem(), name: '', publish_date: '', publisher_type: 'A', first_editor: '', personal_score: 0 }) }
function addPaper() { form.papers.push({ ...baseWorkloadItem(), title: '', journal: '', volume_issue: '', date: '', level_id: null }) }
function addResearchAward() { form.research_awards.push({ ...baseWorkloadItem(), name: '', award_name: '', award_date: '', org: '', level_id: null, unit_rank: '', personal_score: 0 }) }
function addCompetition() { form.competitions.push({ ...baseWorkloadItem(), category: '一类', level_id: null, name: '', total_teachers: 1, rank: 1, personal_score: 0 }) }
function addDiscipline() { form.discipline_platform.push({ ...baseWorkloadItem(), type_id: null, year: '', name: '', leader: '', personal_score: 0 }) }
function addTeachingPlatform() { form.teaching_platform.push({ ...baseWorkloadItem(), type_id: null, year: '', name: '', leader: '', personal_score: 0 }) }
function addPublicService() { form.public_services.push({ ...baseWorkloadItem(), activity_id: null, detail: '', start_end_date: '', count: 1 }) }
function addMentorRole() { form.mentor_roles.push({ ...baseWorkloadItem(), role_id: null, role_detail: '', start_date: '', end_date: '', months: 12 }) }
function addProjectApp() { form.project_applications.push({ ...baseWorkloadItem(), type_id: null, name: '' }) }
function addAcademicReport() { form.academic_reports.push({ ...baseWorkloadItem(), name: '', audience: '', report_date: '', type_id: null }) }
function addSocietyRole() { form.society_roles.push({ ...baseWorkloadItem(), name: '', position: '', level_id: null, start_end_date: '', months: 12 }) }

function filteredCompetition(category: string) {
  if (!standards.competition) return []
  return standards.competition.filter((c: any) => c.category === category)
}

function formatResult(value: unknown) {
  const num = Number(value ?? 0)
  return Number.isFinite(num) ? num.toFixed(2) : '0.00'
}

function evidenceText(row: any) {
  const count = Array.isArray(row.evidence_files) ? row.evidence_files.length : 0
  return count > 0 ? `${count} 份` : '上传'
}

function openEvidence(row: any) {
  if (!Array.isArray(row.evidence_files)) row.evidence_files = []
  currentEvidenceRow.value = row
  evidenceDialogVisible.value = true
}

async function uploadEvidence(options: any) {
  if (isReadOnly.value) {
    options.onError?.(new Error('当前状态不可上传佐证材料'))
    return
  }
  if (!currentEvidenceRow.value) return
  const file = options.file as File
  uploadingEvidence.value = true
  try {
    const uploaded = await uploadEvidenceFile(file, {
      year: activeYear.value,
      userId: userInfo.value.id,
      applicationId: currentAppId.value
    })
    currentEvidenceRow.value.evidence_files.push(uploaded)
    ElMessage.success('佐证材料已上传')
    options.onSuccess?.(uploaded)
  } catch (error: any) {
    ElMessage.error(error.message || '上传失败')
    options.onError?.(error)
  } finally {
    uploadingEvidence.value = false
  }
}

async function removeEvidence(file: any) {
  if (isReadOnly.value) return
  if (!currentEvidenceRow.value?.evidence_files) return
  try {
    if (file.file_path) {
      await deleteEvidenceFile(file.file_path)
    }
    currentEvidenceRow.value.evidence_files = currentEvidenceRow.value.evidence_files.filter((item: any) =>
      (item.id || item.file_path) !== (file.id || file.file_path)
    )
    ElMessage.success('佐证材料已移除')
  } catch (error: any) {
    ElMessage.error(error.message || '移除失败')
  }
}

async function previewEvidence(file: any) {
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

function formatFileSize(size: number | undefined) {
  if (!size) return ''
  if (size < 1024) return `${size} B`
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`
  return `${(size / 1024 / 1024).toFixed(1)} MB`
}

async function saveDraft() {
  if (isReadOnly.value) {
    ElMessage.warning('当前申请已进入审核流程，不能继续编辑')
    return
  }
  const id = currentAppId.value || Date.now().toString()
  const payload = { id, user_id: userInfo.value.id, year: activeYear.value, status: 'draft', raw_data: JSON.parse(JSON.stringify(form)), computed: JSON.parse(JSON.stringify(scores.value)) }
  await saveApplication(payload)
  if (!currentAppId.value) currentAppId.value = id
  appStatus.value = 'draft'
  ElMessage.success('已保存')
}

async function submitApp() {
  if (isReadOnly.value) {
    ElMessage.warning('当前申请已进入审核流程，不能重复提交')
    return
  }
  const missingEvidenceCount = countRowsMissingEvidence()
  if (missingEvidenceCount > 0) {
    ElMessage.warning(`还有 ${missingEvidenceCount} 条记录未上传佐证材料，请补齐后再提交`)
    return
  }

  await ElMessageBox.confirm('提交后申请表将进入审核流程，是否确认？', '提示', { type: 'warning' })
  // 清除自动保存定时器，防止提交后被自动保存覆盖状态
  clearTimeout(autoSaveTimer)
  const id = currentAppId.value || Date.now().toString()
  const payload = { id, user_id: userInfo.value.id, year: activeYear.value, status: 'draft', raw_data: JSON.parse(JSON.stringify(form)), computed: JSON.parse(JSON.stringify(scores.value)) }
  const res = await saveApplication(payload)
  const savedId = res.data?.id || id
  if (!currentAppId.value) currentAppId.value = savedId
  await submitApplication(savedId)
  appStatus.value = 'submitted'
  ElMessage.success('申请已提交')
}

function countRowsMissingEvidence() {
  const groups = [
    form.teaching_projects,
    form.teaching_awards,
    form.research_projects,
    form.research_funding,
    form.patents,
    form.publications,
    form.papers,
    form.research_awards,
    form.competitions,
    form.discipline_platform,
    form.teaching_platform,
    form.public_services,
    form.mentor_roles,
    form.project_applications,
    form.academic_reports,
    form.society_roles
  ]

  return groups.flat().filter((row: any) => !Array.isArray(row.evidence_files) || row.evidence_files.length === 0).length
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
.readonly-result {
  display: inline-block;
  min-width: 56px;
  padding: 4px 8px;
  border-radius: 6px;
  background: #f4f7f9;
  color: #06495A;
  font-size: 12px;
  font-weight: 600;
  text-align: center;
}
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

.source-panel {
  margin-top: 14px;
  padding: 14px;
  border-radius: 10px;
  background: #f8fbfc;
  border: 1px solid #e3eef1;
}
.source-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 12px;
}
.source-title {
  font-size: 14px;
  font-weight: 700;
  color: #06495A;
}
.source-sub {
  margin-top: 3px;
  font-size: 12px;
  color: #8fa3ad;
}
.source-total {
  min-width: 110px;
  padding: 10px 14px;
  border-radius: 8px;
  background: #e6f2f4;
  color: #06495A;
  font-size: 22px;
  font-weight: 800;
  text-align: center;
}
.source-table {
  border: 1px solid #edf2f7;
  border-radius: 8px;
  overflow: hidden;
}
.source-table :deep(th.el-table__cell) {
  background: #fff !important;
  color: #6b7280;
  font-weight: 600;
  font-size: 12px;
}
.source-table :deep(td.el-table__cell) {
  padding: 6px 10px !important;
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

.application-page.is-readonly :deep(.el-input),
.application-page.is-readonly :deep(.el-input-number),
.application-page.is-readonly :deep(.el-select),
.application-page.is-readonly :deep(.el-input__wrapper),
.application-page.is-readonly :deep(.el-select .el-input__wrapper),
.application-page.is-readonly :deep(.el-input-number .el-input__wrapper) {
  pointer-events: none;
}

.application-page.is-readonly :deep(.el-input__wrapper),
.application-page.is-readonly :deep(.el-select .el-input__wrapper),
.application-page.is-readonly :deep(.el-input-number .el-input__wrapper) {
  background: #f5f7fa;
  box-shadow: 0 0 0 1px #e5e7eb inset;
}

.application-page.is-readonly :deep(.el-input__inner) {
  color: #6b7280;
  -webkit-text-fill-color: #6b7280;
}

.application-page.is-readonly .sub-module-header :deep(.el-button.is-circle),
.application-page.is-readonly .data-table :deep(.el-button.el-button--danger) {
  display: none;
}

.application-page.is-readonly .data-table :deep(.el-button.el-button--primary) {
  color: #139094;
}

.evidence-dialog {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.evidence-uploader :deep(.el-upload-dragger) {
  border-radius: 10px;
  background: #f8fbfc;
  border-color: #dbe8eb;
}

.evidence-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.evidence-item {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 72px auto auto;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border: 1px solid #e5edf0;
  border-radius: 8px;
  background: #f8fbfc;
}

.evidence-name {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: #06495A;
  font-size: 13px;
  font-weight: 600;
}

.evidence-meta {
  color: #8a98a5;
  font-size: 12px;
  text-align: right;
  white-space: nowrap;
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
