
import { ChevronRight, Activity, Menu } from 'lucide-react'
import { useLocation } from 'react-router-dom'

const pageNames = {
  '/': 'Command Overview',
  '/buildings': 'Buildings',
  '/heat-windows': 'Intervention Windows',
  '/optimization': 'Optimization & Allocation',
  '/scheduling': '24-Hour Heating Schedule',
  '/disruptions': 'Disruption & Reallocation',
  '/simulation': 'Simulation Lab',
  '/performance': 'Performance & Evaluation',
  '/thermal-intelligence': 'Thermal Intelligence',
  '/incidents': 'Incident Center',
  '/risk': 'Risk Assessment',
  '/settings': 'Platform Settings',
}

function Topbar({ onMenuClick }) {
  const location = useLocation()
  const currentPage = pageNames[location.pathname] || 'HeatWindow'

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="mobile-menu-button"
          onClick={onMenuClick}
          aria-label="Open navigation"
        >
          <Menu size={21} />
        </button>

        <div className="topbar-breadcrumb">
          <span>OPERATIONS</span>
          <ChevronRight size={14} />
          <strong>{currentPage}</strong>
        </div>
      </div>

      <div className="topbar-actions">
        <div className="environment-status">
          <span className="status-dot" />
          DEVELOPMENT ENVIRONMENT
        </div>

        <div className="topbar-system">
          <Activity size={16} />
          <span>HEATWINDOW</span>
        </div>
      </div>
    </header>
  )
}

export default Topbar
