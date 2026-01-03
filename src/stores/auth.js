import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useAuthStore = defineStore('auth', () => {
  const user = ref(null)
  const token = ref(localStorage.getItem('token') || null)

  const isAuthenticated = computed(() => !!user.value)
  const isAdmin = computed(() => user.value?.role === 'admin')

  function login(credentials) {
    // Mock login - replace with actual API call
    return new Promise((resolve) => {
      setTimeout(() => {
        const mockUser = {
          id: 1,
          email: credentials.email,
          name: credentials.role === 'admin' ? 'Admin User' : 'John Doe',
          role: credentials.role || 'student',
          photo: null,
          major: 'Computer Science',
          faculty: 'Engineering',
          graduationYear: 2020,
          employmentStatus: 'employed',
          company: 'Tech Corp',
          jobTitle: 'Software Engineer',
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
          major: userData.major || 'Computer Science', // Default for now
          faculty: 'Engineering',
          graduationYear: userData.graduationYear || 2024,
          employmentStatus: 'student',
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
    login,
    register,
    logout,
    initAuth,
  }
})
