
import { useEffect, useMemo, useState } from 'react'
import {
  ShieldAlert,
  AlertTriangle,
  Search,
  Thermometer,
  Clock3,
  Activity,
  MapPin,
  RefreshCw,
} from 'lucide-react'
import { getScenario, calculateRisk } from '../services/api'

const severityStyles = {
  critical: 'border-red-500/30 bg-red-500/10 text-red-400',
  high: 'border-orange-500/30 bg-orange-500/10 text-orange-400',
  moderate: 'border-amber-500/30 bg-amber-500/10 text-amber-400',
  low: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400',
}

const statusStyles = {
  immediate: 'bg-red-500/10 text-red-400',
  review: 'bg-amber-500/10 text-amber-400',
}

function formatLabel(value) {
  if (!value) return 'Unavailable'

  return value
    .replaceAll('_', ' ')
    .replace(/\b\w/g, (character) => character.toUpperCase())
}

function getAdvisory(record) {
  if (record.immediate_action_required) {
    return 'Immediate intervention is required because the building is already below its minimum safe temperature. Prioritize heating intervention and verify temperature recovery.'
  }

  if (record.risk_level === 'critical') {
    return 'The calculated risk is critical. Review heating allocation, vulnerable occupant exposure and the available heat window as a priority.'
  }

  if (record.risk_level === 'high') {
    return 'The calculated risk is high. Review heating availability and monitor the building closely against its minimum safe temperature.'
  }

  if (record.risk_level === 'moderate') {
    return 'Review the building thermal conditions and maintain monitoring throughout the assessment horizon.'
  }

  return 'Continue routine thermal monitoring and reassess if weather or building conditions change.'
}

