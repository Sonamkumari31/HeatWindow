
import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import MainLayout from './layouts/MainLayout'

const Dashboard = lazy(() => import('./pages/Dashboard'))
const Buildings = lazy(() => import('./pages/Buildings'))
const HeatWindows = lazy(() => import('./pages/HeatWindows'))
const Optimization = lazy(() => import('./pages/Optimization'))
const Scheduling = lazy(() => import('./pages/Scheduling'))
const Disruptions = lazy(() => import('./pages/Disruptions'))
const Simulation = lazy(() => import('./pages/Simulation'))
const Performance = lazy(() => import('./pages/Performance'))
const ThermalIntelligence = lazy(() => import('./pages/ThermalIntelligence'))
const IncidentCenter = lazy(() => import('./pages/IncidentCenter'))
const Risk = lazy(() => import('./pages/Risk'))
const Settings = lazy(() => import('./pages/Settings'))

function LoadingScreen() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0B1220]">
      <div className="text-sm text-slate-400">
        Loading HeatWindow...
      </div>
    </div>
  )
}

function App() {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/buildings" element={<Buildings />} />
          <Route path="/heat-windows" element={<HeatWindows />} />
          <Route path="/optimization" element={<Optimization />} />
          <Route path="/scheduling" element={<Scheduling />} />
          <Route path="/disruptions" element={<Disruptions />} />
          <Route path="/simulation" element={<Simulation />} />
          <Route path="/performance" element={<Performance />} />
          <Route path="/thermal-intelligence" element={<ThermalIntelligence />} />
          <Route path="/incidents" element={<IncidentCenter />} />
          <Route path="/risk" element={<Risk />} />
          <Route path="/settings" element={<Settings />} />
        </Route>
      </Routes>
    </Suspense>
  )
}

export default App
