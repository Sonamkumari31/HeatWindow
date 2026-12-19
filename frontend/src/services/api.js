
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'

async function postRequest(path, body, errorMessage) {
  let response

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    })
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

export async function getScenario() {
  let response

  try {
    response = await fetch(`${API_BASE_URL}/api/scenario`)
  } catch {
    throw new Error(
      'Cannot connect to the HeatWindow backend. Check that the backend is running on port 8000.',
    )
  }

  if (!response.ok) {
    throw new Error(
      `Backend request failed: ${response.status} ${response.statusText}`,
    )
  }

  return response.json()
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
