import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { apiFetch } from '@/utils/api'

export const useAuthStore = defineStore('auth', () => {
  const getLocalUser = () => {
    try {
      const item = localStorage.getItem('user')
      if (!item || item === 'undefined') return null
      return JSON.parse(item)
    } catch(e) { return null }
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
        body: JSON.stringify(credentials)
      })
      
      const payload = response.data || response // Fallback if no data wrapper
      
      const rawToken = payload.token || payload.Token
      token.value = rawToken

      if (token.value) {
        localStorage.setItem('token', token.value)
        // Immediately fetch the user profile so we have full details 
        await fetchCurrentUser()
      }
      
      return user.value
    } catch (error) {
      console.error("Login failed:", error)
      throw error
    }
  }

  async function register(userData) {
    try {
      const response = await apiFetch('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify(userData)
      })
      
      return response.data
    } catch (error) {
      console.error("Register failed:", error)
      throw error
    }
  }

  async function fetchCurrentUser() {
     try {
       const response = await apiFetch('/api/me')
       // The new backend returns data.user directly inside /api/me
       const rawMe = response.data?.user || response.data
       if (rawMe) {
          const mappedMe = {
            id: rawMe.id || rawMe.ID || user.value?.id,
            name: rawMe.name || rawMe.Name || user.value?.name,
            email: rawMe.email || rawMe.Email || user.value?.email,
            role: rawMe.role || rawMe.Role || user.value?.role,
            isActive: rawMe.is_active !== undefined ? rawMe.is_active : (rawMe.IsActive !== undefined ? rawMe.IsActive : user.value?.isActive),
            photo: rawMe.picture_url || rawMe.PictureURL || user.value?.photo,
            major: rawMe.major || rawMe.Major || user.value?.major,
            faculty: rawMe.faculty || rawMe.Faculty || user.value?.faculty,
            enrollmentYear: rawMe.year_enroll || rawMe.YearEnroll || user.value?.enrollmentYear,
            nim: rawMe.nim || rawMe.NIM || user.value?.nim,
            // company_name is included in /api/me for partner accounts
            company_name: rawMe.company_name || rawMe.CompanyName || user.value?.company_name || null,
          }
          user.value = { ...user.value, ...mappedMe }
          localStorage.setItem('user', JSON.stringify(user.value))
       }
     } catch (error) {
         console.warn('Session expired or invalid', error)
         logout()
     }
  }

  function logout() {
    user.value = null
    token.value = null
    localStorage.removeItem('token')
    localStorage.removeItem('user')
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
    fetchCurrentUser
  }
})
