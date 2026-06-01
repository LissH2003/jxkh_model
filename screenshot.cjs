#!/usr/bin/env node
// Playwright 自动截图脚本
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const BASE_URL = 'http://jiaowu.jianzhu.edu.cn:8080';
const OUT_DIR = path.join(__dirname, 'screenshots');

// 准备 mock 数据
const mockStandards = {
  public_affairs: [
    { id: 1, name: '班主任、兼职辅导员（雁塔）', score: 20, unit: '分/项·年' },
    { id: 2, name: '班主任、兼职辅导员（草堂）', score: 40, unit: '分/项·年' },
    { id: 3, name: '本科生导师、青年教师指导教师', score: 5, unit: '分/项·年' },
  ],
  research: [
    { id: 1, name: '国家重大科技专项', score: 1000, unit: '分/项' },
    { id: 2, name: '国家自然科学基金重点项目', score: 750, unit: '分/项' },
    { id: 24, name: '授权发明专利', score: 40, unit: '分/项' },
  ],
  teaching: [
    { id: 1, name: '本科生、研究生教学工作', score: 1, unit: '分/标准学时' },
  ],
  teaching_research: [
    { id: 1, name: '国家级教学项目', score: 500, unit: '分/项' },
    { id: 2, name: '省部级教改攻关', score: 250, unit: '分/项' },
  ],
  competition: [
    { id: 1, category: '一类', name: '获国家级特等级奖', score: 140, unit: '分/项' },
    { id: 2, category: '一类', name: '获国家级一等级奖', score: 80, unit: '分/项' },
    { id: 11, category: '二类', name: '获国家级特等级奖', score: 80, unit: '分/项' },
  ],
  job_requirements: [
    { level: 'B2', teaching_min: 94, research_min: 390, service_min: 50 },
    { level: 'C1', teaching_min: 82, research_min: 300, service_min: 50 },
    { level: 'C3', teaching_min: 82, research_min: 210, service_min: 50 },
  ]
};

const mockOffices = [
  { id: 'o1', name: '教务处', description: '负责教学工作审核' },
  { id: 'o2', name: '科研处', description: '负责科研工作审核' },
  { id: 'o3', name: '学生工作处', description: '负责竞赛、学科建设审核' },
  { id: 'o4', name: '学院办公室', description: '负责社会公益审核' },
  { id: 'o5', name: '人事处', description: '负责终审汇总' },
];

const mockUsers = [
  { id: 't1', name: '张老师', role: 'teacher', job_level: 'C3', title: '副教授', office_id: '' },
  { id: 'r1', name: '李老师', role: 'reviewer', title: '教务处审核员', office_id: 'o1' },
  { id: 'r2', name: '赵老师', role: 'reviewer', title: '科研处审核员', office_id: 'o2' },
  { id: 'a1', name: '王老师', role: 'admin', title: '系统管理员', office_id: '' },
];

const mockAuditFlows = [
  { id: 'f1', module_key: 'teaching', module_name: '教学工作积分', office_id: 'o1', step_order: 0 },
  { id: 'f2', module_key: 'research', module_name: '科研工作积分', office_id: 'o2', step_order: 1 },
  { id: 'f3', module_key: 'competition', module_name: '指导学生竞赛', office_id: 'o3', step_order: 2 },
  { id: 'f4', module_key: 'platform', module_name: '学科建设积分', office_id: 'o3', step_order: 3 },
  { id: 'f5', module_key: 'public_service', module_name: '社会公益积分', office_id: 'o4', step_order: 4 },
  { id: 'f6', module_key: 'final', module_name: '终审汇总', office_id: 'o5', step_order: 5 },
];

