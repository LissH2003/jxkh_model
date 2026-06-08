<template>
  <div v-if="application" class="review-detail">
    <!-- 头部信息卡片 -->
    <div class="profile-bar">
      <el-page-header @back="$router.push('/admin/review')" title="返回列表" />
      <div class="profile-card">
        <div class="profile-left">
          <el-avatar :size="56" :icon="UserFilled" class="profile-avatar" />
          <div class="profile-info">
            <div class="profile-name">{{ userName }}
              <el-tag :type="statusType(application.status)" size="small" effect="light" round style="margin-left:8px">{{ statusText(application.status) }}</el-tag>
            </div>
            <div class="profile-meta">
              <span>考核年度：{{ application.year }}</span>
              <el-divider direction="vertical" />
              <span>提交时间：{{ formatTime(application.submitted_at) }}</span>
              <el-divider direction="vertical" />
              <span v-if="currentFlow">当前步骤：{{ currentFlow.module_name }}</span>
            </div>
          </div>
        </div>
        <div class="profile-right">
          <div class="profile-score">
            <div class="profile-score-label">总积分</div>
            <div class="profile-score-value">{{ scoreData.totalScore?.toFixed(2) }}</div>
          </div>
        </div>
      </div>
    </div>

    <!-- 审批轨迹 -->
    <div class="detail-section" v-if="auditTrail.length">
      <div class="section-header">
        <el-icon :size="18" color="#139094"><Timer /></el-icon>
        <span>审批轨迹</span>
      </div>
      <el-timeline>
        <el-timeline-item
          v-for="item in auditTrail"
          :key="item.id"
          :type="item.action === 'approve' ? 'success' : 'danger'"
          :icon="item.action === 'approve' ? CircleCheck : CircleClose"
          :timestamp="formatTime(item.created_at)"
        >
          <div class="trail-content">
            <span class="trail-step">{{ getFlowName(item.step) }}</span>
            <el-tag :type="item.action === 'approve' ? 'success' : 'danger'" size="small" effect="light">{{ item.action === 'approve' ? '通过' : '驳回' }}</el-tag>
            <span class="trail-operator">{{ item.operator_name }}</span>
            <p v-if="item.comment" class="trail-comment">{{ item.comment }}</p>
          </div>
        </el-timeline-item>
      </el-timeline>
    </div>

    <!-- 模块导航 -->
    <div class="score-board">
      <div class="score-card" :class="{ active: currentModule === 'teaching' }" @click="currentModule = 'teaching'">
        <div class="score-icon" style="background:#e6f2f4;color:#139094"><el-icon :size="20"><Reading /></el-icon></div>
        <div class="score-info"><div class="score-label">教学工作</div><div class="score-value">{{ scoreData.teachingScore?.toFixed(2) }}</div></div>
      </div>
      <div class="score-card" :class="{ active: currentModule === 'research' }" @click="currentModule = 'research'">
        <div class="score-icon" style="background:#e6f2f4;color:#1D6693"><el-icon :size="20"><Collection /></el-icon></div>
        <div class="score-info"><div class="score-label">科研工作</div><div class="score-value">{{ scoreData.researchScore?.toFixed(2) }}</div></div>
      </div>
      <div class="score-card" :class="{ active: currentModule === 'competition' }" @click="currentModule = 'competition'">
        <div class="score-icon" style="background:#e6f2f4;color:#06495A"><el-icon :size="20"><Trophy /></el-icon></div>
        <div class="score-info"><div class="score-label">指导学生</div><div class="score-value">{{ scoreData.competitionScore?.toFixed(2) }}</div></div>
      </div>
      <div class="score-card" :class="{ active: currentModule === 'platform' }" @click="currentModule = 'platform'">
        <div class="score-icon" style="background:#e6f2f4;color:#139094"><el-icon :size="20"><OfficeBuilding /></el-icon></div>
        <div class="score-info"><div class="score-label">学科建设</div><div class="score-value">{{ scoreData.platformScore?.toFixed(2) }}</div></div>
      </div>
      <div class="score-card" :class="{ active: currentModule === 'public_service' }" @click="currentModule = 'public_service'">
        <div class="score-icon" style="background:#e6f2f4;color:#1D6693"><el-icon :size="20"><Service /></el-icon></div>
        <div class="score-info"><div class="score-label">社会公益</div><div class="score-value">{{ scoreData.publicServiceScore?.toFixed(2) }}</div></div>
      </div>
    </div>

    <!-- 个人概况 -->
    <div class="detail-section">
      <div class="section-header">
        <el-icon :size="18" color="#139094"><User /></el-icon>
        <span>个人概况</span>
      </div>
      <el-descriptions :column="3" border size="small">
        <el-descriptions-item label="有效工作时间">{{ auditD.profile?.effective_work_months }} 月</el-descriptions-item>
        <el-descriptions-item label="入职培训时间">{{ auditD.profile?.training_months }} 月</el-descriptions-item>
        <el-descriptions-item label="工程实践时间">{{ auditD.profile?.engineering_practice_months }} 月</el-descriptions-item>
        <el-descriptions-item label="国内访学">{{ auditD.profile?.domestic_visit_months }} 月</el-descriptions-item>
        <el-descriptions-item label="国外访学">{{ auditD.profile?.abroad_visit_months }} 月</el-descriptions-item>
        <el-descriptions-item label="上一聘期总积分">{{ auditD.profile?.prev_total_score }}</el-descriptions-item>
      </el-descriptions>
    </div>

    <!-- 教学工作 -->
    <div v-if="currentModule === 'teaching'" class="detail-section" :class="{ 'audit-active': currentModuleKey === 'teaching' }">
      <div class="section-header">
        <el-icon :size="18" color="#139094"><Reading /></el-icon>
        <span>教学工作积分</span>
        <el-tag v-if="currentModuleKey === 'teaching'" type="warning" size="small" effect="dark">正在审核</el-tag>
        <el-tag type="success" size="small" effect="plain">{{ scoreData.teachingScore?.toFixed(2) }}</el-tag>
      </div>
      <el-descriptions :column="2" border size="small">
        <el-descriptions-item label="本科生授课学时">{{ auditD.teaching_workload?.undergrad_teaching_hours }}</el-descriptions-item>
        <el-descriptions-item label="本科生指导学时">{{ auditD.teaching_workload?.undergrad_guidance_hours }}</el-descriptions-item>
        <el-descriptions-item label="本科生补贴">{{ auditD.teaching_workload?.undergrad_subsidy }}</el-descriptions-item>
        <el-descriptions-item label="研究生授课学时">{{ auditD.teaching_workload?.grad_teaching_hours }}</el-descriptions-item>
        <el-descriptions-item label="研究生指导学时">{{ auditD.teaching_workload?.grad_guidance_hours }}</el-descriptions-item>
        <el-descriptions-item label="研究生补贴">{{ auditD.teaching_workload?.grad_subsidy }}</el-descriptions-item>
        <el-descriptions-item label="教学法活动参加">{{ auditD.teaching_workload?.teaching_activity_count }} 次</el-descriptions-item>
        <el-descriptions-item label="无故不参加">{{ auditD.teaching_workload?.teaching_activity_absent }} 次</el-descriptions-item>
      </el-descriptions>
      <div v-if="auditD.teaching_projects?.length" class="sub-table-wrap">
        <div class="sub-table-title">教学质量工程项目（{{ auditD.teaching_projects.length }} 项）</div>
        <el-table :data="auditD.teaching_projects" size="small" class="sub-table">
          <el-table-column prop="name" label="项目名称" min-width="180" />
          <el-table-column prop="year" label="年度" width="70" />
          <el-table-column prop="leader" label="负责人" width="80" />
          <el-table-column prop="personal_score" label="个人积分" width="80" />
        </el-table>
      </div>
      <div v-if="auditD.teaching_awards?.length" class="sub-table-wrap">
        <div class="sub-table-title">教学获奖（{{ auditD.teaching_awards.length }} 项）</div>
        <el-table :data="auditD.teaching_awards" size="small" class="sub-table">
          <el-table-column prop="name" label="获奖项目" min-width="180" />
          <el-table-column prop="date" label="获奖年月" width="90" />
          <el-table-column prop="org" label="授奖单位" min-width="120" />
          <el-table-column prop="personal_score" label="个人积分" width="80" />
        </el-table>
      </div>
      <div v-if="currentModuleKey === 'teaching' && canAudit" class="module-actions">
        <el-button v-if="editFields.length && !showEditPanel" type="warning" :icon="EditPen" size="small" plain @click="showEditPanel = true">修订</el-button>
        <div style="flex:1"></div>
        <el-button class="btn-gradient-success" @click="handleApprove"><el-icon><CircleCheck /></el-icon> 通过</el-button>
        <el-button class="btn-gradient-danger" @click="handleReject"><el-icon><CircleClose /></el-icon> 驳回</el-button>
      </div>
    </div>

    <!-- 科研工作 -->
    <div v-if="currentModule === 'research'" class="detail-section" :class="{ 'audit-active': currentModuleKey === 'research' }">
      <div class="section-header">
        <el-icon :size="18" color="#1D6693"><Collection /></el-icon>
        <span>科研工作积分</span>
        <el-tag v-if="currentModuleKey === 'research'" type="warning" size="small" effect="dark">正在审核</el-tag>
        <el-tag type="warning" size="small" effect="plain">{{ scoreData.researchScore?.toFixed(2) }}</el-tag>
      </div>
      <div v-if="auditD.research_projects?.length" class="sub-table-wrap">
        <div class="sub-table-title">纵向项目（{{ auditD.research_projects.length }} 项）</div>
        <el-table :data="auditD.research_projects" size="small" class="sub-table">
          <el-table-column prop="name" label="项目名称" min-width="180" />
          <el-table-column prop="leader" label="负责人" width="80" />
          <el-table-column prop="personal_score" label="个人积分" width="80" />
        </el-table>
      </div>
      <div v-if="auditD.research_funding?.length" class="sub-table-wrap">
        <div class="sub-table-title">横向项目（{{ auditD.research_funding.length }} 项）</div>
        <el-table :data="auditD.research_funding" size="small" class="sub-table">
          <el-table-column prop="name" label="项目名称" min-width="180" />
          <el-table-column prop="amount" label="到款经费" width="100" />
          <el-table-column prop="personal_amount" label="个人到款" width="100" />
        </el-table>
      </div>
      <div v-if="auditD.patents?.length" class="sub-table-wrap">
        <div class="sub-table-title">专利（{{ auditD.patents.length }} 项）</div>
        <el-table :data="auditD.patents" size="small" class="sub-table">
          <el-table-column prop="patent_number" label="专利号" width="120" />
          <el-table-column prop="invention_name" label="发明名称" min-width="160" />
          <el-table-column prop="authorization_date" label="授权公告日" width="110" />
          <el-table-column prop="personal_score" label="个人积分" width="80" />
        </el-table>
      </div>
      <div v-if="auditD.publications?.length" class="sub-table-wrap">
        <div class="sub-table-title">出版著作（{{ auditD.publications.length }} 项）</div>
        <el-table :data="auditD.publications" size="small" class="sub-table">
          <el-table-column prop="name" label="书名" min-width="160" />
          <el-table-column prop="publish_date" label="出版时间" width="110" />
          <el-table-column prop="publisher_type" label="出版社类型" width="100" />
          <el-table-column prop="first_editor" label="第一主编" width="100" />
          <el-table-column prop="personal_score" label="个人积分" width="80" />
        </el-table>
      </div>
      <div v-if="auditD.papers?.length" class="sub-table-wrap">
        <div class="sub-table-title">论文（{{ auditD.papers.length }} 篇）</div>
        <el-table :data="auditD.papers" size="small" class="sub-table">
          <el-table-column prop="title" label="论文题目" min-width="160" />
          <el-table-column prop="journal" label="期刊名称" min-width="120" />
          <el-table-column prop="volume_issue" label="卷（期）" width="90" />
          <el-table-column prop="date" label="发表时间" width="90" />
        </el-table>
      </div>
      <div v-if="auditD.research_awards?.length" class="sub-table-wrap">
        <div class="sub-table-title">科研获奖（{{ auditD.research_awards.length }} 项）</div>
        <el-table :data="auditD.research_awards" size="small" class="sub-table">
          <el-table-column prop="name" label="获奖项目" min-width="160" />
          <el-table-column prop="award_name" label="奖励名称" width="140" />
          <el-table-column prop="award_date" label="获奖年月" width="100" />
          <el-table-column prop="org" label="授奖单位" min-width="120" />
          <el-table-column prop="unit_rank" label="单位排名" width="90" />
          <el-table-column prop="personal_score" label="个人积分" width="80" />
        </el-table>
      </div>
      <div v-if="currentModuleKey === 'research' && canAudit" class="module-actions">
        <el-button v-if="editFields.length && !showEditPanel" type="warning" :icon="EditPen" size="small" plain @click="showEditPanel = true">修订</el-button>
        <div style="flex:1"></div>
        <el-button class="btn-gradient-success" @click="handleApprove"><el-icon><CircleCheck /></el-icon> 通过</el-button>
        <el-button class="btn-gradient-danger" @click="handleReject"><el-icon><CircleClose /></el-icon> 驳回</el-button>
      </div>
    </div>

    <!-- 指导学生竞赛 -->
    <div v-if="currentModule === 'competition'" class="detail-section" :class="{ 'audit-active': currentModuleKey === 'competition' }">
      <div class="section-header">
        <el-icon :size="18" color="#06495A"><Trophy /></el-icon>
        <span>指导大学生创新竞赛获奖</span>
        <el-tag v-if="currentModuleKey === 'competition'" type="warning" size="small" effect="dark">正在审核</el-tag>
        <el-tag type="info" size="small" effect="plain">{{ scoreData.competitionScore?.toFixed(2) }}</el-tag>
      </div>
      <el-table v-if="auditD.competitions?.length" :data="auditD.competitions" size="small" class="sub-table">
        <el-table-column prop="name" label="竞赛项目" min-width="180" />
        <el-table-column prop="category" label="类别" width="80" />
        <el-table-column prop="total_teachers" label="教师总数" width="80" />
        <el-table-column prop="rank" label="本人排名" width="80" />
        <el-table-column prop="personal_score" label="个人积分" width="80" />
      </el-table>
      <div v-else class="empty-hint">无数据</div>
      <div v-if="currentModuleKey === 'competition' && canAudit" class="module-actions">
        <el-button v-if="editFields.length && !showEditPanel" type="warning" :icon="EditPen" size="small" plain @click="showEditPanel = true">修订</el-button>
        <div style="flex:1"></div>
        <el-button class="btn-gradient-success" @click="handleApprove"><el-icon><CircleCheck /></el-icon> 通过</el-button>
        <el-button class="btn-gradient-danger" @click="handleReject"><el-icon><CircleClose /></el-icon> 驳回</el-button>
      </div>
    </div>

    <!-- 学科建设 -->
    <div v-if="currentModule === 'platform'" class="detail-section" :class="{ 'audit-active': currentModuleKey === 'platform' }">
      <div class="section-header">
        <el-icon :size="18" color="#139094"><OfficeBuilding /></el-icon>
        <span>参与学科、平台建设</span>
        <el-tag v-if="currentModuleKey === 'platform'" type="warning" size="small" effect="dark">正在审核</el-tag>
        <el-tag size="small" effect="plain">{{ scoreData.platformScore?.toFixed(2) }}</el-tag>
      </div>
      <el-table v-if="auditD.discipline_platform?.length" :data="auditD.discipline_platform" size="small" class="sub-table">
        <el-table-column prop="name" label="项目名称" min-width="180" />
        <el-table-column prop="year" label="年度" width="70" />
        <el-table-column prop="leader" label="负责人" width="80" />
        <el-table-column prop="personal_score" label="个人积分" width="80" />
      </el-table>
      <div v-else class="empty-hint">无数据</div>
      <el-table v-if="auditD.teaching_platform?.length" :data="auditD.teaching_platform" size="small" class="sub-table" style="margin-top:12px">
        <el-table-column prop="name" label="项目名称" min-width="180" />
        <el-table-column prop="year" label="年度" width="70" />
        <el-table-column prop="leader" label="负责人" width="80" />
        <el-table-column prop="personal_score" label="个人积分" width="80" />
      </el-table>
      <div v-if="currentModuleKey === 'platform' && canAudit" class="module-actions">
        <el-button v-if="editFields.length && !showEditPanel" type="warning" :icon="EditPen" size="small" plain @click="showEditPanel = true">修订</el-button>
        <div style="flex:1"></div>
        <el-button class="btn-gradient-success" @click="handleApprove"><el-icon><CircleCheck /></el-icon> 通过</el-button>
        <el-button class="btn-gradient-danger" @click="handleReject"><el-icon><CircleClose /></el-icon> 驳回</el-button>
      </div>
    </div>

    <!-- 社会公益 -->
    <div v-if="currentModule === 'public_service'" class="detail-section" :class="{ 'audit-active': currentModuleKey === 'public_service' }">
      <div class="section-header">
        <el-icon :size="18" color="#1D6693"><Service /></el-icon>
        <span>参与社会公益活动</span>
        <el-tag v-if="currentModuleKey === 'public_service'" type="warning" size="small" effect="dark">正在审核</el-tag>
        <el-tag size="small" effect="plain">{{ scoreData.publicServiceScore?.toFixed(2) }}</el-tag>
      </div>
      <div v-if="auditD.public_services?.length" class="sub-table-wrap">
        <div class="sub-table-title">一般活动（{{ auditD.public_services.length }} 项）</div>
        <el-table :data="auditD.public_services" size="small" class="sub-table">
          <el-table-column prop="detail" label="活动细节" min-width="180" />
          <el-table-column prop="start_end_date" label="起止时间" width="130" />
          <el-table-column prop="count" label="数量" width="70" />
        </el-table>
      </div>
      <div v-if="auditD.mentor_roles?.length" class="sub-table-wrap">
        <div class="sub-table-title">导师/班主任/兼职辅导员（{{ auditD.mentor_roles.length }} 项）</div>
        <el-table :data="auditD.mentor_roles" size="small" class="sub-table">
          <el-table-column prop="role_detail" label="岗位细节" width="150" />
          <el-table-column prop="start_date" label="开始" width="110" />
          <el-table-column prop="end_date" label="结束" width="110" />
          <el-table-column prop="months" label="月数" width="70" />
        </el-table>
      </div>
      <div v-if="auditD.project_applications?.length" class="sub-table-wrap">
        <div class="sub-table-title">项目申报未获准（{{ auditD.project_applications.length }} 项）</div>
        <el-table :data="auditD.project_applications" size="small" class="sub-table">
          <el-table-column prop="name" label="申报项目" min-width="240" />
        </el-table>
      </div>
      <div v-if="auditD.academic_reports?.length" class="sub-table-wrap">
        <div class="sub-table-title">学术报告（{{ auditD.academic_reports.length }} 项）</div>
        <el-table :data="auditD.academic_reports" size="small" class="sub-table">
          <el-table-column prop="name" label="报告名称" min-width="160" />
          <el-table-column prop="audience" label="听报告对象" min-width="120" />
          <el-table-column prop="report_date" label="做报告时间" width="110" />
        </el-table>
      </div>
      <div v-if="auditD.society_roles?.length" class="sub-table-wrap">
        <div class="sub-table-title">学会兼职（{{ auditD.society_roles.length }} 项）</div>
        <el-table :data="auditD.society_roles" size="small" class="sub-table">
          <el-table-column prop="name" label="学会名称" min-width="180" />
          <el-table-column prop="position" label="任职岗位" width="140" />
          <el-table-column prop="start_end_date" label="任职起止时间" width="130" />
          <el-table-column prop="months" label="任职月数" width="90" />
        </el-table>
      </div>
      <div v-if="currentModuleKey === 'public_service' && canAudit" class="module-actions">
        <el-button v-if="editFields.length && !showEditPanel" type="warning" :icon="EditPen" size="small" plain @click="showEditPanel = true">修订</el-button>
        <div style="flex:1"></div>
        <el-button class="btn-gradient-success" @click="handleApprove"><el-icon><CircleCheck /></el-icon> 通过</el-button>
        <el-button class="btn-gradient-danger" @click="handleReject"><el-icon><CircleClose /></el-icon> 驳回</el-button>
      </div>
    </div>

    <!-- 自定义模块 -->
    <div v-for="cm in customModules" :key="cm.id" v-show="currentModule === cm.id" class="detail-section">
      <div class="section-header">
        <el-icon :size="18" color="#139094"><Folder /></el-icon>
        <span>{{ cm.label }}</span>
      </div>
      <div v-for="(sub, sIdx) in cm.children" :key="sub.id" class="sub-table-wrap">
        <div class="sub-table-title">{{ sub.label }}</div>
        <el-table :data="auditD.custom?.[cm.id + '_' + sIdx] || []" size="small" class="sub-table">
          <el-table-column prop="name" label="项目名称" min-width="200" />
          <el-table-column prop="score" label="积分" width="100" />
        </el-table>
      </div>
    </div>

    <!-- 数据修正（仅当前步骤可编辑） -->
    <div v-if="canAudit && editFields.length && showEditPanel" class="detail-section" style="border: 2px solid #f59e0b;">
      <div class="section-header" style="color:#f59e0b">
        <el-icon :size="18" color="#f59e0b"><EditPen /></el-icon>
        <span>数据修正 — {{ currentFlow?.module_name }}</span>
        <el-tag type="warning" size="small" effect="dark">审核人可编辑</el-tag>
      </div>
      <el-alert type="warning" :closable="false" style="margin-bottom:12px">
        以下字段可直接修改，保存后自动留痕。
      </el-alert>
      <el-form label-width="180px">
        <el-row :gutter="20">
          <el-col v-for="field in editFields" :key="field.key" :span="8">
            <el-form-item :label="field.label">
              <el-input-number v-if="field.type === 'number'" v-model="editValues[field.key]" :controls="false" style="width:100%" />
              <el-input v-else v-model="editValues[field.key]" style="width:100%" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <!-- 表格数据修正 -->
      <div v-for="table in editTables" :key="table.key" style="margin-top:16px">
        <div class="sub-table-title">{{ table.label }}</div>
        <el-table :data="editTableData[table.key]" size="small" class="sub-table">
          <el-table-column v-for="col in table.columns" :key="col.prop" :prop="col.prop" :label="col.label" :width="col.width">
            <template #default="{ row }">
              <el-input-number v-if="col.editable" v-model="row[col.prop]" :controls="false" size="small" style="width:100%" />
              <span v-else>{{ row[col.prop] }}</span>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <div style="display:flex;justify-content:flex-end;gap:12px;margin-top:12px">
        <el-button @click="showEditPanel = false">取消</el-button>
        <el-button @click="resetEdit">重置</el-button>
        <el-button type="warning" :icon="EditPen" @click="saveAuditChanges">保存修正</el-button>
      </div>
    </div>

    <!-- 留痕记录 -->
    <div v-if="auditChangeLogs.length" class="detail-section">
      <div class="section-header">
        <el-icon :size="18" color="#139094"><Document /></el-icon>
        <span>数据修正记录</span>
      </div>
      <el-table :data="auditChangeLogs" size="small" class="sub-table">
        <el-table-column prop="created_at" label="时间" width="160"><template #default="{ row }">{{ formatTime(row.created_at) }}</template></el-table-column>
        <el-table-column prop="operator_name" label="操作人" width="100" />
        <el-table-column prop="field" label="字段" width="180" />
        <el-table-column prop="old_value" label="原值" width="100" />
        <el-table-column prop="new_value" label="新值" width="100" />
      </el-table>
    </div>

    <div class="detail-section">
      <div class="section-header">
        <el-icon :size="18" color="#139094"><Document /></el-icon>
        <span>佐证材料</span>
        <el-tag size="small" effect="plain">{{ evidenceRecords.length }} 份</el-tag>
      </div>
      <div v-if="evidenceRecords.length" class="evidence-review-list">
        <div v-for="item in evidenceRecords" :key="item.key" class="evidence-review-item">
          <div class="evidence-review-main">
            <div class="evidence-review-name">{{ item.file.file_name }}</div>
            <div class="evidence-review-meta">
              <span>{{ item.moduleLabel }}</span>
              <span>{{ item.rowTitle }}</span>
              <span>{{ formatFileSize(item.file.file_size) }}</span>
            </div>
          </div>
          <el-button link type="primary" size="small" @click="openEvidenceFile(item.file)">查看/下载</el-button>
        </div>
      </div>
      <el-empty v-else description="暂无佐证材料" :image-size="80" />
    </div>

    <!-- 审核意见（驳回时显示） -->
    <div v-if="application.reject_reason" class="detail-section">
      <div class="section-header" style="color:#f56c6c">
        <el-icon :size="18" color="#f56c6c"><Warning /></el-icon>
        <span>审核意见</span>
      </div>
      <div class="reject-box">{{ application.reject_reason }}</div>
    </div>

    <!-- 驳回弹窗 -->
    <el-dialog v-model="rejectVisible" title="驳回申请" width="500px" align-center>
      <el-input v-model="rejectComment" type="textarea" :rows="4" placeholder="请输入驳回意见（至少5个字符）" />
      <template #footer>
        <el-button @click="rejectVisible = false">取消</el-button>
        <el-button type="danger" @click="confirmReject">确认驳回</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute } from 'vue-router'