function Risk() {
  const [search, setSearch] = useState('')
  const [severityFilter, setSeverityFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')

  const [riskData, setRiskData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function loadRiskAssessment() {
    setLoading(true)
    setError('')

    try {
      const scenario = await getScenario()
      const result = await calculateRisk(scenario, {})
      setRiskData(result)
    } catch (err) {
      setError(err.message || 'Unable to load risk assessment.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let cancelled = false

    async function fetchInitialRisk() {
      try {
        const scenario = await getScenario()
        const result = await calculateRisk(scenario, {})

        if (!cancelled) {
          setRiskData(result)
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Unable to load risk assessment.')
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    fetchInitialRisk()

    return () => {
      cancelled = true
    }
  }, [])

  const riskRecords = useMemo(
    () => riskData?.results ?? [],
    [riskData],
  )

  const filteredRecords = useMemo(() => {
    return riskRecords.filter((record) => {
      const query = search.toLowerCase()

      const matchesSearch = [
        record.building_id,
        record.name,
        record.risk_level,
        record.heat_window_status,
      ]
        .join(' ')
        .toLowerCase()
        .includes(query)

      const matchesSeverity =
        severityFilter === 'All' ||
        record.risk_level === severityFilter

      const matchesStatus =
        statusFilter === 'All' ||
        (statusFilter === 'Immediate action' &&
          record.immediate_action_required) ||
        (statusFilter === 'No immediate action' &&
          !record.immediate_action_required)

      return matchesSearch && matchesSeverity && matchesStatus
    })
  }, [riskRecords, search, severityFilter, statusFilter])

  const criticalCount = riskRecords.filter(
    (record) => record.risk_level === 'critical',
  ).length

  const highCount = riskRecords.filter(
    (record) => record.risk_level === 'high',
  ).length

  const immediateActionCount =
    riskData?.immediate_action_count ?? 0

  if (loading) {
    return (
      <div className="panel flex min-h-64 items-center justify-center gap-3 p-8">
        <RefreshCw size={20} className="animate-spin text-orange-400" />
        <p className="text-sm text-slate-400">
          Calculating building risk assessments...
        </p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="panel p-6">
        <div className="flex items-center gap-2 text-red-400">
          <AlertTriangle size={20} />
          <h3 className="font-semibold">Risk assessment unavailable</h3>
        </div>

        <p className="mt-3 text-sm text-slate-400">{error}</p>

        <button
          onClick={loadRiskAssessment}
          className="mt-5 flex items-center gap-2 rounded border border-slate-700 px-4 py-2 text-sm text-slate-200 hover:border-orange-400"
        >
          <RefreshCw size={15} />
          Retry assessment
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-[0.2em] text-orange-400">
            OPERATIONAL SAFETY
          </p>

          <h2 className="mt-2 text-2xl font-semibold text-slate-100">
            Risk Assessment
          </h2>

          <p className="mt-1 text-sm text-slate-400">
            Building-level thermal risk, vulnerability and intervention
            priorities.
          </p>

          <p className="mt-2 text-xs text-slate-500">
            Scenario: {riskData.scenario_id} · Version {riskData.scenario_version}
            {' · '}
            Model: {riskData.model}
            {' · '}
            Horizon: {riskData.horizon_hours} hours
          </p>
        </div>

        <button
          onClick={loadRiskAssessment}
          className="flex items-center gap-2 rounded border border-slate-700 px-3 py-2 text-xs text-slate-300 hover:border-orange-400"
        >
          <RefreshCw size={14} />
          Recalculate
        </button>
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Metric
          label="BUILDINGS ASSESSED"
          value={riskData.total_buildings}
          icon={ShieldAlert}
          color="text-cyan-400"
        />

        <Metric
          label="CRITICAL RISK"
          value={criticalCount}
          icon={AlertTriangle}
          color="text-red-400"
        />

        <Metric
          label="HIGH RISK"
          value={highCount}
          icon={Thermometer}
          color="text-orange-400"
        />

        <Metric
          label="IMMEDIATE ACTION"
          value={immediateActionCount}
          icon={Activity}
          color="text-amber-400"
        />
      </section>

      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="panel p-5">
          <p className="text-xs font-semibold tracking-wider text-slate-400">
            AVERAGE RISK SCORE
          </p>

          <p className="mt-3 text-3xl font-semibold text-slate-100">
            {riskData.average_risk_score.toFixed(2)}
            <span className="ml-1 text-sm font-normal text-slate-500">
              / 100
            </span>
          </p>

          <div className="mt-3 h-2 overflow-hidden rounded bg-slate-800">
            <div
              className="h-full rounded bg-orange-400"
              style={{
                width: `${Math.min(riskData.average_risk_score, 100)}%`,
              }}
            />
          </div>
        </div>

        <div className="panel p-5">
          <p className="text-xs font-semibold tracking-wider text-slate-400">
            RISK MODEL
          </p>

          <p className="mt-3 text-lg font-semibold text-slate-100">
            {riskData.model}
          </p>

          <p className="mt-2 text-xs leading-5 text-slate-500">
            Weighted components: thermal urgency 50%, vulnerability 25%,
            criticality 15%, population exposure 10%.
          </p>
        </div>
      </section>

      <section className="panel p-4">
        <div className="flex flex-col gap-3 lg:flex-row">
          <div className="relative flex-1">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
            />

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search building ID, name or risk status..."
              className="w-full rounded border border-slate-700 bg-slate-900/60 py-2.5 pl-10 pr-3 text-sm text-slate-200 outline-none placeholder:text-slate-600 focus:border-orange-400"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <select
              value={severityFilter}
              onChange={(event) => setSeverityFilter(event.target.value)}
              className="rounded border border-slate-700 bg-slate-900/60 px-3 py-2.5 text-sm text-slate-300 outline-none focus:border-orange-400"
            >
              <option value="All">All risk levels</option>
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="moderate">Moderate</option>
              <option value="low">Low</option>
            </select>

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="rounded border border-slate-700 bg-slate-900/60 px-3 py-2.5 text-sm text-slate-300 outline-none focus:border-orange-400"
            >
              <option value="All">All action statuses</option>
              <option value="Immediate action">Immediate action</option>
              <option value="No immediate action">No immediate action</option>
            </select>
          </div>
        </div>
      </section>

      <section className="panel overflow-hidden">
        <div className="border-b border-slate-700 px-5 py-4">
          <h3 className="font-semibold text-slate-100">Risk Register</h3>

          <p className="mt-1 text-xs text-slate-500">
            {filteredRecords.length} matching buildings · Ordered by backend
            priority rank
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] text-left text-sm">
            <thead className="bg-slate-900/40 text-xs text-slate-500">
              <tr>
                <th className="px-5 py-3 font-medium">PRIORITY</th>
                <th className="px-5 py-3 font-medium">BUILDING</th>
                <th className="px-5 py-3 font-medium">RISK SCORE</th>
                <th className="px-5 py-3 font-medium">RISK LEVEL</th>
                <th className="px-5 py-3 font-medium">HEAT WINDOW</th>
                <th className="px-5 py-3 font-medium">WINDOW STATUS</th>
                <th className="px-5 py-3 font-medium">ACTION</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-800">
              {filteredRecords.map((record) => (
                <tr
                  key={record.building_id}
                  className="hover:bg-slate-800/30"
                >
                  <td className="px-5 py-4 font-mono text-cyan-400">
                    #{record.priority_rank}
                  </td>

                  <td className="px-5 py-4">
                    <p className="font-medium text-slate-200">
                      {record.name}
                    </p>
                    <p className="mt-1 font-mono text-xs text-slate-500">
                      {record.building_id}
                    </p>
                  </td>

                  <td className="px-5 py-4 font-semibold tabular-nums text-slate-200">
                    {record.risk_score.toFixed(2)}
                    <span className="ml-1 text-xs font-normal text-slate-500">
                      / 100
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`rounded border px-2 py-1 text-xs ${severityStyles[record.risk_level]}`}
                    >
                      {formatLabel(record.risk_level)}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-slate-300">
                    {record.heat_window_hours === null
                      ? 'Not crossed'
                      : `${record.heat_window_hours.toFixed(2)} h`}
                  </td>

                  <td className="px-5 py-4 text-slate-300">
                    {formatLabel(record.heat_window_status)}
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`rounded px-2 py-1 text-xs ${
                        record.immediate_action_required
                          ? statusStyles.immediate
                          : statusStyles.review
                      }`}
                    >
                      {record.immediate_action_required
                        ? 'Immediate action'
                        : 'No immediate action'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredRecords.length === 0 && (
          <div className="p-10 text-center text-sm text-slate-400">
            No risk records match the selected filters.
          </div>
        )}
      </section>

      <section className="space-y-4">
        <div>
          <h3 className="font-semibold text-slate-100">
            Risk Details & Response Advisory
          </h3>

          <p className="mt-1 text-xs text-slate-500">
            Backend risk evidence with clearly identified frontend response
            guidance.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          {filteredRecords.map((record) => (
            <article key={record.building_id} className="panel p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-slate-100">
                    {record.name}
                  </p>

                  <p className="mt-1 font-mono text-xs text-slate-500">
                    {record.building_id} · Priority #{record.priority_rank}
                  </p>
                </div>

                <span
                  className={`rounded border px-2 py-1 text-xs ${severityStyles[record.risk_level]}`}
                >
                  {formatLabel(record.risk_level)}
                </span>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
                <Detail
                  label="Risk score"
                  value={`${record.risk_score.toFixed(2)} / 100`}
                />

                <Detail
                  label="Indoor temperature"
                  value={`${record.initial_temp_c.toFixed(1)} °C`}
                />

                <Detail
                  label="Minimum safe temperature"
                  value={`${record.min_safe_temp_c.toFixed(1)} °C`}
                />

                <Detail
                  label="Occupants"
                  value={record.occupants}
                />

                <Detail
                  label="Vulnerable occupants"
                  value={record.vulnerable_occupants}
                />

                <Detail
                  label="Heating allocation"
                  value={`${record.heating_power_kw.toFixed(1)} kW`}
                />
              </div>

              <div className="mt-4 rounded bg-slate-900/60 p-3">
                <p className="text-xs font-semibold text-slate-400">
                  RISK COMPONENTS
                </p>

                <div className="mt-3 space-y-3">
                  {[
                    ['Thermal urgency', record.components.thermal_urgency],
                    ['Vulnerability', record.components.vulnerability],
                    ['Criticality', record.components.criticality],
                    ['Population exposure', record.components.population_exposure],
                  ].map(([label, value]) => (
                    <div key={label}>
                      <div className="mb-1 flex justify-between text-xs">
                        <span className="text-slate-400">{label}</span>
                        <span className="text-slate-300">
                          {(value * 100).toFixed(1)}%
                        </span>
                      </div>

                      <div className="h-1.5 overflow-hidden rounded bg-slate-800">
                        <div
                          className="h-full rounded bg-cyan-400"
                          style={{ width: `${value * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-4 flex items-start gap-2">
                <MapPin size={15} className="mt-0.5 text-slate-500" />

                <div>
                  <p className="text-xs font-semibold text-slate-400">
                    FRONTEND RESPONSE ADVISORY
                  </p>

                  <p className="mt-1 text-sm leading-6 text-slate-300">
                    {getAdvisory(record)}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-700 pt-4">
                <span className="flex items-center gap-1.5 text-xs text-slate-500">
                  <Clock3 size={13} />
                  {formatLabel(record.heat_window_status)}
                </span>

                <span
                  className={`rounded px-2 py-1 text-xs ${
                    record.immediate_action_required
                      ? statusStyles.immediate
                      : statusStyles.review
                  }`}
                >
                  {record.immediate_action_required
                    ? 'Immediate action required'
                    : 'Continue monitoring'}
                </span>
              </div>
            </article>
          ))}
        </div>
      </section>

      <p className="text-xs leading-5 text-slate-500">
        Risk scores, rankings, heat-window values and risk components are
        returned by the backend weighted_risk_v1 model. Response advisories
        are frontend-generated guidance and are not backend mitigation
        recommendations. Probability and impact estimates are not provided
        by the current risk API.
      </p>
    </div>
  )
}

function Detail({ label, value }) {
  return (
    <div className="rounded bg-slate-900/60 p-3">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-1 text-base font-semibold text-slate-100">
        {value}
      </p>
    </div>
  )
}

function Metric({ label, value, icon: Icon, color }) {
  return (
    <div className="panel p-5">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold tracking-wider text-slate-400">
          {label}
        </p>
        <Icon size={18} className={color} />
      </div>

      <p className="mt-4 text-3xl font-semibold text-slate-100">
        {value}
      </p>
    </div>
  )
}

export default Risk
