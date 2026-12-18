
import { useMemo, useState } from 'react'
import {
  AlertTriangle,
  Activity,
  CheckCircle2,
  Plus,
  Search,
  ShieldAlert,
  X,
} from 'lucide-react'

const initialIncidents = [
  {
    id: 'INC-2026-001',
    title: 'Thermal threshold exceeded',
    building: 'North Residential Block',
    severity: 'Critical',
    status: 'Open',
    category: 'Temperature Alert',
    reportedBy: 'System Monitor',
    date: '2026-12-18',
    description:
      'Observed temperature has exceeded the configured operational threshold. Immediate inspection is recommended.',
  },
  {
    id: 'INC-2026-002',
    title: 'Intervention window missed',
    building: 'Engineering Building',
    severity: 'High',
    status: 'Investigating',
    category: 'Scheduling',
    reportedBy: 'Operations Team',
    date: '2026-12-17',
    description:
      'The planned intervention was not completed within its assigned window. The schedule requires review.',
  },
  {
    id: 'INC-2026-003',
    title: 'Crew availability conflict',
    building: 'Central Library',
    severity: 'Medium',
    status: 'Resolved',
    category: 'Resource Conflict',
    reportedBy: 'Planning Team',
    date: '2026-12-16',
    description:
      'A crew scheduling conflict affected the original intervention plan. The assignment was updated.',
  },
]

const severityStyles = {
  Critical: 'border-red-500/20 bg-red-500/10 text-red-400',
  High: 'border-orange-500/20 bg-orange-500/10 text-orange-400',
  Medium: 'border-amber-500/20 bg-amber-500/10 text-amber-400',
  Low: 'border-cyan-500/20 bg-cyan-500/10 text-cyan-400',
}

const statusStyles = {
  Open: 'border-red-500/20 bg-red-500/10 text-red-400',
  Investigating: 'border-amber-500/20 bg-amber-500/10 text-amber-400',
  Resolved: 'border-emerald-500/20 bg-emerald-500/10 text-emerald-400',
  Closed: 'border-slate-500/20 bg-slate-500/10 text-slate-400',
}

const inputClass =
  'w-full rounded-lg border border-slate-700 bg-[#0B1220] px-3 py-2.5 text-sm text-slate-200 outline-none transition focus:border-orange-400'

function MetricCard({ label, value, description, icon: Icon, color }) {
  return (
    <div className="rounded-xl border border-slate-800 bg-[#131E2D] p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-slate-400">{label}</p>
          <p className="mt-3 text-3xl font-semibold text-white">{value}</p>
          <p className="mt-2 text-xs text-slate-500">{description}</p>
        </div>

        <div className={`rounded-lg bg-slate-800 p-3 ${color}`}>
          <Icon size={20} />
        </div>
      </div>
    </div>
  )
}

function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-700 bg-[#131E2D] shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
          <h2 className="text-lg font-semibold text-white">{title}</h2>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white"
            aria-label="Close modal"
          >
            <X size={19} />
          </button>
        </div>

        <div className="p-6">{children}</div>
      </div>
    </div>
  )
}

