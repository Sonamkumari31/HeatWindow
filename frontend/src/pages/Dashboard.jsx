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
} from 'lucide-react'
import {
  BarChart,
  Bar,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { getScenario } from '../services/api'

const workloadData = [
  { day: 'MON', planned: 12, completed: 9 },
  { day: 'TUE', planned: 16, completed: 13 },
  { day: 'WED', planned: 14, completed: 11 },
  { day: 'THU', planned: 18, completed: 15 },
  { day: 'FRI', planned: 15, completed: 12 },
  { day: 'SAT', planned: 10, completed: 8 },
  { day: 'SUN', planned: 8, completed: 6 },
]

const interventionWindows = [
  {
    id: 'HW-001',
    building: 'North Residential Block',
    task: 'Thermal insulation',
    start: '09:00',
    duration: '3.5 h',
    risk: 'Elevated',
    status: 'Scheduled',
  },
  {
    id: 'HW-002',
    building: 'Engineering Building',
    task: 'Window sealing',
    start: '10:30',
    duration: '2 h',
    risk: 'Nominal',
    status: 'In progress',
  },
  {
    id: 'HW-003',
    building: 'Central Library',
    task: 'Roof insulation',
    start: '13:00',
    duration: '4 h',
    risk: 'Critical',
    status: 'Pending',
  },
  {
    id: 'HW-004',
    building: 'Administrative Block',
    task: 'Heating system inspection',
    start: '14:30',
    duration: '1.5 h',
    risk: 'Nominal',
    status: 'Scheduled',
  },
]

function MetricCard({ metric }) {
  const Icon = metric.icon

  return (
    <div className="panel p-5">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold tracking-wider text-slate-400">
          {metric.label}
        </p>
        <Icon size={19} style={{ color: metric.accent }} />
      </div>

      <div className="mt-5">
        <p className="text-3xl font-semibold tracking-tight text-slate-100">
          {metric.value}
        </p>
        <p className="mt-2 text-xs text-slate-500">{metric.detail}</p>
      </div>
    </div>
  )
}

function RiskBadge({ risk }) {
  const styles = {
    Critical: 'border-red-500/30 bg-red-500/10 text-red-400',
    Elevated: 'border-amber-500/30 bg-amber-500/10 text-amber-400',
    Nominal: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400',
  }

  return (
    <span
      className={`inline-flex rounded border px-2 py-1 text-xs ${
        styles[risk] || styles.Nominal
      }`}
    >
      {risk}
    </span>
  )
}

function StatusBadge({ status }) {
  const styles = {
    Scheduled: 'bg-slate-500/10 text-slate-300',
    'In progress': 'bg-cyan-500/10 text-cyan-400',
    Pending: 'bg-amber-500/10 text-amber-400',
  }

  return (
    <span
      className={`rounded px-2 py-1 text-xs ${
        styles[status] || 'bg-slate-500/10 text-slate-300'
      }`}
    >
      {status}
    </span>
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
    (total, building) => total + building.vulnerable_occupants,
    0,
  )

  const availableResources = resources.filter(
    (resource) => resource.available,
  ).length

  const buildingsBelowSafeTemperature = buildings.filter(
    (building) => building.indoor_temp_c < building.min_safe_temp_c,
  ).length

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
      label: 'BUILDINGS BELOW SAFE TEMP.',
      value: loading ? '—' : buildingsBelowSafeTemperature,
      detail: 'Indoor temperature below minimum threshold',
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
            Monitor thermal interventions, resources and operational risks.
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
                      (total, building) => total + building.occupants,
                      0,
                    )
                    .toLocaleString()}
                </p>
              </div>

              <div className="rounded border border-slate-700 bg-slate-900/50 px-4 py-3">
                <p className="text-xs text-slate-500">Weather forecast</p>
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
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="font-semibold text-slate-100">
                Weekly Task Workload
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Illustrative planned versus completed tasks
              </p>
            </div>

            <div className="flex gap-4 text-xs text-slate-400">
              <span className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-sm bg-orange-400" />
                Planned
              </span>

              <span className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-sm bg-cyan-400" />
                Completed
              </span>
            </div>
          </div>

          <div className="mt-6 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={workloadData} barGap={5}>
                <CartesianGrid
                  stroke="#26364A"
                  strokeDasharray="3 3"
                  vertical={false}
                />

                <XAxis
                  dataKey="day"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#94A3B8', fontSize: 11 }}
                  dy={10}
                />

                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#64748B', fontSize: 11 }}
                  width={28}
                />

                <Tooltip
                  contentStyle={{
                    background: '#131E2D',
                    border: '1px solid #26364A',
                    borderRadius: '6px',
                    color: '#F1F5F9',
                    fontSize: '12px',
                  }}
                />

                <Bar
                  dataKey="planned"
                  name="Planned"
                  fill="#FF8547"
                  radius={[3, 3, 0, 0]}
                />

                <Bar
                  dataKey="completed"
                  name="Completed"
                  fill="#35C5D8"
                  radius={[3, 3, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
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
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <CheckCircle2 size={18} className="text-emerald-400" />
                <span className="text-sm text-slate-300">
                  Within safe temperature
                </span>
              </div>

              <span className="text-sm font-semibold text-slate-100">
                {loading
                  ? '—'
                  : buildings.length - buildingsBelowSafeTemperature}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <AlertTriangle size={18} className="text-red-400" />
                <span className="text-sm text-slate-300">
                  Below safe temperature
                </span>
              </div>

              <span className="text-sm font-semibold text-slate-100">
                {loading ? '—' : buildingsBelowSafeTemperature}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Users size={18} className="text-cyan-400" />
                <span className="text-sm text-slate-300">
                  Vulnerable occupants
                </span>
              </div>

              <span className="text-sm font-semibold text-slate-100">
                {loading ? '—' : vulnerableOccupants}
              </span>
            </div>

            <div className="border-t border-slate-700 pt-5">
              <p className="text-xs text-slate-500">
                Building temperature status
              </p>

              <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-700">
                <div
                  className="h-full rounded-full bg-cyan-400 transition-all"
                  style={{
                    width:
                      buildings.length > 0
                        ? `${
                            ((buildings.length -
                              buildingsBelowSafeTemperature) /
                              buildings.length) *
                            100
                          }%`
                        : '0%',
                  }}
                />
              </div>

              <div className="mt-2 flex justify-between text-xs">
                <span className="text-slate-400">
                  {loading
                    ? 'Loading...'
                    : `${buildings.length - buildingsBelowSafeTemperature} of ${buildings.length} buildings`}
                </span>

                <span className="font-semibold text-cyan-400">
                  {loading || buildings.length === 0
                    ? '—'
                    : `${Math.round(
                        ((buildings.length -
                          buildingsBelowSafeTemperature) /
                          buildings.length) *
                          100,
                      )}%`}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-6 flex items-center gap-2 border-t border-slate-700 pt-4 text-xs text-slate-500">
            <span>Calculated from backend building data</span>
            <ArrowUpRight size={14} />
          </div>
        </div>
      </section>

      <section className="panel overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-700 px-5 py-4">
          <div>
            <h3 className="font-semibold text-slate-100">
              Upcoming Intervention Windows
            </h3>

            <p className="mt-1 text-xs text-slate-500">
              Example schedule for the demonstration scenario
            </p>
          </div>

          <span className="text-xs text-slate-400">
            {interventionWindows.length} illustrative entries
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-slate-900/40 text-xs text-slate-500">
              <tr>
                <th className="px-5 py-3 font-medium">WINDOW ID</th>
                <th className="px-5 py-3 font-medium">BUILDING</th>
                <th className="px-5 py-3 font-medium">INTERVENTION</th>
                <th className="px-5 py-3 font-medium">START</th>
                <th className="px-5 py-3 font-medium">DURATION</th>
                <th className="px-5 py-3 font-medium">RISK</th>
                <th className="px-5 py-3 font-medium">STATUS</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-800">
              {interventionWindows.map((window) => (
                <tr key={window.id} className="hover:bg-slate-800/30">
                  <td className="px-5 py-4 font-mono text-xs text-cyan-400">
                    {window.id}
                  </td>

                  <td className="px-5 py-4 text-slate-200">
                    {window.building}
                  </td>

                  <td className="px-5 py-4 text-slate-400">
                    {window.task}
                  </td>

                  <td className="px-5 py-4 font-mono text-xs text-slate-300">
                    {window.start}
                  </td>

                  <td className="px-5 py-4 text-slate-400">
                    {window.duration}
                  </td>

                  <td className="px-5 py-4">
                    <RiskBadge risk={window.risk} />
                  </td>

                  <td className="px-5 py-4">
                    <StatusBadge status={window.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}

export default Dashboard