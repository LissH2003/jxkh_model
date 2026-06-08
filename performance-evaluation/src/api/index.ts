import * as mockApi from './mock'
import * as supabaseApi from './supabase'
import { isSupabaseEnabled } from '../lib/supabase'

// 统一 API 门面：
// 1) 先把页面对 mock 的直接依赖去掉
// 2) 后续逐个函数切换到 supabase 实现时，只改这里
// 3) 页面只调用业务语义函数，不直接接触 Supabase 表或外部 provider 字段
const api = isSupabaseEnabled ? supabaseApi : mockApi
const configApi = mockApi

export const backendMode = isSupabaseEnabled ? 'supabase-p0-hybrid' : 'mock'

export const getApplications = api.getApplications
export const getApplicationById = api.getApplicationById
export const getMyApplication = api.getMyApplication
export const getMyApplications = api.getMyApplications
export const saveApplication = api.saveApplication
export const submitApplication = api.submitApplication
export const auditApplicationStep = api.auditApplicationStep
export const logAuditChange = api.logAuditChange
export const deleteApplication = api.deleteApplication

export const getOffices = api.getOffices
export const saveOffice = api.saveOffice
export const deleteOffice = api.deleteOffice

export const getUndergraduateTeachingRecords = mockApi.getUndergraduateTeachingRecords
export const saveUndergraduateTeachingRecord = mockApi.saveUndergraduateTeachingRecord
export const resetUndergraduateTeachingRecords = mockApi.resetUndergraduateTeachingRecords
export const getTeacherUndergraduateTeachingSummary = mockApi.getTeacherUndergraduateTeachingSummary

export const getUsers = api.getUsers
export const getUserById = api.getUserById
export const saveUser = api.saveUser
export const deleteUser = api.deleteUser

export const getAuditFlows = api.getAuditFlows
export const saveAuditFlow = api.saveAuditFlow
export const deleteAuditFlow = api.deleteAuditFlow

export const getStandards = configApi.getStandards
export const updateStandards = isSupabaseEnabled ? mockApi.updateStandards : api.updateStandards

export const login = api.login
export const getCurrentUser = api.getCurrentUser

export const getFieldConfigs = configApi.getFieldConfigs
export const saveFieldConfigData = isSupabaseEnabled ? mockApi.saveFieldConfigData : api.saveFieldConfigData

export const uploadEvidenceFile = api.uploadEvidenceFile
export const deleteEvidenceFile = api.deleteEvidenceFile
export const createEvidenceFileUrl = api.createEvidenceFileUrl
