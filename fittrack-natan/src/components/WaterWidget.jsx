import { useState } from 'react'
import { Droplets, Plus } from 'lucide-react'
import { supabase, USER_ID } from '../lib/supabase'
import Card from './Card'
import ProgressBar from './ProgressBar'

const AMOUNTS = [250, 500, 1000]

export default function WaterWidget({ waterMl, goal = 3000, onUpdate }) {
  const [loading, setLoading] = useState(false)
  const pct = Math.min(100, Math.round((waterMl / goal) * 100))
  const fillColor = pct < 40 ? '#e94560' : pct < 70 ? '#e76f51' : '#2d6a4f'

  async function addWater(ml) {
    setLoading(true)
    const today = new Date().toISOString().split('T')[0]
    await supabase.from('water_log').insert({ user_id: USER_ID, date: today, amount_ml: ml })
    onUpdate(Math.min(goal, waterMl + ml))
    setLoading(false)
  }

  return (
    <Card>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Droplets size={18} style={{ color: fillColor }} />
          <p className="text-sm font-semibold text-white/80">Hidratación</p>
        </div>
        <span className="text-sm font-bold" style={{ color: fillColor }}>
          {(waterMl / 1000).toFixed(1)}L <span className="text-white/30 font-normal">/ {goal / 1000}L</span>
        </span>
      </div>

      {/* Bottle visual */}
      <div className="flex items-center gap-4 mb-3">
        <div className="relative w-10 h-20 mx-auto">
          <div className="absolute inset-0 rounded-b-full border-2 border-white/20 overflow-hidden">
            <div
              className="absolute bottom-0 left-0 right-0 transition-all duration-700 ease-out"
              style={{ height: `${pct}%`, backgroundColor: fillColor + '88' }}
            />
          </div>
        </div>
        <div className="flex-1">
          <ProgressBar value={waterMl} max={goal} color="water" />
          <p className="text-xs text-white/40 mt-1">{pct}% — {goal - waterMl > 0 ? `faltan ${((goal - waterMl) / 1000).toFixed(1)}L` : '¡Meta alcanzada! 💪'}</p>
        </div>
      </div>

      <div className="flex gap-2">
        {AMOUNTS.map((ml) => (
          <button
            key={ml}
            onClick={() => addWater(ml)}
            disabled={loading || waterMl >= goal}
            className="flex-1 py-2 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/15 active:scale-95 transition-all disabled:opacity-40"
          >
            +{ml >= 1000 ? '1L' : `${ml}ml`}
          </button>
        ))}
      </div>
    </Card>
  )
}
