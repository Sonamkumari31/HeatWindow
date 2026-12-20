
import { useEffect, useState } from 'react'
import {
  CalendarClock,
  Play,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  Zap,
  Building2,
  Thermometer,
  Activity,
  Clock,
  Battery,
} from 'lucide-react'
import { getScenario, scheduleHeating } from '../services/api'

function Scheduling() {
  const [scenario, setScenario] = useState(null)
  const [result, setResult] = useState(null)
  const [loadingScenario, setLoadingScenario] = useState(true)
  const [scheduling, setScheduling] = useState(false)
  const [error, setError] = useState('')

  async function loadScenario() {
    setLoadingScenario(true)
    setError('')
    setResult(null)
    setScenario(null)

    try {
      const data = await getScenario()
      setScenario(data)
    } catch (err) {
      setError(err.message || 'Unable to load scenario.')
    } finally {
      setLoadingScenario(false)
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => { void loadScenario() }, 0)
    return () => clearTimeout(timer)
  }, [])

  async function runScheduling() {
    if (!scenario) return

    setScheduling(true)
    setError('')
    setResult(null)

    try {
      const data = await scheduleHeating(scenario)
      setResult(data)
    } catch (err) {
      setError(err.message || 'Heating scheduling failed.')
    } finally {
      setScheduling(false)
    }
  }

  function resetResults() {
    setResult(null)
    setError('')
  }

  const buildings = result?.building_results || []
  const intervals = result?.interval_results || []

  const schedulingStatus = scheduling
    ? 'Running'
    : error
      ? 'Failed'
      : result
        ? result.schedule_feasible
          ? 'Feasible'
          : 'Infeasible'
        : loadingScenario
          ? 'Loading'
          : 'Ready'

  const feasibilityColor = result?.schedule_feasible
    ? 'text-emerald-400'
    : 'text-red-400'

  function formatNumber(value, digits = 2) {
    const number = Number(value)
    return Number.isFinite(number) ? number.toFixed(digits) : '—'
  }

  function formatTimestamp(value) {
    if (!value) return '—'

    const date = new Date(value)

    return Number.isNaN(date.getTime())
      ? String(value)
      : date.toLocaleString()
  }

  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-[0.2em] text-orange-400">
            DECISION INTELLIGENCE
          </p>
          <h2 className="mt-2 text-2xl font-semibold text-slate-100">
            24-Hour Heating Schedule
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Risk-aware heating allocation across a 24-hour operational horizon.
          </p>
        </div>

        <span className="rounded border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300">
          BACKEND INTEGRATION
        </span>
      </section>

      {error && (
        <div className="rounded border border-red-500/30 bg-red-500/10 p-4">
          <div className="flex items-center gap-2 text-sm font-medium text-red-300">
            <AlertTriangle size={17} />
            Scheduling operation failed
          </div>
          <p className="mt-2 text-sm text-red-200">{error}</p>
          <button
            onClick={loadScenario}
            disabled={loadingScenario || scheduling}
            className="mt-3 rounded border border-red-400/30 px-3 py-2 text-xs text-red-200 hover:bg-red-500/10 disabled:opacity-50"
          >
            Reload scenario
          </button>
        </div>
      )}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Metric
          label="REGISTERED BUILDINGS"
          value={scenario?.buildings?.length ?? '—'}
          icon={Building2}
          color="text-cyan-400"
        />

        <Metric
          label="SCENARIO"
          value={scenario ? scenario.scenario_id : loadingScenario ? 'Loading' : 'Unavailable'}
          icon={Activity}
          color="text-orange-400"
          compact
        />

        <Metric
          label="SCHEDULING STATUS"
          value={schedulingStatus}
          icon={CalendarClock}
          color={result ? feasibilityColor : 'text-cyan-400'}
          compact
        />
      </section>

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="panel p-5">
          <div className="flex items-center gap-2">
            <CalendarClock size={18} className="text-orange-400" />
            <h3 className="font-semibold text-slate-100">
              Scheduling Control
            </h3>
          </div>

          <p className="mt-2 text-xs leading-5 text-slate-500">
            Generate a 24-hour heating schedule using the loaded scenario,
            building priorities, thermal conditions and available resources.
          </p>

          <div className="mt-6 space-y-4">
            <div className="rounded border border-slate-700 bg-slate-900/50 p-3">
              <p className="text-xs font-medium text-slate-400">
                SCHEDULING METHOD
              </p>
              <p className="mt-2 text-sm text-slate-200">
                Risk-aware resource allocation
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Backend thermal scheduling heuristic.
              </p>
            </div>

            <div className="rounded border border-slate-700 bg-slate-900/50 p-3">
              <div className="flex items-center gap-2 text-xs text-slate-300">
                <Zap size={15} className="text-cyan-400" />
                Resource constraints
              </div>
              <p className="mt-2 text-xs leading-5 text-slate-500">
                Heating allocations are constrained by available heater
                capacity and generator energy.
              </p>
            </div>

            <button
              onClick={runScheduling}
              disabled={!scenario || loadingScenario || scheduling}
              className="flex w-full items-center justify-center gap-2 rounded bg-orange-500 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-orange-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Play size={16} />
              {scheduling ? 'Generating Schedule...' : 'Generate 24-Hour Schedule'}
            </button>

            <button
              onClick={resetResults}
              disabled={!result && !error}
              className="flex w-full items-center justify-center gap-2 rounded border border-slate-700 px-4 py-2.5 text-sm text-slate-300 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RotateCcw size={15} />
              Reset Results
            </button>

            {loadingScenario && (
              <p className="text-xs text-slate-400">
                Loading scenario from backend...
              </p>
            )}
          </div>
        </div>

        <div className="space-y-5 xl:col-span-2">
          <div className="panel p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-semibold text-slate-100">
                  Scheduling Results
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Actual output returned by the scheduling API
                </p>
              </div>

              <span className="text-xs text-slate-500">
                {result
                  ? `${result.total_intervals} intervals`
                  : 'Awaiting execution'}
              </span>
            </div>

            {!result && (
              <div className="mt-5 rounded border border-dashed border-slate-700 bg-slate-900/30 p-8 text-center">
                <CalendarClock size={26} className="mx-auto text-slate-500" />
                <p className="mt-3 text-sm text-slate-300">
                  No scheduling results yet
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Generate a schedule to evaluate heating requirements
                  across the operational horizon.
                </p>
              </div>
            )}

            {result && (
              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <ResultValue
                  label="SCHEDULED HEATING ENERGY"
                  value={`${formatNumber(result.total_heating_energy_kwh)} kWh`}
                />
                <ResultValue
                  label="PEAK HEATING POWER"
                  value={`${formatNumber(result.peak_heating_power_kw)} kW`}
                />
                <ResultValue
                  label="AVAILABLE HEATER CAPACITY"
                  value={`${formatNumber(result.available_heater_capacity_kw)} kW`}
                />
                <ResultValue
                  label="GENERATOR ENERGY REMAINING"
                  value={`${formatNumber(result.remaining_generator_energy_kwh)} kWh`}
                />
              </div>
            )}
          </div>

          {result && (
            <div className="panel p-5">
              <div className="flex items-center gap-2">
                {result.schedule_feasible
                  ? <CheckCircle2 size={18} className="text-emerald-400" />
                  : <AlertTriangle size={18} className="text-red-400" />}
                <h3 className="font-semibold text-slate-100">
                  Feasibility Assessment
                </h3>
              </div>

              <p className="mt-2 text-xs text-slate-500">
                Scenario ID: {result.scenario_id}
              </p>

              <div className="mt-4 rounded border border-slate-700 bg-slate-900/40 p-3">
                <p className={`text-sm font-semibold ${feasibilityColor}`}>
                  {String(result.feasibility_status || 'Unknown').replaceAll('_', ' ').toUpperCase()}
                </p>
                <p className="mt-2 text-xs leading-5 text-slate-400">
                  {result.schedule_feasible
                    ? 'The generated schedule satisfies the evaluated resource and safety constraints.'
                    : 'The available resources are insufficient to satisfy all evaluated scheduling requirements.'}
                </p>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <SmallValue
                  label="SAFETY VIOLATIONS"
                  value={result.total_safety_violations}
                />
                <SmallValue
                  label="BUILDINGS BELOW SAFE TEMPERATURE"
                  value={result.buildings_below_safe_temperature}
                />
                <SmallValue
                  label="ESTIMATED ENERGY SHORTFALL"
                  value={`${formatNumber(result.estimated_energy_shortfall_kwh)} kWh`}
                />
                <SmallValue
                  label="GENERATOR ENERGY CONSUMED"
                  value={`${formatNumber(result.generator_energy_consumed_kwh)} kWh`}
                />
              </div>
            </div>
          )}
        </div>
      </section>

      {result && (
        <>
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Metric
              label="SCHEDULING HORIZON"
              value={`${formatNumber(result.scheduling_horizon_hours, 1)} hrs`}
              icon={Clock}
              color="text-cyan-400"
            />
            <Metric
              label="INTERVAL DURATION"
              value={`${result.interval_minutes} min`}
              icon={CalendarClock}
              color="text-orange-400"
            />
            <Metric
              label="GENERATOR ENERGY"
              value={`${formatNumber(result.initial_generator_energy_kwh)} kWh`}
              icon={Battery}
              color="text-emerald-400"
            />
          </section>

          <section className="panel p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-semibold text-slate-100">
                  Building-Level Schedule
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Scheduled energy, temperature outcomes and safety status.
                </p>
              </div>
              <span className="text-xs text-slate-500">
                {buildings.length} buildings
              </span>
            </div>

            <div className="mt-5 space-y-3">
              {buildings.map((building) => (
                <div
                  key={building.building_id}
                  className="rounded border border-slate-700 bg-slate-900/40 p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-medium text-slate-200">
                        {building.building_name}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {building.building_id} · Priority rank #{building.priority_rank}
                      </p>
                    </div>

                    <span className={`rounded border px-2 py-1 text-xs ${
                      building.safety_violations > 0
                        ? 'border-red-500/30 bg-red-500/10 text-red-400'
                        : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
                    }`}>
                      {String(building.safety_status || 'Unknown').replaceAll('_', ' ').toUpperCase()}
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <SmallValue
                      label="INITIAL TEMPERATURE"
                      value={`${formatNumber(building.initial_temperature_c)} °C`}
                    />
                    <SmallValue
                      label="FINAL TEMPERATURE"
                      value={`${formatNumber(building.final_temperature_c)} °C`}
                    />
                    <SmallValue
                      label="MINIMUM TEMPERATURE"
                      value={`${formatNumber(building.minimum_temperature_c)} °C`}
                    />
                    <SmallValue
                      label="MINIMUM SAFE TEMPERATURE"
                      value={`${formatNumber(building.minimum_safe_temperature_c)} °C`}
                    />
                    <SmallValue
                      label="SCHEDULED ENERGY"
                      value={`${formatNumber(building.total_energy_scheduled_kwh)} kWh`}
                    />
                    <SmallValue
                      label="AVERAGE HEATING POWER"
                      value={`${formatNumber(building.average_heating_power_kw)} kW`}
                    />
                    <SmallValue
                      label="SAFETY VIOLATIONS"
                      value={building.safety_violations}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="panel p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-semibold text-slate-100">
                  24-Hour Interval Schedule
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Time-indexed heating power and energy allocation.
                </p>
              </div>
              <span className="text-xs text-slate-500">
                {intervals.length} intervals
              </span>
            </div>

            {intervals.length === 0 ? (
              <p className="mt-5 text-sm text-slate-400">
                No interval records returned by the scheduling API.
              </p>
            ) : (
              <div className="mt-5 max-h-[600px] overflow-auto rounded border border-slate-700">
                <table className="w-full min-w-[850px] text-left text-xs">
                  <thead className="sticky top-0 bg-slate-800 text-slate-300">
                    <tr>
                      <th className="px-3 py-3">INTERVAL</th>
                      <th className="px-3 py-3">TIMESTAMP</th>
                      <th className="px-3 py-3">OUTDOOR TEMP.</th>
                      <th className="px-3 py-3">ALLOCATED POWER</th>
                      <th className="px-3 py-3">ENERGY USED</th>
                      <th className="px-3 py-3">GENERATOR ENERGY LEFT</th>
                    </tr>
                  </thead>
                  <tbody>
                    {intervals.map((interval) => (
                      <tr
                        key={interval.interval_index}
                        className="border-t border-slate-700 text-slate-300 hover:bg-slate-800/50"
                      >
                        <td className="px-3 py-3">
                          {Number(interval.interval_index) + 1}
                        </td>
                        <td className="px-3 py-3">
                          {formatTimestamp(interval.timestamp)}
                        </td>
                        <td className="px-3 py-3">
                          {formatNumber(interval.outdoor_temperature_c)} °C
                        </td>
                        <td className="px-3 py-3">
                          {formatNumber(interval.total_allocated_power_kw)} kW
                        </td>
                        <td className="px-3 py-3">
                          {formatNumber(interval.energy_consumed_kwh)} kWh
                        </td>
                        <td className="px-3 py-3">
                          {formatNumber(interval.remaining_generator_energy_kwh)} kWh
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="panel p-5">
            <div className="flex items-center gap-2">
              <Thermometer size={18} className="text-cyan-400" />
              <h3 className="font-semibold text-slate-100">
                Scheduling Engine Scope
              </h3>
            </div>
            <p className="mt-3 text-sm leading-6 text-slate-400">
              The scheduling engine generates a deterministic, risk-aware
              heating allocation using a thermal model and available resource
              constraints. Feasibility is evaluated against the returned
              safety and energy indicators. An infeasible result is reported
              explicitly rather than representing unmet heating requirements
              as successfully served.
            </p>
          </section>
        </>
      )}
    </div>
  )
}

function Metric({ label, value, icon: Icon, color, compact = false }) {
  return (
    <div className="panel p-5">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-semibold tracking-wider text-slate-400">
          {label}
        </p>
        <Icon size={18} className={color} />
      </div>
      <p className={`mt-4 font-semibold text-slate-100 ${compact ? 'break-all text-lg' : 'text-3xl'}`}>
        {value}
      </p>
    </div>
  )
}

function ResultValue({ label, value }) {
  return (
    <div className="rounded bg-slate-900/60 p-3">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-2 text-xl font-semibold text-slate-100">{value}</p>
    </div>
  )
}

function SmallValue({ label, value }) {
  return (
    <div className="rounded bg-slate-900/60 p-3">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-2 text-sm font-semibold text-slate-200">{value ?? '—'}</p>
    </div>
  )
}

export default Scheduling
