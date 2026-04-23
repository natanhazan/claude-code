export async function registerSW() {
  if ('serviceWorker' in navigator) {
    try {
      await navigator.serviceWorker.register('/sw.js')
    } catch (e) {
      console.warn('SW registration failed:', e)
    }
  }
}

export async function requestNotificationPermission() {
  if (!('Notification' in window)) return false
  if (Notification.permission === 'granted') return true
  const result = await Notification.requestPermission()
  return result === 'granted'
}

export function scheduleHydrationNotifications() {
  const messages = [
    '¡Hora de tomar agua! 💧 Tu riñón te lo agradece.',
    '2 horas sin agua. ¡Tomá 500ml ahora! 🫧',
    'Recuerda: Síndrome de Gilbert = hidratación crítica 💪',
    '¡Vas bien! Seguí hidratándote para llegar definido al viaje 🏖️',
    '¿Tomaste agua? ¡Sumá 500ml! 🥤',
  ]
  let idx = 0
  const start = 8 * 60
  const end = 22 * 60
  const interval = 2 * 60 * 60 * 1000

  const fire = () => {
    const now = new Date()
    const mins = now.getHours() * 60 + now.getMinutes()
    if (mins >= start && mins < end && Notification.permission === 'granted') {
      new Notification('FitTrack — Hidratación 💧', {
        body: messages[idx % messages.length],
        icon: '/icon-192.png',
        tag: 'hydration',
        renotify: true,
      })
      idx++
    }
  }

  setInterval(fire, interval)
}
