<template>
  <div class="application-page">
    <!-- 顶部积分卡片 -->
    <div class="score-board">
      <div class="score-card" style="border-top-color: #409eff;">
        <div class="score-icon" style="background:#ecf5ff;color:#409eff"><el-icon :size="22"><Reading /></el-icon></div>
        <div class="score-info">
          <div class="score-label">教学工作积分</div>
          <div class="score-value">{{ scores.teachingScore.toFixed(2) }}</div>
        </div>
      </div>
      <div class="score-card" style="border-top-color: #e6a23c;">
        <div class="score-icon" style="background:#fdf6ec;color:#e6a23c"><el-icon :size="22"><Collection /></el-icon></div>
        <div class="score-info">
          <div class="score-label">科研工作积分</div>
          <div class="score-value">{{ scores.researchScore.toFixed(2) }}</div>
        </div>
      </div>
      <div class="score-card" style="border-top-color: #67c23a;">
        <div class="score-icon" style="background:#f0f9eb;color:#67c23a"><el-icon :size="22"><Trophy /></el-icon></div>
        <div class="score-info">
          <div class="score-label">指导学生竞赛</div>
          <div class="score-value">{{ scores.competitionScore.toFixed(2) }}</div>
        </div>
      </div>
      <div class="score-card" style="border-top-color: #909399;">
        <div class="score-icon" style="background:#f4f4f5;color:#909399"><el-icon :size="22"><OfficeBuilding /></el-icon></div>
        <div class="score-info">
          <div class="score-label">学科建设积分</div>
          <div class="score-value">{{ scores.platformScore.toFixed(2) }}</div>
        </div>
      </div>
      <div class="score-card" style="border-top-color: #f56c6c;">
        <div class="score-icon" style="background:#fef0f0;color:#f56c6c"><el-icon :size="22"><Service /></el-icon></div>
        <div class="score-info">
          <div class="score-label">社会公益积分</div>
          <div class="score-value">{{ scores.publicServiceScore.toFixed(2) }}</div>
        </div>
      </div>
      <div class="score-card total" style="border-top-color: #1a5fb4;">
        <div class="score-icon" style="background:#1a5fb4;color:#fff"><el-icon :size="22"><StarFilled /></el-icon></div>
        <div class="score-info">
          <div class="score-label">总积分</div>
          <div class="score-value" style="color:#1a5fb4">{{ scores.totalScore.toFixed(2) }}</div>
        </div>
      </div>
      <div class="score-card" style="border-top-color: #606266;">
        <div class="score-icon" style="background:#f5f7fa;color:#606266"><el-icon :size="22"><DataLine /></el-icon></div>
        <div class="score-info">
          <div class="score-label">折算后教学研究</div>
          <div class="score-value">{{ scores.convertedResearch.toFixed(2) }}</div>
        </div>
      </div>
    </div>

    <!-- 操作栏 -->
    <div class="action-bar">
      <div class="action-left">
        <el-button type="primary" size="large" :icon="DocumentChecked" @click="saveDraft">保存草稿</el-button>
        <el-button type="success" size="large" :icon="Position" @click="submitApp">提交申请</el-button>
      </div>
      <div class="action-right">
        <el-tag v-if="appStatus" :type="statusTagType" size="large" effect="dark" round>{{ statusText }}</el-tag>
        <el-tag v-else type="info" size="large" effect="plain" round>未保存</el-tag>
      </div>
    </div>

    <!-- 六大模块 -->
    <div class="modules-container">
      <el-collapse v-model="activeNames">
        <!-- 模块一：个人概况 -->
        <el-collapse-item name="profile">
          <template #title>
            <div class="collapse-title">
              <el-icon :size="18" color="#409eff"><User /></el-icon>
              <span>一、个人概况</span>
            </div>
          </template>
          <div class="module-content">
            <el-form :model="form.profile" label-width="200px" class="module-form">
              <el-row :gutter="24">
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
              <el-row :gutter="24">
                <el-col :span="8">
                  <el-form-item label="上一聘期总积分"><el-input-number v-model="form.profile.prev_total_score" :min="0" controls-position="right" style="width:100%" /></el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item label="有效工作时间（月）"><el-input-number v-model="form.profile.effective_work_months" :min="1" :max="48" controls-position="right" style="width:100%" /></el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item label="入职培训时间（月）"><el-input-number v-model="form.profile.training_months" :min="0" controls-position="right" style="width:100%" /></el-form-item>
                </el-col>
              </el-row>
              <el-row :gutter="24">
                <el-col :span="8">
                  <el-form-item label="工程实践时间（月）"><el-input-number v-model="form.profile.engineering_practice_months" :min="0" controls-position="right" style="width:100%" /></el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item label="国内访学时间（月）"><el-input-number v-model="form.profile.domestic_visit_months" :min="0" controls-position="right" style="width:100%" /></el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item label="国外访学时间（月）"><el-input-number v-model="form.profile.abroad_visit_months" :min="0" controls-position="right" style="width:100%" /></el-form-item>
                </el-col>
              </el-row>
              <el-divider content-position="left">自动计算</el-divider>
              <el-row :gutter="24">
                <el-col :span="6"><el-form-item label="平均年积分"><el-input :model-value="scores.avgTotal" disabled /></el-form-item></el-col>
                <el-col :span="6"><el-form-item label="平均年教学积分"><el-input :model-value="scores.avgTeaching" disabled /></el-form-item></el-col>
                <el-col :span="6"><el-form-item label="平均年科研积分"><el-input :model-value="scores.avgResearch" disabled /></el-form-item></el-col>
                <el-col :span="6"><el-form-item label="平均创新竞赛积分"><el-input :model-value="scores.avgCompetition" disabled /></el-form-item></el-col>
              </el-row>
              <el-row :gutter="24">
                <el-col :span="8"><el-form-item label="平均平台建设积分"><el-input :model-value="scores.avgPlatform" disabled /></el-form-item></el-col>
                <el-col :span="8"><el-form-item label="平均公共事务积分"><el-input :model-value="scores.avgService" disabled /></el-form-item></el-col>
                <el-col :span="8"><el-form-item label="折算后教学研究"><el-input :model-value="scores.convertedResearch" disabled /></el-form-item></el-col>
              </el-row>
            </el-form>
          </div>
        </el-collapse-item>

        <!-- 模块二：教学工作积分 -->
        <el-collapse-item name="teaching">
          <template #title>
            <div class="collapse-title">
              <el-icon :size="18" color="#67c23a"><Reading /></el-icon>
              <span>二、教学工作积分</span>
              <el-tag type="success" size="small" effect="plain" style="margin-left:12px">{{ scores.teachingScore.toFixed(2) }}</el-tag>
            </div>
          </template>
          <div class="module-content">
            <div class="sub-module-box">
              <div class="sub-module-header">
                <span class="sub-module-title">2.1 教学工作量积分</span>
                <el-tag type="info" effect="plain">小计: {{ scores.teachingWorkloadScore.toFixed(2) }}</el-tag>
              </div>
              <el-form label-width="180px">
                <el-row :gutter="20">
                  <el-col :span="8">
                    <el-form-item label="本科生授课学时"><el-input-number v-model="form.teaching_workload.undergrad_teaching_hours" :min="0" controls-position="right" style="width:100%" /></el-form-item>
                  </el-col>
                  <el-col :span="8">
                    <el-form-item label="本科生指导学时"><el-input-number v-model="form.teaching_workload.undergrad_guidance_hours" :min="0" controls-position="right" style="width:100%" /></el-form-item>
                  </el-col>
                  <el-col :span="8">
                    <el-form-item label="本科生南校区补贴"><el-input-number v-model="form.teaching_workload.undergrad_subsidy" :min="0" controls-position="right" style="width:100%" /></el-form-item>
                  </el-col>
                </el-row>
                <el-row :gutter="20">
                  <el-col :span="8">
                    <el-form-item label="研究生授课学时"><el-input-number v-model="form.teaching_workload.grad_teaching_hours" :min="0" controls-position="right" style="width:100%" /></el-form-item>
                  </el-col>
                  <el-col :span="8">
                    <el-form-item label="研究生指导学时"><el-input-number v-model="form.teaching_workload.grad_guidance_hours" :min="0" controls-position="right" style="width:100%" /></el-form-item>
                  </el-col>
                  <el-col :span="8">
                    <el-form-item label="研究生补贴"><el-input-number v-model="form.teaching_workload.grad_subsidy" :min="0" controls-position="right" style="width:100%" /></el-form-item>
                  </el-col>
                </el-row>
                <el-row :gutter="20">
                  <el-col :span="8">
                    <el-form-item label="教学法活动参加次数"><el-input-number v-model="form.teaching_workload.teaching_activity_count" :min="0" controls-position="right" style="width:100%" /></el-form-item>
                  </el-col>
                  <el-col :span="8">
                    <el-form-item label="无故不参加次数"><el-input-number v-model="form.teaching_workload.teaching_activity_absent" :min="0" controls-position="right" style="width:100%" /></el-form-item>
                  </el-col>
                </el-row>
              </el-form>
            </div>

            <div class="sub-module-box">
              <div class="sub-module-header">
                <span class="sub-module-title">2.2 教学质量工程项目积分</span>
                <el-button type="primary" size="small" :icon="Plus" @click="addTeachingProject">添加项目</el-button>
              </div>
              <el-table :data="form.teaching_projects" border size="small" class="data-table">
                <el-table-column label="项目类型" width="200"><template #default="{ row }"><el-select v-model="row.type_id" placeholder="选择"><el-option v-for="s in standards.teaching_research" :key="s.id" :label="s.name" :value="s.id" /></el-select></template></el-table-column>
                <el-table-column label="年度" width="100"><template #default="{ row }"><el-input v-model="row.year" /></template></el-table-column>
                <el-table-column label="项目名称"><template #default="{ row }"><el-input v-model="row.name" /></template></el-table-column>
                <el-table-column label="负责人" width="120"><template #default="{ row }"><el-input v-model="row.leader" /></template></el-table-column>
                <el-table-column label="个人积分" width="120"><template #default="{ row }"><el-input-number v-model="row.personal_score" :min="0" controls-position="right" /></template></el-table-column>
                <el-table-column label="操作" width="70" align="center"><template #default="{ $index }"><el-button type="danger" size="small" circle :icon="Delete" @click="removeRow(form.teaching_projects, $index)" /></template></el-table-column>
              </el-table>
            </div>

            <div class="sub-module-box">
              <div class="sub-module-header">
                <span class="sub-module-title">2.3 教学获奖积分</span>
                <el-button type="primary" size="small" :icon="Plus" @click="addTeachingAward">添加获奖</el-button>
              </div>
              <el-table :data="form.teaching_awards" border size="small" class="data-table">
                <el-table-column label="奖励等级" width="200"><template #default="{ row }"><el-select v-model="row.level_id" placeholder="选择"><el-option v-for="s in standards.teaching_research" :key="s.id" :label="s.name" :value="s.id" /></el-select></template></el-table-column>
                <el-table-column label="获奖年月" width="120"><template #default="{ row }"><el-input v-model="row.date" placeholder="2025-06" /></template></el-table-column>
                <el-table-column label="获奖项目名称"><template #default="{ row }"><el-input v-model="row.name" /></template></el-table-column>
                <el-table-column label="授奖单位"><template #default="{ row }"><el-input v-model="row.org" /></template></el-table-column>
                <el-table-column label="个人积分" width="120"><template #default="{ row }"><el-input-number v-model="row.personal_score" :min="0" controls-position="right" /></template></el-table-column>
                <el-table-column label="操作" width="70" align="center"><template #default="{ $index }"><el-button type="danger" size="small" circle :icon="Delete" @click="removeRow(form.teaching_awards, $index)" /></template></el-table-column>
              </el-table>
            </div>
          </div>
        </el-collapse-item>

        <!-- 模块三：科研工作积分 -->
        <el-collapse-item name="research">
          <template #title>
            <div class="collapse-title">
              <el-icon :size="18" color="#e6a23c"><Collection /></el-icon>
              <span>三、科研工作积分</span>
              <el-tag type="warning" size="small" effect="plain" style="margin-left:12px">{{ scores.researchScore.toFixed(2) }}</el-tag>
            </div>
          </template>
          <div class="module-content">
            <div class="sub-module-box">
              <div class="sub-module-header"><span class="sub-module-title">3.1 纵向项目</span><el-button type="primary" size="small" :icon="Plus" @click="addResearchProject">添加</el-button></div>
              <el-table :data="form.research_projects" border size="small" class="data-table">
                <el-table-column label="项目级别" width="220"><template #default="{ row }"><el-select v-model="row.level_id" placeholder="选择"><el-option v-for="s in standards.research" :key="s.id" :label="s.name" :value="s.id" /></el-select></template></el-table-column>
                <el-table-column label="项目名称"><template #default="{ row }"><el-input v-model="row.name" /></template></el-table-column>
                <el-table-column label="负责人" width="120"><template #default="{ row }"><el-input v-model="row.leader" /></template></el-table-column>
                <el-table-column label="个人积分" width="120"><template #default="{ row }"><el-input-number v-model="row.personal_score" :min="0" controls-position="right" /></template></el-table-column>
                <el-table-column label="操作" width="70" align="center"><template #default="{ $index }"><el-button type="danger" size="small" circle :icon="Delete" @click="removeRow(form.research_projects, $index)" /></template></el-table-column>
              </el-table>
            </div>
            <div class="sub-module-box">
              <div class="sub-module-header"><span class="sub-module-title">3.2 横向项目（到款经费）</span><el-button type="primary" size="small" :icon="Plus" @click="addResearchFunding">添加</el-button></div>
              <el-table :data="form.research_funding" border size="small" class="data-table">
                <el-table-column label="项目名称"><template #default="{ row }"><el-input v-model="row.name" /></template></el-table-column>
                <el-table-column label="到款经费（万元）" width="150"><template #default="{ row }"><el-input-number v-model="row.amount" :min="0" controls-position="right" /></template></el-table-column>
                <el-table-column label="个人到款（万元）" width="150"><template #default="{ row }"><el-input-number v-model="row.personal_amount" :min="0" controls-position="right" /></template></el-table-column>
                <el-table-column label="积分" width="90" align="center"><template #default="{ row }"><span class="auto-score">{{ (row.personal_amount * 3).toFixed(2) }}</span></template></el-table-column>
                <el-table-column label="操作" width="70" align="center"><template #default="{ $index }"><el-button type="danger" size="small" circle :icon="Delete" @click="removeRow(form.research_funding, $index)" /></template></el-table-column>
              </el-table>
            </div>
            <div class="sub-module-box">
              <div class="sub-module-header"><span class="sub-module-title">3.3 专利</span><el-button type="primary" size="small" :icon="Plus" @click="addPatent">添加</el-button></div>
              <el-table :data="form.patents" border size="small" class="data-table">
                <el-table-column label="专利类型" width="200"><template #default="{ row }"><el-select v-model="row.type_id" placeholder="选择"><el-option v-for="s in standards.research" :key="s.id" :label="s.name" :value="s.id" /></el-select></template></el-table-column>
                <el-table-column label="专利信息"><template #default="{ row }"><el-input v-model="row.info" /></template></el-table-column>
                <el-table-column label="个人积分" width="120"><template #default="{ row }"><el-input-number v-model="row.personal_score" :min="0" controls-position="right" /></template></el-table-column>
                <el-table-column label="操作" width="70" align="center"><template #default="{ $index }"><el-button type="danger" size="small" circle :icon="Delete" @click="removeRow(form.patents, $index)" /></template></el-table-column>
              </el-table>
            </div>
            <div class="sub-module-box">
              <div class="sub-module-header"><span class="sub-module-title">3.4 出版著作、教材</span><el-button type="primary" size="small" :icon="Plus" @click="addPublication">添加</el-button></div>
              <el-table :data="form.publications" border size="small" class="data-table">
                <el-table-column label="出版社类型" width="150"><template #default="{ row }"><el-select v-model="row.publisher_type" placeholder="选择"><el-option label="A类出版社" value="A" /><el-option label="B类出版社" value="B" /><el-option label="C类出版社" value="C" /></el-select></template></el-table-column>
                <el-table-column label="书名"><template #default="{ row }"><el-input v-model="row.name" /></template></el-table-column>
                <el-table-column label="个人积分" width="120"><template #default="{ row }"><el-input-number v-model="row.personal_score" :min="0" controls-position="right" /></template></el-table-column>
                <el-table-column label="操作" width="70" align="center"><template #default="{ $index }"><el-button type="danger" size="small" circle :icon="Delete" @click="removeRow(form.publications, $index)" /></template></el-table-column>
              </el-table>
            </div>
            <div class="sub-module-box">
              <div class="sub-module-header"><span class="sub-module-title">3.5 核心期刊论文</span><el-button type="primary" size="small" :icon="Plus" @click="addPaper">添加</el-button></div>
              <el-table :data="form.papers" border size="small" class="data-table">
                <el-table-column label="论文等级" width="220"><template #default="{ row }"><el-select v-model="row.level_id" placeholder="选择"><el-option v-for="s in standards.research" :key="s.id" :label="s.name" :value="s.id" /></el-select></template></el-table-column>
                <el-table-column label="论文题目"><template #default="{ row }"><el-input v-model="row.title" /></template></el-table-column>
                <el-table-column label="期刊名称"><template #default="{ row }"><el-input v-model="row.journal" /></template></el-table-column>
                <el-table-column label="发表时间" width="120"><template #default="{ row }"><el-input v-model="row.date" placeholder="2025-06" /></template></el-table-column>
                <el-table-column label="操作" width="70" align="center"><template #default="{ $index }"><el-button type="danger" size="small" circle :icon="Delete" @click="removeRow(form.papers, $index)" /></template></el-table-column>
              </el-table>
            </div>
            <div class="sub-module-box">
              <div class="sub-module-header"><span class="sub-module-title">3.6 科研获奖积分</span><el-button type="primary" size="small" :icon="Plus" @click="addResearchAward">添加</el-button></div>
              <el-table :data="form.research_awards" border size="small" class="data-table">
                <el-table-column label="获奖级别" width="220"><template #default="{ row }"><el-select v-model="row.level_id" placeholder="选择"><el-option v-for="s in standards.research" :key="s.id" :label="s.name" :value="s.id" /></el-select></template></el-table-column>
                <el-table-column label="获奖项目名称"><template #default="{ row }"><el-input v-model="row.name" /></template></el-table-column>
                <el-table-column label="授奖单位"><template #default="{ row }"><el-input v-model="row.org" /></template></el-table-column>
                <el-table-column label="个人积分" width="120"><template #default="{ row }"><el-input-number v-model="row.personal_score" :min="0" controls-position="right" /></template></el-table-column>
                <el-table-column label="操作" width="70" align="center"><template #default="{ $index }"><el-button type="danger" size="small" circle :icon="Delete" @click="removeRow(form.research_awards, $index)" /></template></el-table-column>
              </el-table>
            </div>
          </div>
        </el-collapse-item>

        <!-- 模块四：指导学生竞赛 -->
        <el-collapse-item name="competition">
          <template #title>
            <div class="collapse-title">
              <el-icon :size="18" color="#f56c6c"><Trophy /></el-icon>
              <span>四、指导大学生创新竞赛获奖</span>
              <el-tag type="danger" size="small" effect="plain" style="margin-left:12px">{{ scores.competitionScore.toFixed(2) }}</el-tag>
            </div>
          </template>
          <div class="module-content">
            <div class="sub-module-box">
              <div class="sub-module-header"><span class="sub-module-title">竞赛获奖记录</span><el-button type="primary" size="small" :icon="Plus" @click="addCompetition">添加竞赛</el-button></div>
              <el-table :data="form.competitions" border size="small" class="data-table">
                <el-table-column label="项目类别" width="120"><template #default="{ row }"><el-select v-model="row.category" placeholder="选择"><el-option label="一类竞赛" value="一类" /><el-option label="二类竞赛" value="二类" /></el-select></template></el-table-column>
                <el-table-column label="获奖等级" width="200"><template #default="{ row }"><el-select v-model="row.level_id" placeholder="选择"><el-option v-for="s in filteredCompetition(row.category)" :key="s.id" :label="s.name" :value="s.id" /></el-select></template></el-table-column>
                <el-table-column label="竞赛项目名称"><template #default="{ row }"><el-input v-model="row.name" /></template></el-table-column>
                <el-table-column label="指导教师总数" width="100"><template #default="{ row }"><el-input-number v-model="row.total_teachers" :min="1" controls-position="right" /></template></el-table-column>
                <el-table-column label="本人排名" width="100"><template #default="{ row }"><el-input-number v-model="row.rank" :min="1" controls-position="right" /></template></el-table-column>
                <el-table-column label="个人积分" width="120"><template #default="{ row }"><el-input-number v-model="row.personal_score" :min="0" controls-position="right" /></template></el-table-column>
                <el-table-column label="操作" width="70" align="center"><template #default="{ $index }"><el-button type="danger" size="small" circle :icon="Delete" @click="removeRow(form.competitions, $index)" /></template></el-table-column>
              </el-table>
            </div>
          </div>
        </el-collapse-item>

        <!-- 模块五：学科建设 -->
        <el-collapse-item name="platform">
          <template #title>
            <div class="collapse-title">
              <el-icon :size="18" color="#43e97b"><OfficeBuilding /></el-icon>
              <span>五、参与学科、平台建设</span>
              <el-tag type="success" size="small" effect="plain" style="margin-left:12px">{{ scores.platformScore.toFixed(2) }}</el-tag>
            </div>
          </template>
          <div class="module-content">
            <div class="sub-module-box">
              <div class="sub-module-header"><span class="sub-module-title">5.1 学科及科研平台建设</span><el-button type="primary" size="small" :icon="Plus" @click="addDiscipline">添加</el-button></div>
              <el-table :data="form.discipline_platform" border size="small" class="data-table">
                <el-table-column label="项目类型" width="220"><template #default="{ row }"><el-select v-model="row.type_id" placeholder="选择"><el-option v-for="s in standards.research" :key="s.id" :label="s.name" :value="s.id" /></el-select></template></el-table-column>
                <el-table-column label="年度" width="100"><template #default="{ row }"><el-input v-model="row.year" /></template></el-table-column>
                <el-table-column label="项目名称"><template #default="{ row }"><el-input v-model="row.name" /></template></el-table-column>
                <el-table-column label="负责人" width="120"><template #default="{ row }"><el-input v-model="row.leader" /></template></el-table-column>
                <el-table-column label="个人积分" width="120"><template #default="{ row }"><el-input-number v-model="row.personal_score" :min="0" controls-position="right" /></template></el-table-column>
                <el-table-column label="操作" width="70" align="center"><template #default="{ $index }"><el-button type="danger" size="small" circle :icon="Delete" @click="removeRow(form.discipline_platform, $index)" /></template></el-table-column>
              </el-table>
            </div>
            <div class="sub-module-box">
              <div class="sub-module-header"><span class="sub-module-title">5.2 教学质量体系及教学实验平台建设</span><el-button type="primary" size="small" :icon="Plus" @click="addTeachingPlatform">添加</el-button></div>
              <el-table :data="form.teaching_platform" border size="small" class="data-table">
                <el-table-column label="项目类型" width="220"><template #default="{ row }"><el-select v-model="row.type_id" placeholder="选择"><el-option v-for="s in standards.teaching_research" :key="s.id" :label="s.name" :value="s.id" /></el-select></template></el-table-column>
                <el-table-column label="年度" width="100"><template #default="{ row }"><el-input v-model="row.year" /></template></el-table-column>
                <el-table-column label="项目名称"><template #default="{ row }"><el-input v-model="row.name" /></template></el-table-column>
                <el-table-column label="负责人" width="120"><template #default="{ row }"><el-input v-model="row.leader" /></template></el-table-column>
                <el-table-column label="个人积分" width="120"><template #default="{ row }"><el-input-number v-model="row.personal_score" :min="0" controls-position="right" /></template></el-table-column>
                <el-table-column label="操作" width="70" align="center"><template #default="{ $index }"><el-button type="danger" size="small" circle :icon="Delete" @click="removeRow(form.teaching_platform, $index)" /></template></el-table-column>
              </el-table>
            </div>
          </div>
        </el-collapse-item>

        <!-- 模块六：社会公益 -->
        <el-collapse-item name="public_service">
          <template #title>
            <div class="collapse-title">
              <el-icon :size="18" color="#fa709a"><Service /></el-icon>
              <span>六、参与社会公益活动</span>
              <el-tag type="info" size="small" effect="plain" style="margin-left:12px">{{ scores.publicServiceScore.toFixed(2) }}</el-tag>
            </div>
          </template>
          <div class="module-content">
            <div class="sub-module-box">
              <div class="sub-module-header"><span class="sub-module-title">6.1 学院公共服务/一般活动</span><el-button type="primary" size="small" :icon="Plus" @click="addPublicService">添加</el-button></div>
              <el-table :data="form.public_services" border size="small" class="data-table">
                <el-table-column label="活动名称" width="250"><template #default="{ row }"><el-select v-model="row.activity_id" placeholder="选择"><el-option v-for="s in standards.public_affairs" :key="s.id" :label="s.name" :value="s.id" /></el-select></template></el-table-column>
                <el-table-column label="活动细节"><template #default="{ row }"><el-input v-model="row.detail" /></template></el-table-column>
                <el-table-column label="数量（次）" width="120"><template #default="{ row }"><el-input-number v-model="row.count" :min="0" :max="46" controls-position="right" /></template></el-table-column>
                <el-table-column label="操作" width="70" align="center"><template #default="{ $index }"><el-button type="danger" size="small" circle :icon="Delete" @click="removeRow(form.public_services, $index)" /></template></el-table-column>
              </el-table>
            </div>
            <div class="sub-module-box">
              <div class="sub-module-header"><span class="sub-module-title">6.2 导师、班主任和兼职辅导员</span><el-button type="primary" size="small" :icon="Plus" @click="addMentorRole">添加</el-button></div>
              <el-table :data="form.mentor_roles" border size="small" class="data-table">
                <el-table-column label="岗位名称" width="250"><template #default="{ row }"><el-select v-model="row.role_id" placeholder="选择"><el-option v-for="s in standards.public_affairs" :key="s.id" :label="s.name" :value="s.id" /></el-select></template></el-table-column>
                <el-table-column label="任职开始" width="130"><template #default="{ row }"><el-input v-model="row.start_date" placeholder="2025-01" /></template></el-table-column>
                <el-table-column label="任职结束" width="130"><template #default="{ row }"><el-input v-model="row.end_date" placeholder="2025-12" /></template></el-table-column>
                <el-table-column label="任职月数" width="120"><template #default="{ row }"><el-input-number v-model="row.months" :min="0" :max="46" controls-position="right" /></template></el-table-column>
                <el-table-column label="操作" width="70" align="center"><template #default="{ $index }"><el-button type="danger" size="small" circle :icon="Delete" @click="removeRow(form.mentor_roles, $index)" /></template></el-table-column>
              </el-table>
            </div>
            <div class="sub-module-box">
              <div class="sub-module-header">
                <span class="sub-module-title">6.3 项目申报未获准</span>
                <el-tag type="warning" effect="dark" size="small">全年累计最高30分</el-tag>
                <el-button type="primary" size="small" :icon="Plus" @click="addProjectApp">添加</el-button>
              </div>
              <el-table :data="form.project_applications" border size="small" class="data-table">
                <el-table-column label="项目类别" width="250"><template #default="{ row }"><el-select v-model="row.type_id" placeholder="选择"><el-option v-for="s in standards.public_affairs" :key="s.id" :label="s.name" :value="s.id" /></el-select></template></el-table-column>
                <el-table-column label="申报项目名称"><template #default="{ row }"><el-input v-model="row.name" /></template></el-table-column>
                <el-table-column label="操作" width="70" align="center"><template #default="{ $index }"><el-button type="danger" size="small" circle :icon="Delete" @click="removeRow(form.project_applications, $index)" /></template></el-table-column>
              </el-table>
              <div class="limit-hint">当前该模块积分：{{ scores.projectAppScore.toFixed(2) }}（已计算30分上限）</div>
            </div>
            <div class="sub-module-box">
              <div class="sub-module-header"><span class="sub-module-title">6.4 学术报告情况</span><el-button type="primary" size="small" :icon="Plus" @click="addAcademicReport">添加</el-button></div>
              <el-table :data="form.academic_reports" border size="small" class="data-table">
                <el-table-column label="报告类型" width="200"><template #default="{ row }"><el-select v-model="row.type_id" placeholder="选择"><el-option v-for="s in standards.public_affairs" :key="s.id" :label="s.name" :value="s.id" /></el-select></template></el-table-column>
                <el-table-column label="报告名称"><template #default="{ row }"><el-input v-model="row.name" /></template></el-table-column>
                <el-table-column label="听报告对象"><template #default="{ row }"><el-input v-model="row.audience" /></template></el-table-column>
                <el-table-column label="做报告时间" width="120"><template #default="{ row }"><el-input v-model="row.date" placeholder="2025-06" /></template></el-table-column>
                <el-table-column label="操作" width="70" align="center"><template #default="{ $index }"><el-button type="danger" size="small" circle :icon="Delete" @click="removeRow(form.academic_reports, $index)" /></template></el-table-column>
              </el-table>
            </div>
            <div class="sub-module-box">
              <div class="sub-module-header">
                <span class="sub-module-title">6.5 学会兼职情况</span>
                <el-tag type="info" effect="dark" size="small">多个兼职只计最高分</el-tag>
                <el-button type="primary" size="small" :icon="Plus" @click="addSocietyRole">添加</el-button>
              </div>
              <el-table :data="form.society_roles" border size="small" class="data-table">
                <el-table-column label="任职级别" width="200"><template #default="{ row }"><el-select v-model="row.level_id" placeholder="选择"><el-option v-for="s in standards.public_affairs" :key="s.id" :label="s.name" :value="s.id" /></el-select></template></el-table-column>
                <el-table-column label="学会名称"><template #default="{ row }"><el-input v-model="row.name" /></template></el-table-column>
                <el-table-column label="任职月数" width="120"><template #default="{ row }"><el-input-number v-model="row.months" :min="0" :max="46" controls-position="right" /></template></el-table-column>
                <el-table-column label="操作" width="70" align="center"><template #default="{ $index }"><el-button type="danger" size="small" circle :icon="Delete" @click="removeRow(form.society_roles, $index)" /></template></el-table-column>
              </el-table>
            </div>
          </div>
        </el-collapse-item>
      </el-collapse>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, computed, ref, onMounted } from 'vue'
