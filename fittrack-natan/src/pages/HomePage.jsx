import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { format, isMonday, isWednesday, isFriday, isSaturday } from 'date-fns'
import { es } from 'date-fns/locale'
import { Dumbbell, Droplets, Bot, ChevronRight } from 'lucide-react'
import { supabase, USER_ID } from '../lib/supabase'
import { useApp } from '../context/AppContext'
import Card from '../components/Card'
import ProgressBar from '../components/ProgressBar'
import WaterWidget from '../components/WaterWidget'

const DAY_NAMES = { 1: 'Lunes', 3: 'Miércoles', 5: 'Viernes', 6: 'Sábado' }

function getRecommendedRoutine() {
  const d = new Date().getDay()
  if (d === 1) return 'PUSH'
  if (d === 3) return 'PULL'
  if (d === 5 || d === 6) return 'LEGS'
  return null
}

export default function HomePage() {
  const { user, todayLog } = useApp()
  const [routines, setRoutines] = useState([])
  const [weekSessions, setWeekSessions] = useState([])
  const [treinyMessage, setTreinyMessage] = useState('')
  const [waterToday, setWaterToday] = useState(0)
  const navigate = useNavigate()

  const today = new Date()
  const dayName = format(today, 'EEEE d \'de\' MMMM', { locale: es })
  const recommended = getRecommendedRoutine()

  useEffect(() => {
    loadData()
  }, [])

  async function loadData() {
    const monday = new Date(today)
    monday.setDate(today.getDate() - ((today.getDay() + 6) % 7))
    const mondayStr = monday.toISOString().split('T')[0]
    const todayStr = today.toISOString().split('T')[0]

    const [{ data: ruts }, { data: sessions }, { data: water }, { data: chat }] = await Promise.all([
      supabase.from('routines').select('*').eq('is_active', true).order('id'),
      supabase.from('workout_sessions').select('routine_id,date').eq('user_id', USER_ID).gte('date', mondayStr).lte('date', todayStr),
      supabase.from('water_log').select('amount_ml').eq('user_id', USER_ID).eq('date', todayStr),
      supabase.from('ai_chat_history').select('content').eq('user_id', USER_ID).eq('role', 'assistant').order('created_at', { ascending: false }).limit(1),
    ])

    setRoutines(ruts || [])
    setWeekSessions(sessions || [])
    setWaterToday((water || []).reduce((s, r) => s + r.amount_ml, 0))
    if (chat?.[0]) setTreinyMessage(chat[0].content.slice(0, 120) + '...')
  }

  const doneRoutineIds = new Set(weekSessions.map((s) => s.routine_id))

  return (
    <div className="px-4 pt-8 pb-4 space-y-5 fade-in">
      {/* Header */}
      <div>
        <p className="text-white/40 text-sm capitalize">{dayName}</p>
        <h1 className="text-2xl font-bold mt-1">
          Hola, <span className="text-[#e94560]">{user?.name ?? 'Natán'}</span> 👋
        </h1>
      </div>

      {/* Macros del día */}
      <Card>
        <p className="text-xs text-white/40 mb-3 font-medium uppercase tracking-wide">Hoy</p>
        <div className="space-y-2">
          <div className="flex justify-between text-sm mb-1">
            <span className="text-white/70">Calorías</span>
            <span className="font-semibold">{todayLog.calories} <span className="text-white/40">/ {user?.goal_calories_training ?? 2100}</span></span>
          </div>
          <ProgressBar value={todayLog.calories} max={user?.goal_calories_training ?? 2100} />
          <div className="flex justify-between text-sm mt-2 mb-1">
            <span className="text-white/70">Proteína</span>
            <span className="font-semibold">{todayLog.protein}g <span className="text-white/40">/ {user?.goal_protein_g ?? 170}g</span></span>
          </div>
          <ProgressBar value={todayLog.protein} max={user?.goal_protein_g ?? 170} color="#e76f51" />
        </div>
      </Card>

      {/* Botón iniciar */}
      <button
        onClick={() => navigate('/entrenamiento')}
        className="w-full py-4 rounded-2xl bg-[#e94560] font-bold text-lg shadow-lg shadow-[#e94560]/30 flex items-center justify-center gap-3 active:scale-[0.98] transition-transform"
      >
        <Dumbbell size={24} />
        Iniciar Entrenamiento
      </button>

      {/* Rutinas de la semana */}
      <div>
        <p className="text-xs text-white/40 mb-2 font-medium uppercase tracking-wide">Esta semana</p>
        <div className="grid grid-cols-2 gap-2">
          {routines.map((r) => {
            const done = doneRoutineIds.has(r.id)
            const isRec = r.name === recommended
            return (
              <button
                key={r.id}
                onClick={() => navigate(`/sesion/${r.id}`)}
                className={`p-3 rounded-xl text-left relative transition-all active:scale-[0.97] ${done ? 'opacity-50' : ''}`}
                style={{ backgroundColor: r.color + '22', borderWidth: 1, borderColor: isRec ? r.color : 'transparent' }}
              >
                {isRec && <span className="absolute top-2 right-2 text-[9px] font-bold uppercase tracking-wide" style={{ color: r.color }}>HOY</span>}
                <p className="font-bold text-sm" style={{ color: r.color }}>{r.name}</p>
                <p className="text-white/50 text-xs">{r.day_label}</p>
                {done && <p className="text-xs mt-1" style={{ color: r.color }}>✓ Completado</p>}
              </button>
            )
          })}
        </div>
      </div>

      {/* Widget agua */}
      <WaterWidget waterMl={waterToday} goal={user?.goal_water_ml ?? 3000} onUpdate={(v) => setWaterToday(v)} />

      {/* Treiny mensaje */}
      {treinyMessage && (
        <Card className="border border-[#e94560]/20">
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-full bg-[#e94560] flex items-center justify-center flex-shrink-0">
              <Bot size={16} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-[#e94560] mb-1">Treiny dice</p>
              <p className="text-sm text-white/70 leading-relaxed line-clamp-3">{treinyMessage}</p>
            </div>
          </div>
        </Card>
      )}
    </div>
  )
}
