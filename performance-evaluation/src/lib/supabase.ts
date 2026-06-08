import type { SupabaseClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const isSupabaseEnabled = import.meta.env.VITE_USE_SUPABASE === 'true'
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey)

let client: SupabaseClient | null = null

export async function getSupabaseClient() {
  if (!isSupabaseEnabled) return null
  if (!isSupabaseConfigured) {
    throw new Error('Supabase is enabled, but VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY is missing.')
  }
  if (!client) {
    const { createClient } = await import('@supabase/supabase-js')
    client = createClient(supabaseUrl, supabaseAnonKey)
  }
  return client
}

export async function invokeBusinessFunction<T>(
  path: string,
  init: RequestInit = {}
): Promise<T> {
  if (!isSupabaseEnabled) {
    throw new Error('Supabase business API is disabled.')
  }
  if (!isSupabaseConfigured) {
    throw new Error('Supabase is enabled, but VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY is missing.')
  }

  const client = await getSupabaseClient()
  const { data: sessionData } = await client!.auth.getSession()
  const token = sessionData.session?.access_token
  const url = `${supabaseUrl.replace(/\/$/, '')}/functions/v1/${path.replace(/^\//, '')}`
  const headers = new Headers(init.headers)
  headers.set('apikey', supabaseAnonKey)
  headers.set('Content-Type', headers.get('Content-Type') || 'application/json')
  if (token) headers.set('Authorization', `Bearer ${token}`)

  const response = await fetch(url, { ...init, headers })
  const text = await response.text()
  const payload = text ? JSON.parse(text) : null

  if (!response.ok) {
    const message = payload?.message || payload?.error || `Business API request failed: ${response.status}`
    throw new Error(message)
  }

  return payload as T
}
