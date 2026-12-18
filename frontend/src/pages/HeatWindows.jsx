
import { useMemo, useState } from 'react'
import {
  CalendarClock,
  Search,
  SlidersHorizontal,
  Clock3,
  MapPin,
  Users,
  Thermometer,
} from 'lucide-react'

const sampleWindows = [
  {
    id: 'HW-001',
    task: 'Thermal insulation',
    building: 'North Residential Block',
    location: 'North Campus',
    date: '2026-12-18',
    start: '09:00',
    end: '12:30',
    duration: 3.5,
    temperature: 18.4,
    crew: 'Crew Alpha',
    risk: 'Elevated',
    status: 'Scheduled',
  },
  {
    id: 'HW-002',
    task: 'Window sealing',
    building: 'Engineering Building',
    location: 'Central Campus',
    date: '2026-12-18',
    start: '10:30',
    end: '12:30',
    duration: 2,
    temperature: 19.8,
    crew: 'Crew Beta',
    risk: 'Nominal',
    status: 'In progress',
  },
  {
    id: 'HW-003',
    task: 'Roof insulation',
    building: 'Central Library',
    location: 'Central Campus',
    date: '2026-12-18',
    start: '13:00',
    end: '17:00',
    duration: 4,
    temperature: 16.2,
    crew: 'Unassigned',
    risk: 'Critical',
    status: 'Pending',
  },
  {
    id: 'HW-004',
    task: 'Heating system inspection',
    building: 'Administrative Block',
    location: 'South Campus',
    date: '2026-12-19',
    start: '09:30',
    end: '11:00',
    duration: 1.5,
    temperature: 20.1,
    crew: 'Crew Gamma',
    risk: 'Nominal',
    status: 'Scheduled',
  },
  {
    id: 'HW-005',
    task: 'Draught-proofing',
    building: 'Student Activity Centre',
    location: 'East Campus',
    date: '2026-12-19',
    start: '11:00',
    end: '14:00',
    duration: 3,
    temperature: 17.1,
    crew: 'Crew Alpha',
    risk: 'Elevated',
    status: 'Scheduled',
  },
  {
    id: 'HW-006',
    task: 'Ventilation inspection',
    building: 'Research Laboratory',
    location: 'North Campus',
    date: '2026-12-20',
    start: '10:00',
    end: '11:30',
    duration: 1.5,
    temperature: 22.3,
    crew: 'Crew Beta',
    risk: 'Nominal',
    status: 'Scheduled',
  },
]

const riskStyles = {
  Critical: 'border-red-500/30 bg-red-500/10 text-red-400',
  Elevated: 'border-amber-500/30 bg-amber-500/10 text-amber-400',
  Nominal: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400',
}

const statusStyles = {
  Scheduled: 'bg-slate-500/10 text-slate-300',
  'In progress': 'bg-cyan-500/10 text-cyan-400',
  Pending: 'bg-amber-500/10 text-amber-400',
}

