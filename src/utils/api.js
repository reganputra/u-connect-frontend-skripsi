import { optimizeFormDataImages } from './imageToWebp.js'

export const API_BASE_URL = import.meta.env?.VITE_API_URL || 'http://localhost:8080'

const AUTH_COOKIE_PATHS = [
  '/api/auth/login',
  '/api/auth/refresh',
  '/api/auth/logout',
  '/api/auth/change-password',
]
const NO_REFRESH_PATHS = [
  '/api/auth/login',
  '/api/auth/refresh',
  '/api/auth/register',
  '/api/auth/forgot-password',
]

const IMAGE_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp'])
const RAW_MIME_TYPES = new Set([
  ...IMAGE_MIME_TYPES,
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/zip',
  'application/x-zip-compressed',
])
const MAX_IMAGE_BYTES = 5 * 1024 * 1024
const MAX_BODY_BYTES = 10 * 1024 * 1024
const RAW_FIELD_NAMES = new Set(['resume', 'file', 'cv', 'document', 'attachment'])

function validateFormDataUploads(formData) {
  let totalBytes = 0
  for (const [field, value] of formData.entries()) {
    if (typeof File === 'undefined' || !(value instanceof File) || value.size === 0) continue
    totalBytes += value.size
    const isRaw = RAW_FIELD_NAMES.has(field.toLowerCase())
    const allowed = isRaw ? RAW_MIME_TYPES : IMAGE_MIME_TYPES
    const maxBytes = isRaw ? MAX_BODY_BYTES : MAX_IMAGE_BYTES

    if (value.type && !allowed.has(value.type)) {
      const err = new Error(
        isRaw
          ? 'Format file tidak didukung. Gunakan PDF, DOC/DOCX, ZIP, atau gambar (JPEG/PNG/WebP).'
          : 'Format gambar tidak didukung. Gunakan JPEG, PNG, atau WebP.',
      )
      err.status = 400
      err.code = 'BAD_REQUEST'
      throw err
    }
    if (value.size > maxBytes) {
      const err = new Error(
        `Ukuran file melebihi batas maksimal ${isRaw ? '10 MB' : '5 MB'}.`,
      )
      err.status = 400
      err.code = 'BAD_REQUEST'
      throw err
    }
  }
  if (totalBytes > MAX_BODY_BYTES) {
    const err = new Error('Total ukuran unggahan melebihi batas 10 MB.')
    err.status = 413
    err.code = 'PAYLOAD_TOO_LARGE'
    throw err
  }
}

let refreshPromise = null

export function refreshAccessToken() {
  if (refreshPromise) return refreshPromise

  refreshPromise = (async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/refresh`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'ngrok-skip-browser-warning': 'true' },
      })
      if (!res.ok) {
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('auth:session-expired'))
        }
        return null
      }
      const data = await res.json().catch(() => ({}))
      const newToken = data?.data?.token || data?.token || null
      if (!newToken) return null

      localStorage.setItem('token', newToken)
      if (typeof window !== 'undefined') {
        window.dispatchEvent(
          new CustomEvent('auth:token-refreshed', { detail: { token: newToken } }),
        )
      }
      return newToken
    } catch {
      return null
    } finally {
      refreshPromise = null
    }
  })()

  return refreshPromise
}

export async function apiFetch(endpoint, options = {}) {
  const { _retried = false, ...fetchOptions } = options

  if (fetchOptions.body instanceof FormData) {
    if (!_retried) {
      fetchOptions.body = await optimizeFormDataImages(fetchOptions.body)
    }
    validateFormDataUploads(fetchOptions.body)
  }

  const token = localStorage.getItem('token')
  const headers = {
    ...options.headers,
    'ngrok-skip-browser-warning': '69420',
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }

  if (!(fetchOptions.body instanceof FormData)) {
    headers['Content-Type'] = headers['Content-Type'] || 'application/json'
  } else {
    // If it's FormData, let the browser set the Content-Type with the boundary
    delete headers['Content-Type']
  }

  const needsCredentials = AUTH_COOKIE_PATHS.some((p) => endpoint.startsWith(p))
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...fetchOptions,
    credentials: fetchOptions.credentials ?? (needsCredentials ? 'include' : undefined),
    headers,
  })

  // Single-flight refresh & retry on expired access token
  if (
    response.status === 401 &&
    !_retried &&
    token &&
    !NO_REFRESH_PATHS.some((p) => endpoint.startsWith(p))
  ) {
    const newToken = await refreshAccessToken()
    if (newToken) {
      return apiFetch(endpoint, { ...fetchOptions, _retried: true })
    }
  }

  if (response.status === 204) return null

  const data = await response.json().catch(() => ({}))

  if (!response.ok || data.success === false) {
    const error = new Error(data.error || response.statusText || 'API Request Failed')
    error.status = response.status
    error.code = data.code || null
    error.data = data
    const retryAfter =
      response.headers?.get('Retry-After') || response.headers?.get('X-Retry-After')
    if (retryAfter) {
      error.retryAfter = Number(retryAfter) || retryAfter
    }
    throw error
  }

  return data
}
