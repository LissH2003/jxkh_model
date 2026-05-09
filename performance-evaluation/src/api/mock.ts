// Mock API 层 - 模拟轻魔方的数据读写
// 实际项目中，将这些方法替换为真实的轻魔方 API 调用

let applications: any[] = JSON.parse(localStorage.getItem('mock_applications') || '[]')
let standards: any = JSON.parse(localStorage.getItem('mock_standards') || 'null')
let auditLogs: any[] = JSON.parse(localStorage.getItem('mock_auditLogs') || '[]')

function saveApps() { localStorage.setItem('mock_applications', JSON.stringify(applications)) }
function saveStandards() { localStorage.setItem('mock_standards', JSON.stringify(standards)) }
function saveLogs() { localStorage.setItem('mock_auditLogs', JSON.stringify(auditLogs)) }

// 初始化默认标准表
if (!standards) {
  standards = {
    public_affairs: [
      { id: 1, name: '班主任、兼职辅导员（雁塔）', score: 20, unit: '分/项·年' },
      { id: 2, name: '班主任、兼职辅导员（草堂）', score: 40, unit: '分/项·年' },
      { id: 3, name: '本科生导师、青年教师指导教师', score: 5, unit: '分/项·年' },
      { id: 4, name: '国家级学会理事、二级学会常务理事', score: 10, unit: '分/项·年' },
      { id: 5, name: '国家教指委委员', score: 25, unit: '分/项·年' },
      { id: 6, name: '省级学会常务理事', score: 5, unit: '分/项·年' },
      { id: 7, name: '参加国外学术会议并作报告', score: 5, unit: '分/次' },
      { id: 8, name: '参加国内学术会议并作报告', score: 1.5, unit: '分/次' },
      { id: 9, name: '在学校、学院作学术报告', score: 1, unit: '分/次' },
      { id: 10, name: '赴高校进行招生宣传报告', score: 2, unit: '分/次' },
      { id: 11, name: '省级重点（大）、国家级项目申报', score: 10, unit: '分/项' },
      { id: 12, name: '厅级重点（大）、省级项目申报', score: 7.5, unit: '分/项' },
      { id: 13, name: '校级重点（大）、厅级项目申报', score: 2.5, unit: '分/项' },
      { id: 14, name: '指导大学生创新创业竞赛', score: 2.5, unit: '分/项·年' },
      { id: 15, name: '参加院、校组织的学术竞赛活动', score: 2.5, unit: '分/项' }
    ],
    research: [
      { id: 1, name: '国家重大科技专项、国家重点研发计划', score: 1000, unit: '分/项' },
      { id: 2, name: '国家自然科学基金重点项目', score: 750, unit: '分/项' },
      { id: 3, name: '省级重大、国家级面上基金及以上', score: 500, unit: '分/项' },
      { id: 4, name: '国家青年基金、省部级重点项目', score: 250, unit: '分/项' },
      { id: 5, name: '省部级基金一般项目、博士后基金', score: 100, unit: '分/项' },
      { id: 6, name: '厅局级及其他纵向研究项目', score: 25, unit: '分/项' },
      { id: 7, name: '科研到款经费', score: 3, unit: '分/万元' },
      { id: 8, name: '院定A类期刊', score: 200, unit: '分/篇' },
      { id: 9, name: 'SCI一区、SSCI、院定B类期刊', score: 150, unit: '分/篇' },
      { id: 10, name: 'SCI二区、院定C类期刊', score: 75, unit: '分/篇' },
      { id: 11, name: 'SCI三区、EI期刊、院定D类期刊', score: 50, unit: '分/篇' },
      { id: 12, name: 'SCI四区、院定E类期刊', score: 30, unit: '分/篇' },
      { id: 13, name: 'CSSCI核心期刊、CSCD核心期刊', score: 20, unit: '分/篇' },
      { id: 14, name: 'SCD期刊', score: 15, unit: '分/篇' },
      { id: 15, name: '核心期刊、CSSCI和CSCD扩展', score: 10, unit: '分/篇' },
      { id: 16, name: 'EI会议、ISTP', score: 5, unit: '分/篇' },
      { id: 17, name: 'SCI、SSCI他引一次', score: 1, unit: '分/次' },
      { id: 18, name: '学术著作(A类出版社)', score: 200, unit: '分/部' }
    ],
    teaching: [
      { id: 1, name: '本科生、研究生教学工作', score: 1, unit: '分/标准学时' },
      { id: 2, name: '教学法活动', score: 1, unit: '分/次' },
      { id: 3, name: '研究生指导工作量', score: 1, unit: '分/标准学时' },
      { id: 4, name: '无故不参加教学法活动', score: -2, unit: '分/次' }
    ],
    teaching_research: [
      { id: 1, name: '国家级教学项目', score: 500, unit: '分/项' },
      { id: 2, name: '省部级教改攻关', score: 250, unit: '分/项' },
      { id: 3, name: '省部级教改重点', score: 200, unit: '分/项' },
      { id: 4, name: '省部级教学项目', score: 100, unit: '分/项' },
      { id: 5, name: '校级重点教学项目', score: 70, unit: '分/项' },
      { id: 6, name: '校级教学项目', score: 40, unit: '分/项' },
      { id: 7, name: '国家级质量工程（团队、课程）', score: 500, unit: '分/项' },
      { id: 8, name: '国家级平台上线课程', score: 100, unit: '分/项' },
      { id: 9, name: '省级质量工程（团队、课程）', score: 200, unit: '分/项' },
      { id: 10, name: '校级质量工程（团队、课程）', score: 100, unit: '分/项' },
      { id: 11, name: 'CSSCI教改期刊', score: 200, unit: '分/篇' },
      { id: 12, name: '中文核心教改期刊', score: 100, unit: '分/篇' },
      { id: 13, name: '教改期刊', score: 50, unit: '分/篇' },
      { id: 14, name: '教改会议论文', score: 10, unit: '分/篇' },
      { id: 15, name: '国家级规划教材', score: 500, unit: '分/部' },
      { id: 16, name: '省部级规划教材', score: 250, unit: '分/部' },
      { id: 17, name: '一般教材（A类出版社）', score: 200, unit: '分/部' },
      { id: 18, name: '一般教材（B类出版社）', score: 100, unit: '分/部' }
    ],
    competition: [
      { id: 1, category: '一类', name: '获国家级特等级奖', score: 140, unit: '分/项' },
      { id: 2, category: '一类', name: '获国家级一等级奖', score: 80, unit: '分/项' },
      { id: 3, category: '一类', name: '获国家级二等级奖', score: 40, unit: '分/项' },
      { id: 4, category: '一类', name: '获国家级三等级奖', score: 20, unit: '分/项' },
      { id: 5, category: '一类', name: '获省级一等级奖', score: 40, unit: '分/项' },
      { id: 6, category: '一类', name: '获省级二等级奖', score: 20, unit: '分/项' },
      { id: 7, category: '一类', name: '获省级三等级奖', score: 10, unit: '分/项' },
      { id: 8, category: '一类', name: '获校级一等级奖', score: 10, unit: '分/项' },
      { id: 9, category: '一类', name: '获校级二等级奖', score: 8, unit: '分/项' },
      { id: 10, category: '一类', name: '获校级三等级奖', score: 6, unit: '分/项' },
      { id: 11, category: '二类', name: '获国家级特等级奖', score: 80, unit: '分/项' },
      { id: 12, category: '二类', name: '获国家级一等级奖', score: 40, unit: '分/项' },
      { id: 13, category: '二类', name: '获国家级二等级奖', score: 20, unit: '分/项' },
      { id: 14, category: '二类', name: '获国家级三等级奖', score: 10, unit: '分/项' },
      { id: 15, category: '二类', name: '获省级一等级奖', score: 20, unit: '分/项' },
      { id: 16, category: '二类', name: '获省级二等级奖', score: 10, unit: '分/项' },
      { id: 17, category: '二类', name: '获省级三等级奖', score: 8, unit: '分/项' },
      { id: 18, category: '二类', name: '获校级一等级奖', score: 6, unit: '分/项' },
      { id: 19, category: '二类', name: '获校级二等级奖', score: 3, unit: '分/项' },
      { id: 20, category: '二类', name: '获校级三等级奖', score: 2, unit: '分/项' }
    ],
    job_requirements: [
      { level: 'B2', teaching_min: 94, research_min: 390, service_min: 50 },
      { level: 'C1', teaching_min: 82, research_min: 300, service_min: 50 },
      { level: 'C2', teaching_min: 82, research_min: 260, service_min: 50 },
      { level: 'C3', teaching_min: 82, research_min: 210, service_min: 50 },
      { level: 'C4', teaching_min: 70, research_min: 188, service_min: 50 },
      { level: 'C5', teaching_min: 70, research_min: 165, service_min: 50 },
      { level: 'C6', teaching_min: 70, research_min: 135, service_min: 50 },
      { level: 'C7', teaching_min: 55, research_min: 120, service_min: 50 },
      { level: 'C8', teaching_min: 55, research_min: 105, service_min: 50 },
      { level: 'C9', teaching_min: 55, research_min: 75, service_min: 50 }
    ]
  }
  saveStandards()
}

