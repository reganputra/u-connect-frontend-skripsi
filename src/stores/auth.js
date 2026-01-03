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
        const mockUser = {
          id: 1,
          email: credentials.email,
          name:
            role === 'admin'
              ? 'Admin User'
              : role === 'company_employee'
                ? 'Recruiter Jane'
                : 'John Doe',
          role: role,
          photo: null,
          major: role === 'company_employee' ? null : 'Computer Science',
          faculty: role === 'company_employee' ? null : 'Engineering',
          graduationYear: role === 'company_employee' ? null : 2020,
          employmentStatus: role === 'company_employee' ? 'employed' : 'employed',
          company: role === 'company_employee' ? 'Partner Tech Inc' : 'Tech Corp',
          jobTitle: role === 'company_employee' ? 'HR Manager' : 'Software Engineer',
          salary: 75000,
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
          name: userData.name,
          role: userData.role || 'student',
          photo: null,
          major:
            userData.major || (userData.role === 'company_employee' ? null : 'Computer Science'),
          faculty:
            userData.faculty || (userData.role === 'company_employee' ? null : 'Engineering'),
          graduationYear:
            userData.graduationYear || (userData.role === 'company_employee' ? null : 2024),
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
