import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { apiFetch } from '@/utils/api'
import {
  extractField,
  extractArray,
  normalizeEvent,
  normalizeParticipant,
  normalizeAgenda,
} from '@/utils/normalizers'

export const useEventsStore = defineStore('events', () => {
  const events = ref([])
  const currentEvent = ref(null)
  const participants = ref([])
  const myOwnedEvents = ref([])
  const myRegisteredEvents = ref([])
  const pagination = ref({
    total: 0,
    page: 1,
    limit: 10,
  })
  const loading = ref(false)

  const getEventId = (event) => extractField(event, ['id', 'ID', 'event_id'], null)

  const syncEventState = (eventId, updates = {}) => {
    const targetId = Number(eventId)

    const mergeInto = (event) => {
      if (!event || Number(event.id) !== targetId) return event
      return {
        ...event,
        ...updates,
      }
    }

    const index = events.value.findIndex((event) => Number(event.id) === targetId)
    if (index !== -1) {
      events.value[index] = mergeInto(events.value[index])
    }

    if (currentEvent.value && Number(currentEvent.value.id) === targetId) {
      currentEvent.value = mergeInto(currentEvent.value)
    }
  }

  // Use centralized normalizer with store-specific ID extraction
  const normalizeEventWithStoreId = (item) => {
    const normalized = normalizeEvent(item)
    // Override ID if needed
    normalized.id = getEventId(item) || normalized.id
    return normalized
  }

  const getEventById = (id) => {
    const targetId = parseInt(id)
    if (currentEvent.value && currentEvent.value.id === targetId) {
      return currentEvent.value
    }
    return events.value.find((e) => e.id === targetId)
  }

  const getRemainingSeats = (eventId) => {
    const event = getEventById(eventId)
    if (!event) return 0

    if (event.seatLeft !== null && event.seatLeft !== undefined) {
      return event.seatLeft
    }

    if (!event.capacity || event.capacity <= 0) {
      return Infinity
    }

    const usedSeats = event.participantsCount ?? event.participants?.length ?? 0
    return Math.max(0, event.capacity - usedSeats)
  }

  const hasRSVP = (eventId, userId) => {
    if (!userId) return false
    const targetId = parseInt(eventId)

    // Check in participants list (most up-to-date for current event)
    if (participants.value.length > 0 && targetId === Number(currentEvent.value?.id)) {
      const foundInParticipants = participants.value.some(
        (p) => Number(p?.userId) === Number(userId),
      )
      if (foundInParticipants) return true
    }

    const event = getEventById(targetId)
    if (!event) return false

    const eventParticipants = event.participants || []
    return eventParticipants.some((p) => Number(p?.userId) === Number(userId))
  }

  const getEventStatus = (event) => {
    if (event?.status) return event.status

    const now = new Date()
    const eventDate = new Date(event.startTime || event.date)

    if (Number.isNaN(eventDate.getTime())) return 'upcoming'

    if (now < eventDate) return 'upcoming'
    return 'completed'
  }

  const upcomingEvents = computed(() => {
    return events.value.filter((e) => getEventStatus(e) === 'upcoming')
  })

  const ongoingEvents = computed(() => {
    return events.value.filter((e) => getEventStatus(e) === 'ongoing')
  })

  const pastEvents = computed(() => {
    return events.value.filter((e) => getEventStatus(e) === 'completed')
  })

  const fetchEvents = async (params = {}) => {
    loading.value = true
    try {
      const queryParams = new URLSearchParams()
      if (params.page) queryParams.append('page', params.page)
      if (params.limit) queryParams.append('limit', params.limit)

      const query = queryParams.toString()
      const endpoint = query ? `/api/events?${query}` : '/api/events'
      const res = await apiFetch(endpoint)

      const list = extractArray(res?.data, 'events', 'Events')
      events.value = list.map(normalizeEventWithStoreId)
      pagination.value = {
        total: res?.data?.total || events.value.length,
        page: res?.data?.page || 1,
        limit: res?.data?.limit || 10,
      }
    } catch (error) {
      console.error('Failed to fetch events:', error)
      throw error
    } finally {
      loading.value = false
    }
  }

  const fetchMyOwnedEvents = async (params = {}) => {
    loading.value = true
    try {
      const queryParams = new URLSearchParams()
      if (params.page) queryParams.append('page', params.page)
      if (params.limit) queryParams.append('limit', params.limit)

      const res = await apiFetch(`/api/events/mine/owned?${queryParams.toString()}`)
      const payload = res?.data || {}
      const list = extractArray(res?.data, 'events', 'Events')
      myOwnedEvents.value = list.map(normalizeEventWithStoreId)
    } catch (error) {
      console.error('Failed to fetch my owned events:', error)
      throw error
    } finally {
      loading.value = false
    }
  }

  const fetchMyRegisteredEvents = async (params = {}) => {
    loading.value = true
    try {
      const queryParams = new URLSearchParams()
      if (params.page) queryParams.append('page', params.page)
      if (params.limit) queryParams.append('limit', params.limit)

      const res = await apiFetch(`/api/events/mine/registered?${queryParams.toString()}`)
      const payload = res?.data || {}
      const list = extractArray(res?.data, 'events', 'Events')
      myRegisteredEvents.value = list.map(normalizeEventWithStoreId)
    } catch (error) {
      console.error('Failed to fetch my registered events:', error)
      throw error
    } finally {
      loading.value = false
    }
  }

  const fetchEventById = async (eventId) => {
    loading.value = true
    try {
      const res = await apiFetch(`/api/events/${eventId}`)
      const normalized = normalizeEventWithStoreId(res?.data)
      currentEvent.value = normalized

      const index = events.value.findIndex((event) => event.id === normalized.id)
      if (index !== -1) {
        events.value[index] = normalized
      }

      participants.value = normalized.participants || []
      return normalized
    } catch (error) {
      console.error('Failed to fetch event detail:', error)
      throw error
    } finally {
      loading.value = false
    }
  }

  const fetchParticipants = async (eventId, params = {}) => {
    loading.value = true
    try {
      const queryParams = new URLSearchParams()
      if (params.page) queryParams.append('page', params.page)
      if (params.limit) queryParams.append('limit', params.limit)
      const query = queryParams.toString()

      const endpoint = query
        ? `/api/events/${eventId}/participants?${query}`
        : `/api/events/${eventId}/participants`

      const res = await apiFetch(endpoint)
      const payload = res?.data || {}
      const participantList = extractArray(payload, 'participants', 'Participants', 'data', 'Data')
      participants.value = participantList.map(normalizeParticipant)

      syncEventState(eventId, {
        participants: participants.value,
        participantsCount: participants.value.length,
      })

      return participants.value
    } catch (error) {
      console.error('Failed to fetch participants:', error)
      throw error
    } finally {
      loading.value = false
    }
  }

  const createEvent = async (eventData) => {
    loading.value = true
    try {
      const formData = new FormData()
      formData.append('title', eventData.title)
      if (eventData.organizer) formData.append('organizer', eventData.organizer)
      if (eventData.description) formData.append('description', eventData.description)
      if (eventData.location) formData.append('location', eventData.location)
      if (eventData.capacity !== undefined && eventData.capacity !== null) {
        formData.append('capacity', String(eventData.capacity))
      }
      if (eventData.startTime) formData.append('start_time', eventData.startTime)
      if (eventData.photoFile) formData.append('photo', eventData.photoFile)

      const res = await apiFetch('/api/events', {
        method: 'POST',
        body: formData,
      })

      const createdEvent = normalizeEventWithStoreId(res?.data)
      events.value.unshift(createdEvent)
      pagination.value.total += 1
      return createdEvent
    } catch (error) {
      console.error('Failed to create event:', error)
      throw error
    } finally {
      loading.value = false
    }
  }

  const updateEvent = async (eventId, updates) => {
    loading.value = true
    try {
      const formData = new FormData()
      if (updates.title) formData.append('title', updates.title)
      if (updates.organizer) formData.append('organizer', updates.organizer)
      if (updates.description) formData.append('description', updates.description)
      if (updates.location) formData.append('location', updates.location)
      if (updates.capacity !== undefined && updates.capacity !== null) {
        formData.append('capacity', String(updates.capacity))
      }
      if (updates.startTime) formData.append('start_time', updates.startTime)
      if (updates.photoFile) formData.append('photo', updates.photoFile)

      const res = await apiFetch(`/api/events/${eventId}`, {
        method: 'PUT',
        body: formData,
      })

      const updatedEvent = normalizeEventWithStoreId(res?.data)
      syncEventState(eventId, updatedEvent)

      return updatedEvent
    } catch (error) {
      console.error('Failed to update event:', error)
      throw error
    } finally {
      loading.value = false
    }
  }

  const deleteEvent = async (eventId) => {
    loading.value = true
    try {
      const res = await apiFetch(`/api/events/${eventId}`, {
        method: 'DELETE',
      })

      if (res?.success) {
        events.value = events.value.filter((event) => event.id !== Number(eventId))
        if (currentEvent.value?.id === Number(eventId)) {
          currentEvent.value = null
        }
        pagination.value.total = Math.max(0, pagination.value.total - 1)
      }

      return true
    } catch (error) {
      console.error('Failed to delete event:', error)
      throw error
    } finally {
      loading.value = false
    }
  }

  const rsvpEvent = async (eventId) => {
    loading.value = true
    try {
      await apiFetch(`/api/events/${eventId}/register`, {
        method: 'POST',
      })
      // Clear local participants list to force refresh or just re-fetch
      await Promise.all([fetchEventById(eventId), fetchParticipants(eventId)])
      return true
    } catch (error) {
      console.error('Failed to register for event:', error)
      throw error
    } finally {
      loading.value = false
    }
  }

  const cancelRSVP = async (eventId) => {
    loading.value = true
    try {
      await apiFetch(`/api/events/${eventId}/register`, {
        method: 'DELETE',
      })
      // When cancelling, the backend might remove the record.
      // We re-fetch to get updated AttendantCount and participants list.
      await Promise.all([fetchEventById(eventId), fetchParticipants(eventId)])
      return true
    } catch (error) {
      console.error('Failed to cancel event registration:', error)
      throw error
    } finally {
      loading.value = false
    }
  }

  const addAgenda = async (eventId, payload) => {
    loading.value = true
    try {
      const res = await apiFetch(`/api/events/${eventId}/agenda`, {
        method: 'POST',
        body: JSON.stringify({
          description: payload.description,
          agenda_time: payload.agendaTime,
        }),
      })

      await fetchEventById(eventId)
      return res?.data
    } catch (error) {
      console.error('Failed to add event agenda:', error)
      throw error
    } finally {
      loading.value = false
    }
  }

  const updateAgenda = async (agendaId, payload, eventId) => {
    loading.value = true
    try {
      const res = await apiFetch(`/api/agenda/${agendaId}`, {
        method: 'PUT',
        body: JSON.stringify({
          description: payload.description,
          agenda_time: payload.agendaTime,
        }),
      })

      if (eventId) {
        await fetchEventById(eventId)
      }

      return res?.data
    } catch (error) {
      console.error('Failed to update agenda:', error)
      throw error
    } finally {
      loading.value = false
    }
  }

  const deleteAgenda = async (agendaId, eventId) => {
    loading.value = true
    try {
      await apiFetch(`/api/agenda/${agendaId}`, {
        method: 'DELETE',
      })

      if (eventId) {
        await fetchEventById(eventId)
      }

      return true
    } catch (error) {
      console.error('Failed to delete agenda:', error)
      throw error
    } finally {
      loading.value = false
    }
  }

  return {
    events,
    currentEvent,
    participants,
    myOwnedEvents,
    myRegisteredEvents,
    pagination,
    loading,
    upcomingEvents,
    ongoingEvents,
    pastEvents,
    getEventById,
    getRemainingSeats,
    hasRSVP,
    getEventStatus,
    fetchEvents,
    fetchMyOwnedEvents,
    fetchMyRegisteredEvents,
    fetchEventById,
    fetchParticipants,
    rsvpEvent,
    cancelRSVP,
    createEvent,
    updateEvent,
    deleteEvent,
    addAgenda,
    updateAgenda,
    deleteAgenda,
  }
})