// ==================== Applications API ====================
export function getApplications() { return Promise.resolve([...applications]) }

export function getApplicationById(id: string) {
  const app = applications.find(a => a.id === id)
  return Promise.resolve(app ? { ...app } : null)
}

export function getMyApplication(userId: string, year: number) {
  const app = applications.find(a => a.user_id === userId && a.year === year)
  return Promise.resolve(app ? { ...app } : null)
}

export function getMyApplications(userId: string) {
  const list = applications.filter(a => a.user_id === userId).sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
  return Promise.resolve(list.map((a: any) => ({ ...a })))
}

export function saveApplication(data: any) {
  // 同一用户同一年度只有一条记录
  const idx = applications.findIndex(a => a.user_id === data.user_id && a.year === data.year)
  if (idx >= 0) {
    applications[idx] = { ...applications[idx], ...data, updated_at: new Date().toISOString() }
  } else {
    data.id = Date.now().toString()
    data.created_at = new Date().toISOString()
    data.updated_at = data.created_at
    applications.push(data)
  }
  saveApps()
  return Promise.resolve({ success: true, data })
}

export function submitApplication(id: string) {
  const app = applications.find(a => a.id === id)
  if (app) {
    app.status = 'pending'
    app.submitted_at = new Date().toISOString()
    app.updated_at = new Date().toISOString()
    saveApps()
  }
  return Promise.resolve({ success: true })
}

