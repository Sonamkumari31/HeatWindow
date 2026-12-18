
import { useState } from 'react'
import {
  SlidersHorizontal,
  Play,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  Clock3,
  Users,
  Target,
  ArrowRight,
} from 'lucide-react'

const initialTasks = [
  {
    id: 'TSK-001',
    name: 'Thermal insulation',
    building: 'North Residential Block',
    duration: 3.5,
    priority: 'High',
    crew: 'Crew Alpha',
    start: '09:00',
  },
  {
    id: 'TSK-002',
    name: 'Window sealing',
    building: 'Engineering Building',
    duration: 2,
    priority: 'Medium',
    crew: 'Crew Beta',
    start: '10:30',
  },
  {
    id: 'TSK-003',
    name: 'Roof insulation',
    building: 'Central Library',
    duration: 4,
    priority: 'Critical',
    crew: 'Unassigned',
    start: '13:00',
  },
  {
    id: 'TSK-004',
    name: 'Heating system inspection',
    building: 'Administrative Block',
    duration: 1.5,
    priority: 'Low',
    crew: 'Crew Gamma',
    start: '14:30',
  },
]

const priorityStyles = {
  Critical: 'border-red-500/30 bg-red-500/10 text-red-400',
  High: 'border-orange-500/30 bg-orange-500/10 text-orange-400',
  Medium: 'border-amber-500/30 bg-amber-500/10 text-amber-400',
  Low: 'border-slate-600 bg-slate-700/30 text-slate-300',
}

