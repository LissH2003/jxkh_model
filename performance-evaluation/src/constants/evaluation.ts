import { SCHOOL_PROFILE } from '../config/school'

export const CURRENT_EVALUATION_YEAR = SCHOOL_PROFILE.evaluationYear

export const STATUS_TEXT_MAP: Record<string, string> = {
  draft: '草稿',
  pending: '待初审',
  submitted: '待初审',
  center_review: '中心初审',
  office_review: '办公室复查',
  leader_review: '领导终审',
  archived: '已归档',
  rejected: '已驳回'
}

export const STATUS_TAG_TYPE_MAP: Record<string, string> = {
  draft: 'info',
  pending: 'warning',
  submitted: 'warning',
  center_review: 'warning',
  office_review: 'warning',
  leader_review: 'warning',
  archived: 'success',
  rejected: 'danger'
}

export function getStatusText(status: string) {
  return STATUS_TEXT_MAP[status] || status
}

export function getStatusTagType(status: string) {
  return STATUS_TAG_TYPE_MAP[status] || 'info'
}
