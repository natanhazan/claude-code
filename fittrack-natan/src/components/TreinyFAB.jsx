import { useState } from 'react'
import { MessageCircle, X } from 'lucide-react'
import TreinyChat from './TreinyChat'

export default function TreinyFAB() {
  const [open, setOpen] = useState(false)

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-20 right-4 z-50 w-14 h-14 rounded-full bg-[#e94560] shadow-lg shadow-[#e94560]/40 flex items-center justify-center transition-transform active:scale-95"
        aria-label="Abrir Treiny"
      >
        <MessageCircle size={26} className="text-white" />
        <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-green-400 border-2 border-[#0f0f1a]" />
      </button>
      {open && <TreinyChat onClose={() => setOpen(false)} />}
    </>
  )
}
