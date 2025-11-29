import { useEffect, useState } from 'react'
import { supabase } from './supabase'

/**
 * Hook to fetch data from any Supabase table
 * Usage: const { data, loading, error } = useSupabaseQuery('offices')
 */
export function useSupabaseQuery(tableName: string, options?: any) {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<any>(null)

  useEffect(() => {
    const fetchData = async () => {
      try {
        let query = supabase.from(tableName).select(options?.select || '*')

        if (options?.filter) {
          const [field, operator, value] = options.filter
          query = query[operator](field, value)
        }

        if (options?.order) {
          query = query.order(options.order.field, { ascending: options.order.ascending })
        }

        if (options?.limit) {
          query = query.limit(options.limit)
        }

        const { data, error } = await query

        if (error) throw error
        setData(data || [])
      } catch (err) {
        setError(err)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [tableName])

  const refetch = async () => {
    setLoading(true)
    const { data, error } = await supabase.from(tableName).select('*')
    if (error) setError(error)
    else setData(data || [])
    setLoading(false)
  }

  return { data, loading, error, refetch }
}

/**
 * Hook for insert operations
 * Usage: const { insert, loading } = useSupabaseInsert('offices')
 */
export function useSupabaseInsert(tableName: string) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<any>(null)

  const insert = async (values: any) => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from(tableName)
        .insert([values])
        .select()

      if (error) throw error
      return { data, error: null }
    } catch (err) {
      setError(err)
      return { data: null, error: err }
    } finally {
      setLoading(false)
    }
  }

  return { insert, loading, error }
}

/**
 * Hook for update operations
 * Usage: const { update, loading } = useSupabaseUpdate('offices')
 */
export function useSupabaseUpdate(tableName: string) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<any>(null)

  const update = async (id: number, values: any) => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from(tableName)
        .update(values)
        .eq('id', id)
        .select()

      if (error) throw error
      return { data, error: null }
    } catch (err) {
      setError(err)
      return { data: null, error: err }
    } finally {
      setLoading(false)
    }
  }

  return { update, loading, error }
}

/**
 * Hook for delete operations
 * Usage: const { delete: deleteRecord, loading } = useSupabaseDelete('offices')
 */
export function useSupabaseDelete(tableName: string) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<any>(null)

  const deleteRecord = async (id: number) => {
    setLoading(true)
    try {
      const { error } = await supabase.from(tableName).delete().eq('id', id)

      if (error) throw error
      return { error: null }
    } catch (err) {
      setError(err)
      return { error: err }
    } finally {
      setLoading(false)
    }
  }

  return { delete: deleteRecord, loading, error }
}

/**
 * Hook for authentication
 * Usage: const { user, signUp, signIn, signOut } = useSupabaseAuth()
 */
export function useSupabaseAuth() {
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<any>(null)

  useEffect(() => {
    // Check if user is already logged in
    const checkUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)
    }

    checkUser()

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setUser(session?.user || null)
      }
    )

    return () => subscription?.unsubscribe()
  }, [])

  const signUp = async (email: string, password: string) => {
    setLoading(true)
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
      })

      if (error) throw error
      return { data, error: null }
    } catch (err) {
      setError(err)
      return { data: null, error: err }
    } finally {
      setLoading(false)
    }
  }

  const signIn = async (email: string, password: string) => {
    setLoading(true)
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) throw error
      setUser(data.user)
      return { data, error: null }
    } catch (err) {
      setError(err)
      return { data: null, error: err }
    } finally {
      setLoading(false)
    }
  }

  const signOut = async () => {
    setLoading(true)
    try {
      const { error } = await supabase.auth.signOut()
      if (error) throw error
      setUser(null)
      return { error: null }
    } catch (err) {
      setError(err)
      return { error: err }
    } finally {
      setLoading(false)
    }
  }

  return {
    user,
    loading,
    error,
    signUp,
    signIn,
    signOut,
    isAuthenticated: !!user,
  }
}
