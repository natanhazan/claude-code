import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ChevronLeft, Check, Timer, ChevronDown, ChevronUp, Trophy } from 'lucide-react'
import { supabase, USER_ID } from '../lib/supabase'

const REST_DEFAULT = 90

export default function SesionPage() {
  const { routineId } = useParams()
  const navigate = useNavigate()
  const [routine, setRoutine] = useState(null)
  const [supersets, setSupersets] = useState([])
  const [exercises, setExercises] = useState({})
  const [sessionId, setSessionId] = useState(null)
  const [logs, setLogs] = useState({})
  const [restTimer, setRestTimer] = useState(null)
  const [restLeft, setRestLeft] = useState(0)
  const [restDuration, setRestDuration] = useState(REST_DEFAULT)
  const [activeSuperset, setActiveSuperset] = useState(0)
  const [finished, setFinished] = useState(false)
  const [startTime] = useState(Date.now())
  const timerRef = useRef(null)

  useEffect(() => {
    loadRoutine()
    return () => clearInterval(timerRef.current)
  }, [routineId])

  async function loadRoutine() {
    const [{ data: rut }, { data: ss }] = await Promise.all([
      supabase.from('routines').select('*').eq('id', routineId).single(),
      supabase.from('supersets').select('*, exercise_a:exercises!supersets_exercise_a_id_fkey(*), exercise_b:exercises!supersets_exercise_b_id_fkey(*)').eq('routine_id', routineId).order('order_index'),
    ])
    setRoutine(rut)
    setSupersets(ss || [])

    const initLogs = {}
    ss?.forEach((sup) => {
      const sets = sup.exercise_a.sets
      initLogs[`${sup.id}_a`] = Array.from({ length: sets }, (_, i) => ({ set: i + 1, weight: '', reps: '', done: false }))
      initLogs[`${sup.id}_b`] = Array.from({ length: sets }, (_, i) => ({ set: i + 1, weight: '', reps: '', done: false }))
    })
    setLogs(initLogs)

    const { data: session } = await supabase.from('workout_sessions').insert({
      user_id: USER_ID, routine_id: routineId, date: new Date().toISOString().split('T')[0], completed: false,
    }).select().single()
    setSessionId(session?.id)
  }

  function startRest(secs = restDuration) {
    clearInterval(timerRef.current)
    setRestLeft(secs)
    timerRef.current = setInterval(() => {
      setRestLeft((prev) => {
        if (prev <= 1) { clearInterval(timerRef.current); return 0 }
        return prev - 1
      })
    }, 1000)
  }

  async function markSetDone(supId, side, setIdx) {
    const key = `${supId}_${side}`
    const newLogs = { ...logs, [key]: logs[key].map((s, i) => i === setIdx ? { ...s, done: true } : s) }
    setLogs(newLogs)

    const ex = supersets.find((s) => s.id === supId)?.[side === 'a' ? 'exercise_a' : 'exercise_b']
    const entry = newLogs[key][setIdx]

    if (sessionId && ex) {
      await supabase.from('set_logs').insert({
        session_id: sessionId, exercise_id: ex.id,
        set_number: setIdx + 1, weight_kg: parseFloat(entry.weight) || 0, reps_completed: parseInt(entry.reps) || 0,
      })
    }
    startRest()
  }

  function updateLog(supId, side, setIdx, field, value) {
    const key = `${supId}_${side}`
    setLogs({ ...logs, [key]: logs[key].map((s, i) => i === setIdx ? { ...s, [field]: value } : s) })
  }

  async function finishSession() {
    const mins = Math.round((Date.now() - startTime) / 60000)
    if (sessionId) {
      await supabase.from('workout_sessions').update({ completed: true, duration_minutes: mins }).eq('id', sessionId)
    }
    setFinished(true)
  }

  if (finished) return <SummaryScreen routine={routine} logs={logs} supersets={supersets} onClose={() => navigate('/')} />

  if (!routine || supersets.length === 0) {
    return <div className="flex items-center justify-center min-h-dvh"><div className="w-8 h-8 border-2 border-[#e94560] border-t-transparent rounded-full animate-spin" /></div>
  }

  const totalSets = Object.values(logs).flat().length
  const doneSets = Object.values(logs).flat().filter((s) => s.done).length
  const progress = Math.round((doneSets / totalSets) * 100)

  return (
    <div className="min-h-dvh bg-[#0f0f1a] flex flex-col fade-in">
      {/* Header */}
      <div className="px-4 pt-8 pb-4 flex items-center justify-between" style={{ backgroundColor: routine.color + '18' }}>
        <button onClick={() => navigate('/entrenamiento')} className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
          <ChevronLeft size={18} />
        </button>
        <div className="text-center">
          <p className="font-bold text-lg" style={{ color: routine.color }}>{routine.name}</p>
          <p className="text-white/40 text-xs">{doneSets}/{totalSets} series</p>
        </div>
        <div className="text-right">
          <p className="font-bold text-sm" style={{ color: routine.color }}>{progress}%</p>
        </div>
      </div>

      {/* Progress bar */}
      <div className="h-1 bg-white/10">
        <div className="h-full progress-bar" style={{ width: `${progress}%`, backgroundColor: routine.color }} />
      </div>

      {/* Rest timer */}
      {restLeft > 0 && (
        <div className="mx-4 mt-4 p-3 rounded-xl bg-[#1a1a2e] border border-[#e94560]/30 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Timer size={16} className="text-[#e94560]" />
            <span className="text-sm text-white/70">Descanso</span>
          </div>
          <span className="font-bold text-lg text-[#e94560]">{restLeft}s</span>
          <div className="flex items-center gap-2">
            <button onClick={() => setRestDuration(d => Math.max(30, d - 15))} className="text-xs px-2 py-1 rounded bg-white/10">-15s</button>
            <button onClick={() => setRestDuration(d => d + 15)} className="text-xs px-2 py-1 rounded bg-white/10">+15s</button>
            <button onClick={() => { clearInterval(timerRef.current); setRestLeft(0) }} className="text-xs px-2 py-1 rounded bg-[#e94560]/30 text-[#e94560]">Skip</button>
          </div>
        </div>
      )}

      {/* Supersets */}
      <div className="flex-1 px-4 py-4 space-y-4 overflow-y-auto">
        {supersets.map((sup, idx) => (
          <SupersetBlock
            key={sup.id}
            superset={sup}
            logs={logs}
            index={idx}
            isActive={idx === activeSuperset}
            routineColor={routine.color}
            onToggle={() => setActiveSuperset(idx === activeSuperset ? -1 : idx)}
            onMarkDone={markSetDone}
            onUpdateLog={updateLog}
          />
        ))}
      </div>

      {/* Finish button */}
      {progress >= 80 && (
        <div className="px-4 pb-6 pt-2">
          <button
            onClick={finishSession}
            className="w-full py-4 rounded-2xl font-bold text-lg flex items-center justify-center gap-2 active:scale-[0.98] transition-transform"
            style={{ backgroundColor: routine.color, boxShadow: `0 8px 24px ${routine.color}44` }}
          >
            <Trophy size={22} />
            Finalizar sesión
          </button>
        </div>
      )}
    </div>
  )
}

function SupersetBlock({ superset: sup, logs, index, isActive, routineColor, onToggle, onMarkDone, onUpdateLog }) {
  const keyA = `${sup.id}_a`
  const keyB = `${sup.id}_b`
  const doneA = logs[keyA]?.every((s) => s.done)
  const doneB = logs[keyB]?.every((s) => s.done)
  const allDone = doneA && doneB

  return (
    <div className={`rounded-2xl overflow-hidden border ${allDone ? 'border-green-500/30' : 'border-white/10'} bg-[#1a1a2e]`}>
      <button onClick={onToggle} className="w-full p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center ${allDone ? 'bg-green-500 text-white' : 'bg-white/10 text-white/50'}`}>
            {allDone ? <Check size={14} /> : index + 1}
          </span>
          <div className="text-left">
            <p className="font-semibold text-sm">{sup.exercise_a.name}</p>
            <p className="text-xs text-white/40">+ {sup.exercise_b.name}</p>
          </div>
        </div>
        {isActive ? <ChevronUp size={16} className="text-white/40" /> : <ChevronDown size={16} className="text-white/40" />}
      </button>

      {isActive && (
        <div className="px-4 pb-4 space-y-4">
          {[{ key: keyA, side: 'a', ex: sup.exercise_a }, { key: keyB, side: 'b', ex: sup.exercise_b }].map(({ key, side, ex }) => (
            <div key={key}>
              <p className="text-xs font-semibold mb-2" style={{ color: routineColor }}>{ex.name} <span className="text-white/30 font-normal">({ex.muscle_group}) · {ex.reps_target} reps</span></p>
              <div className="space-y-2">
                {logs[key]?.map((s, i) => (
                  <div key={i} className={`flex items-center gap-2 p-2 rounded-xl ${s.done ? 'bg-green-500/10 border border-green-500/20' : 'bg-white/5'}`}>
                    <span className="text-xs text-white/40 w-6 text-center">{s.set}</span>
                    <input
                      type="number" placeholder="kg"
                      value={s.weight}
                      onChange={(e) => onUpdateLog(sup.id, side, i, 'weight', e.target.value)}
                      className="w-16 bg-white/10 rounded-lg px-2 py-1.5 text-sm text-center outline-none focus:ring-1 focus:ring-[#e94560]"
                    />
                    <input
                      type="number" placeholder="reps"
                      value={s.reps}
                      onChange={(e) => onUpdateLog(sup.id, side, i, 'reps', e.target.value)}
                      className="w-16 bg-white/10 rounded-lg px-2 py-1.5 text-sm text-center outline-none focus:ring-1 focus:ring-[#e94560]"
                    />
                    <button
                      onClick={() => onMarkDone(sup.id, side, i)}
                      disabled={s.done}
                      className={`flex-1 py-1.5 rounded-xl text-xs font-bold transition-all ${s.done ? 'bg-green-500/20 text-green-400' : 'bg-[#e94560]/20 text-[#e94560] active:scale-95'}`}
                    >
                      {s.done ? '✓' : 'Hecho'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function SummaryScreen({ routine, logs, supersets, onClose }) {
  const totalSets = Object.values(logs).flat().filter((s) => s.done).length
  const totalVolume = Object.values(logs).flat()
    .filter((s) => s.done && s.weight && s.reps)
    .reduce((sum, s) => sum + parseFloat(s.weight || 0) * parseInt(s.reps || 0), 0)

  return (
    <div className="min-h-dvh bg-[#0f0f1a] flex flex-col items-center justify-center px-6 text-center fade-in">
      <Trophy size={64} className="text-[#e76f51] mb-4" />
      <h1 className="text-3xl font-bold mb-2">¡Sesión completada!</h1>
      <p className="text-white/50 mb-8">{routine?.name} terminado 💪</p>
      <div className="grid grid-cols-2 gap-4 w-full mb-8">
        <div className="bg-[#1a1a2e] rounded-2xl p-4">
          <p className="text-3xl font-bold" style={{ color: routine?.color }}>{totalSets}</p>
          <p className="text-xs text-white/40 mt-1">Series completadas</p>
        </div>
        <div className="bg-[#1a1a2e] rounded-2xl p-4">
          <p className="text-3xl font-bold text-[#e76f51]">{Math.round(totalVolume)}</p>
          <p className="text-xs text-white/40 mt-1">Volumen total (kg)</p>
        </div>
      </div>
      <button
        onClick={onClose}
        className="w-full py-4 rounded-2xl font-bold text-lg bg-[#e94560] active:scale-[0.98] transition-transform"
      >
        Volver al inicio
      </button>
    </div>
  )
}
