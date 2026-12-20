
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'

async function request(path, options, errorMessage) {
  let response

  try {
    response = await fetch(`${API_BASE_URL}${path}`, options)
  } catch {
    throw new Error(errorMessage)
  }

  if (!response.ok) {
    const error = await response.json().catch(() => ({}))
    const detail = error.detail

    let message

    if (typeof detail === 'string') {
      message = detail
    } else if (detail) {
      message = JSON.stringify(detail, null, 2)
    } else {
      message = `${errorMessage} HTTP ${response.status}: ${response.statusText}`
    }

    throw new Error(message)
  }

  return response.json()
}

async function getRequest(path, errorMessage) {
  return request(
    path,
    { method: 'GET' },
    errorMessage,
  )
}

async function postRequest(path, body, errorMessage) {
  return request(
    path,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    },
    errorMessage,
  )
}

async function patchRequest(path, body, errorMessage) {
  return request(
    path,
    {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    },
    errorMessage,
  )
}

export async function getScenario() {
  return getRequest(
    '/api/scenario',
    'Cannot connect to the HeatWindow backend. Check that the backend is running on port 8000.',
  )
}

export async function predictThermal(
  scenario,
  heatingAllocations = {},
) {
  return postRequest(
    '/api/thermal/predict',
    {
      scenario,
      heating_allocations_kw: heatingAllocations,
    },
    'Cannot connect to the thermal prediction API.',
  )
}

export async function calculateRisk(
  scenario,
  heatingAllocations = {},
) {
  return postRequest(
    '/api/risk/calculate',
    {
      scenario,
      heating_allocations_kw: heatingAllocations,
    },
    'Cannot connect to the risk assessment API.',
  )
}

export async function optimizeAllocation(scenario) {
  return postRequest(
    '/api/optimization/optimize',
    { scenario },
    'Cannot connect to the optimization API.',
  )
}

export async function scheduleHeating(scenario) {
  return postRequest(
    '/api/scheduling/schedule',
    { scenario },
    'Cannot connect to the heating scheduling API.',
  )
}

export async function simulateDisruption(scenario, disruptions) {
  return postRequest(
    '/api/disruption/simulate',
    { scenario, disruptions },
    'Cannot connect to the disruption simulation API.',
  )
}

// Incident Center API

export async function getIncidents() {
  return getRequest(
    '/api/incidents',
    'Cannot connect to the incident management API.',
  )
}

export async function createIncident(incident) {
  return postRequest(
    '/api/incidents',
    incident,
    'Cannot create the incident. Check the backend connection.',
  )
}

export async function updateIncidentStatus(incidentId, status) {
  return patchRequest(
    `/api/incidents/${encodeURIComponent(incidentId)}`,
    { status },
    'Cannot update the incident status. Check the backend connection.',
  )
}
