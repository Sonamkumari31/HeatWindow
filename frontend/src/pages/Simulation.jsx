
import { useEffect, useMemo, useState } from 'react'
import {
  FlaskConical,
  Play,
  RotateCcw,
  AlertTriangle,
  Thermometer,
  ShieldCheck,
  GitBranch,
  Zap,
  Activity,
  Server,
  TrendingDown,
  TrendingUp,
  Minus,
  Loader2,
} from 'lucide-react'
import { getScenario, simulateDisruption } from '../services/api'

const disruptionLabels = {
  resource_failure: 'Resource failure',
  capacity_reduction: 'Capacity reduction',
  weather_shock: 'Weather shock',
}

function formatNumber(value, digits = 2) {
  const number = Number(value)
  return Number.isFinite(number) ? number.toFixed(digits) : '—'
}

function formatChange(value, suffix = '') {
  const number = Number(value)
  if (!Number.isFinite(number)) return '—'
  return `${number > 0 ? '+' : ''}${number.toFixed(2)}${suffix}`
}

function Simulation() {
  const [scenario, setScenario] = useState(null)
  const [loading, setLoading] = useState(true)
  const [running, setRunning] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)

  const [disruptionType, setDisruptionType] = useState('resource_failure')
  const [resourceId, setResourceId] = useState('')
  const [reductionPercent, setReductionPercent] = useState('30')
  const [temperatureDrop, setTemperatureDrop] = useState('5')
  const [startStep, setStartStep] = useState('0')

  useEffect(() => {
    let active = true

    async function loadScenario() {
      try {
        setLoading(true)
        setError('')

        const data = await getScenario()

        if (!active) return

        setScenario(data)

        const firstHeater = data.resources?.find(
          (resource) => resource.resource_type === 'heater',
        )

        setResourceId(firstHeater?.resource_id || '')
      } catch (err) {
        if (active) {
          setError(err.message || 'Unable to load the scenario.')
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    loadScenario()

    return () => {
      active = false
    }
  }, [])

  const heaterResources = useMemo(
    () =>
      scenario?.resources?.filter(
        (resource) => resource.resource_type === 'heater',
      ) || [],
    [scenario],
  )

  const selectedResource = heaterResources.find(
    (resource) => resource.resource_id === resourceId,
  )

  function updateDisruptionType(value) {
    setDisruptionType(value)
    setResult(null)
    setError('')
  }

  async function runSimulation() {
    if (!scenario) {
      setError('The scenario has not loaded.')
      return
    }

    let disruption

    if (
      disruptionType === 'resource_failure' ||
      disruptionType === 'capacity_reduction'
    ) {
      if (!resourceId) {
        setError('Select an available heater resource.')
        return
      }

      if (disruptionType === 'resource_failure') {
        disruption = {
          disruption_type: 'resource_failure',
          resource_id: resourceId,
        }
      } else {
        const percentage = Number(reductionPercent)

        if (
          !Number.isFinite(percentage) ||
          percentage <= 0 ||
          percentage > 100
        ) {
          setError('Capacity reduction must be greater than 0 and at most 100%.')
          return
        }

        disruption = {
          disruption_type: 'capacity_reduction',
          resource_id: resourceId,
          capacity_reduction_fraction: percentage / 100,
        }
      }
    } else {
      const drop = Number(temperatureDrop)
      const step = Number(startStep)

      if (
        !Number.isFinite(drop) ||
        drop <= 0 ||
        drop > 50
      ) {
        setError('Temperature drop must be greater than 0 and at most 50°C.')
        return
      }

      if (
        !Number.isInteger(step) ||
        step < 0 ||
        step >= scenario.weather.length
      ) {
        setError('Select a valid weather forecast step.')
        return
      }

      disruption = {
        disruption_type: 'weather_shock',
        temperature_drop_c: drop,
        start_step: step,
      }
    }

    try {
      setRunning(true)
      setError('')
      setResult(null)

      const response = await simulateDisruption(
        scenario,
        [disruption],
      )

      setResult(response)
    } catch (err) {
      setError(err.message || 'Simulation failed.')
    } finally {
      setRunning(false)
    }
  }

  function resetSimulation() {
    setDisruptionType('resource_failure')
    setReductionPercent('30')
    setTemperatureDrop('5')
    setStartStep('0')
    setResult(null)
    setError('')

    const firstHeater = heaterResources[0]
    setResourceId(firstHeater?.resource_id || '')
  }

  const thermal = result?.thermal_impact
  const impact = result?.impact

  if (loading) {
    return (
      <div className="panel flex min-h-64 items-center justify-center gap-3 p-8 text-slate-300">
        <Loader2 size={20} className="animate-spin text-cyan-400" />
        Loading thermal scenario...
      </div>
    )
  }

  if (!scenario) {
    return (
      <div className="panel p-6">
        <div className="flex items-center gap-2 text-red-400">
          <AlertTriangle size={20} />
          <h3 className="font-semibold">Scenario unavailable</h3>
        </div>
        <p className="mt-3 text-sm text-slate-400">{error}</p>
        <p className="mt-2 text-xs text-slate-500">
          Check that the HeatWindow backend is running and the scenario API is available.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-[0.2em] text-orange-400">
            SCENARIO INTELLIGENCE
          </p>
          <h2 className="mt-2 text-2xl font-semibold text-slate-100">
            Simulation Lab
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Evaluate hypothetical thermal disruptions using the HeatWindow simulation engine.
          </p>
        </div>

        <span className="rounded border border-cyan-500/30 bg-cyan-500/10 px-3 py-2 text-xs text-cyan-300">
          LIVE BACKEND SIMULATION
        </span>
      </section>

      <section className="rounded border border-cyan-500/20 bg-cyan-500/5 p-4">
        <div className="flex items-start gap-3">
          <ShieldCheck size={20} className="mt-0.5 text-cyan-400" />
          <div>
            <h3 className="text-sm font-semibold text-cyan-300">
              Scenario isolation
            </h3>
            <p className="mt-1 text-xs leading-5 text-slate-400">
              Each simulation uses an independent copy of the loaded scenario.
              Disruptions are evaluated against the baseline without modifying
              the original scenario or its active resource allocations.
            </p>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="panel p-5">
          <div className="flex items-center gap-2">
            <FlaskConical size={19} className="text-orange-400" />
            <h3 className="font-semibold text-slate-100">
              Scenario Configuration
            </h3>
          </div>

          <div className="mt-6 space-y-5">
            <div>
              <label className="mb-2 block text-xs font-medium text-slate-400">
                SCENARIO ID
              </label>
              <div className="rounded border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm text-slate-300">
                {scenario.scenario_id}
              </div>
            </div>

            <div>
              <label className="mb-2 block text-xs font-medium text-slate-400">
                DISRUPTION TYPE
              </label>
              <select
                value={disruptionType}
                onChange={(event) => updateDisruptionType(event.target.value)}
                className="w-full rounded border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm text-slate-200 outline-none focus:border-orange-400"
              >
                <option value="resource_failure">Resource failure</option>
                <option value="capacity_reduction">Capacity reduction</option>
                <option value="weather_shock">Weather shock</option>
              </select>
            </div>

            {(disruptionType === 'resource_failure' ||
              disruptionType === 'capacity_reduction') && (
              <>
                <div>
                  <label className="mb-2 block text-xs font-medium text-slate-400">
                    AFFECTED HEATER
                  </label>
                  <select
                    value={resourceId}
                    onChange={(event) => {
                      setResourceId(event.target.value)
                      setResult(null)
                    }}
                    className="w-full rounded border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm text-slate-200 outline-none focus:border-orange-400"
                  >
                    {heaterResources.length === 0 && (
                      <option value="">No heater resources available</option>
                    )}
                    {heaterResources.map((resource) => (
                      <option
                        key={resource.resource_id}
                        value={resource.resource_id}
                      >
                        {resource.resource_id} — {formatNumber(resource.capacity_kw)} kW
                        {resource.available ? '' : ' (Unavailable)'}
                      </option>
                    ))}
                  </select>
                </div>

                {selectedResource && (
                  <div className="rounded border border-slate-700 bg-slate-900/50 p-3 text-xs text-slate-400">
                    <div className="flex justify-between">
                      <span>Resource capacity</span>
                      <span className="text-slate-200">
                        {formatNumber(selectedResource.capacity_kw)} kW
                      </span>
                    </div>
                    <div className="mt-2 flex justify-between">
                      <span>Availability</span>
                      <span className={selectedResource.available ? 'text-cyan-400' : 'text-amber-400'}>
                        {selectedResource.available ? 'Available' : 'Unavailable'}
                      </span>
                    </div>
                  </div>
                )}
              </>
            )}

            {disruptionType === 'capacity_reduction' && (
              <div>
                <label className="mb-2 block text-xs font-medium text-slate-400">
                  CAPACITY REDUCTION (%)
                </label>
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={reductionPercent}
                  onChange={(event) => {
                    setReductionPercent(event.target.value)
                    setResult(null)
                  }}
                  className="w-full rounded border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm text-slate-200 outline-none focus:border-orange-400"
                />
              </div>
            )}

            {disruptionType === 'weather_shock' && (
              <>
                <div>
                  <label className="mb-2 block text-xs font-medium text-slate-400">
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
                      setResult(null)
                    }}
                    className="w-full rounded border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm text-slate-200 outline-none focus:border-orange-400"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-medium text-slate-400">
                    FORECAST START STEP
                  </label>
                  <select
                    value={startStep}
                    onChange={(event) => {
                      setStartStep(event.target.value)
                      setResult(null)
                    }}
                    className="w-full rounded border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm text-slate-200 outline-none focus:border-orange-400"
                  >
                    {scenario.weather.map((point, index) => (
                      <option key={`${point.timestamp}-${index}`} value={index}>
                        Step {index + 1} — {new Date(point.timestamp).toLocaleString()}
                      </option>
                    ))}
                  </select>
                </div>

                <p className="text-xs leading-5 text-slate-500">
                  The temperature reduction applies to the selected forecast
                  step and every subsequent weather point.
                </p>
              </>
            )}

            <button
              onClick={runSimulation}
              disabled={
                running ||
                (disruptionType !== 'weather_shock' &&
                  heaterResources.length === 0)
              }
              className="flex w-full items-center justify-center gap-2 rounded bg-orange-500 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-orange-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {running ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Play size={16} />
              )}
              {running ? 'Running simulation...' : 'Run Thermal Simulation'}
            </button>

            <button
              onClick={resetSimulation}
              disabled={running}
              className="flex w-full items-center justify-center gap-2 rounded border border-slate-700 px-4 py-2.5 text-sm text-slate-300 transition hover:bg-slate-800 disabled:opacity-50"
            >
              <RotateCcw size={15} />
              Reset configuration
            </button>
          </div>
        </div>

        <div className="space-y-5 xl:col-span-2">
          <div className="panel p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="font-semibold text-slate-100">
                  Scenario Overview
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Loaded from the backend scenario API
                </p>
              </div>
              <GitBranch size={19} className="text-cyan-400" />
            </div>

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <ScenarioValue
                label="BUILDINGS"
                value={scenario.buildings.length}
                icon={Server}
              />
              <ScenarioValue
                label="HEATER RESOURCES"
                value={heaterResources.length}
                icon={Zap}
              />
              <ScenarioValue
                label="WEATHER FORECAST POINTS"
                value={scenario.weather.length}
                icon={Thermometer}
              />
              <ScenarioValue
                label="SCENARIO VERSION"
                value={scenario.version}
                icon={GitBranch}
              />
            </div>
          </div>

          {error && (
            <div className="rounded border border-red-500/30 bg-red-500/5 p-4">
              <div className="flex items-start gap-2">
                <AlertTriangle size={17} className="mt-0.5 text-red-400" />
                <div>
                  <p className="text-sm font-medium text-red-300">
                    Simulation error
                  </p>
                  <p className="mt-1 whitespace-pre-wrap text-xs leading-5 text-slate-400">
                    {error}
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="panel p-5">
            <div className="flex items-center gap-2">
              <Activity size={19} className="text-cyan-400" />
              <h3 className="font-semibold text-slate-100">
                Simulation Results
              </h3>
            </div>

            {!result ? (
              <div className="py-12 text-center">
                <FlaskConical size={34} className="mx-auto text-slate-600" />
                <p className="mt-4 text-sm text-slate-300">
                  {running ? 'Processing disruption scenario...' : 'No simulation results yet.'}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Configure a disruption and run the backend simulation.
                </p>
              </div>
            ) : (
              <>
                <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <ResultCard
                    label="HEATER CAPACITY CHANGE"
                    value={`${formatChange(impact?.heater_capacity_change_kw)} kW`}
                    icon={Zap}
                    color="text-amber-400"
                  />
                  <ResultCard
                    label="ALLOCATED POWER CHANGE"
                    value={`${formatChange(impact?.allocated_power_change_kw)} kW`}
                    icon={Activity}
                    color="text-cyan-400"
                  />
                  <ResultCard
                    label="UNMET DEMAND CHANGE"
                    value={`${formatChange(impact?.unmet_demand_change_kw)} kW`}
                    icon={AlertTriangle}
                    color="text-orange-400"
                  />
                </div>

                {thermal && (
                  <div className="mt-6">
                    <h4 className="text-sm font-semibold text-slate-200">
                      Thermal Safety Impact
                    </h4>

                    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <ComparisonCard
                        label="MINIMUM INDOOR TEMPERATURE"
                        before={thermal.baseline?.minimum_indoor_temperature_c}
                        after={thermal.disrupted?.minimum_indoor_temperature_c}
                        change={thermal.change?.minimum_indoor_temperature_c}
                        suffix="°C"
                      />
                      <ComparisonCard
                        label="SAFETY VIOLATION STEPS"
                        before={thermal.baseline?.total_safety_violation_steps}
                        after={thermal.disrupted?.total_safety_violation_steps}
                        change={thermal.change?.safety_violation_steps}
                      />
                      <ComparisonCard
                        label="BUILDINGS BELOW SAFE TEMPERATURE"
                        before={thermal.baseline?.buildings_below_safe_temperature}
                        after={thermal.disrupted?.buildings_below_safe_temperature}
                        change={thermal.change?.buildings_below_safe_temperature}
                      />
                      <ComparisonCard
                        label="IMMEDIATE ACTION REQUIRED"
                        before={thermal.baseline?.immediate_action_count}
                        after={thermal.disrupted?.immediate_action_count}
                        change={thermal.change?.immediate_action_count}
                      />
                      <ComparisonCard
                        label="AVERAGE RISK SCORE"
                        before={thermal.baseline?.average_risk_score}
                        after={thermal.disrupted?.average_risk_score}
                        change={thermal.change?.average_risk_score}
                      />
                    </div>
                  </div>
                )}

                <div className="mt-6">
                  <h4 className="text-sm font-semibold text-slate-200">
                    Building-level Reallocation
                  </h4>

                  <div className="mt-3 overflow-x-auto">
                    <table className="w-full min-w-[580px] text-left text-xs">
                      <thead className="border-b border-slate-700 text-slate-500">
                        <tr>
                          <th className="px-3 py-3">BUILDING</th>
                          <th className="px-3 py-3 text-right">BASELINE (kW)</th>
                          <th className="px-3 py-3 text-right">NEW (kW)</th>
                          <th className="px-3 py-3 text-right">CHANGE (kW)</th>
                          <th className="px-3 py-3">STATUS</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(result.reallocation || []).map((item) => (
                          <tr
                            key={item.building_id}
                            className="border-b border-slate-800 text-slate-300"
                          >
                            <td className="px-3 py-3">
                              <span className="font-medium text-slate-200">
                                {item.building_name}
                              </span>
                              <span className="ml-2 text-slate-500">
                                {item.building_id}
                              </span>
                            </td>
                            <td className="px-3 py-3 text-right">
                              {formatNumber(item.baseline_allocation_kw)}
                            </td>
                            <td className="px-3 py-3 text-right">
                              {formatNumber(item.new_allocation_kw)}
                            </td>
                            <td className="px-3 py-3 text-right">
                              {formatChange(item.allocation_change_kw)}
                            </td>
                            <td className="px-3 py-3">
                              <StatusLabel status={item.reallocation_status} />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="mt-6">
                  <h4 className="text-sm font-semibold text-slate-200">
                    Applied Disruptions
                  </h4>
                  <div className="mt-3 space-y-2">
                    {(result.applied_disruptions || []).map((item, index) => (
                      <div
                        key={`${item.type}-${index}`}
                        className="rounded border border-slate-700 bg-slate-900/50 p-3 text-xs"
                      >
                        <p className="font-medium text-slate-200">
                          {disruptionLabels[item.type] || item.type}
                        </p>
                        <p className="mt-1 break-words text-slate-400">
                          {Object.entries(item)
                            .filter(([key]) => key !== 'type')
                            .map(([key, value]) => `${key.replaceAll('_', ' ')}: ${value}`)
                            .join(' · ')}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-5 rounded border border-cyan-500/20 bg-cyan-500/5 p-4">
                  <p className="text-sm font-medium text-cyan-300">
                    Backend simulation completed
                  </p>
                  <p className="mt-1 text-xs leading-5 text-slate-400">
                    Results were calculated by the HeatWindow optimization,
                    disruption, and thermal analysis engines. They represent
                    model predictions, not observed real-world outcomes.
                  </p>
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      <section className="panel p-5">
        <div className="flex items-center gap-2">
          <ShieldCheck size={18} className="text-cyan-400" />
          <h3 className="font-semibold text-slate-100">
            Simulation Boundaries
          </h3>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 text-sm text-slate-400 md:grid-cols-3">
          <div>
            <p className="font-medium text-slate-200">Isolated scenario data</p>
            <p className="mt-1 text-xs leading-5">
              Disruption calculations use a copied scenario and do not overwrite the original.
            </p>
          </div>
          <div>
            <p className="font-medium text-slate-200">Independent allocation</p>
            <p className="mt-1 text-xs leading-5">
              The optimizer recalculates allocations using the disrupted resource and weather inputs.
            </p>
          </div>
          <div>
            <p className="font-medium text-slate-200">Predicted outcomes</p>
            <p className="mt-1 text-xs leading-5">
              Thermal and risk changes are model predictions, not measured improvements.
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}

function ScenarioValue({ label, value, icon: Icon }) {
  return (
    <div className="rounded border border-slate-700 bg-slate-900/50 p-4">
      <div className="flex items-center gap-2 text-xs text-slate-500">
        <Icon size={14} className="text-slate-400" />
        {label}
      </div>
      <p className="mt-3 text-lg font-semibold text-slate-100">{value}</p>
    </div>
  )
}

function ResultCard({ label, value, icon: Icon, color }) {
  return (
    <div className="rounded border border-slate-700 bg-slate-900/50 p-4">
      <Icon size={18} className={color} />
      <p className="mt-4 text-xs text-slate-500">{label}</p>
      <p className="mt-2 break-words text-xl font-semibold text-slate-100">
        {value}
      </p>
    </div>
  )
}

function ComparisonCard({ label, before, after, change, suffix = '' }) {
  return (
    <div className="rounded border border-slate-700 bg-slate-900/50 p-4">
      <p className="text-xs text-slate-500">{label}</p>
      <div className="mt-3 flex items-end justify-between gap-3">
        <div>
          <p className="text-xs text-slate-500">Baseline</p>
          <p className="mt-1 text-lg font-semibold text-slate-300">
            {formatNumber(before)}{suffix}
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs text-slate-500">Disrupted</p>
          <p className="mt-1 text-lg font-semibold text-slate-100">
            {formatNumber(after)}{suffix}
          </p>
        </div>
      </div>
      <p className="mt-3 border-t border-slate-700 pt-2 text-xs text-slate-400">
        Change: {formatChange(change, suffix)}
      </p>
    </div>
  )
}

function StatusLabel({ status }) {
  const styles = {
    increased: 'text-cyan-400',
    decreased: 'text-amber-400',
    unchanged: 'text-slate-400',
  }

  const Icon =
    status === 'increased'
      ? TrendingUp
      : status === 'decreased'
        ? TrendingDown
        : Minus

  return (
    <span className={`inline-flex items-center gap-1 ${styles[status] || styles.unchanged}`}>
      <Icon size={13} />
      {status || 'unknown'}
    </span>
  )
}

export default Simulation
