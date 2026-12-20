
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock3,
  Download,
  RefreshCw,
  ShieldAlert,
  Thermometer,
  Zap,
} from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

import {
  getScenario,
  optimizeAllocation,
  scheduleHeating,
  predictThermal,
  calculateRisk,
} from '../services/api'

const number = (value, digits = 1) => {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed.toFixed(digits) : '—'
}

const percent = (value) => `${number(value, 1)}%`

const formatStatus = (value) =>
  String(value || 'unknown')
    .replaceAll('_', ' ')
    .replace(/\b\w/g, (character) => character.toUpperCase())

const getRiskClass = (level) => {
  switch (String(level).toLowerCase()) {
    case 'critical':
      return 'bg-red-500/10 text-red-400 border-red-500/20'
    case 'high':
      return 'bg-orange-500/10 text-orange-400 border-orange-500/20'
    case 'moderate':
      return 'bg-amber-500/10 text-amber-400 border-amber-500/20'
    case 'low':
      return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
    default:
      return 'bg-slate-500/10 text-slate-400 border-slate-500/20'
  }
}

function MetricCard({ title, value, unit, description, icon: Icon, tone = 'blue' }) {
  const tones = {
    blue: 'bg-blue-500/10 text-blue-400',
    green: 'bg-emerald-500/10 text-emerald-400',
    amber: 'bg-amber-500/10 text-amber-400',
    red: 'bg-red-500/10 text-red-400',
    purple: 'bg-purple-500/10 text-purple-400',
  }

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-slate-400">{title}</p>
          <div className="mt-3 flex items-baseline gap-1.5">
            <span className="text-2xl font-semibold text-white">{value}</span>
            {unit && <span className="text-sm text-slate-400">{unit}</span>}
          </div>
          <p className="mt-2 text-xs leading-5 text-slate-500">{description}</p>
        </div>
        <div className={`rounded-lg p-2.5 ${tones[tone] || tones.blue}`}>
          <Icon size={19} />
        </div>
      </div>
    </div>
  )
}

function Section({ title, description, children, action }) {
  return (
    <section className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-white">{title}</h2>
          {description && (
            <p className="mt-1 text-sm text-slate-500">{description}</p>
          )}
        </div>
        {action}
      </div>
      {children}
    </section>
  )
}

function EmptyState({ children }) {
  return (
    <div className="rounded-lg border border-dashed border-slate-700 px-4 py-8 text-center text-sm text-slate-500">
      {children}
    </div>
  )
}