function IncidentCenter() {
  const [incidents, setIncidents] = useState(initialIncidents)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [severityFilter, setSeverityFilter] = useState('All')
  const [selectedIncident, setSelectedIncident] = useState(null)
  const [showCreateModal, setShowCreateModal] = useState(false)

  const [form, setForm] = useState({
    title: '',
    building: '',
    severity: 'Medium',
    category: 'Operational',
    description: '',
  })

  const metrics = useMemo(() => {
    return {
      total: incidents.length,
      open: incidents.filter((item) => item.status === 'Open').length,
      investigating: incidents.filter(
        (item) => item.status === 'Investigating',
      ).length,
      resolved: incidents.filter(
        (item) => item.status === 'Resolved' || item.status === 'Closed',
      ).length,
    }
  }, [incidents])

  const filteredIncidents = useMemo(() => {
    return incidents.filter((incident) => {
      const searchText = search.toLowerCase()

      const matchesSearch =
        incident.id.toLowerCase().includes(searchText) ||
        incident.title.toLowerCase().includes(searchText) ||
        incident.building.toLowerCase().includes(searchText)

      const matchesStatus =
        statusFilter === 'All' || incident.status === statusFilter

      const matchesSeverity =
        severityFilter === 'All' || incident.severity === severityFilter

      return matchesSearch && matchesStatus && matchesSeverity
    })
  }, [incidents, search, statusFilter, severityFilter])

  function updateForm(field, value) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }))
  }

  function createIncident(event) {
    event.preventDefault()

    const newIncident = {
      id: `INC-2026-${String(incidents.length + 1).padStart(3, '0')}`,
      title: form.title.trim(),
      building: form.building.trim(),
      severity: form.severity,
      status: 'Open',
      category: form.category,
      reportedBy: 'Operations Team',
      date: new Date().toISOString().slice(0, 10),
      description: form.description.trim(),
    }

    setIncidents((current) => [newIncident, ...current])
    setForm({
      title: '',
      building: '',
      severity: 'Medium',
      category: 'Operational',
      description: '',
    })
    setShowCreateModal(false)
  }

  function updateIncidentStatus(id, status) {
    setIncidents((current) =>
      current.map((incident) =>
        incident.id === id ? { ...incident, status } : incident,
      ),
    )

    setSelectedIncident((current) =>
      current && current.id === id ? { ...current, status } : current,
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-orange-400">
            <ShieldAlert size={15} />
            Operations Control
          </div>

          <h1 className="mt-2 text-2xl font-semibold text-white">
            Incident Center
          </h1>

          <p className="mt-1 text-sm text-slate-400">
            Monitor, investigate, and manage operational incidents.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreateModal(true)}
          className="flex items-center justify-center gap-2 rounded-lg bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-400"
        >
          <Plus size={17} />
          Report Incident
        </button>
      </div>

      <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 px-4 py-3 text-xs text-amber-300">
        Demo environment: incident records and status updates are stored only
        in local page state. Backend persistence is not connected.
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Total Incidents"
          value={metrics.total}
          description="All recorded incidents"
          icon={Activity}
          color="text-cyan-400"
        />

        <MetricCard
          label="Open Incidents"
          value={metrics.open}
          description="Awaiting investigation"
          icon={AlertTriangle}
          color="text-red-400"
        />

        <MetricCard
          label="Investigating"
          value={metrics.investigating}
          description="Currently being reviewed"
          icon={ShieldAlert}
          color="text-amber-400"
        />

        <MetricCard
          label="Resolved"
          value={metrics.resolved}
          description="Resolved or closed incidents"
          icon={CheckCircle2}
          color="text-emerald-400"
        />
      </div>

      <div className="rounded-xl border border-slate-800 bg-[#131E2D]">
        <div className="flex flex-col gap-4 border-b border-slate-800 p-5 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <h2 className="font-semibold text-white">Incident Register</h2>
            <p className="mt-1 text-xs text-slate-500">
              Search and filter recorded incidents.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
              />

              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search incidents..."
                className={`${inputClass} pl-9 sm:w-56`}
              />
            </div>

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className={inputClass}
            >
              <option value="All">All statuses</option>
              <option value="Open">Open</option>
              <option value="Investigating">Investigating</option>
              <option value="Resolved">Resolved</option>
              <option value="Closed">Closed</option>
            </select>

            <select
              value={severityFilter}
              onChange={(event) => setSeverityFilter(event.target.value)}
              className={inputClass}
            >
              <option value="All">All severities</option>
              <option value="Critical">Critical</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="bg-[#0F1927] text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-4 font-medium">Incident</th>
                <th className="px-5 py-4 font-medium">Building</th>
                <th className="px-5 py-4 font-medium">Severity</th>
                <th className="px-5 py-4 font-medium">Status</th>
                <th className="px-5 py-4 font-medium">Reported</th>
                <th className="px-5 py-4 text-right font-medium">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-800">
              {filteredIncidents.map((incident) => (
                <tr
                  key={incident.id}
                  className="transition hover:bg-slate-800/30"
                >
                  <td className="px-5 py-4">
                    <p className="font-medium text-white">
                      {incident.title}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {incident.id}
                    </p>
                  </td>

                  <td className="px-5 py-4 text-slate-300">
                    {incident.building}
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full border px-2.5 py-1 text-xs font-medium ${
                        severityStyles[incident.severity]
                      }`}
                    >
                      {incident.severity}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full border px-2.5 py-1 text-xs font-medium ${
                        statusStyles[incident.status]
                      }`}
                    >
                      {incident.status}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-slate-400">
                    {incident.date}
                  </td>

                  <td className="px-5 py-4 text-right">
                    <button
                      type="button"
                      onClick={() => setSelectedIncident(incident)}
                      className="text-sm font-medium text-cyan-400 transition hover:text-cyan-300"
                    >
                      View details
                    </button>
                  </td>
                </tr>
              ))}

              {filteredIncidents.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-12 text-center text-sm text-slate-500"
                  >
                    No incidents match your search or filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-slate-800 px-5 py-3 text-xs text-slate-500">
          Showing {filteredIncidents.length} of {incidents.length} incidents
        </div>
      </div>

      {showCreateModal && (
        <Modal
          title="Report New Incident"
          onClose={() => setShowCreateModal(false)}
        >
          <form onSubmit={createIncident} className="space-y-4">
            <div>
              <label className="mb-2 block text-sm text-slate-300">
                Incident title
              </label>
              <input
                required
                value={form.title}
                onChange={(event) => updateForm('title', event.target.value)}
                placeholder="Enter incident title"
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-slate-300">
                Building
              </label>
              <input
                required
                value={form.building}
                onChange={(event) => updateForm('building', event.target.value)}
                placeholder="Enter building name"
                className={inputClass}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  Severity
                </label>
                <select
                  value={form.severity}
                  onChange={(event) =>
                    updateForm('severity', event.target.value)
                  }
                  className={inputClass}
                >
                  <option>Critical</option>
                  <option>High</option>
                  <option>Medium</option>
                  <option>Low</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  Category
                </label>
                <select
                  value={form.category}
                  onChange={(event) =>
                    updateForm('category', event.target.value)
                  }
                  className={inputClass}
                >
                  <option>Operational</option>
                  <option>Temperature Alert</option>
                  <option>Scheduling</option>
                  <option>Resource Conflict</option>
                  <option>Equipment Failure</option>
                  <option>Safety</option>
                </select>
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm text-slate-300">
                Description
              </label>
              <textarea
                rows={4}
                value={form.description}
                onChange={(event) =>
                  updateForm('description', event.target.value)
                }
                placeholder="Describe the incident..."
                className={inputClass}
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="rounded-lg border border-slate-700 px-4 py-2.5 text-sm text-slate-300 transition hover:bg-slate-800"
              >
                Cancel
              </button>

              <button
                type="submit"
                className="rounded-lg bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-400"
              >
                Create Incident
              </button>
            </div>
          </form>
        </Modal>
      )}

      {selectedIncident && (
        <Modal
          title="Incident Details"
          onClose={() => setSelectedIncident(null)}
        >
          <div className="space-y-5">
            <div>
              <p className="text-xs text-slate-500">
                {selectedIncident.id}
              </p>
              <h3 className="mt-1 text-xl font-semibold text-white">
                {selectedIncident.title}
              </h3>
              <p className="mt-2 text-sm text-slate-400">
                {selectedIncident.description || 'No description provided.'}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-lg bg-[#0B1220] p-3">
                <p className="text-xs text-slate-500">Building</p>
                <p className="mt-1 text-sm text-white">
                  {selectedIncident.building}
                </p>
              </div>

              <div className="rounded-lg bg-[#0B1220] p-3">
                <p className="text-xs text-slate-500">Category</p>
                <p className="mt-1 text-sm text-white">
                  {selectedIncident.category}
                </p>
              </div>

              <div className="rounded-lg bg-[#0B1220] p-3">
                <p className="text-xs text-slate-500">Severity</p>
                <p className="mt-1 text-sm text-white">
                  {selectedIncident.severity}
                </p>
              </div>

              <div className="rounded-lg bg-[#0B1220] p-3">
                <p className="text-xs text-slate-500">Reported by</p>
                <p className="mt-1 text-sm text-white">
                  {selectedIncident.reportedBy}
                </p>
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm text-slate-300">
                Update incident status
              </label>
              <select
                value={selectedIncident.status}
                onChange={(event) =>
                  updateIncidentStatus(
                    selectedIncident.id,
                    event.target.value,
                  )
                }
                className={inputClass}
              >
                <option>Open</option>
                <option>Investigating</option>
                <option>Resolved</option>
                <option>Closed</option>
              </select>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedIncident(null)}
                className="rounded-lg bg-slate-700 px-4 py-2.5 text-sm text-white transition hover:bg-slate-600"
              >
                Done
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}

export default IncidentCenter
