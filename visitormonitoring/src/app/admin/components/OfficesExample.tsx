'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

/**
 * Example component showing how to fetch offices from Supabase
 * Replace your existing office fetching code with this pattern
 */
export default function OfficesList() {
  const [offices, setOffices] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchOffices()
  }, [])

  const fetchOffices = async () => {
    try {
      setLoading(true)
      setError(null)

      const { data, error } = await supabase
        .from('offices')
        .select('*')
        .order('id', { ascending: true })

      if (error) throw error

      setOffices(data || [])
    } catch (err: any) {
      setError(err.message)
      console.error('Error fetching offices:', err)
    } finally {
      setLoading(false)
    }
  }

  const addOffice = async (department: string) => {
    try {
      const { data, error } = await supabase
        .from('offices')
        .insert([{ department }])
        .select()

      if (error) throw error

      console.log('Office added:', data)
      fetchOffices() // Refresh list
    } catch (err: any) {
      console.error('Error adding office:', err)
      setError(err.message)
    }
  }

  const deleteOffice = async (id: number) => {
    try {
      const { error } = await supabase
        .from('offices')
        .delete()
        .eq('id', id)

      if (error) throw error

      console.log('Office deleted')
      fetchOffices() // Refresh list
    } catch (err: any) {
      console.error('Error deleting office:', err)
      setError(err.message)
    }
  }

  if (loading) return <div>Loading offices...</div>
  if (error) return <div>Error: {error}</div>

  return (
    <div>
      <h2>Offices</h2>
      <ul>
        {offices.map(office => (
          <li key={office.id}>
            {office.department}
            <button onClick={() => deleteOffice(office.id)}>Delete</button>
          </li>
        ))}
      </ul>
      <button onClick={() => addOffice('New Department')}>Add Office</button>
    </div>
  )
}
