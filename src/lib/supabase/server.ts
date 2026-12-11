import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { cookies } from 'next/headers'

const isPlaceholder = (url: string) => url.includes('your-project') || url.includes('your-anon-key')

export async function createClient() {
  const cookieStore = await cookies()

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''

  // Demo mode: return a mock client that returns empty data
  if (!supabaseUrl || !supabaseKey || isPlaceholder(supabaseUrl) || isPlaceholder(supabaseKey)) {
    return createMockClient()
  }

  return createServerClient(
    supabaseUrl,
    supabaseKey,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {
            // The `setAll` method was called from a Server Component.
            // This can be ignored if you have middleware refreshing
            // user sessions.
          }
        },
      },
    }
  )
}

function createMockClient() {
  // Mock query builder that chains properly and is thenable
  const createQueryBuilder = () => {
    const chain: Record<string, any> = {}

    const methods = [
      'select', 'eq', 'neq', 'gt', 'gte', 'lt', 'lte', 'like', 'ilike',
      'is', 'in', 'contains', 'containedBy', 'rangeGt', 'rangeGte',
      'rangeLt', 'rangeLte', 'rangeAdjacent', 'overlaps', 'textSearch',
      'match', 'not', 'or', 'filter', 'order', 'limit', 'range',
      'single', 'maybeSingle', 'csv', 'explain', 'throwOnError',
      'insert', 'update', 'delete', 'upsert'
    ]

    methods.forEach(method => {
      chain[method] = () => chain
    })

    // Make it thenable - this is the key for await to work
    chain.then = (onFulfilled: any) => {
      return Promise.resolve({ data: [], error: null }).then(onFulfilled)
    }

    // Terminal methods that return promises
    chain.single = () => Promise.resolve({ data: null, error: { code: 'PGRST116', message: 'Demo mode: no data' } })
    chain.maybeSingle = () => Promise.resolve({ data: null, error: null })
    chain.csv = () => Promise.resolve({ data: '', error: null })
    chain.explain = () => Promise.resolve({ data: [], error: null })

    // Insert/update/delete return promises
    chain.insert = () => Promise.resolve({ data: null, error: { message: 'Demo mode: cannot insert' } })
    chain.update = () => Promise.resolve({ data: null, error: { message: 'Demo mode: cannot update' } })
    chain.delete = () => Promise.resolve({ data: null, error: { message: 'Demo mode: cannot delete' } })
    chain.upsert = () => Promise.resolve({ data: null, error: { message: 'Demo mode: cannot upsert' } })

    return chain
  }

  return {
    from: (table: string) => createQueryBuilder(),
    select: () => createQueryBuilder(),
    auth: {
      getUser: () => Promise.resolve({ data: { user: null }, error: null }),
      getSession: () => Promise.resolve({ data: { session: null }, error: null }),
      signInWithPassword: () => Promise.resolve({ data: null, error: { message: 'Demo mode: cannot sign in' } }),
      signUp: () => Promise.resolve({ data: null, error: { message: 'Demo mode: cannot sign up' } }),
      signOut: () => Promise.resolve({ error: null }),
    },
    storage: {
      from: (bucket: string) => ({
        upload: () => Promise.resolve({ data: null, error: { message: 'Demo mode: cannot upload' } }),
        download: () => Promise.resolve({ data: null, error: { message: 'Demo mode: cannot download' } }),
        remove: () => Promise.resolve({ data: null, error: { message: 'Demo mode: cannot remove' } }),
        list: () => Promise.resolve({ data: [], error: null }),
        getPublicUrl: () => ({ data: { publicUrl: '' } }),
      }),
    },
    rpc: (fn: string, params?: any) => Promise.resolve({ data: null, error: { message: 'Demo mode: cannot call RPC' } }),
    channel: (name: string) => ({
      on: (event: string, filter: any, callback: any) => ({ subscribe: () => {} }),
      subscribe: () => {},
      unsubscribe: () => {},
    }),
    removeChannel: (channel: any) => {},
  } as any
}