import { useUserStore } from '../../stores/user'
import { getStandards, getMyApplication, saveApplication, submitApplication } from '../../api/mock'
import { computeScores } from '../../utils/calculator'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Reading, Collection, Trophy, OfficeBuilding, Service, StarFilled, DataLine, User,
  DocumentChecked, Position, Plus, Delete
} from '@element-plus/icons-vue'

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

onMounted(async () => {
  const res = await getStandards()
  Object.assign(standards, res)

  // 优先加载编辑中的历史数据
  const editing = localStorage.getItem('editing_application')
  if (editing) {
    try {
      const app = JSON.parse(editing)
      if (app.raw_data) Object.assign(form, app.raw_data)
      if (app.computed) appStatus.value = app.status
      localStorage.removeItem('editing_application')
      ElMessage.info('已加载历史数据，修改后可重新提交')
      return
    } catch {}
  }

  const existing = await getMyApplication(userInfo.value.id, 2025)
  if (existing && existing.raw_data) {
    Object.assign(form, existing.raw_data)
    appStatus.value = existing.status
  }
})

const appStatus = ref('')
const activeNames = ref(['profile', 'teaching', 'research', 'competition', 'platform', 'public_service'])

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
  society_roles: [] as any[]
})

const scores = computed(() => computeScores(form as any, standards, userInfo.value.job_level || 'C3'))

