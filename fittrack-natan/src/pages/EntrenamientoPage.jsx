import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronLeft, AlertCircle } from 'lucide-react'
import { supabase, USER_ID } from '../lib/supabase'
import Card from '../components/Card'

function getWeekBounds() {
  const today = new Date()
  const monday = new Date(today)
  monday.setDate(today.getDate() - ((today.getDay() + 6) % 7))
  return {
    from: monday.toISOString().split('T')[0],
    to: today.toISOString().split('T')[0],
  }
}

export default function EntrenamientoPage() {
  const [routines, setRoutines] = useState([])
  const [weekSessions, setWeekSessions] = useState([])
  const [suggestions, setSuggestions] = useState([])
  const navigate = useNavigate()

  useEffect(() => {
    loadData()
  }, [])

  async function loadData() {
    const { from, to } = getWeekBounds()
    const [{ data: ruts }, { data: sessions }, { data: sugs }] = await Promise.all([
      supabase.from('routines').select('*').eq('is_active', true).order('id'),
      supabase.from('workout_sessions').select('routine_id,date,completed').eq('user_id', USER_ID).gte('date', from).lte('date', to),
      supabase.from('progression_suggestions')
        .select('*, exercises(name)')
        .eq('user_id', USER_ID)
        .is('shown_at', null)
        .limit(3),
    ])
    setRoutines(ruts || [])
    setWeekSessions(sessions || [])
    setSuggestions(sugs || [])
  }

  const doneRoutineIds = new Set(weekSessions.filter((s) => s.completed).map((s) => s.routine_id))
  const pending = routines.filter((r) => !doneRoutineIds.has(r.id))
  const done = routines.filter((r) => doneRoutineIds.has(r.id))

  return (
    <div className="px-4 pt-8 pb-4 fade-in">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => navigate('/')} className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
          <ChevronLeft size={18} />
        </button>
        <h2 className="text-xl font-bold">Elegir rutina</h2>
      </div>

      {/* Sugerencias de progresión */}
      {suggestions.length > 0 && (
        <div className="mb-5 space-y-2">
          <p className="text-xs text-white/40 font-medium uppercase tracking-wide">Progresión sugerida</p>
          {suggestions.map((s) => (
            <div key={s.id} className="flex items-center gap-3 bg-[#e76f51]/10 border border-[#e76f51]/30 rounded-xl p-3">
              <AlertCircle size={16} className="text-[#e76f51] flex-shrink-0" />
              <p className="text-sm">
                <span className="font-semibold text-[#e76f51]">{s.exercises?.name}</span>{' '}
                — subí a <span className="font-bold">{s.suggested_weight_kg}kg</span>
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Rutinas pendientes */}
      {pending.length > 0 && (
        <div className="mb-5">
          <p className="text-xs text-white/40 font-medium uppercase tracking-wide mb-2">Pendientes esta semana</p>
          <div className="space-y-3">
            {pending.map((r) => (
              <RoutineCard key={r.id} routine={r} done={false} onClick={() => navigate(`/sesion/${r.id}`)} />
            ))}
          </div>
        </div>
      )}

      {/* Rutinas completadas */}
      {done.length > 0 && (
        <div>
          <p className="text-xs text-white/40 font-medium uppercase tracking-wide mb-2">Completadas</p>
          <div className="space-y-3">
            {done.map((r) => (
              <RoutineCard key={r.id} routine={r} done={true} onClick={() => navigate(`/sesion/${r.id}`)} />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function RoutineCard({ routine: r, done, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`w-full p-4 rounded-2xl text-left transition-all active:scale-[0.98] ${done ? 'opacity-60' : ''}`}
      style={{ backgroundColor: r.color + '18', border: `1px solid ${r.color}44` }}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="font-bold text-base" style={{ color: r.color }}>{r.name}</p>
          <p className="text-white/50 text-sm">{r.day_label}</p>
        </div>
        {done
          ? <span className="text-xs font-bold px-2 py-1 rounded-full" style={{ backgroundColor: r.color + '33', color: r.color }}>✓ Hecho</span>
          : <span className="text-xs font-bold px-3 py-1 rounded-full bg-white/10 text-white/70">Empezar →</span>
        }
      </div>
    </button>
  )
}
