import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { apiFetch } from '@/utils/api'
import { useNotificationsStore } from './notifications'
import { extractField, normalizeUser } from '@/utils/normalizers'
import { disconnectSharedSocket, reconnectSharedSocket } from '@/utils/ws'

export const useAuthStore = defineStore('auth', () => {
  const getLocalUser = () => {
    try {
      const item = localStorage.getItem('user')
      if (!item || item === 'undefined') return null
      return JSON.parse(item)
    } catch (e) {
      return null
    }
  }
  const user = ref(getLocalUser())
  const token = ref(localStorage.getItem('token') || null)

  const isAuthenticated = computed(() => !!user.value && !!token.value)
  const isAdmin = computed(() => user.value?.role === 'admin')
  const isCompanyEmployee = computed(() => user.value?.role === 'partner')

  async function login(credentials) {
    try {
      const response = await apiFetch('/api/auth/login', {
        method: 'POST',
        credentials: 'include',
        body: JSON.stringify(credentials),
      })

      const payload = response.data || response // Fallback if no data wrapper

      const rawToken = extractField(payload, ['token', 'Token'], null)
      token.value = rawToken

      if (token.value) {
        localStorage.setItem('token', token.value)
        // Immediately fetch the user profile so we have full details
        await fetchCurrentUser()

        // Block deactivated accounts
        if (user.value?.isActive === false) {
          await logout()
          const err = new Error(
            'Your account has been deactivated. Please contact the administrator.',
          )
          err.status = 403
          throw err
        }
      }

      return user.value
    } catch (error) {
      console.error('Login failed:', error)
      throw error
    }
  }

  async function register(userData) {
    try {
      const response = await apiFetch('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify(userData),
      })

      return response.data
    } catch (error) {
      console.error('Register failed:', error)
      throw error
    }
  }

  async function fetchCurrentUser() {
    try {
      const response = await apiFetch('/api/me')
      // The new backend returns data.user directly inside /api/me
      const rawMe = response.data?.user || response.data
      if (rawMe) {
        const normalizedUser = normalizeUser(rawMe)
        // Merge with existing user data and add extra fields not in normalizeUser
        user.value = {
          ...user.value,
          ...normalizedUser,
          // Extra fields specific to /api/me response
          major: extractField(rawMe, ['major', 'Major'], user.value?.major),
          faculty: extractField(rawMe, ['faculty', 'Faculty'], user.value?.faculty),
          enrollmentYear: extractField(
            rawMe,
            ['year_enroll', 'YearEnroll', 'enrollment_year'],
            user.value?.enrollmentYear,
          ),
          nim: extractField(rawMe, ['nim', 'NIM'], user.value?.nim),
          company_name: extractField(
            rawMe,
            ['company_name', 'CompanyName'],
            user.value?.company_name || null,
          ),
        }
        localStorage.setItem('user', JSON.stringify(user.value))

        const notifStore = useNotificationsStore()
        notifStore.fetchUnreadCount()
        notifStore.initWebSocket()
      }
    } catch (error) {
      console.warn('Session expired or invalid', error)
      await logout({ skipRemote: true })
    }
  }

  async function logout({ skipRemote = false } = {}) {
    if (!skipRemote && token.value) {
      try {
        await apiFetch('/api/auth/logout', {
          method: 'POST',
          credentials: 'include',
        })
      } catch {
        // Always clear local session even if backend revocation fails
      }
    }
    user.value = null
    token.value = null
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    const notifStore = useNotificationsStore()
    notifStore.disconnectWebSocket()
    disconnectSharedSocket()
  }

  // Keep reactive token and WebSocket in sync after automatic token refresh
  if (typeof window !== 'undefined') {
    window.addEventListener('auth:token-refreshed', (e) => {
      token.value = e.detail?.token || localStorage.getItem('token')
      reconnectSharedSocket()
    })
    window.addEventListener('auth:session-expired', () => {
      logout({ skipRemote: true })
      if (window.location.pathname !== '/login') {
        window.location.href = '/login'
      }
    })
  }

  function initAuth() {
    if (token.value) {
      fetchCurrentUser()
    }
  }

  return {
    user,
    token,
    isAuthenticated,
    isAdmin,
    isCompanyEmployee,
    login,
    register,
    logout,
    initAuth,
    fetchCurrentUser,
  }
})