const statusText = computed(() => {
  const map: Record<string, string> = { draft: '草稿', pending: '待审核', approved: '已通过', rejected: '已驳回' }
  return map[appStatus.value] || ''
})
const statusTagType = computed(() => {
  const map: Record<string, any> = { draft: 'info', pending: 'warning', approved: 'success', rejected: 'danger' }
  return map[appStatus.value] || 'info'
})

function removeRow(arr: any[], idx: number) { arr.splice(idx, 1) }
function addTeachingProject() { form.teaching_projects.push({ type_id: null, year: '', name: '', leader: '', personal_score: 0 }) }
function addTeachingAward() { form.teaching_awards.push({ level_id: null, name: '', date: '', org: '', personal_score: 0 }) }
function addResearchProject() { form.research_projects.push({ level_id: null, name: '', leader: '', personal_score: 0 }) }
function addResearchFunding() { form.research_funding.push({ name: '', amount: 0, personal_amount: 0 }) }
function addPatent() { form.patents.push({ type_id: null, info: '', personal_score: 0 }) }
function addPublication() { form.publications.push({ publisher_type: 'A', name: '', personal_score: 0 }) }
function addPaper() { form.papers.push({ level_id: null, title: '', journal: '', date: '' }) }
function addResearchAward() { form.research_awards.push({ level_id: null, name: '', org: '', personal_score: 0 }) }
function addCompetition() { form.competitions.push({ category: '一类', level_id: null, name: '', total_teachers: 1, rank: 1, personal_score: 0 }) }
function addDiscipline() { form.discipline_platform.push({ type_id: null, year: '', name: '', leader: '', personal_score: 0 }) }
function addTeachingPlatform() { form.teaching_platform.push({ type_id: null, year: '', name: '', leader: '', personal_score: 0 }) }
function addPublicService() { form.public_services.push({ activity_id: null, detail: '', count: 1 }) }
function addMentorRole() { form.mentor_roles.push({ role_id: null, start_date: '', end_date: '', months: 12 }) }
function addProjectApp() { form.project_applications.push({ type_id: null, name: '' }) }
function addAcademicReport() { form.academic_reports.push({ type_id: null, name: '', audience: '', date: '' }) }
function addSocietyRole() { form.society_roles.push({ level_id: null, name: '', months: 12 }) }

