// Mock API 层 - 模拟轻魔方的数据读写
// 实际项目中，将这些方法替换为真实的轻魔方 API 调用

import { defaultUndergraduateTeachingRecords } from '../mock/undergraduateTeachingRecords'
import type { UndergraduateTeachingRecord } from '../types'

let applications: any[] = JSON.parse(localStorage.getItem('mock_applications') || '[]')
let standards: any = JSON.parse(localStorage.getItem('mock_standards') || 'null')
let offices: any[] = JSON.parse(localStorage.getItem('mock_offices') || '[]')
let users: any[] = JSON.parse(localStorage.getItem('mock_users') || '[]')
let auditFlows: any[] = JSON.parse(localStorage.getItem('mock_auditFlows') || '[]')
let auditLogs: any[] = JSON.parse(localStorage.getItem('mock_auditLogs') || '[]')
let teachingRecords: UndergraduateTeachingRecord[] = JSON.parse(localStorage.getItem('mock_undergraduate_teaching_records') || '[]')

function saveApps() { localStorage.setItem('mock_applications', JSON.stringify(applications)) }
function saveStandards() { localStorage.setItem('mock_standards', JSON.stringify(standards)) }
function saveOffices() { localStorage.setItem('mock_offices', JSON.stringify(offices)) }
function saveUsers() { localStorage.setItem('mock_users', JSON.stringify(users)) }
function saveAuditFlows() { localStorage.setItem('mock_auditFlows', JSON.stringify(auditFlows)) }
function saveLogs() { localStorage.setItem('mock_auditLogs', JSON.stringify(auditLogs)) }
function saveTeachingRecords() { localStorage.setItem('mock_undergraduate_teaching_records', JSON.stringify(teachingRecords)) }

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
      { id: 15, name: '参加院、校组织的学术竞赛活动', score: 2.5, unit: '分/项' },
      { id: 16, name: '研究生赴国际联合培养或短期交流的指导老师', score: 10, unit: '分/次' },
      { id: 17, name: '国家级学会专业委员', score: 5, unit: '分/项·年' },
      { id: 18, name: '省级学会专业委员会副主任以上', score: 2.5, unit: '分/项·年' },
      { id: 19, name: '参加院、校组织的非学术竞赛活动', score: 1, unit: '分/项' },
      { id: 20, name: '为学院联系、推荐和引进人才（普通教师10分/高层次人才100分）', score: 10, unit: '分/人' },
      { id: 21, name: '学院组织的教学、科研等评审会议', score: 1, unit: '分/次' },
      { id: 22, name: '无故不参加学院、系组织的活动', score: -2, unit: '分/次' },
      { id: 23, name: '不按规定时间节点完成工作任务', score: -2, unit: '分/天' }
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
      { id: 18, name: '学术著作(A类出版社)', score: 200, unit: '分/部' },
      { id: 19, name: '学术著作（B类出版社）', score: 100, unit: '分/部' },
      { id: 20, name: '编写国家标准并已经颁布执行', score: 300, unit: '分/部' },
      { id: 21, name: '编写行业、省级标准并已经颁布执行', score: 200, unit: '分/部' },
      { id: 22, name: '编写协会标准并已经颁布执行', score: 150, unit: '分/部' },
      { id: 23, name: '编写团体标准并已经颁布执行', score: 100, unit: '分/部' },
      { id: 24, name: '授权发明专利', score: 40, unit: '分/项' },
      { id: 25, name: '授权实用新型专利、软件著作权', score: 15, unit: '分/项' },
      { id: 26, name: '授权外观设计专利', score: 10, unit: '分/项' },
      { id: 27, name: '专利转让', score: 100, unit: '分/项' },
      { id: 28, name: '国家级科技奖（一等）', score: 10000, unit: '分/项' },
      { id: 29, name: '国家级科技奖（二等）', score: 2000, unit: '分/项' },
      { id: 30, name: '教育部科技奖（一等）', score: 1500, unit: '分/项' },
      { id: 31, name: '教育部科技奖（二等）', score: 750, unit: '分/项' },
      { id: 32, name: '省部级科学技术奖（一等）', score: 1200, unit: '分/项' },
      { id: 33, name: '省部级科学技术奖（二等）', score: 600, unit: '分/项' },
      { id: 34, name: '省部级科学技术奖（三等）', score: 300, unit: '分/项' },
      { id: 35, name: '厅局级科学技术奖（一等）', score: 250, unit: '分/项' },
      { id: 36, name: '厅局级科学技术奖（二等）', score: 150, unit: '分/项' },
      { id: 37, name: '厅局级科学技术奖（三等）', score: 100, unit: '分/项' },
      { id: 38, name: '校级科学技术奖（特等）', score: 75, unit: '分/项' },
      { id: 39, name: '校级科学技术奖（一等）', score: 50, unit: '分/项' },
      { id: 40, name: '校级科学技术奖（二等）', score: 25, unit: '分/项' },
      { id: 41, name: '中国专利金奖', score: 1250, unit: '分/项' },
      { id: 42, name: '中国专利银奖', score: 625, unit: '分/项' },
      { id: 43, name: '中国专利铜奖', score: 375, unit: '分/项' },
      // 学科建设平台部分
      { id: 44, name: '获准国家级科研平台', score: 2000, unit: '分/项' },
      { id: 45, name: '申报国家级科研平台', score: 150, unit: '分/项' },
      { id: 46, name: '获准省级科研平台', score: 600, unit: '分/项' },
      { id: 47, name: '申报省级科研平台', score: 100, unit: '分/项' },
      { id: 48, name: '获准厅级科研平台', score: 150, unit: '分/项' },
      { id: 49, name: '申报厅级科研平台', score: 25, unit: '分/项' },
      { id: 50, name: '获准其他科研平台', score: 50, unit: '分/项' },
      { id: 51, name: '省级一流学科获准', score: 500, unit: '分/项' },
      { id: 52, name: '省级一流学科申报', score: 80, unit: '分/项' },
      { id: 53, name: '一级学科博士点获准', score: 1000, unit: '分/项' },
      { id: 54, name: '一级学科博士点申报', score: 250, unit: '分/项' },
      { id: 55, name: '校级重点学科获准', score: 250, unit: '分/项' },
      { id: 56, name: '校级重点学科申报', score: 30, unit: '分/项' },
      { id: 57, name: '教育部学科评估申报', score: 250, unit: '分/项' },
      { id: 58, name: '教育部学科评估达到C等级', score: 1000, unit: '分/项' },
      { id: 59, name: '教育部学科评估达到B等级', score: 3000, unit: '分/项' }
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
      { id: 18, name: '一般教材（B类出版社）', score: 100, unit: '分/部' },
      { id: 19, name: '院聘教学督导', score: 10, unit: '分/项·年' },
      { id: 20, name: '国家级教学成果特等奖', score: 10000, unit: '分/项' },
      { id: 21, name: '国家级教学成果一等奖', score: 5000, unit: '分/项' },
      { id: 22, name: '国家级教学成果二等奖', score: 2000, unit: '分/项' },
      { id: 23, name: '省级教学成果特等奖', score: 1500, unit: '分/项' },
      { id: 24, name: '省级教学成果一等奖', score: 750, unit: '分/项' },
      { id: 25, name: '省级教学成果二等奖', score: 300, unit: '分/项' },
      { id: 26, name: '校级教学成果特等奖', score: 150, unit: '分/项' },
      { id: 27, name: '校级教学成果一等奖', score: 100, unit: '分/项' },
      { id: 28, name: '校级教学成果二等奖', score: 50, unit: '分/项' },
      { id: 29, name: '省部级优秀教材一等奖', score: 240, unit: '分/部' },
      { id: 30, name: '省部级优秀教材二等奖', score: 150, unit: '分/部' },
      { id: 31, name: '校级优秀教材一等奖', score: 100, unit: '分/部' },
      { id: 32, name: '校级优秀教材二等奖', score: 75, unit: '分/部' },
      { id: 33, name: '教师教学、技能竞赛国家级一等', score: 240, unit: '分/项' },
      { id: 34, name: '教师教学、技能竞赛国家级二等', score: 180, unit: '分/项' },
      { id: 35, name: '教师教学、技能竞赛国家级三等', score: 120, unit: '分/项' },
      { id: 36, name: '教师教学、技能竞赛国家级优秀奖', score: 60, unit: '分/项' },
      { id: 37, name: '教师教学、技能竞赛省级特等', score: 360, unit: '分/项' },
      { id: 38, name: '教师教学、技能竞赛省级一等', score: 240, unit: '分/项' },
      { id: 39, name: '教师教学、技能竞赛省级二等', score: 120, unit: '分/项' },
      { id: 40, name: '教师教学、技能竞赛省级三等', score: 60, unit: '分/项' },
      { id: 41, name: '教师教学、技能竞赛校级/特等/专业年会一等', score: 160, unit: '分/项' },
      { id: 42, name: '教师教学、技能竞赛校级一等/专业年会二等', score: 80, unit: '分/项' },
      { id: 43, name: '教师教学、技能竞赛校级二等/专业年会三等', score: 40, unit: '分/项' },
      { id: 44, name: '教师教学、技能竞赛校级三等', score: 30, unit: '分/项' },
      { id: 45, name: '教师教学、技能竞赛院级一等', score: 30, unit: '分/项' },
      { id: 46, name: '教师教学、技能竞赛院级二等', score: 20, unit: '分/项' },
      { id: 47, name: '教师教学、技能竞赛院级三等', score: 10, unit: '分/项' },
      { id: 48, name: '校级优秀主讲讲师', score: 50, unit: '分/项' },
      { id: 49, name: '国家级教学名师奖', score: 300, unit: '分/项' },
      { id: 50, name: '省级教学名师奖、宝钢优秀教师奖', score: 200, unit: '分/项' },
      { id: 51, name: '校级教学名师奖', score: 100, unit: '分/项' },
      { id: 52, name: '国家级优秀教师荣誉称号', score: 300, unit: '分/项' },
      { id: 53, name: '省级优秀教师荣誉称号', score: 200, unit: '分/项' },
      { id: 54, name: '省级师德标兵荣誉称号', score: 150, unit: '分/项' },
      { id: 55, name: '省级师德先进个人荣誉称号', score: 100, unit: '分/项' },
      { id: 56, name: '校级师德标兵荣誉称号', score: 80, unit: '分/项' },
      { id: 57, name: '校级青年教师标兵荣誉称号', score: 50, unit: '分/项' },
      { id: 58, name: '校级教坛新秀荣誉称号', score: 30, unit: '分/项' },
      { id: 59, name: '优秀毕业设计（论文）、实习指导教师', score: 20, unit: '分/项' },
      { id: 60, name: '优秀本科毕业设计（论文）培育项目结题', score: 10, unit: '分/项' },
      { id: 61, name: '指导学生完成国家级大创项目结题教师', score: 20, unit: '分/项' },
      { id: 62, name: '指导学生完成省级大创项目结题教师', score: 10, unit: '分/项' },
      { id: 63, name: '指导学生完成校级大创项目结题教师', score: 4, unit: '分/项' },
      { id: 64, name: '获准F-G开放实验项目等', score: 2, unit: '分/项' },
      { id: 65, name: '省级优秀博士论文指导教师', score: 200, unit: '分/项' },
      { id: 66, name: '国家一级学会优秀博士论文指导老师', score: 80, unit: '分/项' },
      { id: 67, name: '国家一级学会优秀硕士学位论文指导老师', score: 35, unit: '分/项' },
      { id: 68, name: '研究生获省部级以上科技奖的指导老师', score: 50, unit: '分/项' },
      { id: 69, name: '校级优秀博士论文指导教师', score: 80, unit: '分/项' },
      { id: 70, name: '校级优秀硕士论文指导教师', score: 40, unit: '分/项' },
      { id: 71, name: '中国青少年科技创新奖指导教师', score: 140, unit: '分/项' },
      { id: 72, name: '全国高校辅导员素质能力大赛一等', score: 80, unit: '分/项' },
      { id: 73, name: '全国高校辅导员素质能力大赛二等', score: 30, unit: '分/项' },
      { id: 74, name: '全国高校辅导员素质能力大赛三等', score: 15, unit: '分/项' },
      { id: 75, name: '省级高校辅导员素质能力大赛一等', score: 30, unit: '分/项' },
      { id: 76, name: '省级高校辅导员素质能力大赛二等', score: 15, unit: '分/项' },
      // 教学质量体系及教学实验平台建设部分
      { id: 77, name: '国家级教学类平台、一流专业申报', score: 80, unit: '分/项' },
      { id: 78, name: '国家级教学类平台、一流专业获准', score: 1000, unit: '分/项' },
      { id: 79, name: '省级教学类平台、一流专业申报', score: 50, unit: '分/项' },
      { id: 80, name: '省级教学类平台、一流专业获准', score: 250, unit: '分/项' },
      { id: 81, name: '校级教学类平台、一流专业申报', score: 25, unit: '分/项' },
      { id: 82, name: '校级教学类平台、一流专业获准', score: 100, unit: '分/项' },
      { id: 83, name: '提交专业认证申请', score: 80, unit: '分/项' },
      { id: 84, name: '专业认证申请获批', score: 120, unit: '分/项' },
      { id: 85, name: '提交专业认证自评报告', score: 200, unit: '分/项' },
      { id: 86, name: '专业认证自评报告获批', score: 300, unit: '分/项' },
      { id: 87, name: '专业认证进校考察', score: 400, unit: '分/项' },
      { id: 88, name: '专业认证考察通过', score: 600, unit: '分/项' },
      { id: 89, name: '专业、学位点审核评估', score: 80, unit: '分/项' }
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
      { id: 20, category: '二类', name: '获校级三等级奖', score: 2, unit: '分/项' },
      // 三类竞赛项目
      { id: 21, category: '三类', name: '获国家级特等级奖', score: 40, unit: '分/项' },
      { id: 22, category: '三类', name: '获国家级一等级奖', score: 20, unit: '分/项' },
      { id: 23, category: '三类', name: '获国家级二等级奖', score: 10, unit: '分/项' },
      { id: 24, category: '三类', name: '获国家级三等级奖', score: 8, unit: '分/项' },
      { id: 25, category: '三类', name: '获省级一等级奖', score: 10, unit: '分/项' },
      { id: 26, category: '三类', name: '获省级二等级奖', score: 8, unit: '分/项' },
      { id: 27, category: '三类', name: '获省级三等级奖', score: 6, unit: '分/项' },
      { id: 28, category: '三类', name: '获学校AI素养竞赛奖', score: 3, unit: '分/项' }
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

