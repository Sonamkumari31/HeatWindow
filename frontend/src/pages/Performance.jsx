
import { useMemo, useState } from 'react'
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Download,
  Filter,
  Gauge,
  Target,
  Users,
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

const weeklyData = [
  { period: 'Mon', planned: 18, completed: 15 },
  { period: 'Tue', planned: 22, completed: 20 },
  { period: 'Wed', planned: 20, completed: 18 },
  { period: 'Thu', planned: 25, completed: 22 },
  { period: 'Fri', planned: 24, completed: 21 },
  { period: 'Sat', planned: 14, completed: 12 },
  { period: 'Sun', planned: 10, completed: 9 },
]

const monthlyData = [
  { period: 'Week 1', planned: 90, completed: 78 },
  { period: 'Week 2', planned: 105, completed: 94 },
  { period: 'Week 3', planned: 112, completed: 101 },
  { period: 'Week 4', planned: 98, completed: 87 },
]

const crewData = [
  { name: 'Crew Alpha', utilization: 86 },
  { name: 'Crew Beta', utilization: 74 },
  { name: 'Crew Gamma', utilization: 92 },
  { name: 'Crew Delta', utilization: 68 },
]

const hoursData = [
  { period: 'Mon', planned: 36, actual: 39 },
  { period: 'Tue', planned: 42, actual: 40 },
  { period: 'Wed', planned: 38, actual: 41 },
  { period: 'Thu', planned: 45, actual: 43 },
  { period: 'Fri', planned: 40, actual: 44 },
  { period: 'Sat', planned: 28, actual: 26 },
  { period: 'Sun', planned: 20, actual: 19 },
]

const initialRecords = [
  { id: 'HW-014', building: 'North Residential Block', crew: 'Crew Alpha', planned: 4, actual: 4, status: 'Completed' },
  { id: 'HW-018', building: 'Engineering Building', crew: 'Crew Beta', planned: 3, actual: 4, status: 'Completed' },
  { id: 'HW-021', building: 'Central Library', crew: 'Crew Gamma', planned: 5, actual: 4, status: 'Completed' },
  { id: 'HW-026', building: 'Administrative Block', crew: 'Crew Delta', planned: 2, actual: 2, status: 'In Progress' },
  { id: 'HW-031', building: 'Academic Block A', crew: 'Crew Alpha', planned: 3, actual: 0, status: 'Scheduled' },
]

const panelClass = 'rounded-xl border border-white/[0.07] bg-[#131E2D] p-5'
const mutedText = 'text-sm text-slate-400'

