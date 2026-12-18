
import {
  Building2,
  Search,
  SlidersHorizontal,
  MapPin,
  Thermometer,
  Users,
  ArrowUpRight,
} from 'lucide-react'
import { useMemo, useState } from 'react'

const buildings = [
  {
    id: 'BLD-001',
    name: 'North Residential Block',
    type: 'Residential',
    location: 'North Campus',
    temperature: 18.4,
    target: 21,
    thermalLoad: 42.8,
    occupants: 120,
    risk: 'Elevated',
    status: 'Monitored',
  },
  {
    id: 'BLD-002',
    name: 'Engineering Building',
    type: 'Academic',
    location: 'Central Campus',
    temperature: 19.8,
    target: 20,
    thermalLoad: 28.5,
    occupants: 85,
    risk: 'Nominal',
    status: 'Monitored',
  },
  {
    id: 'BLD-003',
    name: 'Central Library',
    type: 'Academic',
    location: 'Central Campus',
    temperature: 16.2,
    target: 21,
    thermalLoad: 56.3,
    occupants: 64,
    risk: 'Critical',
    status: 'Attention required',
  },
  {
    id: 'BLD-004',
    name: 'Administrative Block',
    type: 'Administrative',
    location: 'South Campus',
    temperature: 20.1,
    target: 21,
    thermalLoad: 18.2,
    occupants: 42,
    risk: 'Nominal',
    status: 'Monitored',
  },
  {
    id: 'BLD-005',
    name: 'Student Activity Centre',
    type: 'Recreational',
    location: 'East Campus',
    temperature: 17.1,
    target: 20,
    thermalLoad: 35.7,
    occupants: 96,
    risk: 'Elevated',
    status: 'Monitored',
  },
  {
    id: 'BLD-006',
    name: 'Research Laboratory',
    type: 'Research',
    location: 'North Campus',
    temperature: 22.3,
    target: 22,
    thermalLoad: 12.6,
    occupants: 28,
    risk: 'Nominal',
    status: 'Monitored',
  },
]

const riskStyles = {
  Critical: 'border-red-500/30 bg-red-500/10 text-red-400',
  Elevated: 'border-amber-500/30 bg-amber-500/10 text-amber-400',
  Nominal: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400',
}