// 初始化默认办公室
if (!offices || offices.length === 0) {
  offices = [
    { id: 'o1', name: '教务处', description: '负责教学工作审核' },
    { id: 'o2', name: '科研处', description: '负责科研工作审核' },
    { id: 'o3', name: '学生工作处', description: '负责竞赛、学科建设审核' },
    { id: 'o4', name: '学院办公室', description: '负责社会公益审核' },
    { id: 'o5', name: '人事处', description: '负责终审汇总' }
  ]
  saveOffices()
}

// 初始化默认用户
if (!users || users.length === 0) {
  users = [
    { id: 't1', name: '张老师', work_no: 'T001', role: 'teacher', job_level: 'C3', title: '副教授', office_id: '' },
    { id: 'r1', name: '李老师', role: 'reviewer', title: '教务处审核员', office_id: 'o1' },
    { id: 'r2', name: '赵老师', role: 'reviewer', title: '科研处审核员', office_id: 'o2' },
    { id: 'a1', name: '王老师', role: 'admin', title: '系统管理员', office_id: 'o1' }
  ]
  saveUsers()
}

const wangTeacher = users.find((user: any) => user.name === '王老师')
if (wangTeacher && wangTeacher.office_id !== 'o1') {
  wangTeacher.office_id = 'o1'
  saveUsers()
}