import { useUserStore } from '../../stores/user'
import {
  getApplicationById, auditApplicationStep, logAuditChange, getAuditFlows,
  getUsers, getStandards, saveApplication, getFieldConfigs, createEvidenceFileUrl
} from '../../api'
import { computeScores } from '../../utils/calculator'
import { getStatusTagType, getStatusText } from '../../constants/evaluation'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Reading, Collection, Trophy, OfficeBuilding, Service, User, Warning,
  UserFilled, CircleCheck, CircleClose, Timer, EditPen, Document
} from '@element-plus/icons-vue'

const route = useRoute()
const userStore = useUserStore()

const application = ref<any>(null)
const auditFlows = ref<any[]>([])
const allUsers = ref<any[]>([])
const standards = ref<any>({})
const rejectVisible = ref(false)
const rejectComment = ref('')
const currentModule = ref('')
const showEditPanel = ref(false)
const fieldConfigs = ref<any[]>([])

const userName = computed(() => {
  const u = allUsers.value.find((x: any) => x.id === application.value?.user_id)
  return u?.name || application.value?.user_id || ''
})

const auditTrail = computed(() => application.value?.audit_trail || [])
const auditChangeLogs = computed(() => {
  const logs = application.value?.audit_logs || []
  return logs.filter((l: any) => {
    const flow = auditFlows.value.find((f: any) => f.step_order === l.step)
    return flow?.office_id === userStore.officeId
  })
})

