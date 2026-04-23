import { createContext, useContext, useEffect, useState } from 'react'
import { supabase, USER_ID } from '../lib/supabase'

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [user, setUser] = useState(null)
  const [todayLog, setTodayLog] = useState({ calories: 0, protein: 0, water: 0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadUser()
  }, [])

  async function loadUser() {
    const { data } = await supabase.from('users').select('*').eq('id', USER_ID).single()
    setUser(data)
    setLoading(false)
  }

  async function refreshTodayLog() {
    const today = new Date().toISOString().split('T')[0]
    const [{ data: nutrition }, { data: water }] = await Promise.all([
      supabase.from('daily_nutrition_log').select('calories,protein_g').eq('user_id', USER_ID).eq('date', today),
      supabase.from('water_log').select('amount_ml').eq('user_id', USER_ID).eq('date', today),
    ])
    const calories = (nutrition || []).reduce((s, r) => s + (r.calories || 0), 0)
    const protein = (nutrition || []).reduce((s, r) => s + (r.protein_g || 0), 0)
    const waterMl = (water || []).reduce((s, r) => s + (r.amount_ml || 0), 0)
    setTodayLog({ calories, protein, water: waterMl })
  }

  return (
    <AppContext.Provider value={{ user, todayLog, loading, refreshTodayLog, loadUser }}>
      {children}
    </AppContext.Provider>
  )
}

export const useApp = () => useContext(AppContext)
