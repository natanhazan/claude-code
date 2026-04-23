import BottomNav from './BottomNav'
import TreinyFAB from './TreinyFAB'

export default function Layout({ children }) {
  return (
    <div className="flex flex-col min-h-dvh bg-[#0f0f1a] text-white">
      <main className="flex-1 overflow-y-auto pb-24">
        {children}
      </main>
      <BottomNav />
      <TreinyFAB />
    </div>
  )
}
