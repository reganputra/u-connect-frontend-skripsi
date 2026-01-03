import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useEventsStore = defineStore('events', () => {
  const events = ref([
    {
      id: 1,
      title: 'Alumni Networking Night',
      description:
        'Join us for an evening of networking with fellow alumni and industry professionals. This is a great opportunity to expand your professional network, share experiences, and discover new career opportunities. Light refreshments will be served.',
      date: '2024-02-15T18:00:00',
      location: 'Grand Ballroom, Campus Center',
      capacity: 100,
      imageUrl: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=800&h=400&fit=crop',
      organizer: {
        name: 'Alumni Relations Office',
        contact: 'alumni@university.edu',
      },
      createdBy: { id: 1, name: 'John Doe' },
      agenda: [
        { time: '18:00', activity: 'Registration & Welcome Drinks' },
        { time: '18:30', activity: 'Opening Remarks' },
        { time: '19:00', activity: 'Networking Session' },
        { time: '20:30', activity: 'Closing & Group Photo' },
      ],
      attendees: [
        { userId: 1, userName: 'John Doe' },
        { userId: 2, userName: 'Jane Smith' },
      ],
      reactions: {
        like: 5,
        love: 2,
        celebrate: 1,
        insightful: 0,
      },
      userReaction: null,
    },
    {
      id: 2,
      description:
        'Learn how to craft a compelling resume that stands out to employers. Our expert career counselors will guide you through best practices, common mistakes to avoid, and how to tailor your resume for different industries.',
      date: '2024-02-20T14:00:00',
      location: 'Room 301, Engineering Building',
      capacity: 50,
      imageUrl: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=800&h=400&fit=crop',
      organizer: {
        name: 'Career Development Center',
        contact: 'careers@university.edu',
      },
      createdBy: { id: 2, name: 'Jane Smith' },
      agenda: [
        { time: '14:00', activity: 'Introduction to Resume Writing' },
        { time: '14:30', activity: 'Resume Structure & Format' },
        { time: '15:00', activity: 'Hands-on Workshop' },
        { time: '15:45', activity: 'Q&A Session' },
      ],
      attendees: [{ userId: 3, userName: 'Bob Johnson' }],
      reactions: {
        like: 10,
        love: 0,
        celebrate: 0,
        insightful: 5,
      },
      userReaction: null,
    },
    {
      id: 3,
      title: 'Tech Talk: AI in Industry',
      description:
        'Industry experts discuss the latest trends in artificial intelligence and machine learning. Learn about real-world applications, career opportunities in AI, and how to prepare for the future of technology.',
      date: '2024-03-01T16:00:00',
      location: 'Auditorium A',
      capacity: 200,
      imageUrl: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=800&h=400&fit=crop',
      organizer: {
        name: 'Computer Science Department',
        contact: 'cs@university.edu',
      },
      createdBy: { id: 1, name: 'John Doe' },
      agenda: [
        { time: '16:00', activity: 'Welcome & Introduction' },
        { time: '16:15', activity: 'Keynote: AI Trends 2024' },
        { time: '17:00', activity: 'Panel Discussion' },
        { time: '17:45', activity: 'Networking & Refreshments' },
      ],
      attendees: [],
      reactions: {
        like: 25,
        love: 10,
        celebrate: 5,
        insightful: 20,
      },
      userReaction: null,
    },
    {
      id: 4,
      title: 'Annual Alumni Reunion 2024',
      description:
        'Celebrate with your fellow alumni at our annual reunion! Reconnect with old friends, meet new faces, and celebrate the achievements of our community. Special awards ceremony included.',
      date: '2023-12-10T10:00:00',
      location: 'University Stadium',
      capacity: 500,
      imageUrl: 'https://images.unsplash.com/photo-1523580494863-6f3031224c94?w=800&h=400&fit=crop',
      organizer: {
        name: 'Alumni Association',
        contact: 'reunion@university.edu',
      },
      createdBy: { id: 1, name: 'John Doe' },
      agenda: [
        { time: '10:00', activity: 'Registration & Coffee' },
        { time: '11:00', activity: 'Welcome Address' },
        { time: '12:00', activity: 'Lunch & Networking' },
        { time: '14:00', activity: 'Awards Ceremony' },
        { time: '16:00', activity: 'Campus Tour' },
      ],
      attendees: [
        { userId: 1, userName: 'John Doe' },
        { userId: 2, userName: 'Jane Smith' },
        { userId: 3, userName: 'Bob Johnson' },
      ],
      reactions: {
        like: 45,
        love: 30,
        celebrate: 50,
        insightful: 0,
      },
      userReaction: null,
    },
  ])

  const getEventById = (id) => {
    return events.value.find((e) => e.id === parseInt(id))
  }

  const getRemainingSeats = (eventId) => {
    const event = getEventById(eventId)
    if (!event) return 0
    return event.capacity - event.attendees.length
  }

  const hasRSVP = (eventId, userId) => {
    const event = getEventById(eventId)
    if (!event) return false
    return event.attendees.some((a) => a.userId === userId)
  }

  const getEventStatus = (event) => {
    const now = new Date()
    const eventDate = new Date(event.date)
    const eventEndDate = new Date(eventDate.getTime() + 4 * 60 * 60 * 1000)

    if (now < eventDate) return 'upcoming'
    if (now >= eventDate && now <= eventEndDate) return 'ongoing'
    return 'past'
  }

  const upcomingEvents = computed(() => {
    return events.value.filter((e) => getEventStatus(e) === 'upcoming')
  })

  const ongoingEvents = computed(() => {
    return events.value.filter((e) => getEventStatus(e) === 'ongoing')
  })

  const pastEvents = computed(() => {
    return events.value.filter((e) => getEventStatus(e) === 'past')
  })

  const rsvpEvent = async (eventId, userId, userName) => {
    const event = getEventById(eventId)
    if (!event) throw 'Event not found'

    if (hasRSVP(eventId, userId)) {
      throw 'Already registered for this event'
    }

    if (getRemainingSeats(eventId) === 0) {
      throw 'Event is full'
    }

    event.attendees.push({ userId, userName })

    // Trigger notification
    const { useNotificationsStore } = await import('./notifications')
    const notificationsStore = useNotificationsStore()
    notificationsStore.addNotification({
      type: 'event',
      title: 'Event RSVP Confirmed',
      message: `You've successfully registered for "${event.title}"`,
      link: `/events/${eventId}`,
    })
  }

  const cancelRSVP = (eventId, userId) => {
    const event = getEventById(eventId)
    if (!event) return

    const index = event.attendees.findIndex((a) => a.userId === userId)
    if (index !== -1) {
      event.attendees.splice(index, 1)
    }
  }

  const createEvent = async (eventData) => {
    const { useAuthStore } = await import('./auth')
    const { useActivityStore } = await import('./activity')

    const authStore = useAuthStore()
    const activityStore = useActivityStore()

    const newEvent = {
      id: events.value.length + 1,
      ...eventData,
      createdBy: { id: authStore.user.id, name: authStore.user.name },
      attendees: [],
      reactions: {
        like: 0,
        love: 0,
        celebrate: 0,
        insightful: 0,
      },
      userReaction: null,
    }
    events.value.unshift(newEvent)

    // Log Activity
    activityStore.logActivity(newEvent.createdBy.id, 'event', newEvent)

    // Trigger notification
    const { useNotificationsStore } = await import('./notifications')
    const notificationsStore = useNotificationsStore()
    notificationsStore.addNotification({
      type: 'event',
      title: 'New Event Created',
      message: `Event "${newEvent.title}" has been created successfully`,
      link: `/events/${newEvent.id}`,
    })

    return newEvent
  }

  const updateEvent = (eventId, updates) => {
    const event = getEventById(eventId)
    if (!event) return false

    // Update allowed fields
    if (updates.title) event.title = updates.title
    if (updates.description) event.description = updates.description
    if (updates.date) event.date = updates.date
    if (updates.location) event.location = updates.location
    if (updates.capacity) event.capacity = updates.capacity

    return true
  }

  const deleteEvent = (eventId) => {
    const index = events.value.findIndex((e) => e.id === parseInt(eventId))
    if (index !== -1) {
      events.value.splice(index, 1)
      return true
    }
    return false
  }

  const toggleReaction = (eventId, reactionType) => {
    const event = getEventById(eventId)
    if (!event) return

    // Remove previous reaction if exists
    if (event.userReaction) {
      if (event.reactions && event.reactions[event.userReaction]) {
        event.reactions[event.userReaction]--
      }
    }

    // Toggle reaction
    if (event.userReaction === reactionType) {
      event.userReaction = null
    } else {
      event.userReaction = reactionType
      if (!event.reactions) {
        event.reactions = { like: 0, love: 0, celebrate: 0, insightful: 0 }
      }
      event.reactions[reactionType]++
    }
  }

  return {
    events,
    upcomingEvents,
    ongoingEvents,
    pastEvents,
    getEventById,
    getRemainingSeats,
    hasRSVP,
    getEventStatus,
    rsvpEvent,
    cancelRSVP,
    createEvent,
    updateEvent,
    deleteEvent,
    toggleReaction,
  }
})