const currentFlow = computed(() => {
  if (!application.value) return null
  const step = application.value.current_step || 0
  return auditFlows.value.find((f: any) => f.step_order === step)
})

const currentModuleKey = computed(() => currentFlow.value?.module_key || '')

const builtinModuleKeys = ['profile', 'teaching', 'research', 'competition', 'platform', 'public_service']
const customModules = computed(() => {
  return fieldConfigs.value.filter((c: any) => !builtinModuleKeys.includes(c.moduleKey))
})

const canAudit = computed(() => {
  if (application.value?.status !== 'pending') return false
  return currentFlow.value?.office_id === userStore.officeId
})

const auditD = computed(() => application.value?.audit_data || application.value?.raw_data || {})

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

const evidenceRecords = computed(() => {
  const records: any[] = []
  evidenceSourceTables.forEach((table) => {
    const rows = auditD.value?.[table.key]
    if (!Array.isArray(rows)) return
    rows.forEach((row: any, rowIndex: number) => {
      const files = Array.isArray(row.evidence_files) ? row.evidence_files : []
      files.forEach((file: any, fileIndex: number) => {
        records.push({
          key: `${table.key}-${rowIndex}-${file.id || file.file_path || fileIndex}`,
          moduleLabel: table.label,
          rowTitle: getEvidenceRowTitle(row, rowIndex),
          file
        })
      })
    })
  })
  return records
})

