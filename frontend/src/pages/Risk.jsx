
import { useMemo, useState } from 'react'
import {
  ShieldAlert,
  AlertTriangle,
  Search,
  Thermometer,
  Clock3,
  MapPin,
  Activity,
} from 'lucide-react'

const riskRecords = [
  {
    id: 'RSK-001',
    building: 'Central Library',
    category: 'Thermal exposure',
    severity: 'Critical',
    probability: 'High',
    impact: 'High',
    temperature: 16.2,
    threshold: 18,
    mitigation: 'Prioritize roof insulation and inspect heating system.',
    status: 'Open',
  },
  {
    id: 'RSK-002',
    building: 'North Residential Block',
    category: 'Thermal discomfort',
    severity: 'Elevated',
    probability: 'Medium',
    impact: 'High',
    temperature: 18.4,
    threshold: 20,
    mitigation: 'Schedule thermal insulation during the next available window.',
    status: 'Monitoring',
  },
  {
    id: 'RSK-003',
    building: 'Student Activity Centre',
    category: 'Energy demand',
    severity: 'Elevated',
    probability: 'Medium',
    impact: 'Medium',
    temperature: 17.1,
    threshold: 19,
    mitigation: 'Review draught-proofing and heating demand.',
    status: 'Open',
  },
  {
    id: 'RSK-004',
    building: 'Engineering Building',
    category: 'Schedule disruption',
    severity: 'Nominal',
    probability: 'Low',
    impact: 'Medium',
    temperature: 19.8,
    threshold: 19,
    mitigation: 'Continue monitoring the planned intervention.',
    status: 'Controlled',
  },
  {
    id: 'RSK-005',
    building: 'Administrative Block',
    category: 'Thermal exposure',
    severity: 'Nominal',
    probability: 'Low',
    impact: 'Low',
    temperature: 20.1,
    threshold: 19,
    mitigation: 'Maintain routine inspection.',
    status: 'Controlled',
  },
]

const severityStyles = {
  Critical: 'border-red-500/30 bg-red-500/10 text-red-400',
  Elevated: 'border-amber-500/30 bg-amber-500/10 text-amber-400',
  Nominal: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400',
}

const statusStyles = {
  Open: 'bg-red-500/10 text-red-400',
  Monitoring: 'bg-amber-500/10 text-amber-400',
  Controlled: 'bg-emerald-500/10 text-emerald-400',
}

