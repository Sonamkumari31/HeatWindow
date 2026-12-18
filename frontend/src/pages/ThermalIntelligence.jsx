
import { useState } from 'react'
import {
  Info,
  Thermometer,
  Building2,
  AlertTriangle,
  Clock3,
  TrendingDown,
  TrendingUp,
} from 'lucide-react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

const observedTemperature = [
  { time: '08:00', temperature: 29.2 },
  { time: '09:00', temperature: 30.1 },
  { time: '10:00', temperature: 31.4 },
  { time: '11:00', temperature: 33.2 },
  { time: '12:00', temperature: 34.6 },
  { time: '13:00', temperature: 35.1 },
  { time: '14:00', temperature: 34.7 },
  { time: '15:00', temperature: 33.8 },
  { time: '16:00', temperature: 32.4 },
]

const predictedTemperature = [
  { time: '17:00', temperature: 31.8 },
  { time: '18:00', temperature: 30.6 },
  { time: '19:00', temperature: 29.7 },
  { time: '20:00', temperature: 28.9 },
  { time: '21:00', temperature: 28.2 },
  { time: '22:00', temperature: 27.8 },
  { time: '23:00', temperature: 27.3 },
  { time: '00:00', temperature: 26.9 },
]

const buildings = [
  { name: 'North Residential Block', temperature: 35.1, condition: 'High', status: 'Elevated' },
  { name: 'Engineering Building', temperature: 34.7, condition: 'High', status: 'Elevated' },
  { name: 'Central Library', temperature: 31.8, condition: 'Moderate', status: 'Monitoring' },
  { name: 'Administrative Block', temperature: 29.6, condition: 'Normal', status: 'Stable' },
]

const observedImprovement = [
  { building: 'North Block', before: 34.8, after: 31.2 },
  { building: 'Engineering', before: 35.2, after: 32.9 },
  { building: 'Central Library', before: 33.9, after: 31.8 },
  { building: 'Admin Block', before: 34.1, after: 32.5 },
]

const predictedImprovement = [
  { building: 'North Block', current: 34.8, predicted: 29.8 },
  { building: 'Engineering', current: 35.2, predicted: 30.7 },
  { building: 'Central Library', current: 33.9, predicted: 29.9 },
  { building: 'Admin Block', current: 34.1, predicted: 30.5 },
]

const panel = 'rounded-xl border border-white/[0.07] bg-[#131E2D] p-5'

function MetricCard({ title, value, subtitle, icon: Icon, tone = 'cyan' }) {
  const toneClass = tone === 'orange'
    ? 'bg-orange-400/10 text-orange-400'
    : 'bg-[#35C5D8]/10 text-[#35C5D8]'

  return (
    <div className={panel}>
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">{title}</p>
        <div className={`rounded-lg p-2 ${toneClass}`}>
          <Icon size={19} />
        </div>
      </div>
      <p className="mt-4 text-2xl font-semibold text-white">{value}</p>
      <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
    </div>
  )
}

function SectionHeading({ title, subtitle, tag }) {
  return (
    <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
      <div>
        <h2 className="font-semibold text-white">{title}</h2>
        <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
      </div>
      <span className="rounded-full border border-white/10 px-3 py-1 text-xs text-slate-400">
        {tag}
      </span>
    </div>
  )
}

function StatusBadge({ status }) {
  const styles = {
    Elevated: 'bg-orange-400/10 text-orange-400',
    Monitoring: 'bg-amber-400/10 text-amber-400',
    Stable: 'bg-emerald-400/10 text-emerald-400',
  }

  return (
    <span className={`rounded-full px-2.5 py-1 text-xs ${styles[status]}`}>
      {status}
    </span>
  )
}