function HeatWindows() {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [riskFilter, setRiskFilter] = useState('All')

  const filteredWindows = useMemo(() => {
    return sampleWindows.filter((window) => {
      const query = search.toLowerCase()

      const matchesSearch = [
        window.id,
        window.task,
        window.building,
        window.crew,
      ]
        .join(' ')
        .toLowerCase()
        .includes(query)

      const matchesStatus =
        statusFilter === 'All' || window.status === statusFilter

      const matchesRisk =
        riskFilter === 'All' || window.risk === riskFilter

      return matchesSearch && matchesStatus && matchesRisk
    })
  }, [search, statusFilter, riskFilter])

  const activeCount = sampleWindows.filter(
    (window) => window.status === 'In progress',
  ).length

  const pendingCount = sampleWindows.filter(
    (window) => window.status === 'Pending',
  ).length

  const unassignedCount = sampleWindows.filter(
    (window) => window.crew === 'Unassigned',
  ).length

  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-[0.2em] text-orange-400">
            SCHEDULING INTELLIGENCE
          </p>
          <h2 className="mt-2 text-2xl font-semibold text-slate-100">
            Intervention Windows
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Review planned work periods, crew assignments and scheduling risks.
          </p>
        </div>

        <span className="rounded border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-300">
          DEMONSTRATION DATA
        </span>
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          label="TOTAL WINDOWS"
          value={sampleWindows.length}
          icon={CalendarClock}
          color="text-cyan-400"
        />
        <SummaryCard
          label="IN PROGRESS"
          value={activeCount}
          icon={Clock3}
          color="text-emerald-400"
        />
        <SummaryCard
          label="PENDING"
          value={pendingCount}
          icon={CalendarClock}
          color="text-amber-400"
        />
        <SummaryCard
          label="UNASSIGNED"
          value={unassignedCount}
          icon={Users}
          color="text-red-400"
        />
      </section>

      <section className="panel space-y-3 p-4">
        <div className="flex flex-col gap-3 lg:flex-row">
          <div className="relative flex-1">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
            />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by window, task, building or crew..."
              className="w-full rounded border border-slate-700 bg-slate-900/60 py-2.5 pl-10 pr-3 text-sm text-slate-200 outline-none placeholder:text-slate-600 focus:border-orange-400"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <SlidersHorizontal size={16} className="text-slate-400" />

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="rounded border border-slate-700 bg-slate-900/60 px-3 py-2.5 text-sm text-slate-300 outline-none focus:border-orange-400"
            >
              <option value="All">All statuses</option>
              <option value="Scheduled">Scheduled</option>
              <option value="In progress">In progress</option>
              <option value="Pending">Pending</option>
            </select>

            <select
              value={riskFilter}
              onChange={(event) => setRiskFilter(event.target.value)}
              className="rounded border border-slate-700 bg-slate-900/60 px-3 py-2.5 text-sm text-slate-300 outline-none focus:border-orange-400"
            >
              <option value="All">All risk levels</option>
              <option value="Critical">Critical</option>
              <option value="Elevated">Elevated</option>
              <option value="Nominal">Nominal</option>
            </select>
          </div>
        </div>
      </section>

      <section className="panel overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-700 px-5 py-4">
          <div>
            <h3 className="font-semibold text-slate-100">
              Scheduled Intervention Windows
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              {filteredWindows.length} matching records
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px] text-left text-sm">
            <thead className="bg-slate-900/40 text-xs text-slate-500">
              <tr>
                <th className="px-5 py-3 font-medium">WINDOW</th>
                <th className="px-5 py-3 font-medium">INTERVENTION</th>
                <th className="px-5 py-3 font-medium">BUILDING</th>
                <th className="px-5 py-3 font-medium">DATE</th>
                <th className="px-5 py-3 font-medium">TIME</th>
                <th className="px-5 py-3 font-medium">DURATION</th>
                <th className="px-5 py-3 font-medium">CREW</th>
                <th className="px-5 py-3 font-medium">RISK</th>
                <th className="px-5 py-3 font-medium">STATUS</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-800">
              {filteredWindows.map((window) => (
                <tr key={window.id} className="hover:bg-slate-800/30">
                  <td className="px-5 py-4 font-mono text-xs text-cyan-400">
                    {window.id}
                  </td>
                  <td className="px-5 py-4 text-slate-200">
                    {window.task}
                  </td>
                  <td className="px-5 py-4">
                    <div className="text-slate-200">{window.building}</div>
                    <div className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                      <MapPin size={12} />
                      {window.location}
                    </div>
                  </td>
                  <td className="px-5 py-4 font-mono text-xs text-slate-400">
                    {window.date}
                  </td>
                  <td className="px-5 py-4 font-mono text-xs text-slate-300">
                    {window.start}–{window.end}
                  </td>
                  <td className="px-5 py-4 text-slate-400">
                    {window.duration} h
                  </td>
                  <td className="px-5 py-4 text-slate-300">
                    {window.crew}
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={`rounded border px-2 py-1 text-xs ${riskStyles[window.risk]}`}
                    >
                      {window.risk}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={`rounded px-2 py-1 text-xs ${statusStyles[window.status]}`}
                    >
                      {window.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredWindows.length === 0 && (
          <div className="p-10 text-center text-sm text-slate-400">
            No intervention windows match the selected filters.
          </div>
        )}
      </section>

      <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="panel p-5">
          <div className="flex items-center gap-2">
            <Thermometer size={18} className="text-orange-400" />
            <h3 className="font-semibold text-slate-100">
              Scheduling considerations
            </h3>
          </div>
          <p className="mt-3 text-sm leading-6 text-slate-400">
            Intervention scheduling should account for thermal demand,
            building constraints, crew availability, task duration and
            operational risk.
          </p>
        </div>

        <div className="panel p-5">
          <div className="flex items-center gap-2">
            <Users size={18} className="text-cyan-400" />
            <h3 className="font-semibold text-slate-100">
              Resource assignment
            </h3>
          </div>
          <p className="mt-3 text-sm leading-6 text-slate-400">
            Unassigned work must be identified before a schedule is treated
            as executable. Crew availability and workload constraints will
            be connected to the allocation engine later.
          </p>
        </div>
      </section>

      <p className="text-xs text-slate-500">
        All intervention records, dates and assignments are illustrative
        demonstration data. They are not live schedules or optimizer outputs.
      </p>
    </div>
  )
}

function SummaryCard({ label, value, icon: Icon, color }) {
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

export default HeatWindows
