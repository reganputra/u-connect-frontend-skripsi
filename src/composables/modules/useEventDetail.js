/**
 * Event Detail Composable
 *
 * Manages event detail view data, registration status, and agenda.
 *
 * @example
 * const {
 *   event,
 *   participants,
 *   hasRSVP,
 *   remainingSeats,
 *   loading,
 *   register,
 *   cancelRegistration,
 *   fetchEvent
 * } = useEventDetail(eventId)
 */

import { ref, computed } from 'vue'
import { useEventsStore } from '@/stores/events'
import { useAuthStore } from '@/stores/auth'

export function useEventDetail(eventId) {
  const eventsStore = useEventsStore()
  const authStore = useAuthStore()

  // Local loading state for this specific view
  const loading = ref(false)
  const error = ref(null)

  // Get event data from store
  const event = computed(() => {
    return eventsStore.getEventById(eventId.value || eventId)
  })

  const participants = computed(() => eventsStore.participants)

  const currentEvent = computed(() => eventsStore.currentEvent)

  // Computed properties
  const hasRSVP = computed(() => {
    if (!authStore.user?.id || !event.value) return false
    return eventsStore.hasRSVP(eventId.value || eventId, authStore.user.id)
  })

  const remainingSeats = computed(() => {
    return eventsStore.getRemainingSeats(eventId.value || eventId)
  })

  const isUpcoming = computed(() => {
    if (!event.value?.startTime) return false
    return new Date(event.value.startTime) > new Date()
  })

  const isFull = computed(() => {
    return remainingSeats.value <= 0
  })

  const canRegister = computed(() => {
    return isUpcoming.value && !hasRSVP.value && !isFull.value
  })

  // Actions
  const fetchEvent = async () => {
    loading.value = true
    error.value = null

    try {
      await eventsStore.fetchEventById(eventId.value || eventId)
      await eventsStore.fetchParticipants(eventId.value || eventId)
    } catch (err) {
      error.value = err?.message || 'Failed to load event'
    } finally {
      loading.value = false
    }
  }

  const register = async () => {
    loading.value = true
    error.value = null

    try {
      await eventsStore.rsvpEvent(eventId.value || eventId)
      await fetchEvent() // Refresh data
      return { success: true }
    } catch (err) {
      error.value = err?.message || 'Registration failed'
      return { success: false, error: err }
    } finally {
      loading.value = false
    }
  }

  const cancelRegistration = async () => {
    loading.value = true
    error.value = null

    try {
      await eventsStore.cancelRSVP(eventId.value || eventId)
      await fetchEvent() // Refresh data
      return { success: true }
    } catch (err) {
      error.value = err?.message || 'Cancellation failed'
      return { success: false, error: err }
    } finally {
      loading.value = false
    }
  }

  const addAgenda = async (payload) => {
    loading.value = true
    error.value = null

    try {
      await eventsStore.addAgenda(eventId.value || eventId, payload)
      return { success: true }
    } catch (err) {
      error.value = err?.message || 'Failed to add agenda'
      return { success: false, error: err }
    } finally {
      loading.value = false
    }
  }

  return {
    // Data
    event,
    currentEvent,
    participants,
    loading,
    error,

    // Computed
    hasRSVP,
    remainingSeats,
    isUpcoming,
    isFull,
    canRegister,

    // Actions
    fetchEvent,
    register,
    cancelRegistration,
    addAgenda,
  }
}

export default useEventDetail
