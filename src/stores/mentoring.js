import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useMentoringStore = defineStore('mentoring', () => {
  // Mock Data
  const mentors = ref([
    {
      id: 1,
      userId: 2, // Jane Smith (Alumni)
      name: 'Jane Smith',
      company: 'Tech Corp',
      jobTitle: 'Senior Dev',
      expertise: ['Frontend', 'Vue.js', 'Career Advice'],
      bio: 'Experienced frontend developer with a passion for teaching.',
      maxMentees: 3,
      currentMentees: [], // User ID of mentees
      status: 'approved', // pending, approved, rejected
    },
    {
      id: 2,
      userId: 3, // Bob Johnson (Alumni)
      name: 'Bob Johnson',
      company: 'Data Inc',
      jobTitle: 'Data Scientist',
      expertise: ['Data Science', 'Python', 'Machine Learning'],
      bio: 'Data scientist helping students break into the field.',
      maxMentees: 2,
      currentMentees: [],
      status: 'pending',
    },
  ])

  const mentorshipRequests = ref([
    {
      id: 1,
      mentorId: 1,
      menteeId: 4, // Some student
      menteeName: 'Alice Student',
      message: 'I would love to learn from your experience in Vue.js.',
      status: 'pending', // pending, accepted, rejected
      createdAt: '2024-02-01T10:00:00',
    },
  ])

  const sessions = ref([
    {
      id: 1,
      mentorId: 1,
      menteeId: 99, // Changed ID to ensure default student (ID 1) has no sessions
      date: '2024-02-10T15:00:00',
      topic: 'Portfolio Review',
      notes: '',
      status: 'scheduled', // scheduled, completed, cancelled
      meetLink: 'https://meet.google.com/abc-defg-hij',
    },
  ])

  // Getters
  const getMentorByUserId = (userId) => mentors.value.find((m) => m.userId === userId)
  const getMentorById = (id) => mentors.value.find((m) => m.id === id)

  const getRequestsForMentor = (mentorId) =>
    mentorshipRequests.value.filter((r) => r.mentorId === mentorId && r.status === 'pending')

  const getMyMentorship = (studentId) => {
    // specific logic: a student can have one active mentor for simplicty, or multiple.
    // Let's assume 1:1 for now or check if they are in 'currentMentees' of any mentor
    const mentor = mentors.value.find((m) => m.currentMentees.includes(studentId))
    return mentor
  }

  // Actions
  const applyToBecomeMentor = (applicationData) => {
    const newApplication = {
      id: mentors.value.length + 1,
      ...applicationData,
      currentMentees: [],
      status: 'approved', // Auto-approved
    }
    mentors.value.push(newApplication)
    return newApplication
  }

  const approveMentor = (mentorId) => {
    const mentor = getMentorById(mentorId)
    if (mentor) mentor.status = 'approved'
  }

  const requestMentorship = (requestData) => {
    const newRequest = {
      id: mentorshipRequests.value.length + 1,
      ...requestData,
      status: 'pending',
      createdAt: new Date().toISOString(),
    }
    mentorshipRequests.value.push(newRequest)
    return newRequest
  }

  const respondToRequest = (requestId, status) => {
    const request = mentorshipRequests.value.find((r) => r.id === requestId)
    if (!request) return

    request.status = status
    if (status === 'accepted') {
      const mentor = getMentorById(request.mentorId)
      if (mentor) {
        mentor.currentMentees.push(request.menteeId)
      }
    }
  }

  const scheduleSession = (sessionData) => {
    const newSession = {
      id: sessions.value.length + 1,
      ...sessionData,
      status: 'scheduled',
    }
    sessions.value.push(newSession)
    return newSession
  }

  return {
    mentors,
    mentorshipRequests,
    sessions,
    getMentorByUserId,
    getMentorById,
    getRequestsForMentor,
    getMyMentorship,
    applyToBecomeMentor,
    approveMentor,
    requestMentorship,
    respondToRequest,
    scheduleSession,
  }
})
