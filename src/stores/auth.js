import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useAuthStore = defineStore('auth', () => {
  const user = ref(null)
  const token = ref(localStorage.getItem('token') || null)

  const isAuthenticated = computed(() => !!user.value)
  const isAdmin = computed(() => user.value?.role === 'admin')
  const isCompanyEmployee = computed(() => user.value?.role === 'company_employee')

  function login(credentials) {
    // Mock login - replace with actual API call
    return new Promise((resolve) => {
      setTimeout(() => {
        const role = credentials.role || 'student'

        // Generate unique ID based on email
        const emailHash = credentials.email
          .split('')
          .reduce((acc, char) => acc + char.charCodeAt(0), 0)
        const userId = (emailHash % 1000) + 1 // Generate ID between 1-1000

        // Generate name from email
        const emailName = credentials.email.split('@')[0]
        const displayName =
          emailName.charAt(0).toUpperCase() + emailName.slice(1).replace(/[._-]/g, ' ')

        let mockUser = {
          id: userId,
          email: credentials.email,
          name: displayName,
          role: role,
          photo: null,
          major: 'Computer Science',
          faculty: 'Engineering',
          enrollmentYear: role === 'student' ? 2024 : null,
          graduationYear: role === 'alumni' ? 2020 : null,
          employmentStatus:
            role === 'company_employee' ? 'employed' : role === 'alumni' ? 'employed' : 'student',
          company:
            role === 'company_employee' ? 'Tech Corp' : role === 'alumni' ? 'Tech Corp' : null,
          jobTitle: role === 'alumni' ? 'Software Engineer' : null,
          salary: role === 'alumni' ? 75000 : null,
          location: 'Jakarta',
          skills: ['Vue.js', 'JavaScript', 'Python'],
          profilePublic: true,
        }

        user.value = mockUser
        token.value = 'mock-jwt-token'
        localStorage.setItem('token', token.value)
        localStorage.setItem('user', JSON.stringify(mockUser))

        resolve(mockUser)
      }, 500)
    })
  }

  function register(userData) {
    // Mock registration - replace with actual API call
    return new Promise((resolve) => {
      setTimeout(() => {
        const mockUser = {
          id: Date.now(), // Generate a unique-ish ID
          email: userData.email,
          name: userData.role === 'company_employee' ? userData.company : userData.name,
          role: userData.role || 'student',
          photo: null,
          major:
            userData.major || (userData.role === 'company_employee' ? null : 'Computer Science'),
          faculty:
            userData.faculty || (userData.role === 'company_employee' ? null : 'Engineering'),
          enrollmentYear: userData.role === 'student' ? userData.enrollmentYear : null,
          graduationYear:
            userData.role === 'alumni'
              ? userData.graduationYear
              : userData.role === 'student'
                ? null
                : 2024,
          employmentStatus: userData.role === 'company_employee' ? 'employed' : 'student',
          company: userData.company || null,
          jobTitle: userData.jobTitle || null,
          location: 'Jakarta',
          skills: [],
          profilePublic: true,
        }

        user.value = mockUser
        token.value = 'mock-jwt-token'
        localStorage.setItem('token', token.value)
        localStorage.setItem('user', JSON.stringify(mockUser))

        resolve(mockUser)
      }, 800)
    })
  }

  function logout() {
    user.value = null
    token.value = null
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  }

  function initAuth() {
    const savedUser = localStorage.getItem('user')
    if (savedUser && token.value) {
      user.value = JSON.parse(savedUser)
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
  }
})