const scoreData = computed(() => {
  const level = allUsers.value.find((u: any) => u.id === application.value?.user_id)?.job_level || 'C3'
  return computeScores(auditD.value, standards.value, level)
})

// 当前模块可编辑字段配置
const editFields = computed(() => {
  const mk = currentModuleKey.value
  const configs: Record<string, any[]> = {
    teaching: [
      { key: 'teaching_workload.undergrad_teaching_hours', label: '本科生授课学时', type: 'number' },
      { key: 'teaching_workload.undergrad_guidance_hours', label: '本科生指导学时', type: 'number' },
      { key: 'teaching_workload.undergrad_subsidy', label: '本科生补贴', type: 'number' },
      { key: 'teaching_workload.grad_teaching_hours', label: '研究生授课学时', type: 'number' },
      { key: 'teaching_workload.grad_guidance_hours', label: '研究生指导学时', type: 'number' },
      { key: 'teaching_workload.grad_subsidy', label: '研究生补贴', type: 'number' },
      { key: 'teaching_workload.teaching_activity_count', label: '教学法活动参加', type: 'number' },
      { key: 'teaching_workload.teaching_activity_absent', label: '无故不参加', type: 'number' },
    ],
    research: [
      { key: 'research_funding.0.personal_amount', label: '横向项目个人到款', type: 'number' },
      { key: 'patents.0.personal_score', label: '专利个人积分', type: 'number' },
      { key: 'publications.0.personal_score', label: '著作个人积分', type: 'number' },
      { key: 'research_awards.0.personal_score', label: '科研获奖积分', type: 'number' },
    ],
    competition: [
      { key: 'competitions.0.personal_score', label: '竞赛个人积分', type: 'number' },
    ],
    platform: [
      { key: 'discipline_platform.0.personal_score', label: '学科平台积分', type: 'number' },
      { key: 'teaching_platform.0.personal_score', label: '教学平台积分', type: 'number' },
    ],
    public_service: [
      { key: 'public_services.0.count', label: '活动数量', type: 'number' },
      { key: 'mentor_roles.0.months', label: '任职月数', type: 'number' },
    ],
    final: []
  }
  return configs[mk] || []
})