if (!teachingRecords || teachingRecords.length === 0) {
  teachingRecords = JSON.parse(JSON.stringify(defaultUndergraduateTeachingRecords))
  saveTeachingRecords()
}

// 初始化默认审批流程
if (!auditFlows || auditFlows.length === 0) {
  auditFlows = [
    { id: 'f1', module_key: 'teaching', module_name: '教学工作积分', office_id: 'o1', step_order: 0 },
    { id: 'f2', module_key: 'research', module_name: '科研工作积分', office_id: 'o2', step_order: 1 },
    { id: 'f3', module_key: 'competition', module_name: '指导学生竞赛', office_id: 'o3', step_order: 2 },
    { id: 'f4', module_key: 'platform', module_name: '学科建设积分', office_id: 'o3', step_order: 3 },
    { id: 'f5', module_key: 'public_service', module_name: '社会公益积分', office_id: 'o4', step_order: 4 },
    { id: 'f6', module_key: 'final', module_name: '终审汇总', office_id: 'o5', step_order: 5 }
  ]
  saveAuditFlows()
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
  // 优先按 id 查找，找不到再按 user_id + year
  let idx = -1
  if (data.id) {
    idx = applications.findIndex(a => a.id === data.id)
  }
  if (idx < 0) {
    idx = applications.findIndex(a => a.user_id === data.user_id && a.year === data.year)
  }
  if (idx >= 0) {
    applications[idx] = { ...applications[idx], ...data, updated_at: new Date().toISOString() }
    saveApps()
    return Promise.resolve({ success: true, data: applications[idx] })
  }
  const newData = { ...data, id: data.id || Date.now().toString(), created_at: new Date().toISOString(), updated_at: new Date().toISOString() }
  applications.push(newData)
  saveApps()
  return Promise.resolve({ success: true, data: newData })
}

