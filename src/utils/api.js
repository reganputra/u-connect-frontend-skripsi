export const API_BASE_URL =
  import.meta.env.VITE_API_URL || (import.meta.env.DEV ? '' : 'http://localhost:8080')

export async function apiFetch(endpoint, options = {}) {
  const token = localStorage.getItem('token')
  const headers = {
    ...options.headers,
    'ngrok-skip-browser-warning': '69420',
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }

  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = headers['Content-Type'] || 'application/json'
  } else {
    // If it's FormData, let the browser set the Content-Type with the boundary
    delete headers['Content-Type']
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  })

  if (response.status === 204) return null

  const data = await response.json().catch(() => ({}))

  if (!response.ok || data.success === false) {
    const error = new Error(data.error || response.statusText || 'API Request Failed')
    error.status = response.status
    error.data = data
    throw error
  }

  return data
}