function Optimization() {
  const [tasks, setTasks] = useState(initialTasks)
  const [objective, setObjective] = useState('balanced')
  const [maxHours, setMaxHours] = useState('8')
  const [result, setResult] = useState(null)

  function runDemo() {
    const unassigned = tasks.filter(
      (task) => task.crew === 'Unassigned',
    ).length

    setResult({
      unassigned,
      total: tasks.length,
      assigned: tasks.length - unassigned,
      hours: tasks.reduce((sum, task) => sum + task.duration, 0),
      objective,
    })
  }

  function resetDemo() {
    setTasks(initialTasks)
    setObjective('balanced')
    setMaxHours('8')
    setResult(null)
  }

  function updateCrew(taskId, crew) {
    setTasks((current) =>
      current.map((task) =>
        task.id === taskId ? { ...task, crew } : task,
      ),
    )
    setResult(null)
  }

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
            Configure allocation objectives and inspect task-resource assignments.
          </p>
        </div>

        <span className="rounded border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-300">
          UI DEMONSTRATION ONLY
        </span>
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Metric
          label="TOTAL TASKS"
          value={tasks.length}
          icon={Target}
          color="text-cyan-400"
        />
        <Metric
          label="ASSIGNED TASKS"
          value={tasks.filter((task) => task.crew !== 'Unassigned').length}
          icon={CheckCircle2}
          color="text-emerald-400"
        />
        <Metric
          label="UNASSIGNED TASKS"
          value={tasks.filter((task) => task.crew === 'Unassigned').length}
          icon={AlertTriangle}
          color="text-amber-400"
        />
      </section>

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="panel p-5 xl:col-span-1">
          <div className="flex items-center gap-2">
            <SlidersHorizontal size={18} className="text-orange-400" />
            <h3 className="font-semibold text-slate-100">
              Optimization Configuration
            </h3>
          </div>

          <p className="mt-2 text-xs leading-5 text-slate-500">
            Set the intended objective and illustrative resource constraint.
          </p>

          <div className="mt-6 space-y-5">
            <div>
              <label className="mb-2 block text-xs font-medium text-slate-400">
                OPTIMIZATION OBJECTIVE
              </label>
              <select
                value={objective}
                onChange={(event) => {
                  setObjective(event.target.value)
                  setResult(null)
                }}
                className="w-full rounded border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm text-slate-200 outline-none focus:border-orange-400"
              >
                <option value="balanced">Balanced allocation</option>
                <option value="thermal">Maximize thermal improvement</option>
                <option value="risk">Minimize operational risk</option>
                <option value="completion">Minimize completion time</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-xs font-medium text-slate-400">
                MAXIMUM CREW HOURS
              </label>
              <input
                type="number"
                min="1"
                max="24"
                value={maxHours}
                onChange={(event) => {
                  setMaxHours(event.target.value)
                  setResult(null)
                }}
                className="w-full rounded border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm text-slate-200 outline-none focus:border-orange-400"
              />
              <p className="mt-2 text-xs text-slate-500">
                Illustrative daily capacity constraint.
              </p>
            </div>

            <div className="rounded border border-slate-700 bg-slate-900/50 p-3">
              <div className="flex items-center gap-2 text-xs text-slate-300">
                <Users size={15} className="text-cyan-400" />
                Resource allocation
              </div>
              <p className="mt-2 text-xs leading-5 text-slate-500">
                Crew assignments can be changed in the task table. Actual
                availability and capacity validation will be handled by the
                optimization backend.
              </p>
            </div>

            <button
              onClick={runDemo}
              className="flex w-full items-center justify-center gap-2 rounded bg-orange-500 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-orange-400"
            >
              <Play size={16} />
              Run UI Demonstration
            </button>

            <button
              onClick={resetDemo}
              className="flex w-full items-center justify-center gap-2 rounded border border-slate-700 px-4 py-2.5 text-sm text-slate-300 transition hover:bg-slate-800"
            >
              <RotateCcw size={15} />
              Reset demonstration
            </button>
          </div>
        </div>

        <div className="space-y-5 xl:col-span-2">
          <div className="panel p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-semibold text-slate-100">
                  Allocation Workspace
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Editable demonstration assignments
                </p>
              </div>
              <span className="text-xs text-slate-500">
                {tasks.length} tasks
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
                      <p className="font-medium text-slate-200">
                        {task.name}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {task.id} · {task.building}
                      </p>
                    </div>

                    <span
                      className={`rounded border px-2 py-1 text-xs ${priorityStyles[task.priority]}`}
                    >
                      {task.priority}
                    </span>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-4 text-xs text-slate-400">
                      <span className="flex items-center gap-1.5">
                        <Clock3 size={14} />
                        {task.duration} h
                      </span>
                      <span>Start: {task.start}</span>
                    </div>

                    <select
                      value={task.crew}
                      onChange={(event) =>
                        updateCrew(task.id, event.target.value)
                      }
                      className="rounded border border-slate-700 bg-slate-800 px-3 py-2 text-xs text-slate-200 outline-none focus:border-orange-400"
                    >
                      <option value="Unassigned">Unassigned</option>
                      <option value="Crew Alpha">Crew Alpha</option>
                      <option value="Crew Beta">Crew Beta</option>
                      <option value="Crew Gamma">Crew Gamma</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {result && (
            <div className="panel p-5">
              <div className="flex items-center gap-2">
                <CheckCircle2 size={18} className="text-cyan-400" />
                <h3 className="font-semibold text-slate-100">
                  Demonstration Summary
                </h3>
              </div>

              <p className="mt-2 text-xs leading-5 text-slate-500">
                This is a local UI summary of the current assignments. No
                optimization algorithm has been executed.
              </p>

              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <ResultValue label="TASKS" value={result.total} />
                <ResultValue label="ASSIGNED" value={result.assigned} />
                <ResultValue label="UNASSIGNED" value={result.unassigned} />
                <ResultValue
                  label="TOTAL DURATION"
                  value={`${result.hours.toFixed(1)} h`}
                />
              </div>

              <div className="mt-4 flex items-center gap-2 text-xs text-slate-400">
                <ArrowRight size={14} />
                Selected objective: {result.objective}
              </div>

              <div className="mt-2 text-xs text-slate-500">
                Configured maximum crew hours: {maxHours || 'Not specified'}
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="panel p-5">
        <div className="flex items-center gap-2">
          <AlertTriangle size={18} className="text-amber-400" />
          <h3 className="font-semibold text-slate-100">
            Backend integration pending
          </h3>
        </div>
        <p className="mt-3 text-sm leading-6 text-slate-400">
          The production optimization engine will need to evaluate thermal
          improvement, task priority, completion time, schedule stability,
          resource capacity and risk coverage. Predicted thermal improvement
          must remain distinct from observed thermal improvement. This page
          currently demonstrates only the interface and local assignment
          editing; it does not produce an optimized schedule.
        </p>
      </section>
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
      <p className="mt-4 text-3xl font-semibold text-slate-100">{value}</p>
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

export default Optimization