const editValues = ref<Record<string, any>>({})
const editTableData = ref<Record<string, any[]>>({})

const editTables = computed(() => {
  const mk = currentModuleKey.value
  const configs: Record<string, any[]> = {
    teaching: [
      { key: 'teaching_projects', label: '教学质量工程项目', columns: [
        { prop: 'name', label: '项目名称', width: 200 },
        { prop: 'year', label: '年度', width: 80 },
        { prop: 'leader', label: '负责人', width: 80 },
        { prop: 'personal_score', label: '个人积分', width: 100, editable: true }
      ]},
      { key: 'teaching_awards', label: '教学获奖', columns: [
        { prop: 'name', label: '获奖项目', width: 200 },
        { prop: 'date', label: '获奖年月', width: 100 },
        { prop: 'org', label: '授奖单位', width: 120 },
        { prop: 'personal_score', label: '个人积分', width: 100, editable: true }
      ]}
    ],
    research: [
      { key: 'research_projects', label: '纵向项目', columns: [
        { prop: 'name', label: '项目名称', width: 200 },
        { prop: 'leader', label: '负责人', width: 80 },
        { prop: 'personal_score', label: '个人积分', width: 100, editable: true }
      ]},
      { key: 'research_funding', label: '横向项目', columns: [
        { prop: 'name', label: '项目名称', width: 200 },
        { prop: 'amount', label: '到款经费', width: 100 },
        { prop: 'personal_amount', label: '个人到款', width: 100, editable: true }
      ]},
      { key: 'patents', label: '专利', columns: [
        { prop: 'info', label: '专利信息', width: 200 },
        { prop: 'personal_score', label: '个人积分', width: 100, editable: true }
      ]},
      { key: 'publications', label: '出版著作', columns: [
        { prop: 'name', label: '书名', width: 200 },
        { prop: 'publisher_type', label: '出版社', width: 80 },
        { prop: 'personal_score', label: '个人积分', width: 100, editable: true }
      ]},
      { key: 'research_awards', label: '科研获奖', columns: [
        { prop: 'name', label: '获奖项目', width: 200 },
        { prop: 'org', label: '授奖单位', width: 120 },
        { prop: 'personal_score', label: '个人积分', width: 100, editable: true }
      ]}
    ],
    competition: [
      { key: 'competitions', label: '竞赛获奖', columns: [
        { prop: 'name', label: '竞赛项目', width: 200 },
        { prop: 'category', label: '类别', width: 80 },
        { prop: 'personal_score', label: '个人积分', width: 100, editable: true }
      ]}
    ],
    platform: [
      { key: 'discipline_platform', label: '学科及科研平台建设', columns: [
        { prop: 'name', label: '项目名称', width: 200 },
        { prop: 'year', label: '年度', width: 80 },
        { prop: 'leader', label: '负责人', width: 80 },
        { prop: 'personal_score', label: '个人积分', width: 100, editable: true }
      ]},
      { key: 'teaching_platform', label: '教学质量体系及教学实验平台建设', columns: [
        { prop: 'name', label: '项目名称', width: 200 },
        { prop: 'year', label: '年度', width: 80 },
        { prop: 'leader', label: '负责人', width: 80 },
        { prop: 'personal_score', label: '个人积分', width: 100, editable: true }
      ]}
    ],
    public_service: [
      { key: 'public_services', label: '一般活动', columns: [
        { prop: 'detail', label: '活动细节', width: 200 },
        { prop: 'count', label: '数量', width: 100, editable: true }
      ]},
      { key: 'mentor_roles', label: '导师/班主任/兼职辅导员', columns: [
        { prop: 'start_date', label: '开始', width: 100 },
        { prop: 'end_date', label: '结束', width: 100 },
        { prop: 'months', label: '任职月数', width: 100, editable: true }
      ]}
    ],
    final: []
  }
  return configs[mk] || []
})

