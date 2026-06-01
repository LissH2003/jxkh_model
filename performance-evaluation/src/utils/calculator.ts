import type { Standards } from '../types'

export interface ApplicationData {
  // 个人概况
  profile: {
    effective_work_months: number
    training_months: number
    engineering_practice_months: number
    domestic_visit_months: number
    abroad_visit_months: number
    prev_total_score: number
  }
  // 教学工作
  teaching_workload: {
    undergrad_teaching_hours: number
    undergrad_guidance_hours: number
    undergrad_subsidy: number
    grad_teaching_hours: number
    grad_guidance_hours: number
    grad_subsidy: number
    teaching_activity_count: number
    teaching_activity_absent: number
  }
  teaching_projects: Array<{ type_id: number; year: string; name: string; leader: string; personal_score: number }>
  teaching_awards: Array<{ level_id: number; name: string; date: string; org: string; personal_score: number }>
  // 科研工作
  research_projects: Array<{ level_id: number; name: string; leader: string; personal_score: number }>
  research_funding: Array<{ name: string; amount: number; personal_amount: number }>
  patents: Array<{ type_id: number; info: string; personal_score: number }>
  publications: Array<{ publisher_type: string; name: string; personal_score: number }>
  papers: Array<{ level_id: number; title: string; journal: string; date: string }>
  research_awards: Array<{ level_id: number; name: string; org: string; personal_score: number }>
  // 指导学生竞赛
  competitions: Array<{ category: string; level_id: number; name: string; total_teachers: number; rank: number; personal_score: number }>
  // 学科建设
  discipline_platform: Array<{ type_id: number; name: string; year: string; leader: string; personal_score: number }>
  teaching_platform: Array<{ type_id: number; name: string; year: string; leader: string; personal_score: number }>
  // 社会公益
  public_services: Array<{ activity_id: number; detail: string; count: number }>
  mentor_roles: Array<{ role_id: number; start_date: string; end_date: string; months: number }>
  project_applications: Array<{ type_id: number; name: string }>
  academic_reports: Array<{ type_id: number; name: string; audience: string; date: string }>
  society_roles: Array<{ level_id: number; name: string; months: number }>
  custom: Record<string, any[]>
}

