
import { useEffect, useMemo, useState } from 'react'
import {
  AlertTriangle,
  Activity,
  CheckCircle2,
  Plus,
  Search,
  ShieldAlert,
  X,
  RefreshCw,
} from 'lucide-react'

import {
  getScenario,
  getIncidents,
  createIncident as createIncidentApi,
  updateIncidentStatus as updateIncidentStatusApi,
} from '../services/api'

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

const emptyForm = {
  title: '',
  building_id: '',
  severity: 'Medium',
  category: 'Operational',
  description: '',
}

function toFrontendIncident(incident) {
  return {
    id: incident.id,
    title: incident.title,
    building: incident.building,
    buildingId: incident.building_id,
    severity: incident.severity,
    status: incident.status,
    category: incident.category,
    reportedBy: incident.reported_by,
    date: incident.date,
    description: incident.description || '',
  }
}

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
  const [incidents, setIncidents] = useState([])
  const [buildings, setBuildings] = useState([])

  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [saving, setSaving] = useState(false)
  const [statusUpdating, setStatusUpdating] = useState(false)
  const [actionError, setActionError] = useState('')

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [severityFilter, setSeverityFilter] = useState('All')
  const [selectedIncident, setSelectedIncident] = useState(null)
  const [showCreateModal, setShowCreateModal] = useState(false)

  const [form, setForm] = useState(emptyForm)

  async function loadData() {
    setLoading(true)
    setLoadError('')

    try {
      const [incidentData, scenario] = await Promise.all([
        getIncidents(),
        getScenario(),
      ])

      setIncidents(incidentData.map(toFrontendIncident))
      setBuildings(scenario.buildings || [])
    } catch (error) {
      setLoadError(error.message || 'Unable to load incident data.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => { void loadData() }, 0)
    return () => clearTimeout(timer)
  }, [])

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

  async function createIncident(event) {
    event.preventDefault()
    setSaving(true)
    setActionError('')

    try {
      const created = await createIncidentApi({
        title: form.title.trim(),
        building_id: form.building_id,
        severity: form.severity,
        category: form.category,
        description: form.description.trim(),
        reported_by: 'Operations Team',
      })

      const newIncident = toFrontendIncident(created)

      setIncidents((current) => [newIncident, ...current])
      setForm(emptyForm)
      setShowCreateModal(false)
    } catch (error) {
      setActionError(error.message || 'Unable to create incident.')
    } finally {
      setSaving(false)
    }
  }

  async function updateIncidentStatus(id, status) {
    setStatusUpdating(true)
    setActionError('')

    try {
      const updated = await updateIncidentStatusApi(id, status)
      const updatedIncident = toFrontendIncident(updated)

      setIncidents((current) =>
        current.map((incident) =>
          incident.id === id ? updatedIncident : incident,
        ),
      )

      setSelectedIncident(updatedIncident)
    } catch (error) {
      setActionError(error.message || 'Unable to update incident status.')
    } finally {
      setStatusUpdating(false)
    }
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

        <div className="flex gap-2">
          <button
            type="button"
            onClick={loadData}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-lg border border-slate-700 px-4 py-2.5 text-sm text-slate-300 transition hover:bg-slate-800 disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>

          <button
            type="button"
            onClick={() => {
              setActionError('')
              setShowCreateModal(true)
            }}
            disabled={loading || buildings.length === 0}
            className="flex items-center justify-center gap-2 rounded-lg bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus size={17} />
            Report Incident
          </button>
        </div>
      </div>

      {loadError && (
        <div className="flex flex-col gap-3 rounded-lg border border-red-500/20 bg-red-500/5 px-4 py-3 text-sm text-red-300 sm:flex-row sm:items-center sm:justify-between">
          <p>{loadError}</p>
          <button
            type="button"
            onClick={loadData}
            className="font-medium text-red-200 hover:text-white"
          >
            Retry
          </button>
        </div>
      )}

      {actionError && (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-red-500/20 bg-red-500/5 px-4 py-3 text-sm text-red-300">
          <p>{actionError}</p>
          <button
            type="button"
            onClick={() => setActionError('')}
            className="text-red-200 hover:text-white"
            aria-label="Dismiss error"
          >
            <X size={16} />
          </button>
        </div>
      )}

      <div className="rounded-lg border border-cyan-500/20 bg-cyan-500/5 px-4 py-3 text-xs text-cyan-300">
        Incident records and status updates are connected to the HeatWindow backend.
        Records are stored in the configured incident data file.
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
              {loading ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-12 text-center text-sm text-slate-400"
                  >
                    Loading incidents...
                  </td>
                </tr>
              ) : (
                <>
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
                          onClick={() => {
                            setActionError('')
                            setSelectedIncident(incident)
                          }}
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
                        {incidents.length === 0
                          ? 'No incidents have been recorded yet.'
                          : 'No incidents match your search or filters.'}
                      </td>
                    </tr>
                  )}
                </>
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
          onClose={() => {
            if (!saving) setShowCreateModal(false)
          }}
        >
          <form onSubmit={createIncident} className="space-y-4">
            <div>
              <label className="mb-2 block text-sm text-slate-300">
                Incident title
              </label>
              <input
                required
                minLength={3}
                maxLength={160}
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
              <select
                required
                value={form.building_id}
                onChange={(event) =>
                  updateForm('building_id', event.target.value)
                }
                className={inputClass}
              >
                <option value="">Select a building</option>
                {buildings.map((building) => (
                  <option
                    key={building.building_id}
                    value={building.building_id}
                  >
                    {building.name}
                  </option>
                ))}
              </select>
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
                maxLength={2000}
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
                disabled={saving}
                onClick={() => setShowCreateModal(false)}
                className="rounded-lg border border-slate-700 px-4 py-2.5 text-sm text-slate-300 transition hover:bg-slate-800 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving || !form.building_id}
                className="rounded-lg bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-400 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? 'Creating...' : 'Create Incident'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {selectedIncident && (
        <Modal
          title="Incident Details"
          onClose={() => {
            if (!statusUpdating) setSelectedIncident(null)
          }}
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
                disabled={statusUpdating}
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

              {statusUpdating && (
                <p className="mt-2 text-xs text-slate-500">
                  Saving status update...
                </p>
              )}
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                disabled={statusUpdating}
                onClick={() => setSelectedIncident(null)}
                className="rounded-lg bg-slate-700 px-4 py-2.5 text-sm text-white transition hover:bg-slate-600 disabled:opacity-50"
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