export function auditApplication(id: string, action: 'approve' | 'reject', comment: string) {
  const app = applications.find(a => a.id === id)
  if (app) {
    app.status = action === 'approve' ? 'approved' : 'rejected'
    if (action === 'reject') app.reject_reason = comment
    saveApps()
    auditLogs.push({
      id: Date.now().toString(),
      application_id: id,
      action,
      comment,
      created_at: new Date().toISOString()
    })
    saveLogs()
  }
  return Promise.resolve({ success: true })
}

// ==================== Standards API ====================
export function getStandards() { return Promise.resolve({ ...standards }) }
export function updateStandards(data: any) {
  standards = data
  saveStandards()
  return Promise.resolve({ success: true })
}

// ==================== Auth API ====================
const mockUsers = [
  { id: 't1', name: '张老师', role: 'teacher', job_level: 'C3', title: '副教授' },
  { id: 'r1', name: '李老师', role: 'reviewer', title: '行政办老师' },
  { id: 'a1', name: '王老师', role: 'admin', title: '系统管理员' }
]

export function login(username: string, password: string) {
  const user = mockUsers.find(u => u.name === username)
  if (user && password === '123456') {
    return Promise.resolve({ token: 'mock_token_' + user.id, userInfo: user })
  }
  return Promise.reject(new Error('用户名或密码错误'))
}

export function getCurrentUser() {
  const saved = localStorage.getItem('userInfo')
  return Promise.resolve(saved ? JSON.parse(saved) : null)
}
