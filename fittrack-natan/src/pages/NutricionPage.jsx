import { useEffect, useRef, useState } from 'react'
import { Camera, Check, Download, Plus, ShoppingCart, X } from 'lucide-react'
import { supabase, USER_ID } from '../lib/supabase'
import { callClaude } from '../lib/anthropic'
import { useApp } from '../context/AppContext'
import Card from '../components/Card'
import ProgressBar from '../components/ProgressBar'
import jsPDF from 'jspdf'

function getDayType() {
  const d = new Date().getDay()
  if (d === 1 || d === 3 || d === 5 || d === 6) return 'entrenamiento_tarde'
  return 'descanso'
}

export default function NutricionPage() {
  const { user, refreshTodayLog } = useApp()
  const [meals, setMeals] = useState([])
  const [checked, setChecked] = useState({})
  const [totals, setTotals] = useState({ calories: 0, protein: 0, carbs: 0, fat: 0 })
  const [showExtra, setShowExtra] = useState(false)
  const [showShop, setShowShop] = useState(false)
  const [photoAnalysis, setPhotoAnalysis] = useState(null)
  const [analysing, setAnalysing] = useState(false)
  const fileRef = useRef()
  const today = new Date().toISOString().split('T')[0]

  useEffect(() => {
    loadMeals()
    loadChecked()
  }, [])

  async function loadMeals() {
    const dayType = getDayType()
    const { data } = await supabase
      .from('meal_plans')
      .select('*')
      .eq('user_id', USER_ID)
      .eq('day_type', dayType)
      .order('meal_order')
    setMeals(data || [])
    if (data) {
      const t = data.reduce((acc, m) => ({
        calories: acc.calories + (m.calories || 0),
        protein: acc.protein + (m.protein_g || 0),
        carbs: acc.carbs + (m.carbs_g || 0),
        fat: acc.fat + (m.fat_g || 0),
      }), { calories: 0, protein: 0, carbs: 0, fat: 0 })
      setTotals(t)
    }
  }

  async function loadChecked() {
    const { data } = await supabase.from('daily_nutrition_log').select('meal_name').eq('user_id', USER_ID).eq('date', today).eq('is_plan_meal', true)
    const map = {}
    data?.forEach((r) => { map[r.meal_name] = true })
    setChecked(map)
  }

  async function toggleMeal(meal) {
    if (checked[meal.meal_name]) return
    const newChecked = { ...checked, [meal.meal_name]: true }
    setChecked(newChecked)
    await supabase.from('daily_nutrition_log').upsert({
      user_id: USER_ID, date: today, meal_name: meal.meal_name,
      calories: meal.calories, protein_g: meal.protein_g, carbs_g: meal.carbs_g, fat_g: meal.fat_g,
      is_plan_meal: true, is_extra: false,
    })
    refreshTodayLog()
  }

  async function analyzePhoto(file) {
    setAnalysing(true)
    setShowExtra(true)
    setPhotoAnalysis(null)
    try {
      const base64 = await fileToBase64(file)
      const response = await callClaude({
        system: 'Sos un nutricionista IA. Analizá la comida en la imagen y respondé ÚNICAMENTE con JSON válido sin markdown. El JSON debe tener: descripcion (string), calorias (number), proteina (number), carbos (number), grasas (number), confianza (string: "alta"|"media"|"baja").',
        messages: [{
          role: 'user',
          content: [
            { type: 'image', source: { type: 'base64', media_type: file.type, data: base64 } },
            { type: 'text', text: 'Analizá esta comida y devolvé el JSON con los macros estimados.' }
          ]
        }],
        maxTokens: 512,
      })
      const json = JSON.parse(response)
      setPhotoAnalysis(json)
    } catch (e) {
      setPhotoAnalysis({ error: 'No se pudo analizar. Intentá de nuevo.' })
    }
    setAnalysing(false)
  }

  async function confirmExtra(analysis) {
    await supabase.from('daily_nutrition_log').insert({
      user_id: USER_ID, date: today, meal_name: analysis.descripcion,
      calories: analysis.calorias, protein_g: analysis.proteina, carbs_g: analysis.carbos, fat_g: analysis.grasas,
      is_plan_meal: false, is_extra: true,
    })
    refreshTodayLog()
    setPhotoAnalysis(null)
    setShowExtra(false)
  }

  const goalCal = user?.goal_calories_training ?? 2100
  const goalProt = user?.goal_protein_g ?? 170
  const checkedCount = Object.keys(checked).length
  const calProgress = meals.filter((m) => checked[m.meal_name]).reduce((s, m) => s + m.calories, 0)
  const protProgress = meals.filter((m) => checked[m.meal_name]).reduce((s, m) => s + m.protein_g, 0)

  return (
    <div className="px-4 pt-8 pb-4 space-y-5 fade-in">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">Nutrición</h2>
        <button onClick={() => setShowShop(true)} className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center">
          <ShoppingCart size={18} />
        </button>
      </div>

      {/* Macros del día */}
      <Card>
        <p className="text-xs text-white/40 font-medium uppercase tracking-wide mb-3">Progreso del día</p>
        <div className="space-y-3">
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-white/70">Calorías</span>
              <span className="font-semibold">{calProgress} <span className="text-white/30">/ {goalCal}</span></span>
            </div>
            <ProgressBar value={calProgress} max={goalCal} />
          </div>
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-white/70">Proteína</span>
              <span className="font-semibold">{protProgress}g <span className="text-white/30">/ {goalProt}g</span></span>
            </div>
            <ProgressBar value={protProgress} max={goalProt} color="#e76f51" />
          </div>
        </div>
        <p className="text-xs text-white/30 mt-3 text-center">{checkedCount}/{meals.length} comidas registradas</p>
      </Card>

      {/* Plan de comidas */}
      <div>
        <p className="text-xs text-white/40 font-medium uppercase tracking-wide mb-2">Plan del día — {getDayType().replace('_', ' ')}</p>
        <div className="space-y-2">
          {meals.map((meal) => (
            <button
              key={meal.id}
              onClick={() => toggleMeal(meal)}
              className={`w-full p-4 rounded-2xl text-left transition-all active:scale-[0.98] border ${
                checked[meal.meal_name]
                  ? 'bg-green-500/10 border-green-500/30'
                  : 'bg-[#1a1a2e] border-white/10'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <p className="font-semibold text-sm">{meal.meal_name}</p>
                  <p className="text-xs text-white/40 mt-0.5">{meal.calories} kcal · {meal.protein_g}g prot · {meal.carbs_g}g carbs · {meal.fat_g}g fat</p>
                </div>
                <div className={`w-7 h-7 rounded-full border-2 flex items-center justify-center flex-shrink-0 ml-3 ${
                  checked[meal.meal_name] ? 'bg-green-500 border-green-500' : 'border-white/20'
                }`}>
                  {checked[meal.meal_name] && <Check size={14} className="text-white" />}
                </div>
              </div>
              {meal.options && (
                <p className="text-xs text-white/30 mt-1 truncate">
                  {Object.entries(meal.options).map(([k, v]) => `${k}: ${v}`).join(' · ')}
                </p>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Botón extra */}
      <button
        onClick={() => { setShowExtra(true); fileRef.current?.click() }}
        className="w-full py-3 rounded-2xl border border-[#e94560]/40 text-[#e94560] font-semibold flex items-center justify-center gap-2 active:scale-[0.98] transition-transform"
      >
        <Camera size={18} />
        Comí algo extra
      </button>
      <input ref={fileRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => e.target.files?.[0] && analyzePhoto(e.target.files[0])} />

      {/* Modal extra */}
      {showExtra && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-end p-4">
          <div className="w-full bg-[#1a1a2e] rounded-3xl p-5 slide-up">
            <div className="flex justify-between items-center mb-4">
              <p className="font-bold text-lg">Análisis de comida</p>
              <button onClick={() => { setShowExtra(false); setPhotoAnalysis(null) }}><X size={20} className="text-white/50" /></button>
            </div>
            {analysing && (
              <div className="text-center py-8">
                <div className="w-10 h-10 border-2 border-[#e94560] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                <p className="text-white/50 text-sm">Analizando con IA...</p>
              </div>
            )}
            {photoAnalysis && !photoAnalysis.error && (
              <div className="space-y-3">
                <p className="font-semibold">{photoAnalysis.descripcion}</p>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { label: 'Calorías', value: photoAnalysis.calorias, unit: 'kcal' },
                    { label: 'Proteína', value: photoAnalysis.proteina, unit: 'g' },
                    { label: 'Carbos', value: photoAnalysis.carbos, unit: 'g' },
                    { label: 'Grasas', value: photoAnalysis.grasas, unit: 'g' },
                  ].map(({ label, value, unit }) => (
                    <div key={label} className="bg-white/5 rounded-xl p-3 text-center">
                      <p className="font-bold text-lg">{value}{unit}</p>
                      <p className="text-xs text-white/40">{label}</p>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-white/30 text-center">Confianza: {photoAnalysis.confianza}</p>
                <button
                  onClick={() => confirmExtra(photoAnalysis)}
                  className="w-full py-3 rounded-2xl bg-[#e94560] font-bold active:scale-[0.98] transition-transform"
                >
                  Confirmar y registrar
                </button>
              </div>
            )}
            {photoAnalysis?.error && <p className="text-center text-white/50 py-4">{photoAnalysis.error}</p>}
          </div>
        </div>
      )}

      {/* Modal lista de compras */}
      {showShop && <ShoppingListModal onClose={() => setShowShop(false)} />}
    </div>
  )
}

function ShoppingListModal({ onClose }) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const weekStart = (() => {
    const d = new Date(); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.toISOString().split('T')[0]
  })()

  useEffect(() => { loadItems() }, [])

  async function loadItems() {
    const { data } = await supabase.from('shopping_list_items').select('*').eq('user_id', USER_ID).eq('week_start_date', weekStart).order('category')
    setItems(data || [])
    setLoading(false)
  }

  async function toggleItem(id, checked) {
    await supabase.from('shopping_list_items').update({ checked }).eq('id', id)
    setItems((prev) => prev.map((i) => i.id === id ? { ...i, checked } : i))
  }

  function exportPDF() {
    const doc = new jsPDF()
    doc.setFontSize(18)
    doc.text('Lista de Compras — FitTrack', 20, 20)
    doc.setFontSize(12)
    let y = 35
    const cats = [...new Set(items.map((i) => i.category))]
    cats.forEach((cat) => {
      doc.setFont(undefined, 'bold')
      doc.text(cat, 20, y); y += 8
      doc.setFont(undefined, 'normal')
      items.filter((i) => i.category === cat).forEach((item) => {
        doc.text(`${item.checked ? '✓' : '○'} ${item.ingredient} — ${item.quantity} ${item.unit}`, 25, y); y += 7
        if (y > 270) { doc.addPage(); y = 20 }
      })
      y += 4
    })
    doc.save(`lista-compras-${weekStart}.pdf`)
  }

  const cats = [...new Set(items.map((i) => i.category))]

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex flex-col">
      <div className="bg-[#1a1a2e] flex-1 overflow-y-auto slide-up">
        <div className="flex items-center justify-between px-4 pt-8 pb-4 border-b border-white/10">
          <h2 className="text-xl font-bold">Lista de compras</h2>
          <div className="flex gap-2">
            <button onClick={exportPDF} className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center">
              <Download size={16} />
            </button>
            <button onClick={onClose} className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center">
              <X size={16} />
            </button>
          </div>
        </div>
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="w-8 h-8 border-2 border-[#e94560] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <div className="px-4 py-4 space-y-5">
            {cats.map((cat) => (
              <div key={cat}>
                <p className="text-xs font-semibold text-[#e94560] uppercase tracking-wide mb-2">{cat}</p>
                <div className="space-y-1">
                  {items.filter((i) => i.category === cat).map((item) => (
                    <button
                      key={item.id}
                      onClick={() => toggleItem(item.id, !item.checked)}
                      className={`w-full flex items-center gap-3 p-3 rounded-xl text-left transition-all ${item.checked ? 'opacity-50' : 'bg-white/5'}`}
                    >
                      <div className={`w-5 h-5 rounded border-2 flex-shrink-0 flex items-center justify-center ${item.checked ? 'bg-green-500 border-green-500' : 'border-white/30'}`}>
                        {item.checked && <Check size={12} className="text-white" />}
                      </div>
                      <span className={`text-sm ${item.checked ? 'line-through text-white/40' : ''}`}>
                        {item.ingredient}
                      </span>
                      <span className="ml-auto text-xs text-white/30">{item.quantity} {item.unit}</span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result.split(',')[1])
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}
