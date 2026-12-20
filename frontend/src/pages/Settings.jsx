
import { useState } from 'react'
import {
  Settings as SettingsIcon,
  SlidersHorizontal,
  Bell,
  Users,
  ShieldCheck,
  Save,
  RotateCcw,
  Info,
  CheckCircle2,
} from 'lucide-react'

const initialSettings = {
  platformName: 'HeatWindow',
  institution: 'NIT Meghalaya',
  timezone: 'Asia/Kolkata',
  temperatureUnit: 'Celsius',
  criticalTemperature: 35,
  warningTemperature: 32,
  defaultDuration: 4,
  planningHorizon: 7,
  workingStart: '09:00',
  workingEnd: '17:00',
  maxCrewHours: 8,
  emailNotifications: true,
  criticalAlerts: true,
  scheduleUpdates: true,
  incidentNotifications: true,
  automaticReallocation: false,
  requireApproval: true,
}

const panel = 'rounded-xl border border-white/[0.07] bg-[#131E2D] p-5'

function SectionTitle({ icon: Icon, title, description }) {
  return (
    <div className="mb-5 flex items-start gap-3">
      <div className="rounded-lg bg-[#35C5D8]/10 p-2 text-[#35C5D8]">
        <Icon size={19} />
      </div>
      <div>
        <h2 className="font-semibold text-white">{title}</h2>
        <p className="mt-1 text-xs text-slate-500">{description}</p>
      </div>
    </div>
  )
}

function Field({ label, description, children }) {
  return (
    <div className="flex flex-col justify-between gap-3 border-b border-white/[0.06] py-4 last:border-0 sm:flex-row sm:items-center">
      <div>
        <p className="text-sm font-medium text-slate-200">{label}</p>
        {description && <p className="mt-1 text-xs text-slate-500">{description}</p>}
      </div>
      <div className="w-full sm:w-56">{children}</div>
    </div>
  )
}

function Toggle({ label, description, checked, onChange }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-white/[0.06] py-4 last:border-0">
      <div>
        <p className="text-sm font-medium text-slate-200">{label}</p>
        {description && <p className="mt-1 text-xs text-slate-500">{description}</p>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${checked ? 'bg-[#35C5D8]' : 'bg-slate-600'}`}
      >
        <span
          className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${checked ? 'left-6' : 'left-1'}`}
        />
      </button>
    </div>
  )
}

function SettingsInput({ value, onChange, type = 'text', min, max }) {
  return (
    <input
      type={type}
      value={value}
      min={min}
      max={max}
      onChange={(event) => onChange(type === 'number' ? Number(event.target.value) : event.target.value)}
      className="w-full rounded-lg border border-white/10 bg-[#0B1220] px-3 py-2.5 text-sm text-white outline-none focus:border-[#35C5D8]"
    />
  )
}

function SettingsSelect({ value, onChange, options }) {
  return (
    <select
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="w-full rounded-lg border border-white/10 bg-[#0B1220] px-3 py-2.5 text-sm text-white outline-none focus:border-[#35C5D8]"
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  )
}

