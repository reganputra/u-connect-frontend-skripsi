import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useUserStore = defineStore('user', () => {
  const profile = ref({
    name: 'John Doe',
    email: 'john.doe@university.edu',
    role: 'alumni',
    profileImage:
      'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop',
    graduationYear: 2020,
    major: 'Computer Science',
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
  })

  const updateProfile = (updates) => {
    Object.assign(profile.value, updates)
  }

  const updateProfileImage = (imageUrl) => {
    profile.value.profileImage = imageUrl
  }

  return {
    profile,
    updateProfile,
    updateProfileImage,
  }
})
