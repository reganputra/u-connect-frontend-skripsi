import { defineStore } from 'pinia'
import { ref } from 'vue'
import { apiFetch } from '@/utils/api'

export const useMentoringStore = defineStore('mentoring', () => {
  // ─── State ───────────────────────────────────────────────────────────────
  const myMentorProfile = ref(null) // alumni: own mentor profile (UserProfile shape)
  const incomingRequests = ref([]) // alumni: all requests sent to me
  const mentees = ref([]) // alumni: approved mentees (MentorRequest records)
  const mentorSessions = ref([]) // alumni: sessions where I am mentor

  const mentors = ref([]) // student: paginated mentor list
  const mentorsTotal = ref(0)
  const recommendations = ref([]) // student: CBF ranked list
  const recommendationsNoLemma = ref([]) // student: CBF ranked list (no bilingual lemmatizer)
  const myRequests = ref([]) // student: all requests I sent
  const myApprovedMentors = ref([]) // student: approved mentors
  const studentSessions = ref([]) // student: sessions where I am student

  const loading = ref(false)
  const error = ref(null)

  // ─── Helpers ─────────────────────────────────────────────────────────────
  const setError = (e) => {
    error.value = e?.message || 'Terjadi kesalahan'
  }
  const clearError = () => {
    error.value = null
  }

  // ─── Alumni / Mentor Actions ──────────────────────────────────────────────

  const registerAsMentor = async ({ mentor_bio, mentor_quota }) => {
    clearError()
    const res = await apiFetch('/api/mentor/register', {
      method: 'POST',
      body: JSON.stringify({ mentor_bio, mentor_quota }),
    })
    myMentorProfile.value = res?.data || null
    return res?.data
  }

  const fetchMentorProfile = async () => {
    clearError()
    try {
      const res = await apiFetch('/api/mentor/profile')
      myMentorProfile.value = res?.data || null
      return res?.data
    } catch (e) {
      // 404 means not registered as mentor yet — not a hard error
      if (e?.status === 404 || e?.message?.includes('404')) {
        myMentorProfile.value = null
        return null
      }
      setError(e)
      return null
    }
  }

  const updateMentorProfile = async ({ mentor_bio, mentor_quota }) => {
    clearError()
    const res = await apiFetch('/api/mentor/profile', {
      method: 'PUT',
      body: JSON.stringify({ mentor_bio, mentor_quota }),
    })
    myMentorProfile.value = res?.data || myMentorProfile.value
    return res?.data
  }

  const unregisterAsMentor = async () => {
    clearError()
    const res = await apiFetch('/api/mentor/unregister', { method: 'DELETE' })
    myMentorProfile.value = null
    return res?.data
  }

  const fetchIncomingRequests = async () => {
    clearError()
    try {
      const res = await apiFetch('/api/mentor/requests')
      incomingRequests.value = Array.isArray(res?.data) ? res.data : []
    } catch (e) {
      setError(e)
      incomingRequests.value = []
    }
  }

  const approveRequest = async (id) => {
    clearError()
    const res = await apiFetch(`/api/mentor/requests/${id}/approve`, { method: 'PATCH' })
    await fetchIncomingRequests()
    await fetchMentees()
    return res?.data
  }

  const rejectRequest = async (id, reason = '') => {
    clearError()
    const res = await apiFetch(`/api/mentor/requests/${id}/reject`, {
      method: 'PATCH',
      body: JSON.stringify({ reason }),
    })
    await fetchIncomingRequests()
    return res?.data
  }

  const fetchMentees = async () => {
    clearError()
    try {
      const res = await apiFetch('/api/mentor/mentees')
      mentees.value = Array.isArray(res?.data) ? res.data : []
    } catch (e) {
      setError(e)
      mentees.value = []
    }
  }

  const endMentorship = async (requestId, reason = '') => {
    clearError()
    const res = await apiFetch(`/api/mentor/mentees/${requestId}/end`, {
      method: 'PATCH',
      body: JSON.stringify({ reason }),
    })
    await fetchMentees()
    await fetchMentorSessions() // Refresh sessions as they might be cancelled
    return res?.data
  }

  const createSession = async ({ student_id, topic, notes, session_date }) => {
    clearError()
    const res = await apiFetch('/api/mentor/sessions', {
      method: 'POST',
      body: JSON.stringify({ student_id, topic, notes, session_date }),
    })
    await fetchMentorSessions()
    return res?.data
  }

  const fetchMentorSessions = async () => {
    clearError()
    try {
      const res = await apiFetch('/api/mentor/sessions')
      mentorSessions.value = Array.isArray(res?.data) ? res.data : []
    } catch (e) {
      setError(e)
      mentorSessions.value = []
    }
  }

  const updateSession = async (id, payload) => {
    clearError()
    const res = await apiFetch(`/api/mentor/sessions/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    })
    await fetchMentorSessions()
    return res?.data
  }

  // ─── Student Actions ──────────────────────────────────────────────────────

  const fetchAvailableMentors = async ({ page = 1, limit = 10, search = '' } = {}) => {
    clearError()
    loading.value = true
    try {
      const params = new URLSearchParams({ page, limit })
      if (search) params.set('search', search)
      const res = await apiFetch(`/api/mentors?${params}`)
      mentors.value = res?.data?.data || []
      mentorsTotal.value = res?.data?.total || 0
    } catch (e) {
      setError(e)
      mentors.value = []
    } finally {
      loading.value = false
    }
  }

  const fetchMentorDetail = async (id) => {
    clearError()
    const res = await apiFetch(`/api/mentors/${id}`)
    return res?.data || null
  }

  const fetchRecommendations = async ({ q = '', top = 5 } = {}) => {
    clearError()
    loading.value = true
    try {
      let res
      if (q) {
        res = await apiFetch(`/api/mentors/recommend/search`, {
          method: 'POST',
          body: JSON.stringify({ query: q, top }),
        })
      } else {
        res = await apiFetch(`/api/mentors/recommend?top=${top}`)
      }
      recommendations.value = Array.isArray(res?.data) ? res.data : []
    } catch (e) {
      setError(e)
      recommendations.value = []
    } finally {
      loading.value = false
    }
  }

  /**
   * Fetch mentor recommendations using the no-lemma CBF variant
   * (endpoint: GET /api/mentors/recommend-no-lemma)
   */
  const fetchRecommendationsNoLemma = async ({ q = '', top = 5 } = {}) => {
    clearError()
    try {
      const params = new URLSearchParams({ top })
      if (q) params.set('q', q)
      const res = await apiFetch(`/api/mentors/recommend-no-lemma?${params}`)
      recommendationsNoLemma.value = Array.isArray(res?.data) ? res.data : []
    } catch (e) {
      setError(e)
      recommendationsNoLemma.value = []
    }
  }

  const requestMentoring = async (mentorId, { message = '', similarity_score = null } = {}) => {
    clearError()
    const body = {}
    if (message) body.message = message
    if (similarity_score !== null) body.similarity_score = similarity_score
    const res = await apiFetch(`/api/mentors/${mentorId}/request`, {
      method: 'POST',
      body: JSON.stringify(body),
    })
    await fetchMyRequests()
    return res?.data
  }

  const withdrawRequest = async (requestId) => {
    clearError()
    const res = await apiFetch(`/api/student/requests/${requestId}`, { method: 'DELETE' })
    await fetchMyRequests()
    return res?.data
  }

  const fetchMyApprovedMentors = async () => {
    clearError()
    try {
      const res = await apiFetch('/api/student/mentors')
      myApprovedMentors.value = Array.isArray(res?.data) ? res.data : []
    } catch (e) {
      setError(e)
      myApprovedMentors.value = []
    }
  }

  const fetchMyRequests = async () => {
    clearError()
    try {
      const res = await apiFetch('/api/student/requests')
      myRequests.value = Array.isArray(res?.data) ? res.data : []
    } catch (e) {
      setError(e)
      myRequests.value = []
    }
  }

  const createStudentSession = async ({ mentor_id, topic, notes, session_date }) => {
    clearError()
    const res = await apiFetch('/api/student/sessions', {
      method: 'POST',
      body: JSON.stringify({ mentor_id, topic, notes, session_date }),
    })
    await fetchStudentSessions()
    return res?.data
  }

  const fetchStudentSessions = async () => {
    clearError()
    try {
      const res = await apiFetch('/api/student/sessions')
      studentSessions.value = Array.isArray(res?.data) ? res.data : []
    } catch (e) {
      setError(e)
      studentSessions.value = []
    }
  }

  return {
    // State
    myMentorProfile,
    incomingRequests,
    mentees,
    mentorSessions,
    mentors,
    mentorsTotal,
    recommendations,
    recommendationsNoLemma,
    myRequests,
    myApprovedMentors,
    studentSessions,
    loading,
    error,
    // Alumni actions
    registerAsMentor,
    fetchMentorProfile,
    updateMentorProfile,
    unregisterAsMentor,
    fetchIncomingRequests,
    approveRequest,
    rejectRequest,
    fetchMentees,
    endMentorship,
    createSession,
    fetchMentorSessions,
    updateSession,
    // Student actions
    fetchAvailableMentors,
    fetchMentorDetail,
    fetchRecommendations,
    fetchRecommendationsNoLemma,
    requestMentoring,
    withdrawRequest,
    fetchMyApprovedMentors,
    fetchMyRequests,
    createStudentSession,
    fetchStudentSessions,
  }
})