export function submitApplication(id: string) {
  const app = applications.find(a => a.id === id)
  if (app) {
    app.status = 'pending'
    app.current_step = 0
    app.submitted_at = new Date().toISOString()
    app.updated_at = new Date().toISOString()
    // 确保 audit_data 从 raw_data 初始化，避免空数据
    if (!app.raw_data) app.raw_data = {}
    app.audit_data = JSON.parse(JSON.stringify(app.raw_data))
    app.audit_logs = []
    app.audit_trail = []
    saveApps()
  }
  return Promise.resolve({ success: true })
}

export function auditApplicationStep(id: string, action: 'approve' | 'reject', comment: string, operator: any) {
  const app = applications.find(a => a.id === id)
  if (!app) return Promise.resolve({ success: false, message: '申请不存在' })

  const step = app.current_step || 0
  const flow = auditFlows.find((f: any) => f.step_order === step)

  // 记录审批轨迹
  const trail = {
    id: Date.now().toString(),
    application_id: id,
    step,
    office_id: flow?.office_id || '',
    module_key: flow?.module_key || '',
    action,
    comment,
    operator_id: operator?.id || '',
    operator_name: operator?.name || '',
    created_at: new Date().toISOString()
  }
  app.audit_trail = [...(app.audit_trail || []), trail]

  if (action === 'approve') {
    const nextStep = step + 1
    const maxStep = Math.max(...auditFlows.map((f: any) => f.step_order), 0)
    if (nextStep > maxStep) {
      app.status = 'approved'
    } else {
      app.current_step = nextStep
    }
  } else {
    app.status = 'rejected'
    app.rejected_step = step
    app.reject_reason = comment
  }

  app.updated_at = new Date().toISOString()
  saveApps()
  saveLogs()
  return Promise.resolve({ success: true })
}

