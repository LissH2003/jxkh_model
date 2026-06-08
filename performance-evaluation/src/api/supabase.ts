import { SCHOOL_PROFILE } from '../config/school'
import { CURRENT_EVALUATION_YEAR } from '../constants/evaluation'
import { getSupabaseClient, invokeBusinessFunction } from '../lib/supabase'

type ApiResult<T = any> = {
  success?: boolean
  data?: T
  message?: string
}

function qs(params: Record<string, string | number | undefined>) {
  const query = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== '') query.set(key, String(value))
  })
  const value = query.toString()
  return value ? `?${value}` : ''
}

function schoolYearQuery(year = CURRENT_EVALUATION_YEAR) {
  return qs({ school: SCHOOL_PROFILE.key, year })
}

async function request<T = any>(path: string, init?: RequestInit): Promise<T> {
  return invokeBusinessFunction<T>(path, init)
}

async function post<T = ApiResult>(path: string, body?: unknown): Promise<T> {
  return request<T>(path, {
    method: 'POST',
    body: JSON.stringify(body ?? {})
  })
}

async function put<T = ApiResult>(path: string, body?: unknown): Promise<T> {
  return request<T>(path, {
    method: 'PUT',
    body: JSON.stringify(body ?? {})
  })
}

export function getApplications() {
  return request<any[]>(`applications${schoolYearQuery()}`)
}

export function getApplicationById(id: string) {
  return request<any | null>(`applications/${encodeURIComponent(id)}`)
}

export function getMyApplication(userId: string, year: number) {
  return request<any | null>(`applications/my${qs({ school: SCHOOL_PROFILE.key, year, userId })}`)
}

export function getMyApplications(userId: string) {
  return request<any[]>(`applications/my${qs({ school: SCHOOL_PROFILE.key, userId })}`)
}

export function saveApplication(data: any) {
  const id = data.id ? encodeURIComponent(data.id) : 'new'
  return post<ApiResult>(`applications/${id}/save-draft`, data)
}

export function submitApplication(id: string) {
  return post<ApiResult>(`applications/${encodeURIComponent(id)}/submit`)
}

export function auditApplicationStep(
  id: string,
  action: 'approve' | 'reject',
  comment: string,
  operator: any
) {
  return post<ApiResult>(`applications/${encodeURIComponent(id)}/${action}`, { comment, operator })
}

export function logAuditChange(
  applicationId: string,
  step: number,
  officeId: string,
  moduleKey: string,
  field: string,
  oldValue: any,
  newValue: any,
  operator: any
) {
  return post<ApiResult>(`applications/${encodeURIComponent(applicationId)}/revise`, {
    step,
    officeId,
    moduleKey,
    field,
    oldValue,
    newValue,
    operator
  })
}

export function deleteApplication(id: string) {
  return request<ApiResult>(`applications/${encodeURIComponent(id)}`, { method: 'DELETE' })
}

export function getOffices() {
  return request<any[]>(`offices${schoolYearQuery()}`)
}

export function saveOffice(data: any) {
  return post<ApiResult>('offices/save', { school: SCHOOL_PROFILE.key, ...data })
}

export function deleteOffice(id: string) {
  return request<ApiResult>(`offices/${encodeURIComponent(id)}`, { method: 'DELETE' })
}

export function getUsers() {
  return request<any[]>(`users${qs({ school: SCHOOL_PROFILE.key })}`)
}

export function getUserById(id: string) {
  return request<any | null>(`users/${encodeURIComponent(id)}`)
}

export function saveUser(data: any) {
  return post<ApiResult>('users/save', { school: SCHOOL_PROFILE.key, ...data })
}

export function deleteUser(id: string) {
  return request<ApiResult>(`users/${encodeURIComponent(id)}`, { method: 'DELETE' })
}

export function getAuditFlows() {
  return request<any[]>(`workflow-configs${schoolYearQuery()}`)
}

export function saveAuditFlow(data: any) {
  return post<ApiResult>('workflow-configs/save', { school: SCHOOL_PROFILE.key, ...data })
}

export function deleteAuditFlow(id: string) {
  return request<ApiResult>(`workflow-configs/${encodeURIComponent(id)}`, { method: 'DELETE' })
}

export function getStandards() {
  return request<any>(`standards${schoolYearQuery()}`)
}

export function updateStandards(data: any) {
  return put<ApiResult>(`standards${schoolYearQuery()}`, data)
}

export async function login(username: string, password: string) {
  const client = await getSupabaseClient()
  if (!client) throw new Error('Supabase is disabled.')

  const { error } = await client.auth.signInWithPassword({ email: username, password })
  if (error) throw error

  return request<{ token: string; userInfo: any }>('auth/me')
}

export function getCurrentUser() {
  return request<any | null>('auth/me')
}

export function getFieldConfigs() {
  return request<any[]>(`field-configs${schoolYearQuery()}`)
}

export function saveFieldConfigData(data: any[]) {
  return put<ApiResult>(`field-configs${schoolYearQuery()}`, data)
}

export async function uploadEvidenceFile(
  file: File,
  context: { year: number; userId: string; applicationId?: string }
) {
  const client = await getSupabaseClient()
  if (!client) throw new Error('Supabase is disabled.')

  const safeName = file.name.replace(/[^\w.\-\u4e00-\u9fa5]/g, '_')
  const randomId = typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`
  const path = [
    SCHOOL_PROFILE.key,
    String(context.year),
    context.userId || 'anonymous',
    context.applicationId || 'draft',
    `${randomId}-${safeName}`
  ].join('/')

  const { error } = await client.storage.from('evidences').upload(path, file, {
    cacheControl: '3600',
    upsert: false
  })

  if (error) throw error

  return {
    id: randomId,
    file_path: path,
    file_name: file.name,
    file_size: file.size,
    mime_type: file.type,
    uploaded_at: new Date().toISOString()
  }
}

export async function deleteEvidenceFile(filePath: string) {
  if (!filePath) return { success: true }

  const client = await getSupabaseClient()
  if (!client) throw new Error('Supabase is disabled.')

  const { error } = await client.storage.from('evidences').remove([filePath])
  if (error) throw error

  return { success: true }
}

export async function createEvidenceFileUrl(filePath: string) {
  if (!filePath) return ''

  const client = await getSupabaseClient()
  if (!client) throw new Error('Supabase is disabled.')

  const { data, error } = await client.storage.from('evidences').createSignedUrl(filePath, 300)
  if (error) throw error

  return data.signedUrl
}