function Buildings() {
  const [search, setSearch] = useState('')
  const [riskFilter, setRiskFilter] = useState('All')

  const filteredBuildings = useMemo(() => {
    return buildings.filter((building) => {
      const matchesSearch = [
        building.name,
        building.id,
        building.type,
        building.location,
      ]
        .join(' ')
        .toLowerCase()
        .includes(search.toLowerCase())

      const matchesRisk =
        riskFilter === 'All' || building.risk === riskFilter

      return matchesSearch && matchesRisk
    })
  }, [search, riskFilter])

  const criticalCount = buildings.filter(
    (building) => building.risk === 'Critical',
  ).length

  const elevatedCount = buildings.filter(
    (building) => building.risk === 'Elevated',
  ).length

  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-[0.2em] text-orange-400">
            ASSET INTELLIGENCE
          </p>
          <h2 className="mt-2 text-2xl font-semibold text-slate-100">
            Building Registry
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Review building conditions, thermal demand and risk levels.
          </p>
        </div>

        <span className="rounded border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-300">
          DEMONSTRATION DATA
        </span>
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="panel p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs tracking-wider text-slate-400">
              REGISTERED BUILDINGS
            </span>
            <Building2 size={18} className="text-cyan-400" />
          </div>
          <p className="mt-4 text-3xl font-semibold text-slate-100">
            {buildings.length.toString().padStart(2, '0')}
          </p>
        </div>

        <div className="panel p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs tracking-wider text-slate-400">
              ELEVATED RISK
            </span>
            <Thermometer size={18} className="text-amber-400" />
          </div>
          <p className="mt-4 text-3xl font-semibold text-amber-400">
            {elevatedCount.toString().padStart(2, '0')}
          </p>
        </div>

        <div className="panel p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs tracking-wider text-slate-400">
              CRITICAL RISK
            </span>
            <Thermometer size={18} className="text-red-400" />
          </div>
          <p className="mt-4 text-3xl font-semibold text-red-400">
            {criticalCount.toString().padStart(2, '0')}
          </p>
        </div>
      </section>

      <section className="panel p-4">
        <div className="flex flex-col gap-3 md:flex-row">
          <div className="relative flex-1">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
            />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search buildings, IDs or locations..."
              className="w-full rounded border border-slate-700 bg-slate-900/60 py-2.5 pl-10 pr-3 text-sm text-slate-200 outline-none placeholder:text-slate-600 focus:border-orange-400"
            />
          </div>

          <div className="flex items-center gap-2">
            <SlidersHorizontal size={16} className="text-slate-400" />
            <select
              value={riskFilter}
              onChange={(event) => setRiskFilter(event.target.value)}
              className="rounded border border-slate-700 bg-slate-900/60 px-3 py-2.5 text-sm text-slate-300 outline-none focus:border-orange-400"
            >
              <option value="All">All risk levels</option>
              <option value="Critical">Critical</option>
              <option value="Elevated">Elevated</option>
              <option value="Nominal">Nominal</option>
            </select>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {filteredBuildings.map((building) => {
          const temperatureGap = building.target - building.temperature

          return (
            <article key={building.id} className="panel p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="rounded border border-slate-700 bg-slate-800 p-2.5">
                    <Building2 size={20} className="text-cyan-400" />
                  </div>

                  <div>
                    <p className="font-semibold text-slate-100">
                      {building.name}
                    </p>
                    <p className="mt-1 font-mono text-xs text-slate-500">
                      {building.id}
                    </p>
                  </div>
                </div>

                <span
                  className={`rounded border px-2 py-1 text-xs ${riskStyles[building.risk]}`}
                >
                  {building.risk}
                </span>
              </div>

              <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-400">
                <span className="flex items-center gap-1.5">
                  <MapPin size={14} />
                  {building.location}
                </span>
                <span>{building.type}</span>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded bg-slate-900/60 p-3">
                  <p className="text-xs text-slate-500">Indoor</p>
                  <p className="mt-1 text-lg font-semibold text-slate-100">
                    {building.temperature}°C
                  </p>
                </div>

                <div className="rounded bg-slate-900/60 p-3">
                  <p className="text-xs text-slate-500">Target</p>
                  <p className="mt-1 text-lg font-semibold text-slate-100">
                    {building.target}°C
                  </p>
                </div>

                <div className="rounded bg-slate-900/60 p-3">
                  <p className="text-xs text-slate-500">Thermal Load</p>
                  <p className="mt-1 text-lg font-semibold text-slate-100">
                    {building.thermalLoad}
                    <span className="ml-1 text-xs font-normal text-slate-500">
                      kW
                    </span>
                  </p>
                </div>

                <div className="rounded bg-slate-900/60 p-3">
                  <p className="text-xs text-slate-500">Occupants</p>
                  <p className="mt-1 flex items-center gap-1.5 text-lg font-semibold text-slate-100">
                    <Users size={15} className="text-slate-500" />
                    {building.occupants}
                  </p>
                </div>
              </div>

              <div className="mt-5 border-t border-slate-700 pt-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">
                    Temperature gap to target
                  </span>
                  <span
                    className={
                      temperatureGap > 2
                        ? 'font-semibold text-amber-400'
                        : 'font-semibold text-slate-200'
                    }
                  >
                    {temperatureGap > 0 ? '+' : ''}
                    {temperatureGap.toFixed(1)}°C
                  </span>
                </div>

                <div className="mt-3 flex items-center justify-between">
                  <span className="text-xs text-slate-500">
                    {building.status}
                  </span>
                  <span className="flex items-center gap-1 text-xs text-cyan-400">
                    View details
                    <ArrowUpRight size={14} />
                  </span>
                </div>
              </div>
            </article>
          )
        })}
      </section>

      {filteredBuildings.length === 0 && (
        <div className="panel p-10 text-center">
          <Building2 size={28} className="mx-auto text-slate-600" />
          <p className="mt-3 text-sm text-slate-300">
            No buildings match your search.
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Try a different name, location or risk level.
          </p>
        </div>
      )}

      <p className="text-xs text-slate-500">
        All building records and measurements on this page are illustrative
        demonstration data, not live sensor observations.
      </p>
    </div>
  )
}

export default Buildings