// 构造一个已提交的申请表（用于审核端展示）
const mockApplications = [
  {
    id: 'app_001',
    user_id: 't1',
    year: 2025,
    status: 'pending',
    current_step: 0,
    rejected_step: null,
    reject_reason: '',
    submitted_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    created_at: new Date().toISOString(),
    raw_data: {
      profile: {
        effective_work_months: 12, training_months: 0,
        engineering_practice_months: 0, domestic_visit_months: 0,
        abroad_visit_months: 0, prev_total_score: 580
      },
      teaching_workload: {
        undergrad_teaching_hours: 120, undergrad_guidance_hours: 30,
        undergrad_subsidy: 10, grad_teaching_hours: 60,
        grad_guidance_hours: 20, grad_subsidy: 5,
        teaching_activity_count: 8, teaching_activity_absent: 1
      },
      teaching_projects: [
        { type_id: 1, year: '2025', name: '国家级教学改革项目', leader: '张老师', personal_score: 500 }
      ],
      teaching_awards: [
        { level_id: 1, name: '省级教学成果一等奖', date: '2025-06', org: '省教育厅', personal_score: 300 }
      ],
      research_projects: [
        { level_id: 1, name: '国家自然科学基金项目', leader: '张老师', personal_score: 500 }
      ],
      research_funding: [
        { name: '企业合作项目', amount: 50, personal_amount: 30 }
      ],
      patents: [
        { patent_number: 'ZL202510000001', invention_name: '一种新型教学方法', type_id: 24, authorization_date: '2025-03', personal_score: 40 }
      ],
      publications: [
        { name: '高性能计算教材', publish_date: '2025-01', publisher_type: 'A', first_editor: '张老师', personal_score: 200 }
      ],
      papers: [
        { title: '基于AI的教学评估方法', journal: '计算机学报', volume_issue: 'Vol.48(3)', date: '2025-04', level_id: 8 }
      ],
      research_awards: [
        { name: '省部级科技进步奖', award_name: '科技进步二等奖', award_date: '2025-05', org: '省科技厅', level_id: 32, unit_rank: '第2', personal_score: 300 }
      ],
      competitions: [
        { category: '一类', level_id: 2, name: '全国大学生数学建模竞赛', total_teachers: 2, rank: 1, personal_score: 80 }
      ],
      discipline_platform: [
        { type_id: 44, year: '2025', name: '国家级重点实验室', leader: '张老师', personal_score: 500 }
      ],
      teaching_platform: [
        { type_id: 78, year: '2025', name: '国家级一流课程', leader: '张老师', personal_score: 500 }
      ],
      public_services: [
        { activity_id: 1, detail: '2025春季学期班主任工作', start_end_date: '2025.03-2025.07', count: 1 }
      ],
      mentor_roles: [
        { role_id: 3, role_detail: '本科生导师', start_date: '2025-01', end_date: '2025-12', months: 12 }
      ],
      project_applications: [
        { type_id: 11, name: '国家自然科学基金面上项目申报' }
      ],
      academic_reports: [
        { name: '人工智能在教学中的应用', audience: '全院教师', report_date: '2025-04', type_id: 9 }
      ],
      society_roles: [
        { name: '中国计算机学会', position: '理事', level_id: 4, start_end_date: '2025.01-2025.12', months: 12 }
      ],
      custom: {}
    },
    computed: {
      teachingScore: 1265, researchScore: 1840, competitionScore: 80,
      platformScore: 1000, publicServiceScore: 55, totalScore: 4240,
      convertedResearch: 12, avgTotal: 353.33, teachingWorkloadScore: 185
    },
    audit_trail: [],
    audit_logs: [],
    audit_data: null
  }
];

async function setupLocalStorage(page, data) {
  // 先导航到页面域名，确保 localStorage 可访问
  await page.goto(`${BASE_URL}/login`);
  await page.waitForTimeout(300);
  await page.evaluate((d) => {
    for (const [key, value] of Object.entries(d)) {
      localStorage.setItem(key, JSON.stringify(value));
    }
  }, data);
}

async function screenshotPage(page, name, fullPage = true) {
  const filePath = path.join(OUT_DIR, `${name}.png`);
  await page.screenshot({ path: filePath, fullPage });
  console.log(`✓ Screenshot saved: ${filePath}`);
  return filePath;
}

async function login(page, username, password = '123456') {
  await page.goto(`${BASE_URL}/login`);
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(800);

  // 点击账号下拉框
  const selectInput = page.locator('.login-select .el-input__inner, .el-select .el-input__inner').first();
  if (await selectInput.isVisible().catch(() => false)) {
    await selectInput.click();
    await page.waitForTimeout(300);
    // 选择对应选项
    const option = page.locator('.el-select-dropdown__item').filter({ hasText: username }).first();
    if (await option.isVisible().catch(() => false)) {
      await option.click();
    }
  }

  // 填写密码
  const pwdInput = page.locator('input[type="password"]').first();
  if (await pwdInput.isVisible().catch(() => false)) {
    await pwdInput.fill(password);
  }

  // 点击登录按钮
  const btn = page.locator('button').filter({ hasText: /登录|立即登录|Login/i }).first();
  if (await btn.isVisible().catch(() => false)) {
    await btn.click();
  } else {
    await pwdInput.press('Enter');
  }

  await page.waitForTimeout(1500);
}

