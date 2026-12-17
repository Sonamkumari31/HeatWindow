import { Routes, Route } from 'react-router-dom'

import MainLayout from './layouts/MainLayout'

import Dashboard from './pages/Dashboard'
import Buildings from './pages/Buildings'
import HeatWindows from './pages/HeatWindows'
import Optimization from './pages/Optimization'
import Risk from './pages/Risk'
import Simulation from './pages/Simulation'

function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/buildings" element={<Buildings />} />
        <Route path="/heat-windows" element={<HeatWindows />} />
        <Route path="/optimization" element={<Optimization />} />
        <Route path="/risk" element={<Risk />} />
        <Route path="/simulation" element={<Simulation />} />
      </Route>
    </Routes>
  )
}

export default App