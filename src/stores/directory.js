import { defineStore } from 'pinia'
import { ref } from 'vue'
import { apiFetch } from '@/utils/api'

export const useDirectoryStore = defineStore('directory', () => {
  const profiles = ref([])
  const total = ref(0)
  const currentPage = ref(1)
  const loading = ref(false)

  // Normalize API snake_case payload into consistent UI shape
  const mapProfile = (p) => ({
    id: p.user_id,
    name: p.name,
    role: p.role,
    photo: p.profile_picture || null,
    bio: p.bio || null,
    location: p.location || null,
    jobStatus: p.job_status || null,
    position: p.position || null,
    company: p.company_name || null,
    skills: p.skills ? p.skills.split(',').map(s => s.trim()).filter(Boolean) : [],
    interests: p.interests ? p.interests.split(',').map(s => s.trim()).filter(Boolean) : [],
    mentorDescription: p.mentor_description || null,
  })

  const fetchDirectory = async (page = 1, limit = 20) => {
    loading.value = true
    try {
      const res = await apiFetch(`/api/directory?page=${page}&limit=${limit}`)
      const data = res?.data
      profiles.value = (data?.data || []).map(mapProfile)
      total.value = data?.total || 0
      currentPage.value = data?.page || page
      return data
    } catch (e) {
      console.error('Failed to fetch directory', e)
      return null
    } finally {
      loading.value = false
    }
  }

  const searchDirectory = async (query, page = 1, limit = 20) => {
    loading.value = true
    try {
      const res = await apiFetch(
        `/api/directory/search?q=${encodeURIComponent(query)}&page=${page}&limit=${limit}`
      )
      const data = res?.data
      profiles.value = (data?.data || []).map(mapProfile)
      total.value = data?.total || 0
      currentPage.value = data?.page || page
      return data
    } catch (e) {
      console.error('Failed to search directory', e)
      return null
    } finally {
      loading.value = false
    }
  }

  const fetchByRole = async (role, page = 1, limit = 20) => {
    loading.value = true
    try {
      const res = await apiFetch(`/api/directory/role/${role}?page=${page}&limit=${limit}`)
      const data = res?.data
      profiles.value = (data?.data || []).map(mapProfile)
      total.value = data?.total || 0
      currentPage.value = data?.page || page
      return data
    } catch (e) {
      console.error('Failed to fetch directory by role', e)
      return null
    } finally {
      loading.value = false
    }
  }

  const fetchUserById = async (userId) => {
    // Try the dedicated endpoint (flat shape, same as GET /api/profile)
    try {
      const res = await apiFetch(`/api/directory/${userId}`)
      return res?.data || null
    } catch (e) {
      console.warn(`GET /api/directory/${userId} failed, falling back to list search`)
    }

    // Fallback: scan the directory list and shape to match flat profile schema
    try {
      const res = await apiFetch(`/api/directory?page=1&limit=200`)
      const all = res?.data?.data || []
      const found = all.find(p => p.user_id === userId)
      return found ? {
        UserID: found.user_id,
        User: {
          Name: found.name,
          Role: found.role,
        },
        ProfilePicture: found.profile_picture,
        Bio: found.bio,
        Location: found.location,
        JobStatus: found.job_status,
        Position: found.position,
        CompanyName: found.company_name,
        Skills: found.skills,
        Interests: found.interests,
        MentorDescription: found.mentor_description,
        Experiences: [],
      } : null
    } catch (e) {
      console.error('Failed to fetch user profile via fallback', e)
      return null
    }
  }

  const fetchUserPortfolio = async (userId) => {
    try {
      const res = await apiFetch(`/api/directory/${userId}/portfolio`)
      return Array.isArray(res?.data) ? res.data : []
    } catch (e) {
      console.warn(`GET /api/directory/${userId}/portfolio failed`, e)
      return []
    }
  }

  return {
    profiles,
    total,
    currentPage,
    loading,
    fetchDirectory,
    searchDirectory,
    fetchByRole,
    fetchUserById,
    fetchUserPortfolio,
  }
})