function filteredCompetition(category: string) {
  if (!standards.competition) return []
  return standards.competition.filter((c: any) => c.category === category)
}

async function saveDraft() {
  const payload = { id: appStatus.value ? undefined : Date.now().toString(), user_id: userInfo.value.id, year: 2025, status: 'draft', raw_data: JSON.parse(JSON.stringify(form)), computed: JSON.parse(JSON.stringify(scores.value)) }
  await saveApplication(payload)
  appStatus.value = 'draft'
  ElMessage.success('草稿已保存')
}

async function submitApp() {
  await ElMessageBox.confirm('提交后申请表将进入审核流程，是否确认？', '提示', { type: 'warning' })
  const payload = { id: Date.now().toString(), user_id: userInfo.value.id, year: 2025, status: 'pending', raw_data: JSON.parse(JSON.stringify(form)), computed: JSON.parse(JSON.stringify(scores.value)) }
  await saveApplication(payload)
  await submitApplication(payload.id)
  appStatus.value = 'pending'
  ElMessage.success('申请已提交')
}
</script>

<style scoped>
.application-page { padding-bottom: 40px; }

/* 积分看板 - 统一白色卡片 */
.score-board {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(170px, 1fr));
  gap: 16px;
  margin-bottom: 20px;
}
.score-card {
  background: #fff;
  border-radius: 10px;
  padding: 16px;
  display: flex;
  align-items: center;
  gap: 12px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
  border-top: 3px solid #dcdfe6;
  transition: box-shadow 0.2s, transform 0.2s;
}
.score-card:hover {
  box-shadow: 0 4px 16px rgba(0,0,0,0.1);
  transform: translateY(-2px);
}
.score-card.total {
  border-top-width: 4px;
  border-top-color: #1a5fb4;
}
.score-icon {
  width: 44px;
  height: 44px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.score-info {
  flex: 1;
}
.score-label {
  font-size: 13px;
  color: #606266;
  margin-bottom: 4px;
}
.score-value {
  font-size: 22px;
  font-weight: 700;
  color: #303133;
  line-height: 1;
}

/* 操作栏 */
.action-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  background: #fff;
  padding: 16px 20px;
  border-radius: 10px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
}
.action-left { display: flex; gap: 12px; }
.action-right { display: flex; align-items: center; gap: 8px; }

