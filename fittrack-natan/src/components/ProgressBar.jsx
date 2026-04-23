export default function ProgressBar({ value, max, color = '#e94560', label, showPercent = false }) {
  const pct = Math.min(100, Math.round((value / max) * 100))
  const barColor = color === 'water'
    ? pct < 40 ? '#e94560' : pct < 70 ? '#e76f51' : '#2d6a4f'
    : color

  return (
    <div className="w-full">
      {(label || showPercent) && (
        <div className="flex justify-between text-xs text-white/50 mb-1">
          {label && <span>{label}</span>}
          {showPercent && <span>{pct}%</span>}
        </div>
      )}
      <div className="h-2 bg-white/10 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full progress-bar"
          style={{ width: `${pct}%`, backgroundColor: barColor }}
        />
      </div>
    </div>
  )
}
