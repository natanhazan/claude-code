import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import HomePage from './pages/HomePage'
import NutricionPage from './pages/NutricionPage'
import ProgresoPage from './pages/ProgresoPage'
import EntrenamientoPage from './pages/EntrenamientoPage'
import SesionPage from './pages/SesionPage'
import { useApp } from './context/AppContext'

export default function App() {
  const { loading } = useApp()

  if (loading) {
    return (
      <div className="min-h-dvh bg-[#0f0f1a] flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-2 border-[#e94560] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-white/40 text-sm">Cargando FitTrack...</p>
        </div>
      </div>
    )
  }

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/entrenamiento" element={<EntrenamientoPage />} />
        <Route path="/sesion/:routineId" element={<SesionPage />} />
        <Route path="/nutricion" element={<NutricionPage />} />
        <Route path="/progreso" element={<ProgresoPage />} />
      </Routes>
    </Layout>
  )
}
