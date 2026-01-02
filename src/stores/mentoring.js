import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useMentoringStore = defineStore('mentoring', () => {
  const mentors = ref([
    {
      id: 1,
      userId: 3,
      name: 'Sarah Johnson',
      jobTitle: 'Senior Product Manager',
      company: 'Google',
      skills: ['Product Management', 'Strategy', 'Leadership'],
      photo: null,
      bio: 'Helping aspiring PMs navigate their career path.',
      availability: true,
    },
    {
      id: 2,
      userId: 4,
      name: 'Michael Chen',
      jobTitle: 'Lead Software Architect',
      company: 'Microsoft',
      skills: ['System Design', 'Cloud Architecture', 'Microservices'],
      photo: null,
      bio: '15 years of experience in building scalable systems.',
      availability: true,
    },
  ])

  const sessions = ref([])

  function requestMentoring(mentorId, menteeData) {
    return new Promise((resolve) => {
      setTimeout(() => {
        const mentor = mentors.value.find((m) => m.id === mentorId)
        if (mentor) {
          const session = {
            id: sessions.value.length + 1,
            mentorId,
            mentorName: mentor.name,
            menteeId: menteeData.userId,
            menteeName: menteeData.userName,
            status: 'pending',
            requestedAt: new Date().toISOString(),
            schedule: null,
            notes: menteeData.message || '',
          }
          sessions.value.push(session)
          resolve(session)
        }
      }, 500)
    })
  }

  function getSessionById(id) {
    return sessions.value.find((s) => s.id === parseInt(id))
  }

  function updateSessionStatus(sessionId, status, schedule = null) {
    const session = getSessionById(sessionId)
    if (session) {
      session.status = status
      if (schedule) {
        session.schedule = schedule
      }
    }
  }

  return {
    mentors,
    sessions,
    requestMentoring,
    getSessionById,
    updateSessionStatus,
  }
})