export function logAuditChange(applicationId: string, step: number, officeId: string, moduleKey: string, field: string, oldValue: any, newValue: any, operator: any) {
  const logItem = {
    id: Date.now().toString(),
    application_id: applicationId,
    step,
    office_id: officeId,
    module_key: moduleKey,
    field,
    old_value: oldValue,
    new_value: newValue,
    operator_id: operator?.id || '',
    operator_name: operator?.name || '',
    created_at: new Date().toISOString()
  }
  auditLogs.push(logItem)
  const app = applications.find((a: any) => a.id === applicationId)
  if (app) {
    app.audit_logs = [...(app.audit_logs || []), logItem]
    app.updated_at = new Date().toISOString()
    saveApps()
  }
  saveLogs()
}

export function deleteApplication(id: string) {
  const idx = applications.findIndex(a => a.id === id)
  if (idx >= 0) {
    applications.splice(idx, 1)
    saveApps()
  }
  return Promise.resolve({ success: true })
}

// ==================== Offices API ====================
export function getOffices() { return Promise.resolve([...offices]) }
export function saveOffice(data: any) {
  const idx = offices.findIndex((o: any) => o.id === data.id)
  if (idx >= 0) { offices[idx] = { ...offices[idx], ...data } }
  else { data.id = data.id || 'o' + Date.now(); offices.push(data) }
  saveOffices()
  return Promise.resolve({ success: true, data })
}
export function deleteOffice(id: string) {
  const idx = offices.findIndex((o: any) => o.id === id)
  if (idx >= 0) { offices.splice(idx, 1); saveOffices() }
  return Promise.resolve({ success: true })
}

// ==================== Undergraduate Teaching Records API ====================
function normalizeKeyword(value: unknown) {
  return String(value ?? '').trim().toLowerCase()
}

function getRecordFinalWorkload(record: UndergraduateTeachingRecord) {
  const adjusted = Number(record.adjusted_workload)
  return Number.isFinite(adjusted) ? adjusted : Number(record.final_workload || record.inflated_workload || record.source_workload || 0)
}

function matchTeachingRecord(record: UndergraduateTeachingRecord, filters: any = {}) {
  const keyword = normalizeKeyword(filters.keyword)
  const year = normalizeKeyword(filters.academic_year)
  const semester = normalizeKeyword(filters.semester)
  const workNo = normalizeKeyword(filters.work_no)
  const teacherName = normalizeKeyword(filters.teacher_name)

  if (year && normalizeKeyword(record.academic_year) !== year) return false
  if (semester && normalizeKeyword(record.semester) !== semester) return false
  if (workNo && normalizeKeyword(record.work_no) !== workNo) return false
  if (teacherName && !normalizeKeyword(record.teacher_name).includes(teacherName)) return false
  if (keyword) {
    const haystack = [
      record.department,
      record.course_code,
      record.course_name,
      record.course_display,
      record.class_name,
      record.work_no,
      record.teacher_name
    ].map(normalizeKeyword).join(' ')
    if (!haystack.includes(keyword)) return false
  }
  return true
}