export default function Performance() {
  const [evaluation, setEvaluation] = useState(null)
  const [selectedBuilding, setSelectedBuilding] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [lastUpdated, setLastUpdated] = useState(null)

  const loadEvaluation = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      // Load the active backend scenario.
      const scenario = await getScenario()

      // Run optimization and scheduling against the same scenario.
      const [optimization, scheduling] = await Promise.all([
        optimizeAllocation(scenario),
        scheduleHeating(scenario),
      ])

      // Convert building-level optimizer results into the allocation
      // structure expected by the thermal and risk APIs.
      const heatingAllocations = Object.fromEntries(
        (optimization.building_results || []).map((building) => [
          building.building_id,
          building.allocated_power_kw,
        ]),
      )

      // Evaluate thermal behaviour and risk using optimized allocations.
      const [thermal, risk] = await Promise.all([
        predictThermal(scenario, heatingAllocations),
        calculateRisk(scenario, heatingAllocations),
      ])

      const result = {
        scenario,
        optimization,
        scheduling,
        thermal,
        risk,
        heatingAllocations,
      }

      setEvaluation(result)
      setSelectedBuilding((current) => {
        const available = thermal.predictions || []
        return available.some((item) => item.building_id === current)
          ? current
          : available[0]?.building_id || ''
      })
      setLastUpdated(new Date())
    } catch (err) {
      setError(err.message || 'Unable to load backend evaluation results.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => { void loadEvaluation() }, 0)
    return () => clearTimeout(timer)
  }, [loadEvaluation])

  const optimization = evaluation?.optimization
  const scheduling = evaluation?.scheduling
  const thermal = evaluation?.thermal
  const risk = evaluation?.risk

  const buildingRows = useMemo(() => {
    if (!evaluation) return []

    const optimizationById = new Map(
      (optimization.building_results || []).map((item) => [
        item.building_id,
        item,
      ]),
    )

    const schedulingById = new Map(
      (scheduling.building_results || []).map((item) => [
        item.building_id,
        item,
      ]),
    )

    const thermalById = new Map(
      (thermal.predictions || []).map((item) => [
        item.building_id,
        item,
      ]),
    )

    const riskById = new Map(
      (risk.results || []).map((item) => [
        item.building_id,
        item,
      ]),
    )

    return (evaluation.scenario.buildings || []).map((building) => {
      const id = building.building_id
      const allocation = optimizationById.get(id)
      const schedule = schedulingById.get(id)
      const prediction = thermalById.get(id)
      const riskResult = riskById.get(id)

      const forecast = prediction?.forecast || []
      const forecastBelowSafe = prediction
        ? forecast.some(
            (point) => point.indoor_temp_c < prediction.min_safe_temp_c,
          )
        : false

      return {
        building_id: id,
        name: allocation?.building_name || building.name || id,
        estimated_demand_kw: allocation?.estimated_demand_kw,
        allocated_power_kw: allocation?.allocated_power_kw,
        unmet_demand_kw: allocation?.unmet_demand_kw,
        priority_rank: allocation?.priority_rank ?? riskResult?.priority_rank,
        risk_level: riskResult?.risk_level || allocation?.risk_level,
        risk_score: riskResult?.risk_score,
        immediate_action_required:
          riskResult?.immediate_action_required ??
          allocation?.immediate_action_required ??
          false,
        final_temperature_c: prediction?.final_temp_c,
        minimum_safe_temperature_c:
          prediction?.min_safe_temp_c ??
          schedule?.minimum_safe_temperature_c,
        scheduled_minimum_temperature_c: schedule?.minimum_temperature_c,
        total_energy_scheduled_kwh: schedule?.total_energy_scheduled_kwh,
        safety_violations: schedule?.safety_violations,
        safety_status: schedule?.safety_status,
        forecast_below_safe: forecastBelowSafe,
      }
    })
  }, [evaluation, optimization, scheduling, thermal, risk])

  const selectedPrediction = useMemo(
    () =>
      thermal?.predictions?.find(
        (item) => item.building_id === selectedBuilding,
      ),
    [thermal, selectedBuilding],
  )

  const allocationEfficiency =
    optimization?.total_demand_kw > 0
      ? (optimization.total_allocated_kw / optimization.total_demand_kw) * 100
      : 0

  const unmetDemandPercentage =
    optimization?.total_demand_kw > 0
      ? (optimization.unmet_demand_kw / optimization.total_demand_kw) * 100
      : 0

  const thermalBelowSafeCount = buildingRows.filter(
    (item) => item.forecast_below_safe,
  ).length

  const riskChartData = (risk?.results || []).map((item) => ({
    building: item.name,
    score: item.risk_score,
    level: item.risk_level,
  }))

  const allocationChartData = (optimization?.building_results || []).map(
    (item) => ({
      building: item.building_name,
      demand: item.estimated_demand_kw,
      allocated: item.allocated_power_kw,
      unmet: item.unmet_demand_kw,
    }),
  )

  const temperatureChartData = (selectedPrediction?.forecast || []).map(
    (point) => ({
      hour: number(point.elapsed_hours, 2),
      indoor: point.indoor_temp_c,
      outdoor: point.outdoor_temp_c,
      safe: selectedPrediction.min_safe_temp_c,
    }),
  )

  const exportCSV = () => {
    if (!buildingRows.length) return

    const columns = [
      'Building ID',
      'Building',
      'Priority Rank',
      'Estimated Demand (kW)',
      'Allocated Power (kW)',
      'Unmet Demand (kW)',
      'Risk Level',
      'Risk Score',
      'Immediate Action Required',
      'Predicted Final Temperature (C)',
      'Minimum Safe Temperature (C)',
      'Scheduled Energy (kWh)',
      'Schedule Safety Violations',
      'Schedule Safety Status',
    ]

    const rows = buildingRows.map((item) => [
      item.building_id,
      item.name,
      item.priority_rank,
      item.estimated_demand_kw,
      item.allocated_power_kw,
      item.unmet_demand_kw,
      item.risk_level,
      item.risk_score,
      item.immediate_action_required,
      item.final_temperature_c,
      item.minimum_safe_temperature_c,
      item.total_energy_scheduled_kwh,
      item.safety_violations,
      item.safety_status,
    ])

    const escapeCSV = (value) => {
      if (value === null || value === undefined) return ''
      return `"${String(value).replaceAll('"', '""')}"`
    }

    const csv = [columns, ...rows]
      .map((row) => row.map(escapeCSV).join(','))
      .join('\r\n')

    const blob = new Blob([`\uFEFF${csv}`], {
      type: 'text/csv;charset=utf-8;',
    })

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `heatwindow-evaluation-${evaluation.scenario.scenario_id}.csv`
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
  }

  if (loading && !evaluation) {
    return (
      <div className="flex min-h-[420px] items-center justify-center">
        <div className="flex items-center gap-3 text-slate-400">
          <RefreshCw size={20} className="animate-spin" />
          <span>Loading backend evaluation results...</span>
        </div>
      </div>
    )
  }

  if (error && !evaluation) {
    return (
      <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-6">
        <div className="flex items-center gap-2 text-red-400">
          <AlertTriangle size={19} />
          <h2 className="font-semibold">Evaluation data unavailable</h2>
        </div>
        <p className="mt-3 text-sm leading-6 text-slate-400">{error}</p>
        <button
          onClick={loadEvaluation}
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500"
        >
          <RefreshCw size={15} />
          Retry
        </button>
      </div>
    )
  }

  if (!evaluation) return null

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Activity size={21} className="text-blue-400" />
            <h1 className="text-xl font-semibold text-white">
              Performance &amp; Evaluation
            </h1>
          </div>
          <p className="mt-2 text-sm text-slate-400">
            Backend-generated heating allocation, scheduling, thermal and risk
            evaluation.
          </p>
          <p className="mt-2 text-xs text-slate-500">
            Scenario: {evaluation.scenario.scenario_id} · Version{' '}
            {evaluation.scenario.version}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={exportCSV}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 hover:bg-slate-800"
          >
            <Download size={15} />
            Export CSV
          </button>
          <button
            onClick={loadEvaluation}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
            {loading ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-3 text-sm text-amber-300">
          Refresh failed. The page is showing the last successful evaluation:
          {' '}{error}
        </div>
      )}

      <div className="rounded-lg border border-blue-500/20 bg-blue-500/5 p-4">
        <div className="flex items-start gap-3">
          <Activity size={18} className="mt-0.5 shrink-0 text-blue-400" />
          <div>
            <p className="text-sm font-medium text-blue-300">
              Live backend evaluation
            </p>
            <p className="mt-1 text-xs leading-5 text-slate-400">
              Results are calculated from the active scenario using the
              optimization, scheduling, thermal prediction and risk APIs.
              They are model outputs for the supplied scenario, not observed
              building temperatures or real-world operational measurements.
            </p>
            {lastUpdated && (
              <p className="mt-2 text-xs text-slate-500">
                Last successful update: {lastUpdated.toLocaleString()}
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title="Heating demand"
          value={number(optimization.total_demand_kw)}
          unit="kW"
          description="Estimated total building heating demand"
          icon={Thermometer}
          tone="blue"
        />
        <MetricCard
          title="Allocated heating"
          value={number(optimization.total_allocated_kw)}
          unit="kW"
          description={`${percent(allocationEfficiency)} of estimated demand allocated`}
          icon={Zap}
          tone="green"
        />
        <MetricCard
          title="Unmet demand"
          value={number(optimization.unmet_demand_kw)}
          unit="kW"
          description={`${percent(unmetDemandPercentage)} of estimated demand remains unmet`}
          icon={AlertTriangle}
          tone="amber"
        />
        <MetricCard
          title="Average risk score"
          value={number(risk.average_risk_score)}
          unit="/ 100"
          description={`${risk.immediate_action_count} buildings require immediate action`}
          icon={ShieldAlert}
          tone="red"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Section
          title="Heating allocation"
          description="Estimated demand compared with optimizer allocations for each building."
        >
          <div className="mb-4 grid grid-cols-2 gap-3">
            <div className="rounded-lg bg-slate-800/70 p-3">
              <p className="text-xs text-slate-500">Available heater capacity</p>
              <p className="mt-1 text-lg font-semibold text-white">
                {number(optimization.available_heater_capacity_kw)} kW
              </p>
            </div>
            <div className="rounded-lg bg-slate-800/70 p-3">
              <p className="text-xs text-slate-500">Allocation efficiency</p>
              <p className="mt-1 text-lg font-semibold text-white">
                {percent(allocationEfficiency)}
              </p>
            </div>
          </div>

          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={allocationChartData} margin={{ top: 8, right: 8, left: 0, bottom: 35 }}>
                <CartesianGrid stroke="#334155" strokeDasharray="3 3" />
                <XAxis
                  dataKey="building"
                  angle={-25}
                  textAnchor="end"
                  interval={0}
                  height={65}
                  tick={{ fill: '#94a3b8', fontSize: 10 }}
                />
                <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    background: '#0f172a',
                    border: '1px solid #334155',
                    borderRadius: 8,
                    color: '#e2e8f0',
                  }}
                />
                <Legend />
                <Bar dataKey="demand" name="Estimated demand (kW)" fill="#64748b" radius={[3, 3, 0, 0]} />
                <Bar dataKey="allocated" name="Allocated (kW)" fill="#3b82f6" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Section>

        <Section
          title="24-hour heating schedule"
          description="Backend scheduling feasibility and predicted energy constraints."
          action={
            <span
              className={`rounded-full border px-2.5 py-1 text-xs ${
                scheduling.schedule_feasible
                  ? 'border-emerald-500/20 bg-emerald-500/10 text-emerald-400'
                  : 'border-red-500/20 bg-red-500/10 text-red-400'
              }`}
            >
              {scheduling.schedule_feasible ? 'Feasible' : 'Not feasible'}
            </span>
          }
        >
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-lg bg-slate-800/70 p-3">
              <p className="text-xs text-slate-500">Scheduled heating energy</p>
              <p className="mt-1 text-lg font-semibold text-white">
                {number(scheduling.total_heating_energy_kwh)} kWh
              </p>
            </div>
            <div className="rounded-lg bg-slate-800/70 p-3">
              <p className="text-xs text-slate-500">Peak heating power</p>
              <p className="mt-1 text-lg font-semibold text-white">
                {number(scheduling.peak_heating_power_kw)} kW
              </p>
            </div>
            <div className="rounded-lg bg-slate-800/70 p-3">
              <p className="text-xs text-slate-500">Generator energy consumed</p>
              <p className="mt-1 text-lg font-semibold text-white">
                {number(scheduling.generator_energy_consumed_kwh)} kWh
              </p>
            </div>
            <div className="rounded-lg bg-slate-800/70 p-3">
              <p className="text-xs text-slate-500">Remaining generator energy</p>
              <p className="mt-1 text-lg font-semibold text-white">
                {number(scheduling.remaining_generator_energy_kwh)} kWh
              </p>
            </div>
          </div>

          <div className="mt-4 space-y-3 border-t border-slate-800 pt-4">
            <div className="flex items-center justify-between gap-3 text-sm">
              <span className="text-slate-400">Schedule status</span>
              <span className="font-medium text-white">
                {formatStatus(scheduling.feasibility_status)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3 text-sm">
              <span className="text-slate-400">Buildings below safe temperature</span>
              <span className="font-medium text-white">
                {scheduling.buildings_below_safe_temperature}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3 text-sm">
              <span className="text-slate-400">Total safety violations</span>
              <span className="font-medium text-white">
                {scheduling.total_safety_violations}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3 text-sm">
              <span className="text-slate-400">Estimated energy shortfall</span>
              <span className="font-medium text-white">
                {number(scheduling.estimated_energy_shortfall_kwh)} kWh
              </span>
            </div>
            <div className="flex items-center justify-between gap-3 text-sm">
              <span className="text-slate-400">Scheduling method</span>
              <span className="font-medium text-white">
                {formatStatus(scheduling.scheduling_method)}
              </span>
            </div>
          </div>
        </Section>
      </div>

      <Section
        title="Thermal prediction"
        description="Predicted indoor and outdoor temperature over the thermal model horizon."
        action={
          <select
            value={selectedBuilding}
            onChange={(event) => setSelectedBuilding(event.target.value)}
            className="max-w-56 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-slate-200 outline-none focus:border-blue-500"
          >
            {(thermal.predictions || []).map((item) => (
              <option key={item.building_id} value={item.building_id}>
                {item.name}
              </option>
            ))}
          </select>
        }
      >
        {selectedPrediction ? (
          <>
            <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-lg bg-slate-800/70 p-3">
                <p className="text-xs text-slate-500">Initial temperature</p>
                <p className="mt-1 text-lg font-semibold text-white">
                  {number(selectedPrediction.initial_temp_c)} °C
                </p>
              </div>
              <div className="rounded-lg bg-slate-800/70 p-3">
                <p className="text-xs text-slate-500">Predicted final temperature</p>
                <p className="mt-1 text-lg font-semibold text-white">
                  {number(selectedPrediction.final_temp_c)} °C
                </p>
              </div>
              <div className="rounded-lg bg-slate-800/70 p-3">
                <p className="text-xs text-slate-500">Minimum safe temperature</p>
                <p className="mt-1 text-lg font-semibold text-white">
                  {number(selectedPrediction.min_safe_temp_c)} °C
                </p>
              </div>
              <div className="rounded-lg bg-slate-800/70 p-3">
                <p className="text-xs text-slate-500">Allocated heating power</p>
                <p className="mt-1 text-lg font-semibold text-white">
                  {number(selectedPrediction.heating_power_kw)} kW
                </p>
              </div>
            </div>

            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={temperatureChartData} margin={{ top: 8, right: 12, left: 0, bottom: 8 }}>
                  <CartesianGrid stroke="#334155" strokeDasharray="3 3" />
                  <XAxis
                    dataKey="hour"
                    tick={{ fill: '#94a3b8', fontSize: 11 }}
                    label={{
                      value: 'Elapsed hours',
                      position: 'insideBottom',
                      offset: -3,
                      fill: '#94a3b8',
                      fontSize: 11,
                    }}
                  />
                  <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <Tooltip
                    labelFormatter={(value) => `Hour ${value}`}
                    formatter={(value, name) => [`${number(value)} °C`, name]}
                    contentStyle={{
                      background: '#0f172a',
                      border: '1px solid #334155',
                      borderRadius: 8,
                      color: '#e2e8f0',
                    }}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="indoor"
                    name="Predicted indoor temperature"
                    stroke="#3b82f6"
                    strokeWidth={2}
                    dot={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="outdoor"
                    name="Outdoor temperature"
                    stroke="#a78bfa"
                    strokeWidth={1.5}
                    dot={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="safe"
                    name="Minimum safe temperature"
                    stroke="#f59e0b"
                    strokeDasharray="5 5"
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <p className="mt-3 text-xs text-slate-500">
              Thermal model: {thermal.model} · Horizon: {number(thermal.horizon_hours)} hours
            </p>
          </>
        ) : (
          <EmptyState>No thermal prediction is available for this building.</EmptyState>
        )}
      </Section>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Section
          title="Risk assessment"
          description="Backend risk scores and priority classification by building."
        >
          <div className="mb-4 grid grid-cols-2 gap-3">
            <div className="rounded-lg bg-slate-800/70 p-3">
              <p className="text-xs text-slate-500">Buildings assessed</p>
              <p className="mt-1 text-lg font-semibold text-white">
                {risk.total_buildings}
              </p>
            </div>
            <div className="rounded-lg bg-slate-800/70 p-3">
              <p className="text-xs text-slate-500">Immediate action required</p>
              <p className="mt-1 text-lg font-semibold text-white">
                {risk.immediate_action_count}
              </p>
            </div>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={riskChartData} margin={{ top: 8, right: 8, left: 0, bottom: 35 }}>
                <CartesianGrid stroke="#334155" strokeDasharray="3 3" />
                <XAxis
                  dataKey="building"
                  angle={-25}
                  textAnchor="end"
                  interval={0}
                  height={65}
                  tick={{ fill: '#94a3b8', fontSize: 10 }}
                />
                <YAxis domain={[0, 100]} tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    background: '#0f172a',
                    border: '1px solid #334155',
                    borderRadius: 8,
                    color: '#e2e8f0',
                  }}
                />
                <Bar dataKey="score" name="Risk score" fill="#f59e0b" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-3 space-y-2">
            {(risk.results || [])
              .slice()
              .sort((a, b) => a.priority_rank - b.priority_rank)
              .map((item) => (
                <div
                  key={item.building_id}
                  className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 py-2"
                >
                  <div>
                    <p className="text-sm font-medium text-slate-200">{item.name}</p>
                    <p className="text-xs text-slate-500">
                      Priority #{item.priority_rank} · {number(item.risk_score)} / 100
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`rounded-full border px-2 py-1 text-xs ${getRiskClass(item.risk_level)}`}>
                      {formatStatus(item.risk_level)}
                    </span>
                    {item.immediate_action_required && (
                      <AlertTriangle size={15} className="text-red-400" />
                    )}
                  </div>
                </div>
              ))}
          </div>
        </Section>

        <Section
          title="Thermal safety overview"
          description="Temperature predictions compared with each building's minimum safe threshold."
        >
          <div className="flex items-center gap-3 rounded-lg bg-slate-800/70 p-4">
            <div className="rounded-lg bg-amber-500/10 p-3 text-amber-400">
              <Thermometer size={22} />
            </div>
            <div>
              <p className="text-2xl font-semibold text-white">
                {thermalBelowSafeCount}
              </p>
              <p className="text-xs text-slate-400">
                Buildings with at least one forecast point below their safe threshold
              </p>
            </div>
          </div>

          <div className="mt-4 space-y-3">
            {buildingRows.map((item) => {
              const unsafe = item.forecast_below_safe
              return (
                <div
                  key={item.building_id}
                  className="flex items-center justify-between gap-3 border-b border-slate-800 pb-3 last:border-0"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-200">
                      {item.name}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Predicted final: {number(item.final_temperature_c)} °C
                      {' · '}
                      Safe threshold: {number(item.minimum_safe_temperature_c)} °C
                    </p>
                  </div>
                  {unsafe ? (
                    <span className="shrink-0 rounded-full border border-red-500/20 bg-red-500/10 px-2 py-1 text-xs text-red-400">
                      Below safe
                    </span>
                  ) : (
                    <span className="shrink-0 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2 py-1 text-xs text-emerald-400">
                      Within threshold
                    </span>
                  )}
                </div>
              )
            })}
          </div>

          <div className="mt-4 rounded-lg border border-slate-800 p-3">
            <div className="flex items-center gap-2 text-sm text-slate-300">
              {scheduling.total_safety_violations > 0 ? (
                <AlertTriangle size={16} className="text-amber-400" />
              ) : (
                <CheckCircle2 size={16} className="text-emerald-400" />
              )}
              Schedule safety violations: {scheduling.total_safety_violations}
            </div>
            <p className="mt-1 text-xs leading-5 text-slate-500">
              This count comes from the scheduling endpoint. The forecast-based
              building count above is calculated independently from thermal
              prediction results.
            </p>
          </div>
        </Section>
      </div>

      <Section
        title="Building-level evaluation"
        description="Combined optimizer, scheduler, thermal and risk outputs for each building."
      >
        {buildingRows.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1100px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-700 text-xs uppercase tracking-wide text-slate-500">
                  <th className="px-3 py-3">Building</th>
                  <th className="px-3 py-3">Demand</th>
                  <th className="px-3 py-3">Allocated</th>
                  <th className="px-3 py-3">Unmet</th>
                  <th className="px-3 py-3">Final temp.</th>
                  <th className="px-3 py-3">Risk</th>
                  <th className="px-3 py-3">Schedule violations</th>
                  <th className="px-3 py-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {buildingRows.map((item) => (
                  <tr
                    key={item.building_id}
                    className="border-b border-slate-800/80 text-slate-300 last:border-0"
                  >
                    <td className="px-3 py-3">
                      <p className="font-medium text-white">{item.name}</p>
                      <p className="mt-1 text-xs text-slate-500">
                        {item.building_id} · Priority #{item.priority_rank ?? '—'}
                      </p>
                    </td>
                    <td className="px-3 py-3">{number(item.estimated_demand_kw)} kW</td>
                    <td className="px-3 py-3">{number(item.allocated_power_kw)} kW</td>
                    <td className="px-3 py-3">{number(item.unmet_demand_kw)} kW</td>
                    <td className="px-3 py-3">
                      {number(item.final_temperature_c)} °C
                    </td>
                    <td className="px-3 py-3">
                      <span className={`rounded-full border px-2 py-1 text-xs ${getRiskClass(item.risk_level)}`}>
                        {formatStatus(item.risk_level)}
                      </span>
                      <p className="mt-1 text-xs text-slate-500">
                        Score: {number(item.risk_score)}
                      </p>
                    </td>
                    <td className="px-3 py-3">
                      {item.safety_violations ?? '—'}
                    </td>
                    <td className="px-3 py-3">
                      {item.immediate_action_required ? (
                        <span className="text-xs font-medium text-red-400">
                          Immediate action
                        </span>
                      ) : (
                        <span className="text-xs text-emerald-400">No immediate flag</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState>No building evaluation records were returned.</EmptyState>
        )}
      </Section>

      <div className="rounded-lg border border-slate-800 bg-slate-900/50 p-4">
        <div className="flex items-start gap-3">
          <Clock3 size={17} className="mt-0.5 shrink-0 text-slate-500" />
          <div>
            <p className="text-sm font-medium text-slate-300">
              Evaluation methodology and data limitations
            </p>
            <p className="mt-1 text-xs leading-5 text-slate-500">
              Allocation efficiency is calculated from optimizer outputs.
              Schedule feasibility, energy use and safety violations come from
              the scheduling API. Temperatures are thermal model predictions,
              and risk scores are generated by the backend risk model.
              These are not measured intervention completion rates, crew
              utilization, actual working hours or observed building conditions.
              Validate scenario inputs and model assumptions before using these
              results for real operational decisions.
            </p>
            <p className="mt-2 text-xs text-slate-600">
              Thermal model: {thermal.model} · Risk model: {risk.model} ·
              Scenario version: {evaluation.scenario.version}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
