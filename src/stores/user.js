import { defineStore } from 'pinia'
import { ref } from 'vue'
import { apiFetch } from '@/utils/api'

export const useUserStore = defineStore('user', () => {
  const profile = ref({
    // Fill with default safe values so the UI doesn't crash on initial render
    portfolio: [],
    tracerStudyData: [],
  })
  const companyProfile = ref(null)
  const activitySummary = ref({
    events_owned: 0,
    events_registered: 0,
    jobs_owned: 0,
    jobs_applied: 0,
    groups_owned: 0,
    groups_joined: 0,
  })

  // Expose users array mock so we don't break directory/search unexpectedly if it relies purely on this
  const users = ref([])

  // Normalize API object to what UI expects
  const adaptApiProfileToUI = (apiProfile) => {
    return {
      ...apiProfile,
      id: apiProfile.ID,
      profileImage: apiProfile.PictureURL,
      employmentStatus: apiProfile.JobStatus,
      bio: apiProfile.Bio || null,
      currentEmployer: apiProfile.CompanyName || null,
      currentPosition: apiProfile.Position || null,
      companyLocation: apiProfile.CompanyLocation || null,
      location: apiProfile.Location || null,
      salary: apiProfile.Salary || null,
      businessType: apiProfile.IndustryName || null,
      companySize: apiProfile.CompanySize || null,
      foundedYear: apiProfile.YearFounding || null,
      institution: apiProfile.InstitutionName || null,
      degree: apiProfile.EducationalLevel || null,
      advancedStudyProgram: apiProfile.AdvancedStudyProgram || null,
      expectedGraduation: apiProfile.ExpectedGraduationYear || null,
      customStatus: apiProfile.StatusDescription || null,
      freelanceServices: apiProfile.StatusDescription || null,
      linkedIn: apiProfile.LinkedinURL || null,
      github: apiProfile.GithubURL || null,
      // Skills & Interests are comma-separated strings from DB
      skills: apiProfile.Skills
        ? apiProfile.Skills.split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        : [],
      interests: apiProfile.Interests
        ? apiProfile.Interests.split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        : [],
      careerInterests:
        apiProfile.CareerInterests || apiProfile.career_interests
          ? (apiProfile.CareerInterests || apiProfile.career_interests)
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean)
          : [],
      experiences: apiProfile.Experiences || [],
      portfolio: [],
      tracerStudyData: [],
    }
  }

  const fetchActivitySummary = async () => {
    try {
      const res = await apiFetch('/api/me/activity/summary')
      if (res.success && res.data) {
        activitySummary.value = res.data
      }
      return activitySummary.value
    } catch (e) {
      console.error('Failed to fetch activity summary:', e)
      return null
    }
  }

  const fetchMyProfile = async (role) => {
    if (role === 'partner') {
      return fetchCompanyProfile()
    }
    try {
      const res = await apiFetch('/api/profile')
      profile.value = adaptApiProfileToUI(res.data)

      // Also fetch portfolio
      const pfRes = await apiFetch('/api/portfolio').catch(() => ({ data: [] }))
      profile.value.portfolio = pfRes.data || []

      return profile.value
    } catch (e) {
      console.warn('Could not fetch profile, maybe missing?', e)
      return null
    }
  }

  const updateProfile = async (formData, forceEdit = null) => {
    // Rely on explicit edit resolution, fallback to checking ID
    const isEditing = forceEdit !== null ? forceEdit : !!profile.value?.id
    const method = isEditing ? 'PUT' : 'POST'

    const res = await apiFetch('/api/profile', {
      method,
      body: formData,
    })

    // Safety check because sometimes creation 201 returns data differently
    const apiProfile = res.data?.apiProfile || res.data || {}
    const updated = adaptApiProfileToUI(apiProfile)
    profile.value = { ...profile.value, ...updated }
    return profile.value
  }

  const fetchCompanyProfile = async () => {
    try {
      const res = await apiFetch('/api/company')
      companyProfile.value = res.data
      return res.data
    } catch (e) {
      console.warn('Could not fetch company profile', e)
      return null
    }
  }

  const updateCompanyProfile = async (data) => {
    const res = await apiFetch('/api/company', {
      method: companyProfile.value?.ID ? 'PUT' : 'POST',
      body: JSON.stringify(data),
    })
    companyProfile.value = res.data
    return res.data
  }

  const changeCompanyAffiliation = async (companyName) => {
    const res = await apiFetch('/api/company/affiliation', {
      method: 'PATCH',
      body: JSON.stringify({ company_name: companyName }),
    })
    await fetchCompanyProfile()
    return res.data
  }

  const deleteCompanyProfile = async () => {
    await apiFetch('/api/company', { method: 'DELETE' })
    companyProfile.value = null
  }

  const addPortfolioItem = async (formData) => {
    const res = await apiFetch('/api/portfolio', {
      method: 'POST',
      body: formData,
    })
    if (!profile.value.portfolio) profile.value.portfolio = []
    profile.value.portfolio.push(res.data)
    return res.data
  }

  const updatePortfolioItem = async (id, formData) => {
    const res = await apiFetch(`/api/portfolio/${id}`, {
      method: 'PUT',
      body: formData,
    })
    const idx = profile.value.portfolio.findIndex((p) => p.ID === id)
    if (idx !== -1) profile.value.portfolio[idx] = res.data
    return res.data
  }

  const deletePortfolioItem = async (id) => {
    await apiFetch(`/api/portfolio/${id}`, { method: 'DELETE' })
    if (profile.value.portfolio) {
      profile.value.portfolio = profile.value.portfolio.filter((p) => p.ID !== id)
    }
  }

  const addExperience = async (formData) => {
    const res = await apiFetch('/api/profile/experience', {
      method: 'POST',
      body: formData,
    })
    if (!profile.value.experiences) profile.value.experiences = []

    // Refresh the whole profile to instantly capture pre-loaded relationships (since the POST only returns success true typically)
    await fetchMyProfile(null)
    return res.data
  }

  const updateExperience = async (id, formData) => {
    const res = await apiFetch(`/api/profile/experience/${id}`, {
      method: 'PUT',
      body: formData,
    })
    await fetchMyProfile(null)
    return res.data
  }

  const deleteExperience = async (id) => {
    await apiFetch(`/api/profile/experience/${id}`, { method: 'DELETE' })
    if (profile.value.experiences) {
      profile.value.experiences = profile.value.experiences.filter((p) => p.ID !== id)
    }
  }

  const getUserById = async (id) => {
    // Attempting a pseudo-call, otherwise returning a mock if it fails since there's no endpoint
    try {
      const res = await apiFetch(`/api/users/${id}`)
      return res.data
    } catch (e) {
      return users.value.find((u) => u.id === id) || null
    }
  }

  const getAllUsers = () => {
    return users.value
  }

  // Cache: userId -> array of follower user objects
  const followersOf = ref({})
  const followingOf = ref({})

  const fetchFollowers = async (userId) => {
    try {
      const res = await apiFetch(`/api/users/${userId}/followers`)
      followersOf.value[userId] = res?.data || []
      return followersOf.value[userId]
    } catch (e) {
      console.error('Failed to fetch followers', e)
      return []
    }
  }

  const fetchFollowing = async (userId) => {
    try {
      const res = await apiFetch(`/api/users/${userId}/following`)
      followingOf.value[userId] = res?.data || []
      return followingOf.value[userId]
    } catch (e) {
      console.error('Failed to fetch following', e)
      return []
    }
  }

  // Follow / unfollow with local cache update
  const followUser = async (targetId) => {
    try {
      await apiFetch(`/api/users/${targetId}/follow`, { method: 'POST' })
      // Refresh followers list for the target
      await fetchFollowers(targetId)
      return true
    } catch (e) {
      console.error('Failed to follow user', e)
      return false
    }
  }

  const unfollowUser = async (targetId) => {
    try {
      await apiFetch(`/api/users/${targetId}/follow`, { method: 'DELETE' })
      await fetchFollowers(targetId)
      return true
    } catch (e) {
      console.error('Failed to unfollow user', e)
      return false
    }
  }

  // Helper: is the currently logged-in user following targetId?
  const isFollowingUser = (targetId, myId) => {
    const following = followingOf.value[myId] || []
    return following.some((f) => (f.ID || f.id) === targetId)
  }

  return {
    profile,
    companyProfile,
    activitySummary,
    users,
    fetchActivitySummary,
    fetchMyProfile,
    updateProfile,
    fetchCompanyProfile,
    updateCompanyProfile,
    deleteCompanyProfile,
    changeCompanyAffiliation,
    addPortfolioItem,
    updatePortfolioItem,
    deletePortfolioItem,
    addExperience,
    updateExperience,
    deleteExperience,
    getUserById,
    getAllUsers,
    followUser,
    unfollowUser,
    fetchFollowers,
    fetchFollowing,
    followersOf,
    followingOf,
    isFollowingUser,
  }
})
