
import { useEffect, useMemo, useState } from 'react'
import { getScenario, predictThermal } from '../services/api'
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
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

const panel = 'rounded-xl border border-white/[0.07] bg-[#131E2D] p-5'

const chartColors = ['#35C5D8', '#FF8547', '#A78BFA', '#34D399', '#FBBF24', '#F472B6']

function formatTime(timestamp) {
  return new Date(timestamp).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  })
}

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
    Stable: 'bg-emerald-400/10 text-emerald-400',
  }

  return (
    <span className={`rounded-full px-2.5 py-1 text-xs ${styles[status] || 'bg-slate-400/10 text-slate-400'}`}>
      {status}
    </span>
  )
}

function LoadingPanel() {
  return (
    <div className={`${panel} py-12 text-center`}>
      <div className="mx-auto mb-3 h-7 w-7 animate-spin rounded-full border-2 border-[#35C5D8] border-t-transparent" />
      <p className="text-sm text-slate-300">Loading thermal predictions...</p>
      <p className="mt-1 text-xs text-slate-500">
        Connecting to the HeatWindow backend.
      </p>
    </div>
  )
}

export default function ThermalIntelligence() {
  const [thermalData, setThermalData] = useState(null)
  const [selectedBuilding, setSelectedBuilding] = useState('All buildings')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function loadThermalData() {
      try {
        setLoading(true)
        setError('')

        const scenario = await getScenario()
        const result = await predictThermal(scenario)

        if (active) {
          setThermalData(result)
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Unable to load thermal predictions.')
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadThermalData()

    return () => {
      active = false
    }
  }, [])

  const predictions = thermalData?.predictions || []

  const selectedPredictions = selectedBuilding === 'All buildings'
    ? predictions
    : predictions.filter(
      (building) => building.building_id === selectedBuilding,
    )

  const chartData = useMemo(() => {
    if (!selectedPredictions.length) return []

    const referenceForecast = selectedPredictions[0].forecast || []

    return referenceForecast.map((point, index) => {
      const row = {
        time: formatTime(point.timestamp),
      }

      selectedPredictions.forEach((building) => {
        const forecastPoint = building.forecast?.[index]

        if (forecastPoint) {
          row[building.building_id] = forecastPoint.indoor_temp_c
        }
      })

      return row
    })
  }, [selectedPredictions])

  const belowSafeCount = predictions.filter((building) => {
    const minimumTemperature = Math.min(
      ...(building.forecast || []).map((point) => point.indoor_temp_c),
      building.initial_temp_c,
    )

    return minimumTemperature < building.min_safe_temp_c
  }).length

  const totalForecastPoints = predictions.reduce(
    (total, building) => total + (building.forecast?.length || 0),
    0,
  )

  const selectedBuildingData = predictions.find(
    (building) => building.building_id === selectedBuilding,
  )

  const forecastHorizon = thermalData?.horizon_hours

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
            Review scenario temperatures, building conditions and model-generated forecasts.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-lg border border-[#35C5D8]/20 bg-[#35C5D8]/[0.07] px-3 py-2 text-xs text-[#35C5D8]">
          <Info size={14} />
          Backend connected
        </div>
      </header>

      {loading && <LoadingPanel />}

      {!loading && error && (
        <section className="rounded-xl border border-red-400/20 bg-red-400/[0.05] p-5">
          <div className="flex items-start gap-3">
            <AlertTriangle size={19} className="mt-0.5 shrink-0 text-red-400" />
            <div>
              <h3 className="text-sm font-medium text-white">
                Thermal prediction unavailable
              </h3>
              <p className="mt-1 text-sm text-slate-400">{error}</p>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="mt-3 rounded-lg bg-[#35C5D8]/10 px-4 py-2 text-xs font-medium text-[#35C5D8] hover:bg-[#35C5D8]/20"
              >
                Retry
              </button>
            </div>
          </div>
        </section>
      )}

      {!loading && !error && thermalData && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <MetricCard
              title="Scenario starting temperature"
              value={predictions.length
                ? `${predictions[0].initial_temp_c.toFixed(1)}°C`
                : 'N/A'}
              subtitle="First building in the scenario"
              icon={Thermometer}
              tone="orange"
            />

            <MetricCard
              title="Buildings analysed"
              value={predictions.length.toString().padStart(2, '0')}
              subtitle="Backend thermal predictions"
              icon={Building2}
            />

            <MetricCard
              title="Below-safe forecasts"
              value={belowSafeCount.toString().padStart(2, '0')}
              subtitle="Buildings crossing minimum safe temperature"
              icon={AlertTriangle}
              tone="orange"
            />

            <MetricCard
              title="Forecast horizon"
              value={forecastHorizon != null
                ? `${forecastHorizon.toFixed(1)} hrs`
                : 'N/A'}
              subtitle={`${totalForecastPoints} forecast data points`}
              icon={Clock3}
            />
          </div>

          <section className="rounded-xl border border-amber-400/20 bg-amber-400/[0.05] p-4">
            <div className="flex items-start gap-3">
              <Info size={18} className="mt-0.5 shrink-0 text-amber-400" />
              <div>
                <h3 className="text-sm font-medium text-white">
                  Data interpretation
                </h3>
                <p className="mt-1 text-xs leading-5 text-slate-400">
                  Scenario starting temperatures are supplied by the backend.
                  Forecast temperatures are generated by the thermal prediction
                  model. Live sensor measurements are not currently available
                  through this integration, so forecasts must not be interpreted
                  as observed readings.
                </p>
                <p className="mt-2 text-xs text-slate-500">
                  Scenario: {thermalData.scenario_id} · Version: {thermalData.scenario_version} · Model: {thermalData.model}
                </p>
              </div>
            </div>
          </section>

          <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
            <section className={panel}>
              <SectionHeading
                title="Live observed temperature"
                subtitle="Sensor readings are not yet connected"
                tag="SENSORS"
              />

              <div className="flex h-64 flex-col items-center justify-center text-center">
                <Thermometer size={34} className="mb-3 text-slate-600" />
                <p className="text-sm font-medium text-slate-300">
                  No live sensor data available
                </p>
                <p className="mt-2 max-w-xs text-xs leading-5 text-slate-500">
                  This chart will display measured indoor temperatures when
                  the sensor integration becomes available.
                </p>
              </div>
            </section>

            <section className={panel}>
              <SectionHeading
                title="Predicted temperature profile"
                subtitle="Backend-generated indoor temperature forecasts"
                tag="PREDICTED"
              />

              <div className="mb-3 flex flex-wrap gap-2">
                {selectedPredictions.map((building, index) => (
                  <span
                    key={building.building_id}
                    className="flex items-center gap-1.5 text-xs text-slate-400"
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{
                        backgroundColor: chartColors[index % chartColors.length],
                      }}
                    />
                    {building.name}
                  </span>
                ))}
              </div>

              <div className="h-64 w-full">
                {chartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData}>
                      <CartesianGrid
                        stroke="#263548"
                        strokeDasharray="3 3"
                        vertical={false}
                      />
                      <XAxis dataKey="time" stroke="#64748b" />
                      <YAxis stroke="#64748b" unit="°C" />
                      <Tooltip
                        contentStyle={{
                          background: '#0B1220',
                          border: '1px solid #334155',
                          borderRadius: 8,
                        }}
                      />

                      {selectedPredictions.map((building, index) => (
                        <Line
                          key={building.building_id}
                          type="monotone"
                          dataKey={building.building_id}
                          name={building.name}
                          stroke={chartColors[index % chartColors.length]}
                          strokeWidth={2}
                          dot={false}
                          activeDot={{ r: 4 }}
                        />
                      ))}
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex h-full items-center justify-center text-sm text-slate-500">
                    No forecast points available.
                  </div>
                )}
              </div>
            </section>
          </div>

          <section className={panel}>
            <SectionHeading
              title="Building thermal status"
              subtitle="Scenario starting temperatures and model forecast results"
              tag="BACKEND DATA"
            />

            <select
              value={selectedBuilding}
              onChange={(event) => setSelectedBuilding(event.target.value)}
              className="mb-4 rounded-lg border border-white/10 bg-[#0B1220] px-3 py-2 text-sm text-slate-300 outline-none"
            >
              <option value="All buildings">All buildings</option>
              {predictions.map((building) => (
                <option
                  key={building.building_id}
                  value={building.building_id}
                >
                  {building.name}
                </option>
              ))}
            </select>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left text-sm">
                <thead>
                  <tr className="border-b border-white/[0.08] text-xs uppercase text-slate-500">
                    <th className="px-3 py-3">Building</th>
                    <th className="px-3 py-3">Starting temperature</th>
                    <th className="px-3 py-3">Forecast final</th>
                    <th className="px-3 py-3">Heating demand</th>
                    <th className="px-3 py-3">Forecast status</th>
                  </tr>
                </thead>

                <tbody>
                  {selectedPredictions.map((building) => {
                    const minimumTemperature = Math.min(
                      ...(building.forecast || []).map(
                        (point) => point.indoor_temp_c,
                      ),
                      building.initial_temp_c,
                    )

                    const elevated = minimumTemperature < building.min_safe_temp_c

                    return (
                      <tr
                        key={building.building_id}
                        className="border-b border-white/[0.05] last:border-0"
                      >
                        <td className="px-3 py-4 font-medium text-white">
                          {building.name}
                        </td>
                        <td className="px-3 py-4 text-slate-300">
                          {building.initial_temp_c.toFixed(1)}°C
                        </td>
                        <td className="px-3 py-4 font-semibold text-[#35C5D8]">
                          {building.final_temp_c.toFixed(1)}°C
                        </td>
                        <td className="px-3 py-4 text-slate-300">
                          {building.heating_demand_kw.toFixed(2)} kW
                        </td>
                        <td className="px-3 py-4">
                          <StatusBadge
                            status={elevated ? 'Elevated' : 'Stable'}
                          />
                        </td>
                      </tr>
                    )
                  })}

                  {selectedPredictions.length === 0 && (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-3 py-8 text-center text-slate-500"
                      >
                        No building predictions available.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
            <section className={panel}>
              <SectionHeading
                title="Observed thermal improvement"
                subtitle="Measured intervention results"
                tag="SENSORS"
              />

              <div className="flex min-h-40 flex-col items-center justify-center text-center">
                <Info size={27} className="mb-3 text-slate-600" />
                <p className="text-sm text-slate-300">
                  Observed improvement data unavailable
                </p>
                <p className="mt-2 text-xs leading-5 text-slate-500">
                  Before-and-after sensor measurements are required to calculate
                  actual intervention performance.
                </p>
              </div>
            </section>

            <section className={panel}>
              <SectionHeading
                title="Predicted thermal change"
                subtitle="Difference between scenario starting and forecast final temperatures"
                tag="PREDICTED"
              />

              <div className="space-y-5">
                {selectedPredictions.map((building) => {
                  const difference =
                    building.final_temp_c - building.initial_temp_c

                  const magnitude = Math.abs(difference)

                  return (
                    <div key={building.building_id}>
                      <div className="mb-2 flex justify-between gap-2 text-sm">
                        <span className="text-slate-300">
                          {building.name}
                        </span>

                        <span className="text-[#35C5D8]">
                          {difference < 0 ? (
                            <TrendingDown size={14} className="mr-1 inline" />
                          ) : difference > 0 ? (
                            <TrendingUp size={14} className="mr-1 inline" />
                          ) : null}
                          {difference > 0 ? '+' : ''}
                          {difference.toFixed(1)}°C
                        </span>
                      </div>

                      <p className="text-xs text-slate-500">
                        Start: {building.initial_temp_c.toFixed(1)}°C
                        {' · '}
                        Forecast: {building.final_temp_c.toFixed(1)}°C
                      </p>

                      <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/[0.07]">
                        <div
                          className="h-full rounded-full bg-[#35C5D8]"
                          style={{
                            width: `${Math.min(magnitude / 10 * 100, 100)}%`,
                          }}
                        />
                      </div>
                    </div>
                  )
                })}

                {selectedPredictions.length === 0 && (
                  <p className="py-8 text-center text-sm text-slate-500">
                    No forecast data available.
                  </p>
                )}
              </div>
            </section>
          </div>

          {selectedBuildingData && (
            <section className={panel}>
              <SectionHeading
                title="Selected building details"
                subtitle={selectedBuildingData.name}
                tag="BUILDING"
              />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <p className="text-xs text-slate-500">Minimum safe temperature</p>
                  <p className="mt-2 text-lg font-semibold text-white">
                    {selectedBuildingData.min_safe_temp_c.toFixed(1)}°C
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">Allocated heating power</p>
                  <p className="mt-2 text-lg font-semibold text-white">
                    {selectedBuildingData.heating_power_kw.toFixed(2)} kW
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">Calculated heating demand</p>
                  <p className="mt-2 text-lg font-semibold text-white">
                    {selectedBuildingData.heating_demand_kw.toFixed(2)} kW
                  </p>
                </div>
              </div>
            </section>
          )}

          <p className="text-xs leading-5 text-slate-500">
            Data is retrieved from the HeatWindow scenario and thermal prediction
            APIs. Forecasts are model-generated estimates, not live measurements.
            Actual intervention improvements require measured before-and-after data.
          </p>
        </>
      )}
    </div>
  )
}
