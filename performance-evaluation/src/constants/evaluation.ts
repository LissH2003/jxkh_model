export const CURRENT_EVALUATION_YEAR = 2025

export const STATUS_TEXT_MAP: Record<string, string> = {
  draft: '草稿',
  pending: '待审核',
  approved: '已通过',
  rejected: '已驳回'
}

export const STATUS_TAG_TYPE_MAP: Record<string, string> = {
  draft: 'info',
  pending: 'warning',
  approved: 'success',
  rejected: 'danger'
}

export function getStatusText(status: string) {
  return STATUS_TEXT_MAP[status] || status
}

export function getStatusTagType(status: string) {
  return STATUS_TAG_TYPE_MAP[status] || 'info'
}
