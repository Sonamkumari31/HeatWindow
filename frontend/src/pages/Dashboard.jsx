import { useEffect, useState } from 'react'
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  ArrowUpRight,
  Users,
  Zap,
  Thermometer,
  RefreshCw,
  CalendarClock,
  ClipboardList,
  Info,
} from 'lucide-react'
import { getScenario } from '../services/api'

function MetricCard({ metric }) {
  const Icon = metric.icon

  return (
    <div className="panel p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium tracking-wider text-slate-400">
            {metric.label}
          </p>
          <p className="mt-3 text-3xl font-semibold text-slate-100">
            {metric.value}
          </p>
          <p className="mt-2 text-xs text-slate-500">{metric.detail}</p>
        </div>

        <div
          className="rounded-lg p-3"
          style={{ backgroundColor: `${metric.accent}15`, color: metric.accent }}
        >
          <Icon size={21} />
        </div>
      </div>
    </div>
  )
}

function formatTimestamp(timestamp) {
  if (!timestamp) return 'Timestamp unavailable'

  const date = new Date(timestamp)

  if (Number.isNaN(date.getTime())) return 'Timestamp unavailable'

  return date.toLocaleString()
}

function Dashboard() {
  const [scenario, setScenario] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function loadScenario() {
    setLoading(true)
    setError('')

    try {
      const data = await getScenario()
      setScenario(data)
    } catch (err) {
      setError(err.message || 'Unable to load scenario data.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let active = true

    async function fetchScenario() {
      try {
        setLoading(true)
        setError('')

        const data = await getScenario()

        if (active) {
          setScenario(data)
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Unable to load scenario data.')
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    fetchScenario()

    return () => {
      active = false
    }
  }, [])

  const buildings = scenario?.buildings || []
  const resources = scenario?.resources || []
  const weather = scenario?.weather || []

  const vulnerableOccupants = buildings.reduce(
    (total, building) => total + (building.vulnerable_occupants || 0),
    0,
  )

  const availableResources = resources.filter(
    (resource) => resource.available,
  ).length

  const buildingsBelowSafeTemperature = buildings.filter(
    (building) => building.indoor_temp_c < building.min_safe_temp_c,
  ).length

  const buildingsWithinSafeTemperature =
    buildings.length - buildingsBelowSafeTemperature

  const safeTemperaturePercentage = buildings.length > 0
    ? Math.round(
        (buildingsWithinSafeTemperature / buildings.length) * 100,
      )
    : 0

  const metrics = [
    {
      label: 'MONITORED BUILDINGS',
      value: loading ? '—' : buildings.length,
      detail: 'Buildings in the active scenario',
      icon: Building2,
      accent: '#35C5D8',
    },
    {
      label: 'AVAILABLE RESOURCES',
      value: loading ? '—' : availableResources,
      detail: `${resources.length} total resources in scenario`,
      icon: Zap,
      accent: '#FF8547',
    },
    {
      label: 'VULNERABLE OCCUPANTS',
      value: loading ? '—' : vulnerableOccupants.toLocaleString(),
      detail: 'Across all monitored buildings',
      icon: Users,
      accent: '#35B779',
    },
    {
      label: 'CURRENTLY BELOW SAFE TEMP.',
      value: loading ? '—' : buildingsBelowSafeTemperature,
      detail: 'Current scenario indoor temperature',
      icon: AlertTriangle,
      accent: '#F05252',
    },
  ]

  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-[0.2em] text-orange-400">
            OPERATIONS CENTRE
          </p>

          <h2 className="mt-2 text-2xl font-semibold text-slate-100">
            Command Overview
          </h2>

          <p className="mt-1 text-sm text-slate-400">
            Monitor thermal conditions, vulnerable occupants, resources and operational risks.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded border border-amber-500/30 bg-amber-500/10 px-3 py-2">
          <span
            className={`h-2 w-2 rounded-full ${
              error
                ? 'bg-red-400'
                : loading
                  ? 'bg-amber-400'
                  : 'bg-emerald-400'
            }`}
          />

          <span className="text-xs font-medium text-amber-300">
            {error
              ? 'BACKEND CONNECTION ERROR'
              : loading
                ? 'LOADING SCENARIO'
                : 'LIVE SCENARIO DATA'}
          </span>
        </div>
      </section>

      {error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-500/30 bg-red-500/10 p-4">
          <div>
            <p className="text-sm font-semibold text-red-300">
              Unable to load scenario data
            </p>
            <p className="mt-1 text-xs text-red-200/80">{error}</p>
          </div>

          <button
            onClick={loadScenario}
            disabled={loading}
            className="flex items-center gap-2 rounded border border-red-400/30 px-3 py-2 text-xs font-medium text-red-200 transition hover:bg-red-500/10 disabled:opacity-50"
          >
            <RefreshCw size={14} />
            Retry
          </button>
        </div>
      )}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
          <MetricCard key={metric.label} metric={metric} />
        ))}
      </section>

      {scenario && (
        <section className="panel p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold tracking-wider text-cyan-400">
                ACTIVE BACKEND SCENARIO
              </p>

              <h3 className="mt-2 text-lg font-semibold text-slate-100">
                {scenario.scenario_id}
              </h3>

              <p className="mt-1 text-xs text-slate-500">
                Version {scenario.version} · Generated{' '}
                {formatTimestamp(scenario.timestamp)}
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <div className="rounded border border-slate-700 bg-slate-900/50 px-4 py-3">
                <p className="text-xs text-slate-500">Weather points</p>
                <p className="mt-1 text-xl font-semibold text-slate-100">
                  {weather.length}
                </p>
              </div>

              <div className="rounded border border-slate-700 bg-slate-900/50 px-4 py-3">
                <p className="text-xs text-slate-500">Total occupants</p>
                <p className="mt-1 text-xl font-semibold text-slate-100">
                  {buildings
                    .reduce(
                      (total, building) => total + (building.occupants || 0),
                      0,
                    )
                    .toLocaleString()}
                </p>
              </div>

              <div className="rounded border border-slate-700 bg-slate-900/50 px-4 py-3">
                <p className="text-xs text-slate-500">Outdoor temperature</p>
                <p className="mt-1 text-xl font-semibold text-slate-100">
                  {weather.length > 0
                    ? `${weather[0].outdoor_temp_c}°C`
                    : '—'}
                </p>
                <p className="text-xs text-slate-500">First recorded point</p>
              </div>
            </div>
          </div>
        </section>
      )}

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="panel p-5 xl:col-span-2">
          <div className="flex items-center gap-3">
            <ClipboardList size={20} className="text-cyan-400" />
            <div>
              <h3 className="font-semibold text-slate-100">
                Task Workload
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Planned and completed task statistics
              </p>
            </div>
          </div>

          <div className="mt-8 flex min-h-48 flex-col items-center justify-center rounded-lg border border-dashed border-slate-700 bg-slate-900/30 px-6 py-8 text-center">
            <Info size={25} className="text-slate-500" />
            <p className="mt-4 text-sm font-medium text-slate-300">
              Task workload data unavailable
            </p>
            <p className="mt-2 max-w-md text-xs leading-5 text-slate-500">
              Planned and completed task records are not currently exposed by
              the connected backend APIs. Workload metrics will appear here
              when an operational task data source is available.
            </p>
          </div>
        </div>

        <div className="panel p-5">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-slate-100">
              Thermal Status
            </h3>
            <Thermometer size={18} className="text-cyan-400" />
          </div>

          <div className="mt-6 space-y-5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <CheckCircle2 size={18} className="text-emerald-400" />
                <span className="text-sm text-slate-300">
                  Currently within safe temperature
                </span>
              </div>

              <span className="text-sm font-semibold text-slate-100">
                {loading ? '—' : buildingsWithinSafeTemperature}
              </span>
            </div>

            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <AlertTriangle size={18} className="text-red-400" />
                <span className="text-sm text-slate-300">
                  Currently below safe temperature
                </span>
              </div>

              <span className="text-sm font-semibold text-slate-100">
                {loading ? '—' : buildingsBelowSafeTemperature}
              </span>
            </div>

            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Users size={18} className="text-cyan-400" />
                <span className="text-sm text-slate-300">
                  Vulnerable occupants
                </span>
              </div>

              <span className="text-sm font-semibold text-slate-100">
                {loading ? '—' : vulnerableOccupants.toLocaleString()}
              </span>
            </div>

            <div className="border-t border-slate-700 pt-5">
              <p className="text-xs text-slate-500">
                Current building temperature status
              </p>

              <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-700">
                <div
                  className="h-full rounded-full bg-cyan-400 transition-all"
                  style={{
                    width: loading ? '0%' : `${safeTemperaturePercentage}%`,
                  }}
                />
              </div>

              <div className="mt-2 flex justify-between text-xs">
                <span className="text-slate-400">
                  {loading
                    ? 'Loading...'
                    : `${buildingsWithinSafeTemperature} of ${buildings.length} buildings`}
                </span>

                <span className="font-semibold text-cyan-400">
                  {loading || buildings.length === 0
                    ? '—'
                    : `${safeTemperaturePercentage}%`}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-6 flex items-center gap-2 border-t border-slate-700 pt-4 text-xs text-slate-500">
            <span>Calculated from current backend scenario building data</span>
            <ArrowUpRight size={14} />
          </div>

          <p className="mt-3 text-xs leading-5 text-slate-500">
            This is the current scenario snapshot. Forecast-based below-safe
            assessments are available separately in Thermal Intelligence.
          </p>
        </div>
      </section>

      <section className="panel overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-700 px-5 py-4">
          <div>
            <h3 className="font-semibold text-slate-100">
              Upcoming Intervention Windows
            </h3>

            <p className="mt-1 text-xs text-slate-500">
              Scheduled intervention records
            </p>
          </div>

          <span className="text-xs text-slate-400">
            No live schedule connected
          </span>
        </div>

        <div className="flex min-h-40 flex-col items-center justify-center px-6 py-8 text-center">
          <CalendarClock size={26} className="text-slate-500" />
          <p className="mt-4 text-sm font-medium text-slate-300">
            No scheduled intervention records available
          </p>
          <p className="mt-2 max-w-lg text-xs leading-5 text-slate-500">
            The current backend provides heat-window calculations, but does
            not expose a persisted intervention schedule. Upcoming windows
            cannot be displayed until a scheduling data source is connected.
          </p>
        </div>
      </section>
    </div>
  )
}

export default Dashboard