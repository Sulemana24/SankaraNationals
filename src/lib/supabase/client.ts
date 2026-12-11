'use client'

import { createBrowserClient } from '@supabase/ssr'

const isPlaceholder = (url: string) => url.includes('your-project') || url.includes('your-anon-key')

export function createClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''

  // Demo mode: return a mock client
  if (!supabaseUrl || !supabaseKey || isPlaceholder(supabaseUrl) || isPlaceholder(supabaseKey)) {
    return createMockClient()
  }

  return createBrowserClient(supabaseUrl, supabaseKey)
}

function createMockClient() {
  const mockSelect = {
    select: () => mockSelect,
    eq: () => mockSelect,
    neq: () => mockSelect,
    gt: () => mockSelect,
    gte: () => mockSelect,
    lt: () => mockSelect,
    lte: () => mockSelect,
    like: () => mockSelect,
    ilike: () => mockSelect,
    is: () => mockSelect,
    in: () => mockSelect,
    contains: () => mockSelect,
    containedBy: () => mockSelect,
    rangeGt: () => mockSelect,
    rangeGte: () => mockSelect,
    rangeLt: () => mockSelect,
    rangeLte: () => mockSelect,
    rangeAdjacent: () => mockSelect,
    overlaps: () => mockSelect,
    textSearch: () => mockSelect,
    match: () => mockSelect,
    not: () => mockSelect,
    or: () => mockSelect,
    filter: () => mockSelect,
    order: () => mockSelect,
    limit: () => mockSelect,
    range: () => mockSelect,
    single: () => Promise.resolve({ data: null, error: { code: 'PGRST116', message: 'Demo mode: no data' } }),
    maybeSingle: () => Promise.resolve({ data: null, error: null }),
    csv: () => Promise.resolve({ data: '', error: null }),
    explain: () => Promise.resolve({ data: [], error: null }),
    throwOnError: () => mockSelect,
  }

  const mockFrom = {
    from: () => ({
      select: () => mockSelect,
      insert: () => Promise.resolve({ data: null, error: { message: 'Demo mode: cannot insert' } }),
      update: () => Promise.resolve({ data: null, error: { message: 'Demo mode: cannot update' } }),
      delete: () => Promise.resolve({ data: null, error: { message: 'Demo mode: cannot delete' } }),
      upsert: () => Promise.resolve({ data: null, error: { message: 'Demo mode: cannot upsert' } }),
    }),
    auth: {
      getUser: () => Promise.resolve({ data: { user: null }, error: null }),
      getSession: () => Promise.resolve({ data: { session: null }, error: null }),
      signInWithPassword: () => Promise.resolve({ data: null, error: { message: 'Demo mode: cannot sign in' } }),
      signUp: () => Promise.resolve({ data: null, error: { message: 'Demo mode: cannot sign up' } }),
      signOut: () => Promise.resolve({ error: null }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
    },
    storage: {
      from: () => ({
        upload: () => Promise.resolve({ data: null, error: { message: 'Demo mode: cannot upload' } }),
        download: () => Promise.resolve({ data: null, error: { message: 'Demo mode: cannot download' } }),
        remove: () => Promise.resolve({ data: null, error: { message: 'Demo mode: cannot remove' } }),
        list: () => Promise.resolve({ data: [], error: null }),
        getPublicUrl: () => ({ data: { publicUrl: '' } }),
      }),
    },
    rpc: () => Promise.resolve({ data: null, error: { message: 'Demo mode: cannot call RPC' } }),
    channel: () => ({
      on: () => ({ subscribe: () => {} }),
      subscribe: () => {},
      unsubscribe: () => {},
    }),
    removeChannel: () => {},
  }

  return mockFrom as any
}