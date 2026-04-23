import { useEffect, useState } from 'react'
import { format, subDays, startOfMonth, endOfMonth, eachDayOfInterval } from 'date-fns'
import { es } from 'date-fns/locale'
import { ChevronLeft, ChevronRight, Droplets, TrendingUp } from 'lucide-react'
import { supabase, USER_ID } from '../lib/supabase'
import Card from '../components/Card'

export default function ProgresoPage() {
  const [sessions, setSessions] = useState([])
  const [waterHistory, setWaterHistory] = useState([])
  const [weightHistory, setWeightHistory] = useState([])
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [selectedDay, setSelectedDay] = useState(null)
  const [dayDetail, setDayDetail] = useState(null)

  useEffect(() => {
    loadData()
  }, [currentMonth])

  async function loadData() {
    const start = format(startOfMonth(currentMonth), 'yyyy-MM-dd')
    const end = format(endOfMonth(currentMonth), 'yyyy-MM-dd')
    const [{ data: s }, { data: w }, { data: wh }] = await Promise.all([
      supabase.from('workout_sessions').select('date,routine_id,routines(name,color)').eq('user_id', USER_ID).eq('completed', true).gte('date', start).lte('date', end),
      supabase.from('water_log').select('date,amount_ml').eq('user_id', USER_ID).gte('date', start).lte('date', end),
      supabase.from('weight_history').select('weight_kg,recorded_at').eq('user_id', USER_ID).order('recorded_at', { ascending: false }).limit(10),
    ])
    setSessions(s || [])
    setWaterHistory(w || [])
    setWeightHistory(wh || [])
  }

  async function loadDayDetail(dateStr) {
    const [{ data: s }, { data: n }, { data: w }] = await Promise.all([
      supabase.from('workout_sessions').select('*, routines(name,color)').eq('user_id', USER_ID).eq('date', dateStr).eq('completed', true),
      supabase.from('daily_nutrition_log').select('meal_name,calories,protein_g').eq('user_id', USER_ID).eq('date', dateStr),
      supabase.from('water_log').select('amount_ml').eq('user_id', USER_ID).eq('date', dateStr),
    ])
    setDayDetail({
      sessions: s || [],
      calories: (n || []).reduce((a, r) => a + (r.calories || 0), 0),
      protein: (n || []).reduce((a, r) => a + (r.protein_g || 0), 0),
      water: (w || []).reduce((a, r) => a + (r.amount_ml || 0), 0),
    })
  }

  const days = eachDayOfInterval({ start: startOfMonth(currentMonth), end: endOfMonth(currentMonth) })
  const sessionMap = {}
  sessions.forEach((s) => { sessionMap[s.date] = s })
  const waterMap = {}
  waterHistory.forEach((w) => { waterMap[w.date] = (waterMap[w.date] || 0) + w.amount_ml })

  const firstDayOfWeek = (startOfMonth(currentMonth).getDay() + 6) % 7

  return (
    <div className="px-4 pt-8 pb-4 space-y-5 fade-in">
      <h2 className="text-xl font-bold">Progreso</h2>

      {/* Calendario */}
      <Card>
        <div className="flex items-center justify-between mb-4">
          <button onClick={() => setCurrentMonth((m) => subDays(startOfMonth(m), 1))}><ChevronLeft size={18} className="text-white/50" /></button>
          <p className="font-semibold capitalize">{format(currentMonth, 'MMMM yyyy', { locale: es })}</p>
          <button onClick={() => { const d = new Date(currentMonth); d.setMonth(d.getMonth() + 1); setCurrentMonth(d) }}><ChevronRight size={18} className="text-white/50" /></button>
        </div>

        <div className="grid grid-cols-7 gap-1 mb-2">
          {['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((d) => (
            <div key={d} className="text-center text-xs text-white/30 py-1">{d}</div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {Array.from({ length: firstDayOfWeek }).map((_, i) => <div key={`e${i}`} />)}
          {days.map((day) => {
            const str = format(day, 'yyyy-MM-dd')
            const session = sessionMap[str]
            const water = waterMap[str] || 0
            const isToday = str === format(new Date(), 'yyyy-MM-dd')
            const isSelected = str === selectedDay
            return (
              <button
                key={str}
                onClick={() => { setSelectedDay(str); loadDayDetail(str) }}
                className={`aspect-square rounded-lg flex flex-col items-center justify-center text-xs relative transition-all ${
                  isSelected ? 'ring-2 ring-[#e94560]' : ''
                } ${isToday ? 'bg-[#e94560]/20' : 'bg-white/5'}`}
              >
                <span className={isToday ? 'font-bold text-[#e94560]' : 'text-white/70'}>{format(day, 'd')}</span>
                {session && (
                  <div className="w-2 h-2 rounded-full mt-0.5" style={{ backgroundColor: session.routines?.color || '#e94560' }} />
                )}
                {water >= 2000 && !session && (
                  <div className="w-1.5 h-1.5 rounded-full mt-0.5 bg-blue-400" />
                )}
              </button>
            )
          })}
        </div>
      </Card>

      {/* Detalle del día */}
      {selectedDay && dayDetail && (
        <Card className="border border-white/10">
          <p className="text-xs text-white/40 font-medium uppercase tracking-wide mb-3">
            {format(new Date(selectedDay + 'T12:00:00'), 'EEEE d \'de\' MMMM', { locale: es })}
          </p>
          {dayDetail.sessions.length > 0 && dayDetail.sessions.map((s) => (
            <div key={s.id} className="flex items-center gap-2 mb-2">
              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: s.routines?.color || '#e94560' }} />
              <p className="text-sm font-semibold">{s.routines?.name}</p>
              {s.duration_minutes && <p className="text-xs text-white/40">{s.duration_minutes} min</p>}
            </div>
          ))}
          <div className="grid grid-cols-3 gap-2 mt-2">
            <div className="bg-white/5 rounded-xl p-2 text-center">
              <p className="font-bold">{dayDetail.calories}</p>
              <p className="text-xs text-white/30">kcal</p>
            </div>
            <div className="bg-white/5 rounded-xl p-2 text-center">
              <p className="font-bold">{dayDetail.protein}g</p>
              <p className="text-xs text-white/30">proteína</p>
            </div>
            <div className="bg-white/5 rounded-xl p-2 text-center">
              <p className="font-bold">{(dayDetail.water / 1000).toFixed(1)}L</p>
              <p className="text-xs text-white/30">agua</p>
            </div>
          </div>
        </Card>
      )}

      {/* Historial de peso */}
      {weightHistory.length > 0 && (
        <div>
          <p className="text-xs text-white/40 font-medium uppercase tracking-wide mb-2">Historial de peso</p>
          <Card>
            <div className="space-y-2">
              {weightHistory.slice(0, 5).map((w, i) => {
                const prev = weightHistory[i + 1]
                const diff = prev ? w.weight_kg - prev.weight_kg : 0
                return (
                  <div key={i} className="flex items-center justify-between">
                    <span className="text-sm text-white/60">{format(new Date(w.recorded_at), 'dd/MM/yyyy')}</span>
                    <div className="flex items-center gap-2">
                      <span className="font-bold">{w.weight_kg}kg</span>
                      {diff !== 0 && (
                        <span className={`text-xs font-semibold ${diff < 0 ? 'text-green-400' : 'text-[#e94560]'}`}>
                          {diff > 0 ? '+' : ''}{diff.toFixed(1)}
                        </span>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </Card>
        </div>
      )}
    </div>
  )
}