export function computeScores(data: ApplicationData, standards: Standards, jobLevel: string) {
  // 防御：确保所有必要对象存在
  const profile = data.profile || {}
  const teaching_workload = data.teaching_workload || {}

  // 有效工作时间自动计算：12 - 工程实践 - 国内访学 - 国外访学 - 入职培训
  const autoMonths = Math.max(1, 12
    - (profile.engineering_practice_months || 0)
    - (profile.domestic_visit_months || 0)
    - (profile.abroad_visit_months || 0)
    - (profile.training_months || 0)
  )
  const months = autoMonths

  // 教学工作量
  const undergradScore = ((teaching_workload.undergrad_teaching_hours || 0) + (teaching_workload.undergrad_guidance_hours || 0) + (teaching_workload.undergrad_subsidy || 0)) * 1
  const gradScore = ((teaching_workload.grad_teaching_hours || 0) + (teaching_workload.grad_guidance_hours || 0) + (teaching_workload.grad_subsidy || 0)) * 1
  const activityScore = (teaching_workload.teaching_activity_count || 0) * 1 + (teaching_workload.teaching_activity_absent || 0) * (-2)
  const teachingWorkloadScore = undergradScore + gradScore + activityScore

  // 教学质量工程
  const teachingProjectScore = data.teaching_projects.reduce((sum, item) => {
    const std = standards.teaching_research?.find((s: any) => s.id === item.type_id)
    return sum + (std ? std.score : 0)
  }, 0)

  // 教学获奖
  const teachingAwardScore = data.teaching_awards.reduce((sum, item) => {
    const std = standards.teaching_research?.find((s: any) => s.id === item.level_id)
    return sum + (std ? std.score : 0)
  }, 0)

  const teachingScore = teachingWorkloadScore + teachingProjectScore + teachingAwardScore

  // 科研工作
  const researchProjectScore = data.research_projects.reduce((sum, item) => {
    const std = standards.research?.find((s: any) => s.id === item.level_id)
    return sum + (std ? std.score : 0)
  }, 0)

  const fundingScore = data.research_funding.reduce((sum, item) => sum + item.personal_amount * 3, 0)

  const patentScore = data.patents.reduce((sum, item) => {
    const std = standards.research?.find((s: any) => s.id === item.type_id)
    return sum + (std ? std.score : 0)
  }, 0)

  const pubScoreMap: Record<string, number> = { 'A': 200, 'B': 100, 'C': 50 }
  const publicationScore = data.publications.reduce((sum, item) => sum + (pubScoreMap[item.publisher_type] || 0), 0)

  const paperScore = data.papers.reduce((sum, item) => {
    const std = standards.research?.find((s: any) => s.id === item.level_id)
    return sum + (std ? std.score : 0)
  }, 0)

  const researchAwardScore = data.research_awards.reduce((sum, item) => {
    const std = standards.research?.find((s: any) => s.id === item.level_id)
    return sum + (std ? std.score : 0)
  }, 0)

  const researchScore = researchProjectScore + fundingScore + patentScore + publicationScore + paperScore + researchAwardScore

  // 指导学生竞赛
  const competitionScore = data.competitions.reduce((sum, item) => {
    const std = standards.competition?.find((s: any) => s.id === item.level_id)
    return sum + (std ? std.score : 0)
  }, 0)

  // 学科建设
  const disciplineScore = data.discipline_platform.reduce((sum, item) => {
    const std = standards.research?.find((s: any) => s.id === item.type_id)
    return sum + (std ? std.score : 0)
  }, 0)
  const teachingPlatformScore = data.teaching_platform.reduce((sum, item) => {
    const std = standards.teaching_research?.find((s: any) => s.id === item.type_id)
    return sum + (std ? std.score : 0)
  }, 0)
  const platformScore = disciplineScore + teachingPlatformScore

  // 社会公益
  let publicServiceScore = data.public_services.reduce((sum, item) => {
    const std = standards.public_affairs?.find((s: any) => s.id === item.activity_id)
    return sum + (std ? std.score * item.count : 0)
  }, 0)

  publicServiceScore += data.mentor_roles.reduce((sum, item) => {
    const std = standards.public_affairs?.find((s: any) => s.id === item.role_id)
    return sum + (std ? std.score * (item.months / 12) : 0)
  }, 0)

  // 项目申报未获准 - 上限30
  let projectAppScore = data.project_applications.reduce((sum, item) => {
    const std = standards.public_affairs?.find((s: any) => s.id === item.type_id)
    return sum + (std ? std.score : 0)
  }, 0)
  projectAppScore = Math.min(projectAppScore, 30)
  publicServiceScore += projectAppScore

  publicServiceScore += data.academic_reports.reduce((sum, item) => {
    const std = standards.public_affairs?.find((s: any) => s.id === item.type_id)
    return sum + (std ? std.score : 0)
  }, 0)

  // 学会兼职 - 取最高一项
  const societyScores = data.society_roles.map(item => {
    const std = standards.public_affairs?.find((s: any) => s.id === item.level_id)
    return std ? std.score * (item.months / 12) : 0
  })
  publicServiceScore += societyScores.length > 0 ? Math.max(...societyScores) : 0

  // 自定义模块积分
  let customScore = 0
  const customScores: Record<string, number> = {}
  if (data.custom) {
    Object.keys(data.custom).forEach(key => {
      const arr = data.custom[key] || []
      const s = arr.reduce((sum: number, item: any) => sum + (item.score || 0), 0)
      customScores[key] = s
      customScore += s
    })
  }

  // 总分
  const totalScore = teachingScore + researchScore + competitionScore + platformScore + publicServiceScore + customScore

  // 平均积分（Excel 公式：ROUND(积分/有效工作时间*12, 2)）
  const avg = (v: number) => months > 0 ? +(v / months * 12).toFixed(2) : 0

  // 折算
  const convertMap: Record<string, { ratio: number; limit: number }> = {
    'B2': { ratio: 20, limit: 14 },
    'C1': { ratio: 15, limit: 12 },
    'C2': { ratio: 15, limit: 12 },
    'C3': { ratio: 15, limit: 12 },
    'C4': { ratio: 10, limit: 10 },
    'C5': { ratio: 10, limit: 10 },
    'C6': { ratio: 10, limit: 10 },
    'C7': { ratio: 5, limit: 10 },
    'C8': { ratio: 5, limit: 10 },
    'C9': { ratio: 5, limit: 10 }
  }
  const conv = convertMap[jobLevel] || { ratio: 5, limit: 10 }
  const convertedResearch = Math.min(researchScore / conv.ratio, conv.limit)

  return {
    teachingWorkloadScore,
    teachingProjectScore,
    teachingAwardScore,
    teachingScore,
    researchProjectScore,
    fundingScore,
    patentScore,
    publicationScore,
    paperScore,
    researchAwardScore,
    researchScore,
    competitionScore,
    platformScore,
    publicServiceScore,
    totalScore,
    avgTotal: avg(totalScore),
    avgTeaching: avg(teachingScore),
    avgResearch: avg(researchScore),
    avgCompetition: avg(competitionScore),
    avgPlatform: avg(platformScore),
    avgService: +(avg(publicServiceScore) - 50).toFixed(2),
    convertedResearch: +convertedResearch.toFixed(2),
    projectAppScore, // 单独返回用于显示
    customScore,
    customScores
  }
}