export default function Settings() {
  const [settings, setSettings] = useState(initialSettings)
  const [saved, setSaved] = useState(false)

  const update = (key, value) => {
    setSettings((current) => ({ ...current, [key]: value }))
    setSaved(false)
  }

  const saveSettings = () => {
    setSaved(true)
  }

  const resetSettings = () => {
    setSettings(initialSettings)
    setSaved(false)
  }

  return (
    <div className="space-y-6 p-4 md:p-6">
      <header className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-[#35C5D8]">
            <SettingsIcon size={15} />
            Platform configuration
          </div>
          <h1 className="text-2xl font-semibold text-white md:text-3xl">
            Platform Settings
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Configure operational preferences and platform behaviour.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={resetSettings}
            className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2.5 text-sm text-slate-300 hover:bg-white/[0.05]"
          >
            <RotateCcw size={15} />
            Reset
          </button>
          <button
            type="button"
            onClick={saveSettings}
            className="flex items-center gap-2 rounded-lg bg-[#FF8547] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#f87534]"
          >
            <Save size={16} />
            Save changes
          </button>
        </div>
      </header>

      <div className="rounded-xl border border-amber-500/20 bg-amber-500/[0.06] p-3">
        <div className="flex items-start gap-2 text-xs leading-5 text-amber-300">
          <Info size={15} className="mt-0.5 shrink-0" />
          <span>
            Demonstration settings: changes currently exist only in this page's
            state. They are not persisted to the backend or shared with other users.
          </span>
        </div>
      </div>

      {saved && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-500/20 bg-emerald-500/[0.07] p-3 text-sm text-emerald-400">
          <CheckCircle2 size={17} />
          Settings updated in the current page session.
        </div>
      )}

      <section className={panel}>
        <SectionTitle
          icon={SettingsIcon}
          title="General configuration"
          description="Basic platform identity and regional preferences."
        />

        <Field label="Platform name" description="Name displayed across the platform">
          <SettingsInput
            value={settings.platformName}
            onChange={(value) => update('platformName', value)}
          />
        </Field>

        <Field label="Institution" description="Institution or organization name">
          <SettingsInput
            value={settings.institution}
            onChange={(value) => update('institution', value)}
          />
        </Field>

        <Field label="Timezone" description="Timezone used for operational schedules">
          <SettingsSelect
            value={settings.timezone}
            onChange={(value) => update('timezone', value)}
            options={[
              { value: 'Asia/Kolkata', label: 'India Standard Time (IST)' },
              { value: 'UTC', label: 'UTC' },
              { value: 'Asia/Dubai', label: 'Gulf Standard Time' },
              { value: 'Europe/London', label: 'London' },
            ]}
          />
        </Field>

        <Field label="Temperature unit" description="Unit used for thermal measurements">
          <SettingsSelect
            value={settings.temperatureUnit}
            onChange={(value) => update('temperatureUnit', value)}
            options={[
              { value: 'Celsius', label: 'Celsius (°C)' },
              { value: 'Fahrenheit', label: 'Fahrenheit (°F)' },
            ]}
          />
        </Field>
      </section>

      <section className={panel}>
        <SectionTitle
          icon={SlidersHorizontal}
          title="Operational thresholds"
          description="Illustrative values for thermal monitoring and planning."
        />

        <Field label="Warning temperature" description="Temperature at which a warning is indicated">
          <SettingsInput
            type="number"
            min={0}
            max={100}
            value={settings.warningTemperature}
            onChange={(value) => update('warningTemperature', value)}
          />
        </Field>

        <Field label="Critical temperature" description="Temperature at which a critical alert is indicated">
          <SettingsInput
            type="number"
            min={0}
            max={100}
            value={settings.criticalTemperature}
            onChange={(value) => update('criticalTemperature', value)}
          />
        </Field>

        <Field label="Default intervention duration" description="Default duration in hours">
          <SettingsInput
            type="number"
            min={1}
            max={24}
            value={settings.defaultDuration}
            onChange={(value) => update('defaultDuration', value)}
          />
        </Field>

        <Field label="Planning horizon" description="Number of days considered during planning">
          <SettingsInput
            type="number"
            min={1}
            max={90}
            value={settings.planningHorizon}
            onChange={(value) => update('planningHorizon', value)}
          />
        </Field>
      </section>

      <section className={panel}>
        <SectionTitle
          icon={Users}
          title="Team and scheduling"
          description="Default working hours and resource capacity preferences."
        />

        <Field label="Working day starts">
          <SettingsInput
            type="time"
            value={settings.workingStart}
            onChange={(value) => update('workingStart', value)}
          />
        </Field>

        <Field label="Working day ends">
          <SettingsInput
            type="time"
            value={settings.workingEnd}
            onChange={(value) => update('workingEnd', value)}
          />
        </Field>

        <Field label="Maximum crew hours" description="Maximum scheduled hours per crew per day">
          <SettingsInput
            type="number"
            min={1}
            max={24}
            value={settings.maxCrewHours}
            onChange={(value) => update('maxCrewHours', value)}
          />
        </Field>
      </section>

      <section className={panel}>
        <SectionTitle
          icon={Bell}
          title="Notification preferences"
          description="Choose which operational events should be highlighted."
        />

        <Toggle
          label="Email notifications"
          description="Enable email notifications when a notification service is connected."
          checked={settings.emailNotifications}
          onChange={(value) => update('emailNotifications', value)}
        />

        <Toggle
          label="Critical thermal alerts"
          description="Highlight critical thermal threshold events."
          checked={settings.criticalAlerts}
          onChange={(value) => update('criticalAlerts', value)}
        />

        <Toggle
          label="Schedule updates"
          description="Highlight changes to intervention schedules."
          checked={settings.scheduleUpdates}
          onChange={(value) => update('scheduleUpdates', value)}
        />

        <Toggle
          label="Incident notifications"
          description="Highlight newly reported or updated incidents."
          checked={settings.incidentNotifications}
          onChange={(value) => update('incidentNotifications', value)}
        />
      </section>

      <section className={panel}>
        <SectionTitle
          icon={ShieldCheck}
          title="Automation and approvals"
          description="Demonstration controls for operational decision workflows."
        />

        <Toggle
          label="Automatic reallocation"
          description="Allow the system to propose automatic resource reassignment."
          checked={settings.automaticReallocation}
          onChange={(value) => update('automaticReallocation', value)}
        />

        <Toggle
          label="Require approval"
          description="Require approval before an operational plan is activated."
          checked={settings.requireApproval}
          onChange={(value) => update('requireApproval', value)}
        />
      </section>

      <div className="flex flex-wrap justify-end gap-3">
        <button
          type="button"
          onClick={resetSettings}
          className="flex items-center gap-2 rounded-lg border border-white/10 px-4 py-2.5 text-sm text-slate-300"
        >
          <RotateCcw size={15} />
          Restore defaults
        </button>
        <button
          type="button"
          onClick={saveSettings}
          className="flex items-center gap-2 rounded-lg bg-[#FF8547] px-4 py-2.5 text-sm font-medium text-white"
        >
          <Save size={16} />
          Save settings
        </button>
      </div>

      <p className="text-xs leading-5 text-slate-500">
        These controls are frontend demonstrations. Operational thresholds,
        scheduling policies, notification delivery, permissions, and automation
        require coordinated backend integration before they affect actual operations.
      </p>
    </div>
  )
}