function MetricCard({ title, value, subtitle, icon: Icon, trend, positive = true }) {
  return (
    <div className={panelClass}>
      <div className="flex items-center justify-between">
        <p className={mutedText}>{title}</p>
        <div className="rounded-lg bg-white/[0.05] p-2 text-[#35C5D8]">
          <Icon size={18} />
        </div>
      </div>
      <div className="mt-4 flex items-end justify-between gap-2">
        <div>
          <p className="text-2xl font-semibold text-white">{value}</p>
          <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
        </div>
        {trend && (
          <span className={`flex items-center gap-1 text-xs ${positive ? 'text-emerald-400' : 'text-orange-400'}`}>
            {positive ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
            {trend}
          </span>
        )}
      </div>
    </div>
  )
}

function ChartPanel({ title, subtitle, children, action }) {
  return (
    <section className={panelClass}>
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold text-white">{title}</h3>
          <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
        </div>
        {action}
      </div>
      <div className="h-64 w-full">{children}</div>
    </section>
  )
}

export default function Performance() {
  const [period, setPeriod] = useState('weekly')
  const [statusFilter, setStatusFilter] = useState('All')

  const chartData = period === 'weekly' ? weeklyData : monthlyData

  const filteredRecords = useMemo(
    () => initialRecords.filter(
      (record) => statusFilter === 'All' || record.status === statusFilter
    ),
    [statusFilter]
  )

  const exportCSV = () => {
    const headers = ['ID', 'Building', 'Crew', 'Planned Hours', 'Actual Hours', 'Status']
    const rows = filteredRecords.map((record) => [
      record.id,
      record.building,
      record.crew,
      record.planned,
      record.actual,
      record.status,
    ])

    const csv = [headers, ...rows]
      .map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(','))
      .join('\n')

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'heatwindow-performance-demo.csv'
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-[#35C5D8]">
            <Activity size={15} />
            Operations intelligence
          </div>
          <h1 className="text-2xl font-semibold text-white md:text-3xl">
            Performance &amp; Evaluation
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Monitor intervention delivery, resource utilization, and execution performance.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-lg border border-amber-500/20 bg-amber-500/[0.07] px-3 py-2 text-xs text-amber-300">
          <Activity size={14} />
          Demonstration data
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title="Completion rate"
          value="87.4%"
          subtitle="Completed interventions"
          icon={Target}
          trend="4.2%"
        />
        <MetricCard
          title="Tasks completed"
          value="126"
          subtitle="Across all workspaces"
          icon={CheckCircle2}
          trend="8.1%"
        />
        <MetricCard
          title="Crew utilization"
          value="80%"
          subtitle="Average resource utilization"
          icon={Users}
          trend="2.6%"
        />
        <MetricCard
          title="Average duration"
          value="3.8 hrs"
          subtitle="Per completed intervention"
          icon={Clock3}
          trend="0.4 hrs"
          positive={false}
        />
      </div>

      <section className={`${panelClass} flex flex-col justify-between gap-4 md:flex-row md:items-center`}>
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-[#35C5D8]/10 p-2 text-[#35C5D8]">
            <CalendarDays size={19} />
          </div>
          <div>
            <h3 className="font-medium text-white">Performance reporting period</h3>
            <p className="text-xs text-slate-500">Change the reporting interval</p>
          </div>
        </div>

        <div className="flex rounded-lg border border-white/10 bg-[#0B1220] p-1">
          <button
            onClick={() => setPeriod('weekly')}
            className={`rounded-md px-4 py-2 text-sm transition ${period === 'weekly' ? 'bg-[#FF8547] text-white' : 'text-slate-400 hover:text-white'}`}
          >
            Weekly
          </button>
          <button
            onClick={() => setPeriod('monthly')}
            className={`rounded-md px-4 py-2 text-sm transition ${period === 'monthly' ? 'bg-[#FF8547] text-white' : 'text-slate-400 hover:text-white'}`}
          >
            Monthly
          </button>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <ChartPanel
          title="Planned vs completed interventions"
          subtitle="Intervention delivery across the selected period"
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} barGap={8}>
              <CartesianGrid stroke="#263548" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="period" stroke="#64748b" tickLine={false} axisLine={false} />
              <YAxis stroke="#64748b" tickLine={false} axisLine={false} />
              <Tooltip
                contentStyle={{ background: '#0B1220', border: '1px solid #334155', borderRadius: 8 }}
              />
              <Legend />
              <Bar dataKey="planned" name="Planned" fill="#35C5D8" radius={[4, 4, 0, 0]} />
              <Bar dataKey="completed" name="Completed" fill="#FF8547" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartPanel>

        <ChartPanel
          title="Crew utilization"
          subtitle="Share of available crew capacity used"
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={crewData} layout="vertical" margin={{ left: 15 }}>
              <CartesianGrid stroke="#263548" strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" domain={[0, 100]} stroke="#64748b" tickLine={false} axisLine={false} />
              <YAxis dataKey="name" type="category" stroke="#94a3b8" tickLine={false} axisLine={false} width={85} />
              <Tooltip
                formatter={(value) => [`${value}%`, 'Utilization']}
                contentStyle={{ background: '#0B1220', border: '1px solid #334155', borderRadius: 8 }}
              />
              <Bar dataKey="utilization" name="Utilization" fill="#35C5D8" radius={[0, 5, 5, 0]} barSize={20} />
            </BarChart>
          </ResponsiveContainer>
        </ChartPanel>

        <ChartPanel
          title="Planned vs actual working hours"
          subtitle="Daily comparison of estimated and recorded hours"
        >
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={hoursData}>
              <CartesianGrid stroke="#263548" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="period" stroke="#64748b" tickLine={false} axisLine={false} />
              <YAxis stroke="#64748b" tickLine={false} axisLine={false} />
              <Tooltip
                contentStyle={{ background: '#0B1220', border: '1px solid #334155', borderRadius: 8 }}
              />
              <Legend />
              <Line type="monotone" dataKey="planned" name="Planned hours" stroke="#35C5D8" strokeWidth={2} />
              <Line type="monotone" dataKey="actual" name="Actual hours" stroke="#FF8547" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </ChartPanel>

        <section className={panelClass}>
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-white">Evaluation summary</h3>
              <p className="mt-1 text-xs text-slate-500">Illustrative operational indicators</p>
            </div>
            <Gauge size={20} className="text-[#35C5D8]" />
          </div>

          <div className="space-y-5">
            {[
              { label: 'Intervention completion', value: 87, color: 'bg-[#35C5D8]' },
              { label: 'Schedule adherence', value: 91, color: 'bg-emerald-400' },
              { label: 'Resource utilization', value: 80, color: 'bg-[#FF8547]' },
              { label: 'On-time execution', value: 84, color: 'bg-violet-400' },
            ].map((item) => (
              <div key={item.label}>
                <div className="mb-2 flex justify-between text-sm">
                  <span className="text-slate-300">{item.label}</span>
                  <span className="font-medium text-white">{item.value}%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-white/[0.07]">
                  <div className={`h-full rounded-full ${item.color}`} style={{ width: `${item.value}%` }} />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className={panelClass}>
        <div className="mb-5 flex flex-col justify-between gap-3 md:flex-row md:items-center">
          <div>
            <h3 className="font-semibold text-white">Intervention performance records</h3>
            <p className="mt-1 text-xs text-slate-500">
              Compare planned and actual execution duration.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2">
              <Filter size={14} className="text-slate-400" />
              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                className="bg-transparent text-sm text-slate-300 outline-none"
              >
                <option className="bg-[#131E2D]" value="All">All statuses</option>
                <option className="bg-[#131E2D]" value="Completed">Completed</option>
                <option className="bg-[#131E2D]" value="In Progress">In Progress</option>
                <option className="bg-[#131E2D]" value="Scheduled">Scheduled</option>
              </select>
            </div>

            <button
              onClick={exportCSV}
              className="flex items-center gap-2 rounded-lg bg-[#FF8547] px-3 py-2 text-sm font-medium text-white hover:bg-[#f87534]"
            >
              <Download size={15} />
              Export CSV
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead>
              <tr className="border-b border-white/[0.08] text-xs uppercase tracking-wider text-slate-500">
                <th className="px-3 py-3 font-medium">Task ID</th>
                <th className="px-3 py-3 font-medium">Building</th>
                <th className="px-3 py-3 font-medium">Assigned crew</th>
                <th className="px-3 py-3 font-medium">Planned</th>
                <th className="px-3 py-3 font-medium">Actual</th>
                <th className="px-3 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredRecords.map((record) => (
                <tr key={record.id} className="border-b border-white/[0.05] text-slate-300 last:border-0">
                  <td className="px-3 py-4 font-mono text-[#35C5D8]">{record.id}</td>
                  <td className="px-3 py-4">{record.building}</td>
                  <td className="px-3 py-4">{record.crew}</td>
                  <td className="px-3 py-4">{record.planned} hrs</td>
                  <td className="px-3 py-4">{record.actual ? `${record.actual} hrs` : '—'}</td>
                  <td className="px-3 py-4">
                    <span className={`rounded-full px-2.5 py-1 text-xs ${
                      record.status === 'Completed'
                        ? 'bg-emerald-400/10 text-emerald-400'
                        : record.status === 'In Progress'
                          ? 'bg-amber-400/10 text-amber-400'
                          : 'bg-slate-400/10 text-slate-400'
                    }`}>
                      {record.status}
                    </span>
                  </td>
                </tr>
              ))}
              {filteredRecords.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-3 py-8 text-center text-slate-500">
                    No records match this filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <p className="text-xs leading-5 text-slate-500">
        Note: All metrics and records on this page are demonstration values. They are not
        live measurements or backend-generated evaluation results. Backend integration
        and metric validation are pending.
      </p>
    </div>
  )
}
