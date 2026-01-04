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

        let mockName = 'John Doe'
        if (role === 'student') mockName = 'Student User'
        else if (role === 'alumni') mockName = 'Alumni User'
        else if (role === 'company_employee') mockName = 'Company Employee'
        else if (role === 'admin') mockName = 'Admin User'

        let mockUser = {
          id: 1,
          email: credentials.email,
          name: mockName,
          role: role,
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

        // Mock different users for testing
        if (credentials.email.includes('jane')) {
          mockUser.id = 2
          mockUser.name = 'Jane Smith'
          if (role === 'alumni') {
            mockUser.company = 'Tech Corp'
            mockUser.jobTitle = 'Senior Dev'
          }
        } else if (credentials.email.includes('bob')) {
          mockUser.id = 3
          mockUser.name = 'Bob Johnson'
        } else if (credentials.email.includes('alice')) {
          mockUser.id = 4
          mockUser.name = 'Alice Student'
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