export function getUndergraduateTeachingRecords(filters: any = {}) {
  const list = teachingRecords
    .filter((record) => matchTeachingRecord(record, filters))
    .map((record) => ({ ...record, final_workload: getRecordFinalWorkload(record) }))
  return Promise.resolve(list)
}

export function saveUndergraduateTeachingRecord(data: Partial<UndergraduateTeachingRecord> & { id: string }) {
  const idx = teachingRecords.findIndex((record) => record.id === data.id)
  if (idx < 0) return Promise.reject(new Error('授课记录不存在'))
  const previous = teachingRecords[idx]
  const adjustedInput = data.adjusted_workload as unknown
  const adjusted = adjustedInput === null || adjustedInput === undefined || adjustedInput === ''
    ? null
    : Number(adjustedInput)
  const next: UndergraduateTeachingRecord = {
    ...previous,
    ...data,
    adjusted_workload: Number.isFinite(adjusted as number) ? adjusted as number : null,
    final_workload: Number.isFinite(adjusted as number) ? adjusted as number : previous.inflated_workload,
    status: Number.isFinite(adjusted as number) ? 'adjusted' : (data.status || previous.status || 'pending'),
    adjusted_at: Number.isFinite(adjusted as number) ? new Date().toISOString() : previous.adjusted_at
  }
  teachingRecords[idx] = next
  saveTeachingRecords()
  return Promise.resolve({ success: true, data: { ...next } })
}

export function resetUndergraduateTeachingRecords() {
  teachingRecords = JSON.parse(JSON.stringify(defaultUndergraduateTeachingRecords))
  saveTeachingRecords()
  return Promise.resolve({ success: true })
}

export function getTeacherUndergraduateTeachingSummary(params: any = {}) {
  const user = users.find((item: any) => item.id === params.userId)
  const workNo = normalizeKeyword(params.workNo || user?.work_no)
  const teacherName = normalizeKeyword(params.teacherName || user?.name)
  const yearText = normalizeKeyword(params.academicYear || `${params.year || ''}`)
  const list = teachingRecords.filter((record) => {
    const sameTeacher = (workNo && normalizeKeyword(record.work_no) === workNo) ||
      (teacherName && normalizeKeyword(record.teacher_name) === teacherName)
    if (!sameTeacher) return false
    if (!yearText) return true
    return normalizeKeyword(record.academic_year).includes(yearText) || normalizeKeyword(record.academic_year).includes(String(Number(yearText) - 1))
  }).map((record) => ({ ...record, final_workload: getRecordFinalWorkload(record) }))

  const total = list.reduce((sum, record) => sum + getRecordFinalWorkload(record), 0)
  return Promise.resolve({
    records: list,
    total: +total.toFixed(2),
    count: list.length,
    pendingCount: list.filter((record) => record.status === 'pending').length,
    adjustedCount: list.filter((record) => record.status === 'adjusted').length
  })
}

// ==================== Users API ====================
export function getUsers() { return Promise.resolve([...users]) }
export function getUserById(id: string) {
  const user = users.find((u: any) => u.id === id)
  return Promise.resolve(user ? { ...user } : null)
}
export function saveUser(data: any) {
  const idx = users.findIndex((u: any) => u.id === data.id)
  if (idx >= 0) { users[idx] = { ...users[idx], ...data } }
  else { data.id = data.id || 'u' + Date.now(); users.push(data) }
  saveUsers()
  return Promise.resolve({ success: true, data })
}
export function deleteUser(id: string) {
  const idx = users.findIndex((u: any) => u.id === id)
  if (idx >= 0) { users.splice(idx, 1); saveUsers() }
  return Promise.resolve({ success: true })
}

