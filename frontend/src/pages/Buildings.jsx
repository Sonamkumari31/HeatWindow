
import {
  Building2,
  Search,
  SlidersHorizontal,
  MapPin,
  Thermometer,
  Users,
  ArrowUpRight,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { getScenario } from '../services/api'

const riskStyles = {
  Critical: 'border-red-500/30 bg-red-500/10 text-red-400',
  Elevated: 'border-amber-500/30 bg-amber-500/10 text-amber-400',
  Nominal: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400',
}

function getThermalStatus(building) {
  const gap = building.indoor_temp_c - building.min_safe_temp_c

  if (gap < 0) return 'Critical'
  if (gap <= 2) return 'Elevated'
  return 'Nominal'
}

function formatBuildingType(type) {
  return type
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

function Buildings() {
  const [buildings, setBuildings] = useState([])
  const [search, setSearch] = useState('')
  const [riskFilter, setRiskFilter] = useState('All')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function loadBuildings() {
      try {
        setLoading(true)
        setError('')

        const scenario = await getScenario()

        if (active) {
          setBuildings(scenario.buildings || [])
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Unable to load building records.')
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadBuildings()

    return () => {
      active = false
    }
  }, [])

  const enrichedBuildings = useMemo(
    () =>
      buildings.map((building) => ({
        ...building,
        risk: getThermalStatus(building),
      })),
    [buildings],
  )

  const filteredBuildings = useMemo(() => {
    return enrichedBuildings.filter((building) => {
      const matchesSearch = [
        building.name,
        building.building_id,
        building.building_type,
      ]
        .join(' ')
        .toLowerCase()
        .includes(search.toLowerCase())

      const matchesRisk =
        riskFilter === 'All' || building.risk === riskFilter

      return matchesSearch && matchesRisk
    })
  }, [enrichedBuildings, search, riskFilter])

  const criticalCount = enrichedBuildings.filter(
    (building) => building.risk === 'Critical',
  ).length

  const elevatedCount = enrichedBuildings.filter(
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
            Review registered buildings, thermal conditions and heating capacity.
          </p>
        </div>

        <span className="rounded border border-cyan-500/30 bg-cyan-500/10 px-3 py-2 text-xs text-cyan-300">
          BACKEND SCENARIO DATA
        </span>
      </section>

      {loading && (
        <div className="panel p-8 text-center">
          <p className="text-sm text-slate-400">
            Loading building records from the backend...
          </p>
        </div>
      )}

      {error && (
        <div className="panel border border-red-500/30 p-5">
          <p className="text-sm font-semibold text-red-400">
            Unable to load building registry
          </p>
          <p className="mt-2 text-sm text-slate-400">{error}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-4 rounded border border-slate-700 px-3 py-2 text-xs text-slate-300 hover:bg-slate-800"
          >
            Retry
          </button>
        </div>
      )}

      {!loading && !error && (
        <>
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
                  ELEVATED THERMAL STATUS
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
                  BELOW SAFE TEMPERATURE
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
                  placeholder="Search buildings, IDs or types..."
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
                  <option value="All">All thermal statuses</option>
                  <option value="Critical">Critical</option>
                  <option value="Elevated">Elevated</option>
                  <option value="Nominal">Nominal</option>
                </select>
              </div>
            </div>
          </section>

          <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {filteredBuildings.map((building) => {
              const temperatureGap =
                building.indoor_temp_c - building.min_safe_temp_c

              return (
                <article key={building.building_id} className="panel p-5">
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
                          {building.building_id}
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
                      Location unavailable
                    </span>
                    <span>{formatBuildingType(building.building_type)}</span>
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <div className="rounded bg-slate-900/60 p-3">
                      <p className="text-xs text-slate-500">Indoor</p>
                      <p className="mt-1 text-lg font-semibold text-slate-100">
                        {building.indoor_temp_c.toFixed(1)}°C
                      </p>
                    </div>

                    <div className="rounded bg-slate-900/60 p-3">
                      <p className="text-xs text-slate-500">Min. Safe</p>
                      <p className="mt-1 text-lg font-semibold text-slate-100">
                        {building.min_safe_temp_c.toFixed(1)}°C
                      </p>
                    </div>

                    <div className="rounded bg-slate-900/60 p-3">
                      <p className="text-xs text-slate-500">Max Heating</p>
                      <p className="mt-1 text-lg font-semibold text-slate-100">
                        {building.max_heating_power_kw}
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

                  <div className="mt-5 grid grid-cols-2 gap-3">
                    <div className="rounded bg-slate-900/60 p-3">
                      <p className="text-xs text-slate-500">
                        Vulnerable occupants
                      </p>
                      <p className="mt-1 text-lg font-semibold text-slate-100">
                        {building.vulnerable_occupants}
                      </p>
                    </div>

                    <div className="rounded bg-slate-900/60 p-3">
                      <p className="text-xs text-slate-500">
                        Criticality weight
                      </p>
                      <p className="mt-1 text-lg font-semibold text-slate-100">
                        {building.criticality_weight.toFixed(1)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 border-t border-slate-700 pt-4">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400">
                        Temperature margin above minimum safe
                      </span>
                      <span
                        className={
                          temperatureGap < 0
                            ? 'font-semibold text-red-400'
                            : temperatureGap <= 2
                              ? 'font-semibold text-amber-400'
                              : 'font-semibold text-emerald-400'
                        }
                      >
                        {temperatureGap > 0 ? '+' : ''}
                        {temperatureGap.toFixed(1)}°C
                      </span>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <span className="text-xs text-slate-500">
                        Scenario-based building record
                      </span>
                      <span className="flex items-center gap-1 text-xs text-cyan-400">
                        Registry record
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
                Try a different name, ID or thermal status.
              </p>
            </div>
          )}

          <p className="text-xs text-slate-500">
            Building records are loaded from the backend scenario. Thermal
            statuses are indicative classifications based on indoor
            temperature relative to the minimum safe temperature; they are
            not outputs from the dedicated risk assessment engine.
          </p>
        </>
      )}
    </div>
  )
}

export default Buildings