function getNestedValue(obj: any, path: string) {
  return path.split('.').reduce((o, k) => o?.[k], obj)
}

function setNestedValue(obj: any, path: string, value: any) {
  const keys = path.split('.')
  let target = obj
  for (let i = 0; i < keys.length - 1; i++) {
    if (!target[keys[i]]) target[keys[i]] = {}
    target = target[keys[i]]
  }
  target[keys[keys.length - 1]] = value
}

function resetEdit() {
  const vals: Record<string, any> = {}
  editFields.value.forEach(f => {
    vals[f.key] = getNestedValue(auditD.value, f.key) ?? 0
  })
  editValues.value = vals

  const tables: Record<string, any[]> = {}
  editTables.value.forEach(t => {
    const arr = getNestedValue(auditD.value, t.key) || []
    tables[t.key] = JSON.parse(JSON.stringify(arr))
  })
  editTableData.value = tables
}

async function saveAuditChanges() {
  if (!application.value) return
  const changes: any[] = []
  const ad = JSON.parse(JSON.stringify(application.value.audit_data || application.value.raw_data || {}))

  // 处理简单字段
  editFields.value.forEach(f => {
    const oldVal = getNestedValue(ad, f.key)
    const newVal = editValues.value[f.key]
    if (oldVal !== newVal) {
      setNestedValue(ad, f.key, newVal)
      changes.push({ field: f.label, oldValue: oldVal, newValue: newVal })
    }
  })

  // 处理表格数据
  editTables.value.forEach(t => {
    const oldArr: any[] = getNestedValue(ad, t.key) || []
    const newArr = editTableData.value[t.key] || []
    newArr.forEach((row: any, idx: number) => {
      const oldRow = oldArr[idx]
      if (!oldRow) return
      t.columns.forEach((col: any) => {
        if (!col.editable) return
        if (oldRow[col.prop] !== row[col.prop]) {
          const ov = oldRow[col.prop]
          oldRow[col.prop] = row[col.prop]
          changes.push({ field: `${t.label}[${idx + 1}].${col.label}`, oldValue: ov, newValue: row[col.prop] })
        }
      })
    })
  })

  if (changes.length === 0) { ElMessage.info('没有修改'); return }

  application.value.audit_data = ad
  await saveApplication(application.value)

  // 记录留痕
  for (const c of changes) {
    await logAuditChange(
      application.value.id,
      application.value.current_step || 0,
      currentFlow.value?.office_id || '',
      currentModuleKey.value,
      c.field,
      c.oldValue,
      c.newValue,
      userStore.userInfo
    )
  }

  ElMessage.success('修正已保存并留痕')
  // 重新加载以刷新积分
  const res = await getApplicationById(route.params.id as string)
  if (res) application.value = res
}