// ==================== AuditFlow API ====================
export function getAuditFlows() { return Promise.resolve([...auditFlows].sort((a: any, b: any) => a.step_order - b.step_order)) }
export function saveAuditFlow(data: any) {
  const idx = auditFlows.findIndex((f: any) => f.id === data.id)
  if (idx >= 0) { auditFlows[idx] = { ...auditFlows[idx], ...data } }
  else { data.id = data.id || 'f' + Date.now(); auditFlows.push(data) }
  saveAuditFlows()
  return Promise.resolve({ success: true, data })
}
export function deleteAuditFlow(id: string) {
  const idx = auditFlows.findIndex((f: any) => f.id === id)
  if (idx >= 0) { auditFlows.splice(idx, 1); saveAuditFlows() }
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
export function login(username: string, password: string) {
  const user = users.find((u: any) => u.name === username)
  if (user && password === '123456') {
    return Promise.resolve({ token: 'mock_token_' + user.id, userInfo: { ...user } })
  }
  return Promise.reject(new Error('用户名或密码错误'))
}

export function getCurrentUser() {
  const saved = localStorage.getItem('userInfo')
  return Promise.resolve(saved ? JSON.parse(saved) : null)
}

// ==================== Field Config API ====================
let fieldConfigs: any[] = JSON.parse(localStorage.getItem('mock_fieldConfigs') || '[]')
function saveFieldConfigs() { localStorage.setItem('mock_fieldConfigs', JSON.stringify(fieldConfigs)) }

const defaultFieldConfigs = [
  {
    id: 'profile', label: '个人概况', moduleKey: 'profile', children: [
      { id: 'profile_basic', label: '基本信息', children: [
        { id: 'profile_name', label: '姓名', path: 'profile.name', type: '接口同步' },
        { id: 'profile_title', label: '职称', path: 'profile.title', type: '接口同步' },
        { id: 'profile_job_level', label: '岗位等级', path: 'profile.job_level', type: '接口同步' },
      ]},
      { id: 'profile_work', label: '工作情况', children: [
        { id: 'profile_engineering', label: '工程实践时间（月）', path: 'profile.engineering_practice_months', type: '手动填写' },
        { id: 'profile_domestic', label: '国内访学时间（月）', path: 'profile.domestic_visit_months', type: '手动填写' },
        { id: 'profile_abroad', label: '国外访学时间（月）', path: 'profile.abroad_visit_months', type: '手动填写' },
        { id: 'profile_training', label: '入职培训时间（月）', path: 'profile.training_months', type: '手动填写' },
        { id: 'profile_effective', label: '有效工作时间（月）', path: 'profile.effective_work_months', type: '自动计算' },
      ]},
      { id: 'profile_score', label: '积分情况', children: [
        { id: 'profile_prev_total', label: '上一聘期总积分', path: 'profile.prev_total_score', type: '手动填写' },
        { id: 'profile_avg_total', label: '平均年积分', path: 'computed.avgTotal', type: '自动计算' },
        { id: 'profile_avg_teaching', label: '平均年教学积分', path: 'computed.avgTeaching', type: '自动计算' },
        { id: 'profile_avg_research', label: '平均年科研积分', path: 'computed.avgResearch', type: '自动计算' },
        { id: 'profile_avg_competition', label: '平均创新竞赛积分', path: 'computed.avgCompetition', type: '自动计算' },
        { id: 'profile_avg_platform', label: '平均平台建设积分', path: 'computed.avgPlatform', type: '自动计算' },
        { id: 'profile_avg_service', label: '平均公共事务积分', path: 'computed.avgService', type: '自动计算' },
      ]},
    ]
  },
  {
    id: 'teaching', label: '教学工作积分', moduleKey: 'teaching', children: [
      { id: 'teaching_workload', label: '2.1 教学工作量积分', children: [
        { id: 'tw_undergrad_hours', label: '本科生授课学时', path: 'teaching_workload.undergrad_teaching_hours', type: '接口同步' },
        { id: 'tw_undergrad_guide', label: '本科生指导学时', path: 'teaching_workload.undergrad_guidance_hours', type: '手动填写' },
        { id: 'tw_undergrad_subsidy', label: '本科生南校区补贴', path: 'teaching_workload.undergrad_subsidy', type: '手动填写' },
        { id: 'tw_grad_hours', label: '研究生授课学时', path: 'teaching_workload.grad_teaching_hours', type: '接口同步' },
        { id: 'tw_grad_guide', label: '研究生指导学时', path: 'teaching_workload.grad_guidance_hours', type: '手动填写' },
        { id: 'tw_grad_subsidy', label: '研究生补贴', path: 'teaching_workload.grad_subsidy', type: '手动填写' },
        { id: 'tw_activity_count', label: '教学法活动参加次数', path: 'teaching_workload.teaching_activity_count', type: '手动填写' },
        { id: 'tw_activity_absent', label: '无故不参加次数', path: 'teaching_workload.teaching_activity_absent', type: '手动填写' },
      ]},
      { id: 'teaching_projects', label: '2.2 教学质量工程项目', children: [
        { id: 'teaching_projects_table', label: '教学质量工程项目表格', path: 'teaching_projects', type: '手动填写' },
      ]},
      { id: 'teaching_awards', label: '2.3 教学获奖', children: [
        { id: 'teaching_awards_table', label: '教学获奖表格', path: 'teaching_awards', type: '手动填写' },
      ]},
    ]
  },
  {
    id: 'research', label: '科研工作积分', moduleKey: 'research', children: [
      { id: 'research_projects', label: '3.1 纵向项目', children: [
        { id: 'research_projects_table', label: '纵向项目表格', path: 'research_projects', type: '下拉选择' },
      ]},
      { id: 'research_funding', label: '3.2 横向项目（到款经费）', children: [
        { id: 'research_funding_table', label: '横向项目表格', path: 'research_funding', type: '手动填写' },
      ]},
      { id: 'research_patents', label: '3.3 专利', children: [
        { id: 'research_patents_table', label: '专利表格', path: 'patents', type: '下拉选择' },
      ]},
      { id: 'research_publications', label: '3.4 出版著作、教材', children: [
        { id: 'research_publications_table', label: '出版著作表格', path: 'publications', type: '下拉选择' },
      ]},
      { id: 'research_papers', label: '3.5 核心期刊论文', children: [
        { id: 'research_papers_table', label: '论文表格', path: 'papers', type: '下拉选择' },
      ]},
      { id: 'research_awards', label: '3.6 科研获奖', children: [
        { id: 'research_awards_table', label: '科研获奖表格', path: 'research_awards', type: '下拉选择' },
      ]},
    ]
  },
  {
    id: 'competition', label: '指导学生竞赛', moduleKey: 'competition', children: [
      { id: 'competition_table', label: '竞赛获奖记录', children: [
        { id: 'competition_table_field', label: '竞赛获奖表格', path: 'competitions', type: '下拉选择' },
      ]},
    ]
  },
  {
    id: 'platform', label: '学科建设积分', moduleKey: 'platform', children: [
      { id: 'platform_discipline', label: '5.1 学科及科研平台建设', children: [
        { id: 'platform_discipline_table', label: '学科平台建设表格', path: 'discipline_platform', type: '下拉选择' },
      ]},
      { id: 'platform_teaching', label: '5.2 教学质量体系及教学实验平台建设', children: [
        { id: 'platform_teaching_table', label: '教学平台建设表格', path: 'teaching_platform', type: '下拉选择' },
      ]},
    ]
  },
  {
    id: 'public_service', label: '社会公益积分', moduleKey: 'public_service', children: [
      { id: 'ps_services', label: '6.1 学院公共服务/一般活动', children: [
        { id: 'ps_services_table', label: '一般活动表格', path: 'public_services', type: '下拉选择' },
      ]},
      { id: 'ps_mentor', label: '6.2 导师、班主任和兼职辅导员', children: [
        { id: 'ps_mentor_table', label: '导师/班主任表格', path: 'mentor_roles', type: '下拉选择' },
      ]},
      { id: 'ps_project_app', label: '6.3 项目申报未获准', children: [
        { id: 'ps_project_app_table', label: '项目申报表格', path: 'project_applications', type: '下拉选择' },
      ]},
      { id: 'ps_reports', label: '6.4 学术报告情况', children: [
        { id: 'ps_reports_table', label: '学术报告表格', path: 'academic_reports', type: '下拉选择' },
      ]},
      { id: 'ps_society', label: '6.5 学会兼职情况', children: [
        { id: 'ps_society_table', label: '学会兼职表格', path: 'society_roles', type: '下拉选择' },
      ]},
    ]
  }
]

if (!fieldConfigs || fieldConfigs.length === 0) {
  fieldConfigs = JSON.parse(JSON.stringify(defaultFieldConfigs))
  saveFieldConfigs()
}

export function getFieldConfigs() { return Promise.resolve(JSON.parse(JSON.stringify(fieldConfigs))) }
export function saveFieldConfigData(data: any[]) {
  fieldConfigs = JSON.parse(JSON.stringify(data))
  saveFieldConfigs()
  return Promise.resolve({ success: true })
}

export function uploadEvidenceFile(file: File) {
  const id = Date.now().toString()
  return Promise.resolve({
    id,
    file_path: `mock/evidences/${id}-${file.name}`,
    file_name: file.name,
    file_size: file.size,
    mime_type: file.type,
    uploaded_at: new Date().toISOString()
  })
}

export function deleteEvidenceFile() {
  return Promise.resolve({ success: true })
}

export function createEvidenceFileUrl(filePath: string) {
  return Promise.resolve(filePath)
}