export default function ThermalIntelligence() {
  const [selectedBuilding, setSelectedBuilding] = useState('All buildings')

  const filteredBuildings = selectedBuilding === 'All buildings'
    ? buildings
    : buildings.filter((building) => building.name === selectedBuilding)

  return (
    <div className="space-y-6 p-4 md:p-6">
      <header className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-[#35C5D8]">
            <Thermometer size={15} />
            Thermal monitoring and intelligence
          </div>
          <h1 className="text-2xl font-semibold text-white md:text-3xl">
            Thermal Intelligence
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Monitor observed thermal conditions and review temperature forecasts.
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-lg border border-amber-500/20 bg-amber-500/[0.07] px-3 py-2 text-xs text-amber-300">
          <Info size={14} />
          Demonstration data
        </div>
      </header>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard title="Observed temperature" value="35.1°C" subtitle="Highest sample reading" icon={Thermometer} tone="orange" />
        <MetricCard title="Buildings monitored" value="04" subtitle="Illustrative building records" icon={Building2} />
        <MetricCard title="Elevated readings" value="02" subtitle="Buildings requiring attention" icon={AlertTriangle} tone="orange" />
        <MetricCard title="Forecast horizon" value="08 hrs" subtitle="Illustrative forecast period" icon={Clock3} />
      </div>

      <section className="rounded-xl border border-orange-400/20 bg-orange-400/[0.05] p-4">
        <div className="flex items-start gap-3">
          <Info size={18} className="mt-0.5 shrink-0 text-orange-400" />
          <div>
            <h3 className="text-sm font-medium text-white">Data interpretation</h3>
            <p className="mt-1 text-xs leading-5 text-slate-400">
              Observed values represent sample recorded readings. Predicted values are
              illustrative forecasts. They are displayed separately and must not be
              treated as interchangeable. Live sensor and prediction integration is pending.
            </p>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <section className={panel}>
          <SectionHeading title="Observed temperature profile" subtitle="Sample recorded readings throughout the day" tag="OBSERVED" />
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={observedTemperature}>
                <defs>
                  <linearGradient id="observedGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#35C5D8" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#35C5D8" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#263548" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="time" stroke="#64748b" />
                <YAxis stroke="#64748b" unit="°" />
                <Tooltip contentStyle={{ background: '#0B1220', border: '1px solid #334155', borderRadius: 8 }} />
                <Area type="monotone" dataKey="temperature" stroke="#35C5D8" strokeWidth={2} fill="url(#observedGradient)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className={panel}>
          <SectionHeading title="Predicted temperature profile" subtitle="Illustrative future temperature forecast" tag="PREDICTED" />
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={predictedTemperature}>
                <CartesianGrid stroke="#263548" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="time" stroke="#64748b" />
                <YAxis stroke="#64748b" unit="°" />
                <Tooltip contentStyle={{ background: '#0B1220', border: '1px solid #334155', borderRadius: 8 }} />
                <Line type="monotone" dataKey="temperature" stroke="#FF8547" strokeWidth={2} strokeDasharray="6 4" dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      <section className={panel}>
        <SectionHeading title="Building thermal status" subtitle="Illustrative latest observed readings by building" tag="OBSERVED" />

        <select
          value={selectedBuilding}
          onChange={(event) => setSelectedBuilding(event.target.value)}
          className="mb-4 rounded-lg border border-white/10 bg-[#0B1220] px-3 py-2 text-sm text-slate-300 outline-none"
        >
          <option value="All buildings">All buildings</option>
          {buildings.map((building) => (
            <option key={building.name} value={building.name}>{building.name}</option>
          ))}
        </select>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead>
              <tr className="border-b border-white/[0.08] text-xs uppercase text-slate-500">
                <th className="px-3 py-3">Building</th>
                <th className="px-3 py-3">Observed temperature</th>
                <th className="px-3 py-3">Condition</th>
                <th className="px-3 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredBuildings.map((building) => (
                <tr key={building.name} className="border-b border-white/[0.05] last:border-0">
                  <td className="px-3 py-4 font-medium text-white">{building.name}</td>
                  <td className="px-3 py-4 font-semibold text-[#35C5D8]">{building.temperature}°C</td>
                  <td className="px-3 py-4 text-slate-300">{building.condition}</td>
                  <td className="px-3 py-4"><StatusBadge status={building.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <section className={panel}>
          <SectionHeading title="Observed thermal improvement" subtitle="Illustrative measured before-and-after readings" tag="OBSERVED" />
          <div className="space-y-5">
            {observedImprovement.map((item) => {
              const difference = item.before - item.after
              return (
                <div key={item.building}>
                  <div className="mb-2 flex justify-between gap-2 text-sm">
                    <span className="text-slate-300">{item.building}</span>
                    <span className="text-emerald-400"><TrendingDown size={14} className="mr-1 inline" />{difference.toFixed(1)}°C</span>
                  </div>
                  <p className="text-xs text-slate-500">Before: {item.before}°C · After: {item.after}°C</p>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/[0.07]">
                    <div className="h-full rounded-full bg-emerald-400" style={{ width: `${Math.min(difference / 6 * 100, 100)}%` }} />
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        <section className={panel}>
          <SectionHeading title="Predicted thermal improvement" subtitle="Illustrative estimated intervention impact" tag="PREDICTED" />
          <div className="space-y-5">
            {predictedImprovement.map((item) => {
              const difference = item.current - item.predicted
              return (
                <div key={item.building}>
                  <div className="mb-2 flex justify-between gap-2 text-sm">
                    <span className="text-slate-300">{item.building}</span>
                    <span className="text-[#35C5D8]"><TrendingUp size={14} className="mr-1 inline" />{difference.toFixed(1)}°C estimated</span>
                  </div>
                  <p className="text-xs text-slate-500">Current: {item.current}°C · Forecast: {item.predicted}°C</p>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/[0.07]">
                    <div className="h-full rounded-full bg-[#35C5D8]" style={{ width: `${Math.min(difference / 6 * 100, 100)}%` }} />
                  </div>
                </div>
              )
            })}
          </div>
        </section>
      </div>

      <p className="text-xs leading-5 text-slate-500">
        All temperatures, building records, and improvement values are illustrative
        demonstration data. They are not live sensor measurements or validated model
        predictions. Thermal modelling and prediction APIs remain under integration.
      </p>
    </div>
  )
}