/* 模块容器 */
.modules-container :deep(.el-collapse) { border: none; }
.modules-container :deep(.el-collapse-item__header) {
  padding: 16px 20px;
  font-size: 16px;
  font-weight: 600;
  background: #fff;
  border-radius: 10px;
  margin-bottom: 8px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
  border: none;
  height: auto;
  line-height: 1.5;
}
.modules-container :deep(.el-collapse-item__wrap) { border: none; background: transparent; }
.modules-container :deep(.el-collapse-item__content) { padding: 0; }
.collapse-title { display: flex; align-items: center; gap: 10px; }

/* 模块内容 */
.module-content {
  background: #fff;
  padding: 20px;
  border-radius: 10px;
  margin-bottom: 12px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
}

/* 子模块 */
.sub-module-box {
  margin-bottom: 20px;
  padding: 16px;
  background: #fafbfc;
  border-radius: 8px;
  border: 1px solid #ebeef5;
}
.sub-module-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}
.sub-module-title {
  font-size: 15px;
  font-weight: 600;
  color: #303133;
}
.limit-hint {
  margin-top: 10px;
  color: #f56c6c;
  font-size: 13px;
  font-weight: 500;
}

/* 表格美化 */
.data-table { border-radius: 6px; overflow: hidden; }
.data-table :deep(th) { background: #f5f7fa !important; font-weight: 600; color: #606266; }
.auto-score { color: #409eff; font-weight: 600; }
</style>
