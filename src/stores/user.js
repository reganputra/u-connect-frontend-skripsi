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
    // Sarah Chen - Student (ID: 100)
    {
      id: 100,
      name: 'Sarah Chen',
      email: 'sarah.chen@university.edu',
      role: 'student',
      photo: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&h=400&fit=crop',
      major: 'Computer Science',
      faculty: 'Engineering',
      classOf: 2026,
      employmentStatus: 'student',
      company: null,
      jobTitle: null,
      salary: null,
      location: 'Jakarta, Indonesia',
      skills: ['React', 'Python', 'Java', 'Git'],
      profilePublic: true,
      bio: 'Third-year CS student passionate about web development and AI. Looking for internship opportunities and mentorship.',
      followers: [200],
      following: [200, 201, 202],
      portfolio: [
        {
          id: 1,
          title: 'Personal Portfolio Website',
          description: 'A responsive portfolio website built with Vue.js and Tailwind CSS.',
          category: 'Web Development',
          tags: ['Vue.js', 'Tailwind', 'Responsive Design'],
          startDate: '2024-09-01',
          endDate: '2024-10-15',
          fileUrl:
            'https://images.unsplash.com/photo-1467232004584-a241de8bcf5d?w=800&h=400&fit=crop',
          fileType: 'image',
          link: 'https://github.com/sarahchen/portfolio',
        },
        {
          id: 2,
          title: 'Student Management System',
          description: 'A full-stack application for managing student records and grades.',
          category: 'Web Development',
          tags: ['React', 'Node.js', 'MongoDB'],
          startDate: '2024-03-01',
          endDate: '2024-06-30',
          fileUrl:
            'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=800&h=400&fit=crop',
          fileType: 'image',
          link: 'https://github.com/sarahchen/student-mgmt',
        },
      ],
    },

    // Alex Rodriguez - Alumni (ID: 200)
    {
      id: 200,
      name: 'Alex Rodriguez',
      email: 'alex.rodriguez@university.edu',
      role: 'alumni',
      photo: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop',
      major: 'Software Engineering',
      faculty: 'Engineering',
      classOf: 2019,
      employmentStatus: 'employed',
      company: 'TechVision Inc',
      jobTitle: 'Senior Software Engineer',
      salary: 180000000,
      location: 'Bandung, Indonesia',
      skills: ['Vue.js', 'Node.js', 'AWS', 'Docker', 'Python', 'PostgreSQL'],
      profilePublic: true,
      hideSalary: false, // Privacy setting: hide salary from public view
      bio: 'Full-stack developer with 5 years of experience. Passionate about mentoring students and giving back to the community.',
      followers: [100, 201],
      following: [201, 202],
      portfolio: [
        {
          id: 1,
          title: 'E-Commerce Platform',
          description: 'A scalable e-commerce platform handling 10k+ daily transactions.',
          category: 'Web Development',
          tags: ['Vue.js', 'Node.js', 'AWS', 'Microservices'],
          startDate: '2022-01-01',
          endDate: '2023-06-30',
          fileUrl:
            'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&h=400&fit=crop',
          fileType: 'image',
          link: 'https://github.com/alexrodriguez/ecommerce',
        },
        {
          id: 2,
          title: 'Mobile Banking App',
          description: 'Secure mobile banking application with biometric authentication.',
          category: 'Mobile App',
          tags: ['React Native', 'Firebase', 'Security'],
          startDate: '2021-03-15',
          endDate: '2021-12-20',
          fileUrl:
            'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=800&h=400&fit=crop',
          fileType: 'image',
          link: 'https://github.com/alexrodriguez/mobile-banking',
        },
        {
          id: 3,
          title: 'Real-time Analytics Dashboard',
          description: 'Real-time data visualization dashboard for business intelligence.',
          category: 'Data Visualization',
          tags: ['D3.js', 'WebSocket', 'Chart.js'],
          startDate: '2023-07-01',
          endDate: '2024-01-15',
          fileUrl: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&h=400&fit=crop',
          fileType: 'image',
          link: 'https://github.com/alexrodriguez/analytics-dashboard',
        },
        {
          id: 4,
          title: 'DevOps Automation Tools',
          description: 'Custom CI/CD pipeline and deployment automation tools.',
          category: 'DevOps',
          tags: ['Docker', 'Kubernetes', 'Jenkins', 'AWS'],
          startDate: '2020-09-01',
          endDate: '2021-02-28',
          fileUrl:
            'https://images.unsplash.com/photo-1618401471353-b98afee0b2eb?w=800&h=400&fit=crop',
          fileType: 'image',
          link: 'https://github.com/alexrodriguez/devops-tools',
        },
      ],
    },

    // TechCorp Indonesia - Company Employee (ID: 300)
    {
      id: 300,
      name: 'TechCorp Indonesia',
      email: 'recruiter@techcorp.id',
      role: 'company_employee',
      photo: null,
      major: null,
      faculty: null,
      classOf: null,
      employmentStatus: 'employed',
      company: 'TechCorp Indonesia',
      jobTitle: 'Recruitment Manager',
      salary: null,
      location: 'Jakarta, Indonesia',
      skills: [],
      profilePublic: true,
      bio: null,
      followers: [],
      following: [],
      portfolio: [],
      companyProfile: {
        description:
          'Leading technology solutions provider specializing in enterprise software and cloud services. We are committed to hiring top talent from universities across Indonesia.',
        industry: 'Information Technology',
        companySize: '201-500',
        website: 'https://www.techcorp.id',
        location: 'Jakarta, Indonesia',
        foundedYear: 2015,
        logo: null,
      },
    },

    {
      id: 201,
      name: 'Maria Santos',
      email: 'maria.santos@university.edu',
      role: 'alumni',
      photo: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&h=400&fit=crop',
      major: 'Information Systems',
      faculty: 'Engineering',
      classOf: 2020,
      employmentStatus: 'studying',
      // Studying fields
      institution: 'MIT',
      degree: 'PhD in Data Science',
      expectedGraduation: 2026,
      location: 'Cambridge, MA, USA',
      skills: ['Python', 'Machine Learning', 'SQL', 'Tableau', 'Research'],
      profilePublic: true,
      bio: 'PhD candidate researching machine learning applications in healthcare. Always happy to discuss research opportunities.',
      followers: [100, 200],
      following: [200],
      portfolio: [],
    },

    {
      id: 203,
      name: 'Lisa Wong',
      email: 'lisa.wong@university.edu',
      role: 'alumni',
      photo: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&h=400&fit=crop',
      major: 'Computer Science',
      faculty: 'Engineering',
      classOf: 2018,
      employmentStatus: 'self-employed',
      // Self-employed fields
      businessName: 'CodeCraft Studio',
      businessType: 'Software Development & Consulting',
      foundedYear: 2020,
      location: 'Jakarta, Indonesia',
      skills: ['React', 'Node.js', 'UI/UX Design', 'Business Development'],
      profilePublic: true,
      bio: 'Founder of CodeCraft Studio. We help startups build amazing digital products. Open to collaboration and mentoring aspiring entrepreneurs.',
      followers: [100],
      following: [200, 201],
      portfolio: [],
    },

    {
      id: 202,
      name: 'David Tan',
      email: 'david.tan@university.edu',
      role: 'student',
      photo: null,
      major: 'Business Administration',
      faculty: 'Business',
      classOf: 2025,
      employmentStatus: 'student',
      company: null,
      jobTitle: null,
      salary: null,
      location: 'Jakarta, Indonesia',
      skills: ['Marketing', 'Business Strategy', 'Excel'],
      profilePublic: true,
      bio: 'Business student interested in digital marketing and entrepreneurship.',
      followers: [],
      following: [100, 200],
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