(async () => {
  if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });

  const browser = await chromium.launch({
    headless: true,
    executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe'
  });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });

  // ========== 1. 登录页 ==========
  console.log('📸 Screenshot: login page...');
  const pageLogin = await context.newPage();
  await pageLogin.goto(`${BASE_URL}/login`);
  await pageLogin.waitForTimeout(1000);
  await screenshotPage(pageLogin, '01_login', false);
  await pageLogin.close();

  // ========== 2. 教师端 - 首页 ==========
  console.log('📸 Screenshot: teacher dashboard...');
  const pageTeacher = await context.newPage();
  await setupLocalStorage(pageTeacher, {
    mock_standards: mockStandards,
    mock_offices: mockOffices,
    mock_users: mockUsers,
    mock_auditFlows: mockAuditFlows,
    mock_applications: mockApplications,
    mock_auditLogs: [],
  });
  await login(pageTeacher, '张老师');
  await pageTeacher.goto(`${BASE_URL}/teacher/dashboard`);
  await pageTeacher.waitForTimeout(1500);
  await screenshotPage(pageTeacher, '02_teacher_dashboard', true);

  // ========== 3. 教师端 - 积分填报 ==========
  console.log('📸 Screenshot: teacher application...');
  await pageTeacher.goto(`${BASE_URL}/teacher/application`);
  await pageTeacher.waitForTimeout(1500);
  await screenshotPage(pageTeacher, '03_teacher_application', true);

  // ========== 4. 教师端 - 历史填报 ==========
  console.log('📸 Screenshot: teacher history...');
  await pageTeacher.goto(`${BASE_URL}/teacher/history`);
  await pageTeacher.waitForTimeout(1500);
  await screenshotPage(pageTeacher, '04_teacher_history', true);
  await pageTeacher.close();

  // ========== 5. 审核端 - 申请列表 ==========
  console.log('📸 Screenshot: reviewer list...');
  const pageReviewer = await context.newPage();
  await setupLocalStorage(pageReviewer, {
    mock_standards: mockStandards,
    mock_offices: mockOffices,
    mock_users: mockUsers,
    mock_auditFlows: mockAuditFlows,
    mock_applications: mockApplications,
    mock_auditLogs: [],
  });
  await login(pageReviewer, '李老师');
  await pageReviewer.goto(`${BASE_URL}/admin/review`);
  await pageReviewer.waitForTimeout(1500);
  await screenshotPage(pageReviewer, '05_reviewer_list', true);

  // ========== 6. 审核端 - 审核详情 ==========
  console.log('📸 Screenshot: reviewer detail...');
  await pageReviewer.goto(`${BASE_URL}/admin/review/app_001`);
  await pageReviewer.waitForTimeout(1500);
  await screenshotPage(pageReviewer, '06_reviewer_detail', true);
  await pageReviewer.close();

  // ========== 7. 管理端 - 积分标准表 ==========
  console.log('📸 Screenshot: admin standards...');
  const pageAdmin = await context.newPage();
  await setupLocalStorage(pageAdmin, {
    mock_standards: mockStandards,
    mock_offices: mockOffices,
    mock_users: mockUsers,
    mock_auditFlows: mockAuditFlows,
    mock_applications: mockApplications,
    mock_auditLogs: [],
  });
  await login(pageAdmin, '王老师');
  await pageAdmin.goto(`${BASE_URL}/admin/standards`);
  await pageAdmin.waitForTimeout(1500);
  await screenshotPage(pageAdmin, '07_admin_standards', true);

  // ========== 8. 管理端 - 字段配置 ==========
  console.log('📸 Screenshot: admin fields...');
  await pageAdmin.goto(`${BASE_URL}/admin/fields`);
  await pageAdmin.waitForTimeout(1500);
  await screenshotPage(pageAdmin, '08_admin_fields', true);

  // ========== 9. 管理端 - 审批流程 ==========
  console.log('📸 Screenshot: admin audit flow...');
  await pageAdmin.goto(`${BASE_URL}/admin/audit-flow`);
  await pageAdmin.waitForTimeout(1500);
  await screenshotPage(pageAdmin, '09_admin_auditflow', true);

  // ========== 10. 管理端 - 人员管理 ==========
  console.log('📸 Screenshot: admin users...');
  await pageAdmin.goto(`${BASE_URL}/admin/users`);
  await pageAdmin.waitForTimeout(1500);
  await screenshotPage(pageAdmin, '10_admin_users', true);

  // ========== 11. 管理端 - 办公室管理 ==========
  console.log('📸 Screenshot: admin offices...');
  await pageAdmin.goto(`${BASE_URL}/admin/offices`);
  await pageAdmin.waitForTimeout(1500);
  await screenshotPage(pageAdmin, '11_admin_offices', true);
  await pageAdmin.close();

  await browser.close();
  console.log('\n✅ All screenshots completed!');
})();
