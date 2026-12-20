
import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  Building2,
  CalendarClock,
  SlidersHorizontal,
  ShieldAlert,
  FlaskConical,
  Activity,
  Settings,
  X,
  ArrowRightLeft,
  Gauge,
  Thermometer,
  Siren,
} from 'lucide-react'

const navigationGroups = [
  {
    label: 'WORKSPACE',
    items: [
      { name: 'Command Overview', path: '/', icon: LayoutDashboard },
      { name: 'Buildings', path: '/buildings', icon: Building2 },
      { name: 'Intervention Windows', path: '/heat-windows', icon: CalendarClock },
    ],
  },
  {
    label: 'INTELLIGENCE',
    items: [
      { name: 'Optimization & Allocation', path: '/optimization', icon: SlidersHorizontal },
      { name: '24-Hour Heating Schedule', path: '/scheduling', icon: CalendarClock },
      { name: 'Disruption & Reallocation', path: '/disruptions', icon: ArrowRightLeft },
      { name: 'Simulation Lab', path: '/simulation', icon: FlaskConical },
      { name: 'Performance & Evaluation', path: '/performance', icon: Gauge },
      { name: 'Thermal Intelligence', path: '/thermal-intelligence', icon: Thermometer },
      { name: 'Risk Assessment', path: '/risk', icon: ShieldAlert },
      { name: 'Incident Center', path: '/incidents', icon: Siren },
    ],
  },
]

function Sidebar({ isOpen, onClose }) {
  return (
    <>
      {isOpen && (
        <div className="sidebar-overlay" onClick={onClose} aria-hidden="true" />
      )}

      <aside className={`sidebar ${isOpen ? 'mobile-open' : ''}`}>
        <div className="sidebar-brand">
          <div className="brand-mark">
            <Activity size={22} />
          </div>

          <div className="brand-info">
            <span className="brand-name">HEATWINDOW</span>
            <span className="brand-caption">THERMAL OPERATIONS PLATFORM</span>
          </div>

          <button
            type="button"
            className="sidebar-close"
            onClick={onClose}
            aria-label="Close navigation"
          >
            <X size={20} />
          </button>
        </div>

        <div className="sidebar-environment">
          <span className="status-dot" />
          SYSTEM DEVELOPMENT
        </div>

        <nav className="sidebar-navigation">
          {navigationGroups.map((group) => (
            <div className="nav-group" key={group.label}>
              <p className="nav-group-label">{group.label}</p>

              {group.items.map((item) => {
                const Icon = item.icon

                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.path === '/'}
                    onClick={onClose}
                    className={({ isActive }) =>
                      `nav-item ${isActive ? 'active' : ''}`
                    }
                  >
                    <Icon size={18} strokeWidth={1.8} />
                    <span>{item.name}</span>
                  </NavLink>
                )
              })}
            </div>
          ))}
        </nav>

        <div className="sidebar-footer">
          <NavLink
            to="/settings"
            onClick={onClose}
            className={({ isActive }) =>
              `sidebar-footer-item ${isActive ? 'active' : ''}`
            }
          >
            <Settings size={17} />
            <span>Platform Settings</span>
          </NavLink>

          <div className="sidebar-version">
            <span>HEATWINDOW</span>
            <span>DEVELOPMENT BUILD</span>
          </div>
        </div>
      </aside>
    </>
  )
}

export default Sidebar
