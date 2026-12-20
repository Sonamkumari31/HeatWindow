
import { useEffect, useState } from 'react'
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  ArrowRightLeft,
  CheckCircle2,
  Clock3,
  RotateCcw,
  Users,
  Zap,
  RefreshCw,
} from 'lucide-react'
import { getScenario, simulateDisruption } from '../services/api'

const initialTasks = [
  {
    id: 'HW-014',
    building: 'North Residential Block',
    intervention: 'Thermal insulation',
    priority: 'Critical',
    duration: 4,
    start: '09:00',
    crew: 'Crew Alpha',
    status: 'Affected',
  },
  {
    id: 'HW-018',
    building: 'Engineering Building',
    intervention: 'Window sealing',
    priority: 'High',
    duration: 3,
    start: '10:30',
    crew: 'Crew Alpha',
    status: 'Affected',
  },
  {
    id: 'HW-021',
    building: 'Central Library',
    intervention: 'Roof insulation',
    priority: 'High',
    duration: 5,
    start: '13:00',
    crew: 'Crew Beta',
    status: 'Pending',
  },
  {
    id: 'HW-026',
    building: 'Administrative Block',
    intervention: 'Heating system inspection',
    priority: 'Medium',
    duration: 2,
    start: '14:30',
    crew: 'Crew Gamma',
    status: 'Scheduled',
  },
]

const disruption = {
  id: 'DIS-2026-008',
  title: 'Crew Alpha unavailable',
  category: 'Resource disruption',
  severity: 'High',
  affectedBuildings: 2,
  affectedTasks: 2,
  reported: '18 Dec 2026 · 08:15',
  description:
    'An illustrative crew availability issue has affected two scheduled intervention tasks. Their current assignments require review.',
}

const crews = [
  { name: 'Unassigned', capacity: 'Not allocated' },
  { name: 'Crew Alpha', capacity: 'Unavailable' },
  { name: 'Crew Beta', capacity: 'Limited availability' },
  { name: 'Crew Gamma', capacity: 'Available capacity' },
]

const number = (value, digits = 2) =>
  value !== null &&
  value !== undefined &&
  String(value).trim() !== '' &&
  Number.isFinite(Number(value))
    ? Number(value).toFixed(digits)
    : '—'

const signed = (value, digits = 2) => {
  if (value === null || value === undefined || String(value).trim() === '') return '—'

  const parsed = Number(value)

  if (!Number.isFinite(parsed)) return '—'

  return `${parsed > 0 ? '+' : ''}${parsed.toFixed(digits)}`
}

function MetricCard({ label, value, detail, icon: Icon, color }) {
  return (
    <div className="panel p-5">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold tracking-wider text-slate-400">
          {label}
        </p>
        <Icon size={19} className={color} />
      </div>
      <p className="mt-5 text-3xl font-semibold text-slate-100">{value}</p>
      <p className="mt-2 text-xs text-slate-500">{detail}</p>
    </div>
  )
}

function PriorityBadge({ priority }) {
  const styles = {
    Critical: 'border-red-500/30 bg-red-500/10 text-red-400',
    High: 'border-amber-500/30 bg-amber-500/10 text-amber-400',
    Medium: 'border-cyan-500/30 bg-cyan-500/10 text-cyan-400',
  }

  return (
    <span
      className={`rounded border px-2 py-1 text-xs ${
        styles[priority] || 'border-slate-600 text-slate-300'
      }`}
    >
      {priority}
    </span>
  )
}

function ResultMetric({ label, value, detail }) {
  return (
    <div className="rounded border border-slate-700 bg-slate-900/50 p-4">
      <p className="text-xs tracking-wide text-slate-500">{label}</p>
      <p className="mt-2 text-xl font-semibold text-slate-100">{value}</p>
      {detail && <p className="mt-1 text-xs text-slate-500">{detail}</p>}
    </div>
  )
}