function statusText(s: string) {
  return getStatusText(s)
}

function statusType(s: string) {
  return getStatusTagType(s)
}

function formatTime(t: string | undefined) {
  if (!t) return '—'
  const d = new Date(t)
  return isNaN(d.getTime()) ? t : d.toLocaleString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
}

function getEvidenceRowTitle(row: any, index: number) {
  return row?.name || row?.title || row?.detail || row?.invention_name || row?.role_detail || `第 ${index + 1} 条记录`
}

function formatFileSize(size: number | undefined) {
  if (!size) return ''
  if (size < 1024) return `${size} B`
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`
  return `${(size / 1024 / 1024).toFixed(1)} MB`
}

async function openEvidenceFile(file: any) {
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

function getFlowName(step: number) {
  const f = auditFlows.value.find((x: any) => x.step_order === step)
  return f?.module_name || `步骤 ${step + 1}`
}

async function handleApprove() {
  await ElMessageBox.confirm('确认通过该申请？', '提示', { type: 'warning' })
  await auditApplicationStep(application.value.id, 'approve', '', userStore.userInfo)
  const res = await getApplicationById(route.params.id as string)
  if (res) application.value = res
  ElMessage.success('已通过')
}

function handleReject() {
  rejectVisible.value = true
  rejectComment.value = ''
}

async function confirmReject() {
  if (!rejectComment.value || rejectComment.value.length < 5) {
    ElMessage.warning('驳回意见至少5个字符')
    return
  }
  await auditApplicationStep(application.value.id, 'reject', rejectComment.value, userStore.userInfo)
  const res = await getApplicationById(route.params.id as string)
  if (res) application.value = res
  rejectVisible.value = false
  ElMessage.success('已驳回')
}

onMounted(async () => {
  const [res, flows, users, stds, configs] = await Promise.all([
    getApplicationById(route.params.id as string),
    getAuditFlows(),
    getUsers(),
    getStandards(),
    getFieldConfigs()
  ])
  fieldConfigs.value = configs
  if (res) {
    application.value = res
    if (!res.audit_data) {
      application.value.audit_data = JSON.parse(JSON.stringify(res.raw_data || {}))
    }
  }
  auditFlows.value = flows
  allUsers.value = users
  standards.value = stds
  resetEdit()
  currentModule.value = currentModuleKey.value || 'teaching'
  showEditPanel.value = false
})
</script>

<style scoped>
.review-detail { padding-bottom: 40px; }

.profile-bar {
  background: #fff;
  border-radius: 16px;
  padding: 20px 24px;
  box-shadow: 0 2px 12px rgba(6,73,90,0.06);
  margin-bottom: 20px;
}
.profile-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 16px;
}
.profile-left {
  display: flex;
  align-items: center;
  gap: 16px;
}
.profile-avatar {
  background: linear-gradient(135deg, #06495A 0%, #139094 100%);
  box-shadow: 0 4px 12px rgba(6,73,90,0.15);
}
.profile-name {
  font-size: 18px;
  font-weight: 700;
  color: #1f2937;
}
.profile-meta {
  font-size: 13px;
  color: #8fa3ad;
  margin-top: 4px;
  display: flex;
  align-items: center;
  gap: 4px;
}
.profile-right { text-align: right; }
.profile-score-label { font-size: 12px; color: #8fa3ad; margin-bottom: 4px; }
.profile-score-value { font-size: 28px; font-weight: 700; color: #06495A; line-height: 1; }

.score-board {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  gap: 14px;
  margin-bottom: 20px;
}
.score-card {
  background: #fff;
  border-radius: 12px;
  padding: 14px;
  display: flex;
  align-items: center;
  gap: 10px;
  box-shadow: 0 2px 8px rgba(6,73,90,0.06);
  border: 2px solid transparent;
  transition: all 0.2s;
  cursor: pointer;
}
.score-card.active {
  border-color: #f59e0b;
  box-shadow: 0 2px 12px rgba(245,158,11,0.15);
}
.score-icon {
  width: 40px; height: 40px; border-radius: 10px;
  display: flex; align-items: center; justify-content: center; flex-shrink: 0;
}
.score-info { flex: 1; }
.score-label { font-size: 12px; color: #8fa3ad; margin-bottom: 2px; }
.score-value { font-size: 20px; font-weight: 700; color: #1f2937; line-height: 1; }

.detail-section {
  background: #fff;
  padding: 20px;
  border-radius: 16px;
  margin-top: 16px;
  box-shadow: 0 2px 12px rgba(6,73,90,0.06);
  border-left: 4px solid transparent;
}
.detail-section.audit-active {
  border-left-color: #f59e0b;
}
.section-header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 15px;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 12px;
}
.sub-table-wrap { margin-top: 12px; }
.sub-table-title {
  font-size: 12px;
  color: #606266;
  margin-bottom: 6px;
  font-weight: 500;
}
.sub-table { --el-table-border-color: transparent; }
.sub-table :deep(.el-table__inner-wrapper::before) { display: none; }
.sub-table :deep(th.el-table__cell) {
  background: #f8fafb !important;
  font-weight: 600;
  color: #4b5563;
  font-size: 12px;
  padding: 8px 10px !important;
  border-bottom: 1px solid #f0f2f4 !important;
}
.sub-table :deep(td.el-table__cell) {
  padding: 8px 10px !important;
  font-size: 13px;
  color: #1f2937;
  border-bottom: 1px solid #f6f7f8 !important;
}
.sub-table :deep(tr:hover > td.el-table__cell) { background: #f8fafb !important; }
.empty-hint {
  text-align: center;
  padding: 24px 0;
  color: #c0c4cc;
  font-size: 13px;
}

.evidence-review-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.evidence-review-item {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  border: 1px solid #e5edf0;
  border-radius: 10px;
  background: #f8fbfc;
}

.evidence-review-main {
  min-width: 0;
}

.evidence-review-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: #06495A;
  font-size: 13px;
  font-weight: 600;
}

.evidence-review-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 4px;
  color: #8a98a5;
  font-size: 12px;
}

.trail-content { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.trail-step { font-weight: 600; color: #1f2937; }
.trail-operator { font-size: 13px; color: #8fa3ad; }
.trail-comment { width: 100%; font-size: 13px; color: #606266; margin-top: 4px; background: #f8fafb; padding: 6px 10px; border-radius: 6px; }

.reject-box {
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #dc2626;
  padding: 14px;
  border-radius: 10px;
  font-size: 14px;
  line-height: 1.6;
}

.module-actions {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #f0f2f4;
}

.audit-action-bar {
  margin-top: 24px;
  display: flex;
  gap: 16px;
  justify-content: center;
  padding: 20px;
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 2px 12px rgba(6,73,90,0.06);
}
.btn-gradient-success {
  background: linear-gradient(135deg, #139094 0%, #06495A 100%);
  border: none;
  color: #fff;
  border-radius: 12px;
  padding: 0 40px;
  height: 48px;
  font-size: 15px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.btn-gradient-success:hover { background: linear-gradient(135deg, #16a8ac 0%, #085a6e 100%); color: #fff; }
.btn-gradient-danger {
  background: linear-gradient(135deg, #f56c6c 0%, #dc2626 100%);
  border: none;
  color: #fff;
  border-radius: 12px;
  padding: 0 40px;
  height: 48px;
  font-size: 15px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.btn-gradient-danger:hover { background: linear-gradient(135deg, #f78989 0%, #ef4444 100%); color: #fff; }
</style>
