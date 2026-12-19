const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'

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
export async function predictThermal(scenario, heatingAllocations = {}) {
  let response

  try {
    response = await fetch(`${API_BASE_URL}/api/thermal/predict`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        scenario,
        heating_allocations_kw: heatingAllocations,
      }),
    })
  } catch {
    throw new Error('Cannot connect to the thermal prediction API.')
  }

  if (!response.ok) {
    const error = await response.json().catch(() => ({}))
    throw new Error(error.detail || `Thermal API failed: ${response.status}`)
  }

  return response.json()
}
export async function calculateRisk(scenario, heatingAllocations = {}) {
  let response

  try {
    response = await fetch(`${API_BASE_URL}/api/risk/calculate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        scenario,
        heating_allocations_kw: heatingAllocations,
      }),
    })
  } catch {
    throw new Error('Cannot connect to the risk assessment API.')
  }

  if (!response.ok) {
    const error = await response.json().catch(() => ({}))
    throw new Error(error.detail || `Risk API failed: ${response.status}`)
  }

  return response.json()
}
export async function optimizeAllocation(scenario) {
  let response

  try {
    response = await fetch(`${API_BASE_URL}/api/optimization/optimize`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ scenario }),
    })
  } catch {
    throw new Error('Cannot connect to the optimization API.')
  }

  if (!response.ok) {
    const error = await response.json().catch(() => ({}))
    throw new Error(error.detail || `Optimization API failed: ${response.status}`)
  }

  return response.json()
}