function Disruptions() {
  const [tasks, setTasks] = useState(initialTasks)
  const [draft, setDraft] = useState(false)

  const [scenario, setScenario] = useState(null)
  const [scenarioError, setScenarioError] = useState('')
  const [loadingScenario, setLoadingScenario] = useState(true)

  const [disruptionType, setDisruptionType] = useState('resource_failure')
  const [resourceId, setResourceId] = useState('')
  const [reduction, setReduction] = useState('0.5')
  const [temperatureDrop, setTemperatureDrop] = useState('5')
  const [startStep, setStartStep] = useState('0')

  const [simulation, setSimulation] = useState(null)
  const [simulationError, setSimulationError] = useState('')
  const [simulating, setSimulating] = useState(false)

  const heaters =
    scenario?.resources?.filter(
      (resource) => resource.resource_type === 'heater',
    ) || []

  useEffect(() => {
    let active = true

    getScenario()
      .then((data) => {
        if (!active) return

        setScenario(data)

        const firstHeater =
          data.resources?.find(
            (resource) =>
              resource.resource_type === 'heater' && resource.available,
          ) ||
          data.resources?.find(
            (resource) => resource.resource_type === 'heater',
          )

        setResourceId(firstHeater?.resource_id || '')
      })
      .catch((error) => {
        if (active) setScenarioError(error.message)
      })
      .finally(() => {
        if (active) setLoadingScenario(false)
      })

    return () => {
      active = false
    }
  }, [])

  const assignedTasks = tasks.filter(
    (task) => task.crew !== 'Unassigned' && task.crew !== 'Crew Alpha',
  ).length

  const unassignedTasks = tasks.filter(
    (task) => task.crew === 'Unassigned',
  ).length

  const updateCrew = (taskId, crew) => {
    setTasks((current) =>
      current.map((task) =>
        task.id === taskId ? { ...task, crew } : task,
      ),
    )
    setDraft(false)
  }

  const createDraft = () => setDraft(true)

  const resetAssignments = () => {
    setTasks(initialTasks)
    setDraft(false)
  }

  // LIVE BACKEND DISRUPTION SIMULATION
  const runSimulation = async () => {
    if (!scenario) {
      setSimulationError('Scenario data is not available.')
      return
    }

    let event

    if (disruptionType === 'resource_failure') {
      if (!resourceId) {
        setSimulationError('Select a heater resource first.')
        return
      }

      event = {
        disruption_type: 'resource_failure',
        resource_id: resourceId,
      }
    } else if (disruptionType === 'capacity_reduction') {
      if (!resourceId) {
        setSimulationError('Select a heater resource first.')
        return
      }

      event = {
        disruption_type: 'capacity_reduction',
        resource_id: resourceId,
        capacity_reduction_fraction: Number(reduction),
      }
    } else {
      const drop = Number(temperatureDrop)
      const step = Number(startStep)

      if (!Number.isFinite(drop) || drop <= 0 || drop > 50) {
        setSimulationError(
          'Temperature drop must be greater than 0 and at most 50°C.',
        )
        return
      }

      if (
        !Number.isInteger(step) ||
        step < 0 ||
        step >= (scenario.weather?.length || 0)
      ) {
        setSimulationError('Select a valid weather step.')
        return
      }

      event = {
        disruption_type: 'weather_shock',
        temperature_drop_c: drop,
        start_step: step,
      }
    }

    setSimulating(true)
    setSimulationError('')
    setSimulation(null)

    try {
      const result = await simulateDisruption(scenario, [event])
      setSimulation(result)
    } catch (error) {
      setSimulationError(
        error.message || 'Disruption simulation failed.',
      )
    } finally {
      setSimulating(false)
    }
  }

  const resetSimulation = () => {
    setSimulation(null)
    setSimulationError('')
  }

  const thermal = simulation?.thermal_impact
  const allocationImpact = simulation?.impact

  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-[0.2em] text-orange-400">
            ACT / OPERATIONAL RESPONSE
          </p>
          <h2 className="mt-2 text-2xl font-semibold text-slate-100">
            Disruption &amp; Reallocation
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Simulate heating-resource disruptions and examine their
            effects on allocation and building safety.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded border border-cyan-500/30 bg-cyan-500/10 px-3 py-2">
          <span className="h-2 w-2 rounded-full bg-cyan-400" />
          <span className="text-xs font-medium text-cyan-300">
            BACKEND SIMULATOR
          </span>
        </div>
      </section>

      {/* LIVE BACKEND DISRUPTION SIMULATOR */}
      <section className="panel overflow-hidden">
        <div className="border-b border-slate-700 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded bg-orange-500/10 text-orange-400">
              <Zap size={20} />
            </div>
            <div>
              <h3 className="font-semibold text-slate-100">
                Heating Resource Disruption Simulator
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Live scenario · Optimization · Reallocation · Thermal impact
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-5 p-5">
          {loadingScenario && (
            <div className="flex items-center gap-2 text-sm text-slate-400">
              <RefreshCw size={16} className="animate-spin" />
              Loading scenario from backend...
            </div>
          )}

          {scenarioError && (
            <div className="rounded border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
              Could not load scenario: {scenarioError}
            </div>
          )}

          {scenario && (
            <>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <ResultMetric
                  label="SCENARIO"
                  value={scenario.scenario_id}
                  detail={`Version ${scenario.version}`}
                />
                <ResultMetric
                  label="HEATER RESOURCES"
                  value={heaters.length}
                  detail={`${
                    heaters.filter((resource) => resource.available).length
                  } currently available`}
                />
                <ResultMetric
                  label="WEATHER POINTS"
                  value={scenario.weather?.length || 0}
                  detail="Available disruption steps"
                />
              </div>

              <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                <div>
                  <label className="mb-2 block text-xs font-semibold tracking-wide text-slate-400">
                    DISRUPTION TYPE
                  </label>
                  <select
                    value={disruptionType}
                    onChange={(event) => {
                      setDisruptionType(event.target.value)
                      setSimulation(null)
                      setSimulationError('')
                    }}
                    className="w-full rounded border border-slate-700 bg-slate-800 px-3 py-3 text-sm text-slate-200 outline-none focus:border-orange-400"
                  >
                    <option value="resource_failure">
                      Heater resource failure
                    </option>
                    <option value="capacity_reduction">
                      Heater capacity reduction
                    </option>
                    <option value="weather_shock">
                      Weather temperature shock
                    </option>
                  </select>
                </div>

                {(disruptionType === 'resource_failure' ||
                  disruptionType === 'capacity_reduction') && (
                  <div>
                    <label className="mb-2 block text-xs font-semibold tracking-wide text-slate-400">
                      HEATER RESOURCE
                    </label>
                    <select
                      value={resourceId}
                      onChange={(event) => {
                        setResourceId(event.target.value)
                        setSimulation(null)
                        setSimulationError('')
                      }}
                      className="w-full rounded border border-slate-700 bg-slate-800 px-3 py-3 text-sm text-slate-200 outline-none focus:border-orange-400"
                    >
                      {heaters.length === 0 && (
                        <option value="">
                          No heater resources available
                        </option>
                      )}

                      {heaters.map((resource) => (
                        <option
                          key={resource.resource_id}
                          value={resource.resource_id}
                        >
                          {resource.resource_id} ·{' '}
                          {number(resource.capacity_kw)} kW ·{' '}
                          {resource.available ? 'Available' : 'Unavailable'}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {disruptionType === 'capacity_reduction' && (
                  <div>
                    <label className="mb-2 block text-xs font-semibold tracking-wide text-slate-400">
                      CAPACITY REDUCTION
                    </label>
                    <select
                      value={reduction}
                      onChange={(event) => {
                        setReduction(event.target.value)
                        setSimulation(null)
                        setSimulationError('')
                      }}
                      className="w-full rounded border border-slate-700 bg-slate-800 px-3 py-3 text-sm text-slate-200 outline-none focus:border-orange-400"
                    >
                      <option value="0.25">25% reduction</option>
                      <option value="0.5">50% reduction</option>
                      <option value="0.75">75% reduction</option>
                      <option value="1">100% reduction</option>
                    </select>
                  </div>
                )}

                {disruptionType === 'weather_shock' && (
                  <>
                    <div>
                      <label className="mb-2 block text-xs font-semibold tracking-wide text-slate-400">
                        TEMPERATURE DROP (°C)
                      </label>
                      <input
                        type="number"
                        min="0.1"
                        max="50"
                        step="0.5"
                        value={temperatureDrop}
                        onChange={(event) => {
                          setTemperatureDrop(event.target.value)
                          setSimulation(null)
                          setSimulationError('')
                        }}
                        className="w-full rounded border border-slate-700 bg-slate-800 px-3 py-3 text-sm text-slate-200 outline-none focus:border-orange-400"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-xs font-semibold tracking-wide text-slate-400">
                        WEATHER START STEP
                      </label>
                      <input
                        type="number"
                        min="0"
                        max={Math.max(
                          0,
                          (scenario.weather?.length || 1) - 1,
                        )}
                        value={startStep}
                        onChange={(event) => {
                          setStartStep(event.target.value)
                          setSimulation(null)
                          setSimulationError('')
                        }}
                        className="w-full rounded border border-slate-700 bg-slate-800 px-3 py-3 text-sm text-slate-200 outline-none focus:border-orange-400"
                      />
                      <p className="mt-1 text-xs text-slate-500">
                        Valid range: 0 to{' '}
                        {Math.max(0, (scenario.weather?.length || 1) - 1)}
                      </p>
                    </div>
                  </>
                )}
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={runSimulation}
                  disabled={
                    simulating ||
                    loadingScenario ||
                    !scenario ||
                    ((disruptionType === 'resource_failure' ||
                      disruptionType === 'capacity_reduction') &&
                      !resourceId)
                  }
                  className="inline-flex items-center gap-2 rounded bg-orange-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-orange-400 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {simulating ? (
                    <RefreshCw size={16} className="animate-spin" />
                  ) : (
                    <Activity size={16} />
                  )}

                  {simulating
                    ? 'Simulating...'
                    : 'Run Disruption Simulation'}
                </button>

                <button
                  type="button"
                  onClick={resetSimulation}
                  disabled={simulating}
                  className="inline-flex items-center gap-2 rounded border border-slate-700 px-4 py-3 text-sm text-slate-300 transition hover:bg-slate-800 disabled:opacity-50"
                >
                  <RotateCcw size={15} />
                  Clear Results
                </button>
              </div>
            </>
          )}

          {simulationError && (
            <div className="rounded border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
              <div className="flex items-center gap-2 font-semibold">
                <AlertTriangle size={16} />
                Simulation error
              </div>
              <pre className="mt-2 whitespace-pre-wrap break-words font-sans">
                {simulationError}
              </pre>
            </div>
          )}

          {/* REAL BACKEND RESULTS */}
          {simulation && (
            <div className="space-y-6 border-t border-slate-700 pt-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-semibold text-slate-100">
                    Simulation Results
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    Scenario: {simulation.scenario_id}
                  </p>
                </div>

                <span className="rounded border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-300">
                  Backend response received
                </span>
              </div>

              <div>
                <h4 className="mb-3 text-sm font-semibold text-slate-200">
                  Allocation Impact
                </h4>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <ResultMetric
                    label="HEATER CAPACITY CHANGE"
                    value={`${signed(
                      allocationImpact?.heater_capacity_change_kw,
                    )} kW`}
                    detail="After disruption"
                  />
                  <ResultMetric
                    label="ALLOCATED POWER CHANGE"
                    value={`${signed(
                      allocationImpact?.allocated_power_change_kw,
                    )} kW`}
                    detail="After re-optimization"
                  />
                  <ResultMetric
                    label="UNMET DEMAND CHANGE"
                    value={`${signed(
                      allocationImpact?.unmet_demand_change_kw,
                    )} kW`}
                    detail="Positive means more unmet demand"
                  />
                </div>
              </div>

              {thermal && (
                <div>
                  <h4 className="mb-3 text-sm font-semibold text-slate-200">
                    Thermal Safety Impact
                  </h4>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                    <ResultMetric
                      label="MINIMUM INDOOR TEMPERATURE"
                      value={`${number(
                        thermal.disrupted?.minimum_indoor_temperature_c,
                      )} °C`}
                      detail={`Change: ${signed(
                        thermal.change?.minimum_indoor_temperature_c,
                      )} °C`}
                    />

                    <ResultMetric
                      label="SAFETY VIOLATION STEPS"
                      value={
                        thermal.disrupted?.total_safety_violation_steps ??
                        '—'
                      }
                      detail={`Change: ${signed(
                        thermal.change?.safety_violation_steps,
                        0,
                      )}`}
                    />

                    <ResultMetric
                      label="BUILDINGS BELOW SAFE TEMP."
                      value={
                        thermal.disrupted
                          ?.buildings_below_safe_temperature ?? '—'
                      }
                      detail={`Change: ${signed(
                        thermal.change?.buildings_below_safe_temperature,
                        0,
                      )}`}
                    />

                    <ResultMetric
                      label="IMMEDIATE ACTION REQUIRED"
                      value={
                        thermal.disrupted?.immediate_action_count ?? '—'
                      }
                      detail={`Change: ${signed(
                        thermal.change?.immediate_action_count,
                        0,
                      )}`}
                    />
                  </div>

                  <p className="mt-3 text-xs text-slate-500">
                    These values are calculated by the backend thermal and
                    risk analysis. A successful simulation does not
                    necessarily mean buildings are safe.
                  </p>
                </div>
              )}

              <div>
                <h4 className="mb-3 text-sm font-semibold text-slate-200">
                  Building Reallocation
                </h4>

                <div className="overflow-x-auto rounded border border-slate-700">
                  <table className="w-full min-w-[650px] text-left text-sm">
                    <thead className="bg-slate-800 text-xs text-slate-400">
                      <tr>
                        <th className="px-4 py-3">Building</th>
                        <th className="px-4 py-3">Priority</th>
                        <th className="px-4 py-3">Previous (kW)</th>
                        <th className="px-4 py-3">New (kW)</th>
                        <th className="px-4 py-3">Change (kW)</th>
                        <th className="px-4 py-3">Status</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-700">
                      {(simulation.reallocation || []).map((item) => {
                        const baseline =
                          simulation.baseline?.building_results?.find(
                            (row) =>
                              row.building_id === item.building_id,
                          )

                        return (
                          <tr
                            key={item.building_id}
                            className="text-slate-300"
                          >
                            <td className="px-4 py-3">
                              <p className="font-medium text-slate-100">
                                {item.building_name}
                              </p>
                              <p className="text-xs text-slate-500">
                                {item.building_id}
                              </p>
                            </td>

                            <td className="px-4 py-3">
                              {baseline?.priority_rank ?? '—'}
                            </td>

                            <td className="px-4 py-3">
                              {number(item.baseline_allocation_kw)}
                            </td>

                            <td className="px-4 py-3">
                              {number(item.new_allocation_kw)}
                            </td>

                            <td className="px-4 py-3">
                              {signed(item.allocation_change_kw)}
                            </td>

                            <td className="px-4 py-3">
                              <span
                                className={`rounded px-2 py-1 text-xs ${
                                  item.reallocation_status === 'increased'
                                    ? 'bg-emerald-500/10 text-emerald-400'
                                    : item.reallocation_status === 'decreased'
                                      ? 'bg-red-500/10 text-red-400'
                                      : 'bg-slate-700 text-slate-300'
                                }`}
                              >
                                {item.reallocation_status}
                              </span>
                            </td>
                          </tr>
                        )
                      })}
                      {(simulation.reallocation || []).length === 0 && (
                        <tr>
                          <td colSpan={6} className="px-4 py-6 text-center text-sm text-slate-400">
 No building reallocation records were returned for this simulation.
 </td>
 </tr>
 )}
 </tbody>
                  </table>
                </div>
              </div>

              {thermal?.disrupted?.building_results && (
                <div>
                  <h4 className="mb-3 text-sm font-semibold text-slate-200">
                    Building Thermal Outcomes
                  </h4>

                  <div className="overflow-x-auto rounded border border-slate-700">
                    <table className="w-full min-w-[600px] text-left text-sm">
                      <thead className="bg-slate-800 text-xs text-slate-400">
                        <tr>
                          <th className="px-4 py-3">Building</th>
                          <th className="px-4 py-3">Minimum (°C)</th>
                          <th className="px-4 py-3">Final (°C)</th>
                          <th className="px-4 py-3">
                            Safe threshold (°C)
                          </th>
                          <th className="px-4 py-3">Violation steps</th>
                          <th className="px-4 py-3">End status</th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-slate-700">
                        {thermal.disrupted.building_results.map(
                          (building) => (
                            <tr
                              key={building.building_id}
                              className="text-slate-300"
                            >
                              <td className="px-4 py-3">
                                <p className="font-medium text-slate-100">
                                  {building.building_name}
                                </p>
                                <p className="text-xs text-slate-500">
                                  {building.building_id}
                                </p>
                              </td>

                              <td className="px-4 py-3">
                                {number(building.minimum_indoor_temp_c)}
                              </td>

                              <td className="px-4 py-3">
                                {number(building.final_indoor_temp_c)}
                              </td>

                              <td className="px-4 py-3">
                                {number(building.min_safe_temp_c)}
                              </td>

                              <td className="px-4 py-3">
                                {building.safety_violation_steps ?? '—'}
                              </td>

                              <td className="px-4 py-3">
                                <span
                                  className={`rounded px-2 py-1 text-xs ${
                                    building.below_safe_at_end
                                      ? 'bg-red-500/10 text-red-400'
                                      : 'bg-emerald-500/10 text-emerald-400'
                                  }`}
                                >
                                  {building.below_safe_at_end
                                    ? 'Below safe'
                                    : 'Safe at end'}
                                </span>
                              </td>
                            </tr>
                          ),
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              <div>
                <h4 className="mb-3 text-sm font-semibold text-slate-200">
                  Applied Disruptions
                </h4>

                <div className="space-y-2">
                  {(simulation.applied_disruptions || []).map(
                    (item, index) => (
                      <div
                        key={`${item.disruption_type || item.type}-${index}`}
                        className="rounded border border-slate-700 bg-slate-900/40 p-3 text-sm"
                      >
                        <p className="font-medium text-slate-100">
                          {(item.disruption_type || item.type || 'Disruption')
                            .replaceAll('_', ' ')}
                        </p>

                        <div className="mt-2 grid grid-cols-1 gap-2 text-xs text-slate-400 sm:grid-cols-2">
                          {item.resource_id && (
                            <span>Resource: {item.resource_id}</span>
                          )}

                          {item.original_capacity_kw != null && (
                            <span>
                              Original capacity:{' '}
                              {number(item.original_capacity_kw)} kW
                            </span>
                          )}

                          {item.effective_capacity_kw != null && (
                            <span>
                              Effective capacity:{' '}
                              {number(item.effective_capacity_kw)} kW
                            </span>
                          )}

                          {item.temperature_drop_c != null && (
                            <span>
                              Temperature drop:{' '}
                              {number(item.temperature_drop_c)} °C
                            </span>
                          )}

                          {item.start_step != null && (
                            <span>Start step: {item.start_step}</span>
                          )}

                          {item.affected_weather_points != null && (
                            <span>
                              Affected weather points:{' '}
                              {item.affected_weather_points}
                            </span>
                          )}

                          {item.resulting_available != null && (
                            <span>
                              Resource available:{' '}
                              {item.resulting_available ? 'Yes' : 'No'}
                            </span>
                          )}
                        </div>
                      </div>
                    ),
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* EXISTING CREW DEMONSTRATION */}
      <section className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-semibold text-slate-100">
            Intervention Crew Demonstration
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Illustrative crew assignments; separate from the
            heating-resource backend simulator.
          </p>
        </div>

        <span className="rounded border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs text-amber-300">
          DEMONSTRATION DATA
        </span>
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="ACTIVE DISRUPTIONS"
          value="01"
          detail="Illustrative active incident"
          icon={AlertTriangle}
          color="text-red-400"
        />

        <MetricCard
          label="AFFECTED TASKS"
          value="02"
          detail="Require assignment review"
          icon={Activity}
          color="text-amber-400"
        />

        <MetricCard
          label="AVAILABLE CREWS"
          value="02"
          detail="Illustrative resource status"
          icon={Users}
          color="text-cyan-400"
        />

        <MetricCard
          label="UNASSIGNED TASKS"
          value={String(unassignedTasks).padStart(2, '0')}
          detail="In the current local allocation"
          icon={Clock3}
          color="text-orange-400"
        />
      </section>

      <section className="panel overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-700 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded bg-red-500/10 text-red-400">
              <AlertTriangle size={20} />
            </div>

            <div>
              <p className="font-semibold text-slate-100">
                Illustrative Crew Disruption
              </p>
              <p className="mt-1 font-mono text-xs text-slate-500">
                {disruption.id}
              </p>
            </div>
          </div>

          <span className="rounded border border-red-500/30 bg-red-500/10 px-3 py-1 text-xs text-red-400">
            {disruption.severity} severity
          </span>
        </div>

        <div className="grid grid-cols-1 gap-6 p-5 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <p className="text-lg font-semibold text-slate-100">
              {disruption.title}
            </p>

            <p className="mt-3 text-sm leading-6 text-slate-400">
              {disruption.description}
            </p>

            <div className="mt-5 grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-slate-500">DISRUPTION TYPE</p>
                <p className="mt-2 text-sm text-slate-200">
                  {disruption.category}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500">REPORTED</p>
                <p className="mt-2 text-sm text-slate-200">
                  {disruption.reported}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500">
                  AFFECTED BUILDINGS
                </p>
                <p className="mt-2 text-sm text-slate-200">
                  {disruption.affectedBuildings}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500">AFFECTED TASKS</p>
                <p className="mt-2 text-sm text-slate-200">
                  {disruption.affectedTasks}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded border border-slate-700 bg-slate-900/50 p-4">
            <p className="text-xs font-semibold tracking-wider text-slate-400">
              DEMONSTRATION RESPONSE STATUS
            </p>

            <div className="mt-5 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-amber-400" />
              <span className="text-sm text-amber-300">
                Awaiting manual review
              </span>
            </div>

            <div className="mt-5 border-t border-slate-700 pt-4">
              <p className="text-xs text-slate-500">Affected crew</p>
              <p className="mt-2 text-sm font-medium text-slate-200">
                Crew Alpha
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Illustrative unavailability
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="panel p-5 xl:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="font-semibold text-slate-100">
                Affected Intervention Tasks
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Edit the local demonstration crew assignments.
              </p>
            </div>

            <span className="text-xs text-slate-400">
              {tasks.length} sample tasks
            </span>
          </div>

          <div className="mt-5 space-y-3">
            {tasks.map((task) => (
              <div
                key={task.id}
                className="rounded border border-slate-700 bg-slate-900/40 p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-xs text-cyan-400">
                      {task.id}
                    </p>

                    <h4 className="mt-2 text-sm font-semibold text-slate-100">
                      {task.intervention}
                    </h4>

                    <p className="mt-1 text-xs text-slate-400">
                      {task.building}
                    </p>
                  </div>

                  <PriorityBadge priority={task.priority} />
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
                    <span className="flex items-center gap-1.5">
                      <Clock3 size={14} />
                      {task.duration} h
                    </span>

                    <span>Start: {task.start}</span>
                    <span>{task.status}</span>
                  </div>

                  <select
                    value={task.crew}
                    onChange={(event) =>
                      updateCrew(task.id, event.target.value)
                    }
                    className="rounded border border-slate-700 bg-slate-800 px-3 py-2 text-xs text-slate-200 outline-none focus:border-orange-400"
                    aria-label={`Assign crew for ${task.id}`}
                  >
                    {crews.map((crew) => (
                      <option key={crew.name} value={crew.name}>
                        {crew.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={createDraft}
              className="inline-flex items-center gap-2 rounded bg-orange-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-orange-400"
            >
              <ArrowRightLeft size={16} />
              Create reallocation draft
            </button>

            <button
              type="button"
              onClick={resetAssignments}
              className="inline-flex items-center gap-2 rounded border border-slate-700 px-4 py-2.5 text-sm text-slate-300 transition hover:bg-slate-800"
            >
              <RotateCcw size={15} />
              Reset assignments
            </button>
          </div>
        </div>

        <div className="space-y-5">
          <div className="panel p-5">
            <div className="flex items-center gap-2">
              <Users size={18} className="text-cyan-400" />
              <h3 className="font-semibold text-slate-100">
                Crew Availability
              </h3>
            </div>

            <div className="mt-5 space-y-4">
              {crews.slice(1).map((crew) => {
                const unavailable = crew.name === 'Crew Alpha'
                const available = crew.name === 'Crew Gamma'

                return (
                  <div
                    key={crew.name}
                    className="flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-sm text-slate-200">
                        {crew.name}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {crew.capacity}
                      </p>
                    </div>

                    <span
                      className={`rounded px-2 py-1 text-xs ${
                        unavailable
                          ? 'bg-red-500/10 text-red-400'
                          : available
                            ? 'bg-emerald-500/10 text-emerald-400'
                            : 'bg-amber-500/10 text-amber-400'
                      }`}
                    >
                      {unavailable
                        ? 'Unavailable'
                        : available
                          ? 'Available'
                          : 'Limited'}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="panel p-5">
            <div className="flex items-center gap-2">
              <Zap size={18} className="text-orange-400" />
              <h3 className="font-semibold text-slate-100">
                Allocation Snapshot
              </h3>
            </div>

            <div className="mt-5 space-y-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-400">
                  Assigned to other crews
                </span>
                <span className="font-semibold text-slate-100">
                  {assignedTasks}
                </span>
              </div>

              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-400">Unassigned</span>
                <span className="font-semibold text-slate-100">
                  {unassignedTasks}
                </span>
              </div>

              <div className="border-t border-slate-700 pt-4">
                <p className="text-xs leading-5 text-slate-500">
                  These counts reflect local interface edits only.
                  Crew capacity, schedule conflicts and intervention
                  constraints have not been validated by a backend engine.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {draft && (
        <section className="panel border border-cyan-500/30 p-5">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={19} className="text-cyan-400" />
            <h3 className="font-semibold text-slate-100">
              Local Reallocation Draft Created
            </h3>
          </div>

          <p className="mt-3 text-sm leading-6 text-slate-400">
            Your crew selections have been captured in local page state.
            This is a demonstration draft only. No backend crew
            reallocation or database update has occurred.
          </p>

          <div className="mt-4 flex items-center gap-2 text-xs text-cyan-300">
            <ArrowRight size={14} />
            {assignedTasks} tasks assigned to alternative crews
          </div>
        </section>
      )}
    </div>
  )
}

export default Disruptions
