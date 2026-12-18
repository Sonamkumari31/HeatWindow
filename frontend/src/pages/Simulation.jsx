
import { useState } from 'react'
import {
  FlaskConical,
  Play,
  RotateCcw,
  AlertTriangle,
  Thermometer,
  Clock3,
  Users,
  ShieldCheck,
  GitBranch,
} from 'lucide-react'

const initialScenario = {
  name: 'Cold Weather Disruption',
  outdoorTemperature: -4,
  availableCrews: 3,
  disruption: 'crew_unavailable',
  affectedCrew: 'Crew Alpha',
  duration: 4,
}

function Simulation() {
  const [scenario, setScenario] = useState(initialScenario)
  const [result, setResult] = useState(null)

  function updateScenario(field, value) {
    setScenario((current) => ({
      ...current,
      [field]: value,
    }))
    setResult(null)
  }

  function runSimulation() {
    const crewCount = Math.max(0, Number(scenario.availableCrews))
    const duration = Math.max(0, Number(scenario.duration))

    const affectedTasks =
      scenario.disruption === 'crew_unavailable' ? 2 :
      scenario.disruption === 'weather_delay' ? 3 : 1

    const remainingCrews =
      scenario.disruption === 'crew_unavailable'
        ? Math.max(0, crewCount - 1)
        : crewCount

    const estimatedDelay =
      scenario.disruption === 'weather_delay'
        ? duration
        : scenario.disruption === 'crew_unavailable'
          ? remainingCrews === 0 ? duration * 2 : duration
          : duration * 0.5

    setResult({
      affectedTasks,
      remainingCrews,
      estimatedDelay,
      scenarioName: scenario.name,
      disruption: scenario.disruption,
    })
  }

  function resetScenario() {
    setScenario(initialScenario)
    setResult(null)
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
            Explore hypothetical disruptions without changing the active plan.
          </p>
        </div>

        <span className="rounded border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-300">
          ISOLATED DEMONSTRATION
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
              Changes made in this lab are held in local scenario state.
              Running this demonstration does not modify original observations,
              live team availability or active allocation plans.
            </p>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="panel p-5 xl:col-span-1">
          <div className="flex items-center gap-2">
            <FlaskConical size={19} className="text-orange-400" />
            <h3 className="font-semibold text-slate-100">
              Scenario Configuration
            </h3>
          </div>

          <div className="mt-6 space-y-5">
            <div>
              <label className="mb-2 block text-xs font-medium text-slate-400">
                SCENARIO NAME
              </label>
              <input
                value={scenario.name}
                onChange={(event) =>
                  updateScenario('name', event.target.value)
                }
                className="w-full rounded border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm text-slate-200 outline-none focus:border-orange-400"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-medium text-slate-400">
                OUTDOOR TEMPERATURE (°C)
              </label>
              <input
                type="number"
                value={scenario.outdoorTemperature}
                onChange={(event) =>
                  updateScenario('outdoorTemperature', event.target.value)
                }
                className="w-full rounded border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm text-slate-200 outline-none focus:border-orange-400"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-medium text-slate-400">
                AVAILABLE CREWS
              </label>
              <input
                type="number"
                min="0"
                max="20"
                value={scenario.availableCrews}
                onChange={(event) =>
                  updateScenario('availableCrews', event.target.value)
                }
                className="w-full rounded border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm text-slate-200 outline-none focus:border-orange-400"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-medium text-slate-400">
                DISRUPTION TYPE
              </label>
              <select
                value={scenario.disruption}
                onChange={(event) =>
                  updateScenario('disruption', event.target.value)
                }
                className="w-full rounded border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm text-slate-200 outline-none focus:border-orange-400"
              >
                <option value="crew_unavailable">Crew unavailable</option>
                <option value="weather_delay">Weather delay</option>
                <option value="equipment_failure">Equipment failure</option>
              </select>
            </div>

            {scenario.disruption === 'crew_unavailable' && (
              <div>
                <label className="mb-2 block text-xs font-medium text-slate-400">
                  AFFECTED CREW
                </label>
                <select
                  value={scenario.affectedCrew}
                  onChange={(event) =>
                    updateScenario('affectedCrew', event.target.value)
                  }
                  className="w-full rounded border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm text-slate-200 outline-none focus:border-orange-400"
                >
                  <option>Crew Alpha</option>
                  <option>Crew Beta</option>
                  <option>Crew Gamma</option>
                </select>
              </div>
            )}

            <div>
              <label className="mb-2 block text-xs font-medium text-slate-400">
                DISRUPTION DURATION (HOURS)
              </label>
              <input
                type="number"
                min="0"
                max="72"
                step="0.5"
                value={scenario.duration}
                onChange={(event) =>
                  updateScenario('duration', event.target.value)
                }
                className="w-full rounded border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm text-slate-200 outline-none focus:border-orange-400"
              />
            </div>

            <button
              onClick={runSimulation}
              className="flex w-full items-center justify-center gap-2 rounded bg-orange-500 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-orange-400"
            >
              <Play size={16} />
              Run Scenario Demonstration
            </button>

            <button
              onClick={resetScenario}
              className="flex w-full items-center justify-center gap-2 rounded border border-slate-700 px-4 py-2.5 text-sm text-slate-300 transition hover:bg-slate-800"
            >
              <RotateCcw size={15} />
              Reset scenario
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
                  Current hypothetical scenario inputs
                </p>
              </div>
              <GitBranch size={19} className="text-cyan-400" />
            </div>

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <ScenarioValue
                label="SCENARIO"
                value={scenario.name || 'Unnamed scenario'}
                icon={FlaskConical}
              />
              <ScenarioValue
                label="OUTDOOR TEMPERATURE"
                value={`${scenario.outdoorTemperature}°C`}
                icon={Thermometer}
              />
              <ScenarioValue
                label="AVAILABLE CREWS"
                value={scenario.availableCrews}
                icon={Users}
              />
              <ScenarioValue
                label="DISRUPTION DURATION"
                value={`${scenario.duration} h`}
                icon={Clock3}
              />
            </div>
          </div>

          <div className="panel p-5">
            <div className="flex items-center gap-2">
              <ActivityIcon />
              <h3 className="font-semibold text-slate-100">
                Simulation Results
              </h3>
            </div>

            {!result ? (
              <div className="py-12 text-center">
                <FlaskConical
                  size={34}
                  className="mx-auto text-slate-600"
                />
                <p className="mt-4 text-sm text-slate-300">
                  No scenario has been run yet.
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Configure the inputs and run the demonstration.
                </p>
              </div>
            ) : (
              <>
                <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <ResultCard
                    label="AFFECTED TASKS"
                    value={result.affectedTasks}
                    icon={AlertTriangle}
                    color="text-amber-400"
                  />
                  <ResultCard
                    label="REMAINING CREWS"
                    value={result.remainingCrews}
                    icon={Users}
                    color="text-cyan-400"
                  />
                  <ResultCard
                    label="ESTIMATED DELAY"
                    value={`${result.estimatedDelay.toFixed(1)} h`}
                    icon={Clock3}
                    color="text-orange-400"
                  />
                </div>

                <div className="mt-5 rounded border border-amber-500/20 bg-amber-500/5 p-4">
                  <div className="flex items-start gap-2">
                    <AlertTriangle
                      size={17}
                      className="mt-0.5 text-amber-400"
                    />
                    <div>
                      <p className="text-sm font-medium text-amber-300">
                        Illustrative scenario outcome
                      </p>
                      <p className="mt-1 text-xs leading-5 text-slate-400">
                        The local demonstration estimates possible task
                        disruption and delay from configured inputs. These
                        values are not generated by a scheduling or thermal
                        simulation engine.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-4 text-xs text-slate-500">
                  Scenario: {result.scenarioName} · Disruption:{' '}
                  {result.disruption.replaceAll('_', ' ')}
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
            Simulation boundaries
          </h3>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 text-sm text-slate-400 md:grid-cols-3">
          <div>
            <p className="font-medium text-slate-200">
              Isolated scenario data
            </p>
            <p className="mt-1 text-xs leading-5">
              Scenario changes must not overwrite original observations.
            </p>
          </div>
          <div>
            <p className="font-medium text-slate-200">
              Independent allocation
            </p>
            <p className="mt-1 text-xs leading-5">
              Simulated reallocations must not change active allocation plans.
            </p>
          </div>
          <div>
            <p className="font-medium text-slate-200">
              Separate outcome types
            </p>
            <p className="mt-1 text-xs leading-5">
              Predicted thermal improvement must be distinguished from
              observed thermal improvement.
            </p>
          </div>
        </div>
      </section>

      <p className="text-xs leading-5 text-slate-500">
        This page currently contains a local interface demonstration, not a
        production simulation engine. Backend integration is pending.
      </p>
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
      <p className="mt-2 text-2xl font-semibold text-slate-100">{value}</p>
    </div>
  )
}

function ActivityIcon() {
  return <GitBranch size={18} className="text-cyan-400" />
}

export default Simulation
