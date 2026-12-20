
import { useEffect, useState } from 'react'
import {
  SlidersHorizontal,
  Play,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  Zap,
  Building2,
  Thermometer,
  Activity,
} from 'lucide-react'
import { getScenario, optimizeAllocation } from '../services/api'

function Optimization() {
  const [scenario, setScenario] = useState(null)
  const [result, setResult] = useState(null)
  const [loadingScenario, setLoadingScenario] = useState(true)
  const [optimizing, setOptimizing] = useState(false)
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

  async function runOptimization() {
    if (!scenario) return

    setOptimizing(true)
    setError('')
    setResult(null)

    try {
      const data = await optimizeAllocation(scenario)
      setResult(data)
    } catch (err) {
      setError(err.message || 'Optimization failed.')
    } finally {
      setOptimizing(false)
    }
  }

  function resetResults() {
    setResult(null)
    setError('')
  }

  const buildings = result?.building_results || []

  const optimizationStatus = optimizing
    ? 'Running'
    : error
      ? 'Failed'
      : result
        ? 'Completed'
        : loadingScenario
          ? 'Loading'
          : 'Ready'

  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-[0.2em] text-orange-400">
            DECISION INTELLIGENCE
          </p>
          <h2 className="mt-2 text-2xl font-semibold text-slate-100">
            Optimization & Allocation
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Backend-driven heating capacity optimization across registered buildings.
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
            Operation failed
          </div>
          <p className="mt-2 text-sm text-red-200">{error}</p>
          <button
            onClick={loadScenario}
            disabled={loadingScenario || optimizing}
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
          label="OPTIMIZATION STATUS"
          value={optimizationStatus}
          icon={CheckCircle2}
          color="text-emerald-400"
          compact
        />
      </section>

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="panel p-5">
          <div className="flex items-center gap-2">
            <SlidersHorizontal size={18} className="text-orange-400" />
            <h3 className="font-semibold text-slate-100">
              Optimization Control
            </h3>
          </div>

          <p className="mt-2 text-xs leading-5 text-slate-500">
            Execute the backend allocation engine using the currently loaded scenario and its building and resource constraints.
          </p>

          <div className="mt-6 space-y-4">
            <div className="rounded border border-slate-700 bg-slate-900/50 p-3">
              <p className="text-xs font-medium text-slate-400">
                ALLOCATION METHOD
              </p>
              <p className="mt-2 text-sm text-slate-200">
                Priority-based heating allocation
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Uses the backend optimization engine.
              </p>
            </div>

            <div className="rounded border border-slate-700 bg-slate-900/50 p-3">
              <div className="flex items-center gap-2 text-xs text-slate-300">
                <Zap size={15} className="text-cyan-400" />
                Resource constraints
              </div>
              <p className="mt-2 text-xs leading-5 text-slate-500">
                Allocation is calculated against available heater capacity and estimated building heating demand.
              </p>
            </div>

            <button
              onClick={runOptimization}
              disabled={!scenario || loadingScenario || optimizing}
              className="flex w-full items-center justify-center gap-2 rounded bg-orange-500 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-orange-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Play size={16} />
              {optimizing ? 'Optimizing...' : 'Run Optimization'}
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
                  Allocation Results
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Actual output returned by the optimization API
                </p>
              </div>

              <span className="text-xs text-slate-500">
                {result ? `${buildings.length} buildings evaluated` : 'Awaiting execution'}
              </span>
            </div>

            {!result && (
              <div className="mt-5 rounded border border-dashed border-slate-700 bg-slate-900/30 p-8 text-center">
                <Zap size={26} className="mx-auto text-slate-500" />
                <p className="mt-3 text-sm text-slate-300">
                  No optimization results yet
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Run the optimization engine to calculate heating allocations.
                </p>
              </div>
            )}

            {result && (
              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <ResultValue
                  label="TOTAL HEATING DEMAND"
                  value={`${Number(result.total_demand_kw).toFixed(2)} kW`}
                />
                <ResultValue
                  label="TOTAL ALLOCATED"
                  value={`${Number(result.total_allocated_kw).toFixed(2)} kW`}
                />
                <ResultValue
                  label="AVAILABLE HEATER CAPACITY"
                  value={`${Number(result.available_heater_capacity_kw).toFixed(2)} kW`}
                />
                <ResultValue
                  label="UNMET DEMAND"
                  value={`${Number(result.unmet_demand_kw).toFixed(2)} kW`}
                />
              </div>
            )}
          </div>

          {result && (
            <div className="panel p-5">
              <div className="flex items-center gap-2">
                {Number(result.unmet_demand_kw) > 0.01 ? (<AlertTriangle size={18} className="text-amber-400" />) : (<CheckCircle2 size={18} className="text-emerald-400" />)}
                <h3 className="font-semibold text-slate-100">
                  {Number(result.unmet_demand_kw) > 0.01 ? 'Resource-Constrained Allocation' : 'Allocation Summary'}
                </h3>
              </div>

              <p className="mt-2 text-xs text-slate-500">
                Scenario ID: {result.scenario_id}
              </p>

              <div className="mt-4 rounded border border-slate-700 bg-slate-900/40 p-3">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Heating demand served</span>
                  <span>
                    {Number(result.total_demand_kw) > 0
                      ? `${((result.total_allocated_kw / result.total_demand_kw) * 100).toFixed(1)}%`
                      : '—'}
                  </span>
                </div>

                <div className="mt-2 h-2 overflow-hidden rounded bg-slate-700">
                  <div
                    className={`h-full rounded ${Number(result.unmet_demand_kw) > 0.01 ? "bg-amber-400" : "bg-emerald-400"}`}
                    style={{
                      width: `${Number(result.total_demand_kw) > 0
                        ? Math.min(100, (result.total_allocated_kw / result.total_demand_kw) * 100)
                        : 0}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {result && (
        <section className="panel p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-semibold text-slate-100">
                Building-Level Allocation
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Priority, demand, allocation and risk returned by the backend.
              </p>
            </div>

            <span className="text-xs text-slate-500">
              {buildings.length} records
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
                    building.risk_level === 'critical'
                      ? 'border-red-500/30 bg-red-500/10 text-red-400'
                      : building.risk_level === 'high'
                        ? 'border-orange-500/30 bg-orange-500/10 text-orange-400'
                        : 'border-slate-600 bg-slate-700/30 text-slate-300'
                  }`}>
                    {String(building.risk_level || "Unknown").toUpperCase()}
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <SmallValue
                    label="PRIORITY SCORE"
                    value={Number(building.priority_score).toFixed(1)}
                  />
                  <SmallValue
                    label="ESTIMATED DEMAND"
                    value={`${Number(building.estimated_demand_kw).toFixed(2)} kW`}
                  />
                  <SmallValue
                    label="ALLOCATED POWER"
                    value={`${Number(building.allocated_power_kw).toFixed(2)} kW`}
                  />
                  <SmallValue
                    label="UNMET DEMAND"
                    value={`${Number(building.unmet_demand_kw).toFixed(2)} kW`}
                  />
                </div>

                {building.immediate_action_required && (
                  <div className="mt-3 flex items-center gap-2 text-xs text-amber-400">
                    <AlertTriangle size={14} />
                    Immediate action required
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="panel p-5">
        <div className="flex items-center gap-2">
          <Thermometer size={18} className="text-cyan-400" />
          <h3 className="font-semibold text-slate-100">
            Engine Scope
          </h3>
        </div>
        <p className="mt-3 text-sm leading-6 text-slate-400">
          This interface reports heating demand and power allocation produced by the backend optimization engine. Allocation results are not measurements of actual indoor temperature improvement. Thermal prediction and operational risk assessment remain separate system outputs.
        </p>
      </section>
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
      <p className="mt-2 text-sm font-semibold text-slate-200">{value}</p>
    </div>
  )
}

export default Optimization
