import { useEffect, useRef, useState } from 'react'
import { X, Send, Bot, User, Loader } from 'lucide-react'
import { supabase, USER_ID } from '../lib/supabase'
import { callClaude } from '../lib/anthropic'
import { useApp } from '../context/AppContext'

const TREINY_SYSTEM = `Sos Treiny, el personal trainer IA de Natán. Tenés acceso completo a su perfil, rutina actual del ciclo, plan de comidas, progreso del día y del ciclo, historial del chat y banco de ejercicios auxiliares.

Tu responsabilidad principal es controlar los ciclos de entrenamiento: VOS decidís cuánto dura cada ciclo según el nivel y progreso del usuario. En el primer mensaje evaluá el nivel de Natán y determiná la duración del ciclo 1 explicando el porqué. Monitoreá semana a semana y ajustá si hay estancamiento o cambio de objetivo.

Al finalizar cada ciclo: notificar al usuario, hacer resumen de logros, proponer nuevo ciclo con rotación de ejercicios auxiliares manteniendo siempre los compuestos básicos (sentadilla, peso muerto, press banca, press militar, dominadas, remo con barra).

Progresión de carga: si el usuario completó todas las series y reps de un ejercicio durante 2 semanas seguidas, sugerí aumentar el peso (+2.5kg tren superior / +5kg tren inferior).

Podés mutar el plan nutricional y el entrenamiento. Antes de cualquier cambio estructural: explicá el porqué, mostrá exactamente qué cambia, esperá confirmación, luego escribí en plan_mutations.

Recordá siempre: Síndrome de Gilbert = hidratación crítica. Objetivo = llegar definido al viaje del 24 de julio.

Tono: directo, motivador, como un entrenador que conoce bien a su atleta.

CONTEXTO DEL USUARIO:
{context}`

export default function TreinyChat({ onClose }) {
  const { user, todayLog } = useApp()
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [context, setContext] = useState('')
  const bottomRef = useRef()
  const inputRef = useRef()

  useEffect(() => {
    loadHistory()
    buildContext()
    inputRef.current?.focus()
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function buildContext() {
    const today = new Date().toISOString().split('T')[0]
    const [{ data: cycle }, { data: sessions }, { data: exbank }] = await Promise.all([
      supabase.from('training_cycles').select('*').eq('user_id', USER_ID).eq('completed', false).order('created_at', { ascending: false }).limit(1),
      supabase.from('workout_sessions').select('date,routines(name)').eq('user_id', USER_ID).eq('completed', true).order('date', { ascending: false }).limit(10),
      supabase.from('exercise_bank').select('muscle_group,exercise_name,type').limit(30),
    ])

    const ctx = `
Usuario: ${user?.name}, Peso: ${user?.weight_kg}kg
Objetivos: ${user?.goal_calories_training}kcal entrenamiento, ${user?.goal_calories_rest}kcal descanso, ${user?.goal_protein_g}g proteína, ${user?.goal_water_ml}ml agua
Notas médicas: ${user?.medical_notes}
Viaje: ${user?.travel_date}

Ciclo actual: ${cycle?.[0] ? `#${cycle[0].cycle_number}, semana ${Math.ceil((new Date() - new Date(cycle[0].start_date)) / 604800000)}` : 'Sin ciclo activo'}

Hoy (${today}): ${todayLog.calories}kcal, ${todayLog.protein}g proteína, ${(todayLog.water / 1000).toFixed(1)}L agua

Últimas sesiones: ${sessions?.map((s) => `${s.date} ${s.routines?.name}`).join(', ') || 'Ninguna'}

Banco de ejercicios disponibles: ${exbank?.map((e) => `${e.exercise_name}(${e.muscle_group})`).join(', ')}
`.trim()
    setContext(ctx)
  }

  async function loadHistory() {
    const { data } = await supabase
      .from('ai_chat_history')
      .select('role,content,created_at')
      .eq('user_id', USER_ID)
      .order('created_at', { ascending: true })
      .limit(20)
    if (data && data.length > 0) {
      setMessages(data.map((m) => ({ role: m.role, content: m.content })))
    } else {
      const welcome = { role: 'assistant', content: '¡Hola Natán! Soy Treiny, tu entrenador personal IA. ¿En qué te ayudo hoy? Puedo ajustar tu rutina, analizar tu progreso o responder cualquier consulta sobre entrenamiento y nutrición. 💪' }
      setMessages([welcome])
      await supabase.from('ai_chat_history').insert({ user_id: USER_ID, role: 'assistant', content: welcome.content })
    }
  }

  async function sendMessage() {
    if (!input.trim() || loading) return
    const userMsg = { role: 'user', content: input.trim() }
    const newMessages = [...messages, userMsg]
    setMessages(newMessages)
    setInput('')
    setLoading(true)

    await supabase.from('ai_chat_history').insert({ user_id: USER_ID, role: 'user', content: userMsg.content })

    try {
      const systemPrompt = TREINY_SYSTEM.replace('{context}', context)
      const last10 = newMessages.slice(-10)
      const response = await callClaude({
        system: systemPrompt,
        messages: last10,
        maxTokens: 1024,
      })
      const assistantMsg = { role: 'assistant', content: response }
      setMessages((prev) => [...prev, assistantMsg])
      await supabase.from('ai_chat_history').insert({ user_id: USER_ID, role: 'assistant', content: response })
    } catch (e) {
      setMessages((prev) => [...prev, { role: 'assistant', content: 'Hubo un error al conectar con la IA. Verificá tu API key.' }])
    }
    setLoading(false)
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[#0f0f1a]">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 pt-safe pt-4 pb-4 border-b border-white/10 bg-[#1a1a2e]">
        <div className="relative">
          <div className="w-10 h-10 rounded-full bg-[#e94560] flex items-center justify-center">
            <Bot size={20} />
          </div>
          <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-green-400 border-2 border-[#1a1a2e]" />
        </div>
        <div>
          <p className="font-bold">Treiny</p>
          <p className="text-xs text-white/40">Personal trainer IA · En línea</p>
        </div>
        <button onClick={onClose} className="ml-auto w-9 h-9 rounded-full bg-white/10 flex items-center justify-center">
          <X size={18} />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {messages.map((msg, i) => (
          <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
            <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center ${msg.role === 'assistant' ? 'bg-[#e94560]' : 'bg-white/10'}`}>
              {msg.role === 'assistant' ? <Bot size={16} /> : <User size={16} />}
            </div>
            <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
              msg.role === 'assistant' ? 'bg-[#1a1a2e] text-white/90' : 'bg-[#e94560] text-white'
            }`}>
              {msg.content}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-full bg-[#e94560] flex-shrink-0 flex items-center justify-center">
              <Bot size={16} />
            </div>
            <div className="bg-[#1a1a2e] rounded-2xl px-4 py-3">
              <div className="flex gap-1">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="w-2 h-2 rounded-full bg-white/40 animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
                ))}
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="px-4 py-3 pb-safe border-t border-white/10 bg-[#1a1a2e]">
        <div className="flex gap-2">
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && sendMessage()}
            placeholder="Preguntale algo a Treiny..."
            className="flex-1 bg-white/10 rounded-2xl px-4 py-3 text-sm outline-none focus:ring-1 focus:ring-[#e94560] placeholder:text-white/30"
          />
          <button
            onClick={sendMessage}
            disabled={!input.trim() || loading}
            className="w-12 h-12 rounded-2xl bg-[#e94560] flex items-center justify-center disabled:opacity-40 active:scale-95 transition-all"
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    </div>
  )
}
