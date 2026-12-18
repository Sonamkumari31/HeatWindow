
import { useState } from 'react'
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
} from 'lucide-react'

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
    'A resource availability issue has affected two scheduled intervention tasks. Their current assignments require review.',
}

const crews = [
  { name: 'Unassigned', capacity: 'Not allocated' },
  { name: 'Crew Alpha', capacity: 'Unavailable' },
  { name: 'Crew Beta', capacity: 'Limited availability' },
  { name: 'Crew Gamma', capacity: 'Available capacity' },
]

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
    <span className={`rounded border px-2 py-1 text-xs ${styles[priority]}`}>
      {priority}
    </span>
  )
}

function Disruptions() {
  const [tasks, setTasks] = useState(initialTasks)
  const [draft, setDraft] = useState(false)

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

  const createDraft = () => {
    setDraft(true)
  }

  const resetAssignments = () => {
    setTasks(initialTasks)
    setDraft(false)
  }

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
            Review operational disruptions and manage affected resource
            assignments.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded border border-amber-500/30 bg-amber-500/10 px-3 py-2">
          <span className="h-2 w-2 rounded-full bg-amber-400" />
          <span className="text-xs font-medium text-amber-300">
            DEMONSTRATION SCENARIO
          </span>
        </div>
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
                Active Disruption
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
                <p className="text-xs text-slate-500">AFFECTED BUILDINGS</p>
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
              RESPONSE STATUS
            </p>
            <div className="mt-5 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-amber-400" />
              <span className="text-sm text-amber-300">
                Awaiting reallocation
              </span>
            </div>
            <div className="mt-5 border-t border-slate-700 pt-4">
              <p className="text-xs text-slate-500">
                Affected resource
              </p>
              <p className="mt-2 text-sm font-medium text-slate-200">
                Crew Alpha
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Currently unavailable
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
                Review and edit the illustrative crew assignments.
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
                      <p className="text-sm text-slate-200">{crew.name}</p>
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
                  These counts reflect local interface edits. Crew capacity,
                  schedule conflicts and intervention constraints have not
                  been validated by an allocation engine.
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
            Your current crew selections have been captured in this page's
            local state. This is a demonstration draft only. No backend
            reallocation, capacity validation, schedule optimization or
            database update has occurred.
          </p>
          <div className="mt-4 flex items-center gap-2 text-xs text-cyan-300">
            <ArrowRight size={14} />
            {assignedTasks} tasks assigned to alternative crews
          </div>
        </section>
      )}

      <section className="panel p-5">
        <div className="flex items-center gap-2">
          <AlertTriangle size={18} className="text-amber-400" />
          <h3 className="font-semibold text-slate-100">
            Backend integration pending
          </h3>
        </div>
        <p className="mt-3 text-sm leading-6 text-slate-400">
          Production reallocation will require disruption event data, current
          allocation snapshots, crew skills and availability, intervention
          windows, task durations and scheduling constraints. The backend
          must validate the proposed allocation before it can be activated.
        </p>
      </section>
    </div>
  )
}

export default Disruptions
