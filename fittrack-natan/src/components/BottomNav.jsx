import { NavLink } from 'react-router-dom'
import { Dumbbell, UtensilsCrossed, TrendingUp } from 'lucide-react'

const tabs = [
  { to: '/', icon: Dumbbell, label: 'Entrenamiento' },
  { to: '/nutricion', icon: UtensilsCrossed, label: 'Nutrición' },
  { to: '/progreso', icon: TrendingUp, label: 'Progreso' },
]

export default function BottomNav() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-[#1a1a2e] border-t border-white/10 pb-safe">
      <div className="flex">
        {tabs.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex-1 flex flex-col items-center gap-1 py-3 text-xs font-medium transition-colors ${
                isActive ? 'text-[#e94560]' : 'text-white/40'
              }`
            }
          >
            <Icon size={22} />
            <span>{label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
