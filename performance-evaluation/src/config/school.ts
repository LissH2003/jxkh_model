export interface SchoolProfile {
  key: string
  shortName: string
  fullName: string
  collegeName: string
  systemName: string
  systemSubtitle: string
  loginHint: string
  copyrightYear: number
  evaluationYear: number
}

export const SCHOOL_PROFILE: SchoolProfile = {
  key: 'xauat',
  shortName: '建大',
  fullName: '西安建筑科技大学',
  collegeName: '资源工程学院',
  systemName: '教师岗位业绩考核系统',
  systemSubtitle: '教学科研岗年度核算',
  loginHint: '请使用测试账号登录建大版本',
  copyrightYear: 2026,
  evaluationYear: 2026
}
