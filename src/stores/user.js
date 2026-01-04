import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useUserStore = defineStore('user', () => {
  const profile = ref({
    id: 1,
    name: 'John Doe',
    email: 'john.doe@university.edu',
    role: 'alumni',
    profileImage:
      'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop',
    graduationYear: 2020,
    major: 'Computer Science',
    faculty: 'Engineering',
    salary: 75000000,
    currentEmployer: 'Tech Corp',
    currentPosition: 'Senior Developer',
    location: 'Jakarta, Indonesia',
    skills: ['JavaScript', 'Vue.js', 'Node.js', 'Python'],
    bio: 'Passionate software developer with 5 years of experience.',
    linkedIn: 'https://linkedin.com/in/johndoe',
    github: 'https://github.com/johndoe',
    tracerStudyData: [
      {
        id: 1,
        timestamp: '2024-01-15T10:00:00',
        employer: 'Tech Corp',
        position: 'Senior Developer',
        salary: 120000000,
        employmentStatus: 'employed',
      },
    ],
    portfolio: [],
  })

  // Mock Database of Users
  const users = ref([
    {
      id: 1,
      name: 'John Doe',
      email: 'john.doe@university.edu',
      role: 'alumni',
      photo: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop',
      major: 'Computer Science',
      faculty: 'Engineering',
      graduationYear: 2020,
      employmentStatus: 'employed',
      company: 'Tech Corp',
      jobTitle: 'Software Engineer',
      salary: 75000000,
      location: 'Jakarta',
      skills: ['Vue.js', 'JavaScript', 'Python'],
      profilePublic: true,
      bio: 'Passionate software developer with 5 years of experience.',
      followers: [2, 3],
      following: [],
      portfolio: [
        {
          id: 1,
          title: 'E-Commerce Dashboard',
          description: 'A comprehensive analytics dashboard for online retailers.',
          category: 'Web Development',
          tags: ['Vue.js', 'Chart.js', 'Analytics'],
          startDate: '2023-01-01',
          endDate: '2023-06-30',
          fileUrl:
            'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&h=400&fit=crop',
          fileType: 'image',
          link: 'https://github.com/johndoe/dashboard',
        },
        {
          id: 2,
          title: 'University Alumni App',
          description: 'Mobile application for connecting alumni worldwide.',
          category: 'Mobile App',
          tags: ['React Native', 'Firebase'],
          startDate: '2022-03-15',
          endDate: '2022-12-20',
          fileUrl:
            'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=800&h=400&fit=crop',
          fileType: 'image',
          link: 'https://github.com/johndoe/alumni-app',
        },
      ],
    },
    {
      id: 2,
      name: 'Jane Smith',
      email: 'jane.smith@university.edu',
      role: 'alumni',
      photo: null,
      major: 'Information Systems',
      faculty: 'Engineering',
      graduationYear: 2019,
      employmentStatus: 'employed',
      company: 'Data Analytics Inc',
      jobTitle: 'Data Scientist',
      salary: 90000000,
      location: 'Bandung',
      skills: ['Python', 'Machine Learning', 'SQL'],
      profilePublic: true,
      bio: 'Data enthusiast helping companies make better decisions.',
      followers: [],
      following: [1],
      portfolio: [],
    },
    {
      id: 3,
      name: 'Bob Johnson',
      email: 'bob.johnson@university.edu',
      role: 'student',
      photo: null,
      major: 'Computer Science',
      faculty: 'Engineering',
      graduationYear: 2025,
      employmentStatus: 'student',
      company: null,
      jobTitle: null,
      location: 'Jakarta',
      skills: ['React', 'Node.js', 'MongoDB'],
      profilePublic: false,
      bio: 'CS Student interested in Full Stack Development.',
      followers: [],
      following: [1],
      portfolio: [],
    },
    {
      id: 4,
      name: 'Alice Williams',
      email: 'alice.williams@university.edu',
      role: 'alumni',
      photo: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&h=400&fit=crop',
      major: 'Management',
      faculty: 'Business',
      graduationYear: 2018,
      employmentStatus: 'employed',
      company: 'Startup Hub',
      jobTitle: 'Product Manager',
      location: 'Surabaya',
      skills: ['Product Management', 'Agile', 'JIRA'],
      profilePublic: true,
      bio: 'Building products that people love.',
      followers: [],
      following: [],
      portfolio: [],
    },
    {
      id: 5,
      name: 'Charlie Brown',
      email: 'charlie.brown@university.edu',
      role: 'student',
      photo: null,
      major: 'Accounting',
      faculty: 'Business',
      graduationYear: 2024,
      employmentStatus: 'student',
      company: null,
      jobTitle: null,
      location: 'Jakarta',
      skills: ['Financial Analysis', 'Excel', 'Accounting'],
      profilePublic: true,
      bio: 'Accounting student preparing for CPA.',
      followers: [],
      following: [],
      portfolio: [],
    },
  ])

  const getUserById = (id) => {
    return users.value.find((u) => u.id === id)
  }

  const getAllUsers = () => {
    return users.value
  }

  const updateProfile = (updates) => {
    Object.assign(profile.value, updates)
  }

  const updateProfileImage = (imageUrl) => {
    profile.value.profileImage = imageUrl
  }

  const followUser = (targetUserId, currentUserId) => {
    const targetUser = getUserById(targetUserId)
    const currentUser = getUserById(currentUserId)

    if (targetUser && currentUser) {
      if (!targetUser.followers.includes(currentUserId)) {
        targetUser.followers.push(currentUserId)
      }
      if (!currentUser.following.includes(targetUserId)) {
        currentUser.following.push(targetUserId)
      }
      return true
    }
    return false
  }

  const unfollowUser = (targetUserId, currentUserId) => {
    const targetUser = getUserById(targetUserId)
    const currentUser = getUserById(currentUserId)

    if (targetUser && currentUser) {
      const followerIndex = targetUser.followers.indexOf(currentUserId)
      if (followerIndex !== -1) {
        targetUser.followers.splice(followerIndex, 1)
      }

      const followingIndex = currentUser.following.indexOf(targetUserId)
      if (followingIndex !== -1) {
        currentUser.following.splice(followingIndex, 1)
      }
      return true
    }
    return false
  }

  const addPortfolioItem = (userId, item) => {
    const user = getUserById(userId)
    if (user) {
      if (!user.portfolio) {
        user.portfolio = []
      }
      const newItem = {
        id: Date.now(),
        ...item,
      }
      user.portfolio.push(newItem)

      // Sync with profile ref if IDs match
      if (profile.value.id === userId) {
        if (!profile.value.portfolio) profile.value.portfolio = []
        profile.value.portfolio.push(newItem)
      }

      return true
    }
    return false
  }

  const updatePortfolioItem = (userId, itemId, updates) => {
    const user = getUserById(userId)
    if (user && user.portfolio) {
      const index = user.portfolio.findIndex((p) => p.id === itemId)
      if (index !== -1) {
        user.portfolio[index] = { ...user.portfolio[index], ...updates }

        // Sync with profile ref if IDs match
        if (profile.value.id === userId && profile.value.portfolio) {
          const profileIndex = profile.value.portfolio.findIndex((p) => p.id === itemId)
          if (profileIndex !== -1) {
            profile.value.portfolio[profileIndex] = {
              ...profile.value.portfolio[profileIndex],
              ...updates,
            }
          }
        }
        return true
      }
    }
    return false
  }

  const deletePortfolioItem = (userId, itemId) => {
    const user = getUserById(userId)
    if (user && user.portfolio) {
      const index = user.portfolio.findIndex((p) => p.id === itemId)
      if (index !== -1) {
        user.portfolio.splice(index, 1)

        // Sync with profile ref if IDs match
        if (profile.value.id === userId && profile.value.portfolio) {
          const profileIndex = profile.value.portfolio.findIndex((p) => p.id === itemId)
          if (profileIndex !== -1) {
            profile.value.portfolio.splice(profileIndex, 1)
          }
        }
        return true
      }
    }
    return false
  }

  const updateCompanyProfile = (userId, companyData) => {
    const user = getUserById(userId)
    if (user && user.role === 'company_employee') {
      // Initialize companyProfile if it doesn't exist
      if (!user.companyProfile) {
        user.companyProfile = {}
      }

      // Update company profile fields
      Object.assign(user.companyProfile, companyData)

      // Sync with profile ref if IDs match
      if (profile.value.id === userId) {
        if (!profile.value.companyProfile) {
          profile.value.companyProfile = {}
        }
        Object.assign(profile.value.companyProfile, companyData)
      }

      return true
    }
    return false
  }

  return {
    profile,
    users,
    getUserById,
    getAllUsers,
    updateProfile,
    updateProfileImage,
    followUser,
    unfollowUser,
    addPortfolioItem,
    updatePortfolioItem,
    deletePortfolioItem,
    updateCompanyProfile,
  }
})
