import { NavLink } from 'react-router-dom'

const navigationItems = [
  { name: 'Dashboard', path: '/' },
  { name: 'Buildings', path: '/buildings' },
  { name: 'Heat Windows', path: '/heat-windows' },
  { name: 'Optimization', path: '/optimization' },
  { name: 'Risk Analysis', path: '/risk' },
  { name: 'Simulation', path: '/simulation' },
]

function Sidebar() {
  return (
    <aside className="flex min-h-screen w-64 shrink-0 flex-col border-r border-slate-200 bg-slate-950 p-5 text-white">
      <div className="mb-10">
        <h1 className="text-2xl font-bold tracking-tight">HeatWindow</h1>
        <p className="mt-1 text-sm text-slate-400">
          Thermal Optimization Platform
        </p>
      </div>

      <nav className="flex flex-col gap-2">
        {navigationItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            className={({ isActive }) =>
              `rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`
            }
          >
            {item.name}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto border-t border-slate-800 pt-5">
        <p className="text-xs text-slate-500">
          HeatWindow Development
        </p>
      </div>
    </aside>
  )
}

export default Sidebar