function Risk() {
  const [search, setSearch] = useState('')
  const [severityFilter, setSeverityFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')

  const filteredRecords = useMemo(() => {
    return riskRecords.filter((record) => {
      const query = search.toLowerCase()

      const matchesSearch = [
        record.id,
        record.building,
        record.category,
        record.mitigation,
      ]
        .join(' ')
        .toLowerCase()
        .includes(query)

      const matchesSeverity =
        severityFilter === 'All' || record.severity === severityFilter

      const matchesStatus =
        statusFilter === 'All' || record.status === statusFilter

      return matchesSearch && matchesSeverity && matchesStatus
    })
  }, [search, severityFilter, statusFilter])

  const criticalCount = riskRecords.filter(
    (record) => record.severity === 'Critical',
  ).length

  const elevatedCount = riskRecords.filter(
    (record) => record.severity === 'Elevated',
  ).length

  const openCount = riskRecords.filter(
    (record) => record.status === 'Open',
  ).length

  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-[0.2em] text-orange-400">
            OPERATIONAL SAFETY
          </p>
          <h2 className="mt-2 text-2xl font-semibold text-slate-100">
            Risk Assessment
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Identify thermal, scheduling and operational risks requiring attention.
          </p>
        </div>

        <span className="rounded border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-300">
          DEMONSTRATION DATA
        </span>
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Metric
          label="TOTAL RISK RECORDS"
          value={riskRecords.length}
          icon={ShieldAlert}
          color="text-cyan-400"
        />
        <Metric
          label="CRITICAL"
          value={criticalCount}
          icon={AlertTriangle}
          color="text-red-400"
        />
        <Metric
          label="ELEVATED"
          value={elevatedCount}
          icon={Thermometer}
          color="text-amber-400"
        />
        <Metric
          label="OPEN RISKS"
          value={openCount}
          icon={Activity}
          color="text-orange-400"
        />
      </section>

      <section className="panel p-4">
        <div className="flex flex-col gap-3 lg:flex-row">
          <div className="relative flex-1">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
            />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search risk ID, building or category..."
              className="w-full rounded border border-slate-700 bg-slate-900/60 py-2.5 pl-10 pr-3 text-sm text-slate-200 outline-none placeholder:text-slate-600 focus:border-orange-400"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <select
              value={severityFilter}
              onChange={(event) => setSeverityFilter(event.target.value)}
              className="rounded border border-slate-700 bg-slate-900/60 px-3 py-2.5 text-sm text-slate-300 outline-none focus:border-orange-400"
            >
              <option value="All">All severity levels</option>
              <option value="Critical">Critical</option>
              <option value="Elevated">Elevated</option>
              <option value="Nominal">Nominal</option>
            </select>

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="rounded border border-slate-700 bg-slate-900/60 px-3 py-2.5 text-sm text-slate-300 outline-none focus:border-orange-400"
            >
              <option value="All">All statuses</option>
              <option value="Open">Open</option>
              <option value="Monitoring">Monitoring</option>
              <option value="Controlled">Controlled</option>
            </select>
          </div>
        </div>
      </section>

      <section className="panel overflow-hidden">
        <div className="border-b border-slate-700 px-5 py-4">
          <h3 className="font-semibold text-slate-100">Risk Register</h3>
          <p className="mt-1 text-xs text-slate-500">
            {filteredRecords.length} matching records
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px] text-left text-sm">
            <thead className="bg-slate-900/40 text-xs text-slate-500">
              <tr>
                <th className="px-5 py-3 font-medium">RISK ID</th>
                <th className="px-5 py-3 font-medium">BUILDING</th>
                <th className="px-5 py-3 font-medium">CATEGORY</th>
                <th className="px-5 py-3 font-medium">SEVERITY</th>
                <th className="px-5 py-3 font-medium">PROBABILITY</th>
                <th className="px-5 py-3 font-medium">IMPACT</th>
                <th className="px-5 py-3 font-medium">STATUS</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-800">
              {filteredRecords.map((record) => (
                <tr key={record.id} className="hover:bg-slate-800/30">
                  <td className="px-5 py-4 font-mono text-xs text-cyan-400">
                    {record.id}
                  </td>
                  <td className="px-5 py-4 text-slate-200">
                    {record.building}
                  </td>
                  <td className="px-5 py-4 text-slate-400">
                    {record.category}
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={`rounded border px-2 py-1 text-xs ${severityStyles[record.severity]}`}
                    >
                      {record.severity}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-slate-300">
                    {record.probability}
                  </td>
                  <td className="px-5 py-4 text-slate-300">
                    {record.impact}
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={`rounded px-2 py-1 text-xs ${statusStyles[record.status]}`}
                    >
                      {record.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredRecords.length === 0 && (
          <div className="p-10 text-center text-sm text-slate-400">
            No risk records match the selected filters.
          </div>
        )}
      </section>

      <section className="space-y-4">
        <div>
          <h3 className="font-semibold text-slate-100">
            Risk Details & Mitigation
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Review the illustrative evidence and proposed response for each risk.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          {filteredRecords.map((record) => (
            <article key={record.id} className="panel p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-slate-100">
                    {record.building}
                  </p>
                  <p className="mt-1 font-mono text-xs text-slate-500">
                    {record.id} · {record.category}
                  </p>
                </div>

                <span
                  className={`rounded border px-2 py-1 text-xs ${severityStyles[record.severity]}`}
                >
                  {record.severity}
                </span>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded bg-slate-900/60 p-3">
                  <p className="text-xs text-slate-500">Indoor temperature</p>
                  <p className="mt-1 text-lg font-semibold text-slate-100">
                    {record.temperature}°C
                  </p>
                </div>
                <div className="rounded bg-slate-900/60 p-3">
                  <p className="text-xs text-slate-500">Reference threshold</p>
                  <p className="mt-1 text-lg font-semibold text-slate-100">
                    {record.threshold}°C
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-start gap-2">
                <MapPin size={15} className="mt-0.5 text-slate-500" />
                <div>
                  <p className="text-xs text-slate-500">Suggested mitigation</p>
                  <p className="mt-1 text-sm leading-6 text-slate-300">
                    {record.mitigation}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-700 pt-4">
                <span className="flex items-center gap-1.5 text-xs text-slate-500">
                  <Clock3 size={13} />
                  {record.status}
                </span>
                <span
                  className={`rounded px-2 py-1 text-xs ${statusStyles[record.status]}`}
                >
                  {record.status}
                </span>
              </div>
            </article>
          ))}
        </div>
      </section>

      <p className="text-xs leading-5 text-slate-500">
        Risk records and measurements are illustrative demonstration data.
        Production risk scores, probabilities and mitigation recommendations
        must come from the integrated risk assessment service.
      </p>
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

export default Risk
