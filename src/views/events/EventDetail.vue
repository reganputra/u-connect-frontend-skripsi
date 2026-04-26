<template>
  <div class="max-w-5xl mx-auto space-y-6">
    <div v-if="loadingInitial" class="py-12">
      <LoadingSpinner />
    </div>

    <BaseCard v-else-if="!event">
      <EmptyState
        title="Event not found"
        message="The event may have been deleted or is unavailable."
      />
      <div class="mt-4 flex justify-center">
        <BaseButton variant="secondary" @click="router.push('/events')">Back to Events</BaseButton>
      </div>
    </BaseCard>

    <template v-else>
      <BaseCard>
        <img
          v-if="event.photoUrl"
          :src="event.photoUrl"
          :alt="event.title"
          class="w-full h-80 object-cover rounded-lg mb-6"
        />

        <div class="flex flex-wrap items-start justify-between gap-4 mb-6">
          <div class="space-y-2 flex-1 min-w-60">
            <div class="flex items-center gap-3">
              <h1 class="text-3xl font-bold text-gray-900">{{ event.title }}</h1>
              <span :class="['badge', statusBadgeClass]">{{ prettyStatus }}</span>
            </div>
            <p class="text-gray-700 text-lg">{{ event.description || '-' }}</p>
          </div>

          <div class="flex items-center gap-2" v-if="isOwner">
            <BaseButton variant="secondary" @click="openEditModal">Edit Event</BaseButton>
            <BaseButton variant="danger" :loading="deleting" @click="handleDelete"
              >Delete Event</BaseButton
            >
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div class="space-y-4">
            <div>
              <p class="text-sm text-gray-600">Start Time</p>
              <p class="font-medium text-gray-900">{{ formatDate(event.startTime) }}</p>
            </div>
            <div>
              <p class="text-sm text-gray-600">Location</p>
              <p class="font-medium text-gray-900">{{ event.location || '-' }}</p>
            </div>
            <div>
              <p class="text-sm text-gray-600">Organizer</p>
              <p class="font-medium text-gray-900">{{ event.organizer || '-' }}</p>
            </div>
          </div>

          <div class="space-y-4">
            <div>
              <p class="text-sm text-gray-600">Capacity</p>
              <p class="font-medium text-gray-900">
                {{ participantsCount }} / {{ event.capacity || 'Unlimited' }} registered
              </p>
              <p
                :class="[
                  'text-sm font-medium',
                  !isFinite(remainingSeats) || remainingSeats > 0
                    ? 'text-green-600'
                    : 'text-red-600',
                ]"
              >
                {{ seatsLabel }}
              </p>
            </div>
            <div>
              <p class="text-sm text-gray-600">Created</p>
              <p class="font-medium text-gray-900">{{ formatDate(event.createdAt) }}</p>
            </div>
          </div>
        </div>

        <div
          class="pt-6 border-t border-gray-200 flex flex-wrap gap-3 justify-between items-center"
        >
          <div class="flex items-center gap-3" v-if="canRegister">
            <template v-if="!hasRSVP">
              <BaseButton
                variant="primary"
                :loading="submitting"
                :disabled="isRegisterDisabled"
                @click="handleRSVP"
              >
                Register Event
              </BaseButton>
              <span v-if="isRegisterDisabled" class="text-sm text-gray-500"
                >Registration unavailable for this event.</span
              >
            </template>
            <BaseButton v-else variant="secondary" :loading="submitting" @click="handleCancelRSVP">
              Cancel Registration
            </BaseButton>
          </div>

          <button
            v-if="!isOwner"
            @click="showReportModal = true"
            class="text-sm text-gray-500 hover:text-red-600 transition-colors"
          >
            Report Event
          </button>
        </div>
      </BaseCard>

      <BaseCard>
        <template #header>
          <div class="flex items-center justify-between gap-3">
            <h2 class="text-2xl font-semibold">Event Agenda</h2>
            <BaseButton v-if="isOwner" variant="outline" size="sm" @click="openAgendaFormForCreate">
              Add Agenda
            </BaseButton>
          </div>
        </template>

        <div v-if="event.agendas?.length" class="space-y-3">
          <div
            v-for="agenda in event.agendas"
            :key="agenda.id"
            class="p-3 rounded-lg border border-gray-200 flex flex-col md:flex-row md:items-center md:justify-between gap-3"
          >
            <div>
              <p class="font-medium text-gray-900">{{ agenda.description }}</p>
              <p class="text-sm text-gray-600">{{ formatTime(agenda.agendaTime) }}</p>
            </div>
            <div v-if="isOwner" class="flex items-center gap-2">
              <BaseButton variant="ghost" size="sm" @click="openAgendaFormForEdit(agenda)"
                >Edit</BaseButton
              >
              <BaseButton
                variant="danger"
                size="sm"
                :loading="agendaDeletingId === agenda.id"
                @click="handleDeleteAgenda(agenda.id)"
              >
                Delete
              </BaseButton>
            </div>
          </div>
        </div>
        <EmptyState v-else title="No agenda yet" message="Agenda items will appear here." />
      </BaseCard>

      <BaseCard>
        <template #header>
          <h2 class="text-2xl font-semibold">Participants ({{ participantsCount }})</h2>
        </template>

        <template v-if="isOwner">
          <p class="text-sm text-gray-600 mb-4">Total: {{ participantsCount }} participants</p>
          <div
            v-if="participantsData.length"
            class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3"
          >
            <div
              v-for="participant in participantsData"
              :key="participant.userId"
              class="flex items-center gap-2 p-3 bg-gray-50 rounded-lg"
            >
              <div
                class="w-8 h-8 bg-linear-to-br from-blue-500 to-indigo-500 rounded-full flex items-center justify-center text-white text-sm font-medium"
              >
                {{ participant.name.charAt(0) }}
              </div>
              <span class="text-sm font-medium text-gray-900 truncate">{{ participant.name }}</span>
            </div>
          </div>
          <EmptyState
            v-else
            title="No participants yet"
            message="Be the first one to register for this event."
          />
        </template>

        <template v-else>
          <p class="text-sm text-gray-600 mb-4">
            {{ participantsCount }} people registered for this event
          </p>
          <div
            v-if="displayedParticipants.length"
            class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3"
          >
            <div
              v-for="participant in displayedParticipants"
              :key="participant.userId"
              class="flex items-center gap-2 p-3 bg-gray-50 rounded-lg"
            >
              <div
                class="w-8 h-8 bg-linear-to-br from-blue-500 to-indigo-500 rounded-full flex items-center justify-center text-white text-sm font-medium"
              >
                {{ participant.name.charAt(0) }}
              </div>
              <span class="text-sm font-medium text-gray-900 truncate">{{ participant.name }}</span>
            </div>
          </div>
          <p v-if="participantsData.length > 5" class="text-xs text-gray-500 mt-3">
            Showing top 5 of {{ participantsCount }} participants
          </p>
          <EmptyState
            v-if="!participantsData.length"
            title="No participants yet"
            message="Be the first one to register for this event."
          />
        </template>
      </BaseCard>

      <BaseModal v-model="showEditModal">
        <template #title>Edit Event</template>
        <div class="space-y-4">
          <BaseInput v-model="editForm.title" label="Title" required />
          <BaseInput v-model="editForm.organizer" label="Organizer" />

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Description</label>
            <textarea v-model="editForm.description" class="input min-h-28" />
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <BaseInput v-model="editForm.startTime" type="datetime-local" label="Start Time" />
            <BaseInput v-model="editForm.capacity" type="number" min="0" label="Capacity" />
          </div>

          <BaseInput v-model="editForm.location" label="Location" />

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Event Photo</label>
            <input type="file" accept="image/*" class="input" @change="handleEditImageUpload" />
          </div>
        </div>

        <template #actions>
          <div class="flex justify-end gap-3">
            <BaseButton variant="secondary" @click="showEditModal = false">Cancel</BaseButton>
            <BaseButton variant="primary" :loading="updating" @click="handleUpdate"
              >Save Changes</BaseButton
            >
          </div>
        </template>
      </BaseModal>

      <BaseModal v-model="showAgendaModal">
        <template #title>{{ agendaForm.id ? 'Edit Agenda' : 'Add Agenda' }}</template>
        <div class="space-y-4">
          <BaseInput v-model="agendaForm.description" label="Description" required />
          <BaseInput v-model="agendaForm.agendaTime" type="time" label="Agenda Time" required />
        </div>
        <template #actions>
          <div class="flex justify-end gap-3">
            <BaseButton variant="secondary" @click="showAgendaModal = false">Cancel</BaseButton>
            <BaseButton variant="primary" :loading="agendaSubmitting" @click="handleAgendaSubmit">
              {{ agendaForm.id ? 'Update Agenda' : 'Create Agenda' }}
            </BaseButton>
          </div>
        </template>
      </BaseModal>

      <BaseModal v-model="showError">
        <template #title>Action Failed</template>
        <p class="text-gray-700">{{ errorMessage }}</p>
        <template #actions>
          <BaseButton variant="primary" @click="showError = false">Close</BaseButton>
        </template>
      </BaseModal>

      <ReportModal
        :show="showReportModal"
        :loading="reportingLoading"
        @close="showReportModal = false"
        @submit="handleReport"
      />
    </template>
  </div>

  <!-- Registration Reminder Toast -->
  <Transition name="reminder-toast">
    <div
      v-if="showReminderToast"
      class="fixed bottom-4 left-4 z-[100] max-w-sm w-full bg-white rounded-xl shadow-2xl border border-green-100 overflow-hidden"
    >
      <div class="p-4 flex items-start gap-3">
        <div class="flex-shrink-0 w-10 h-10 rounded-full bg-green-100 flex items-center justify-center text-green-600">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/>
          </svg>
        </div>
        <div class="flex-1 min-w-0">
          <h4 class="text-sm font-bold text-gray-900">Registration Successful! 🎉</h4>
          <p class="text-sm text-gray-600 mt-0.5">You will be reminded 24 hours before the event starts.</p>
        </div>
        <button @click="showReminderToast = false" class="flex-shrink-0 text-gray-400 hover:text-gray-500">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
          </svg>
        </button>
      </div>
      <div class="h-1 bg-green-500 animate-[shrink_6s_linear_forwards]"></div>
    </div>
  </Transition>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useEventsStore } from '@/stores/events'
import { useAuthStore } from '@/stores/auth'
import { useReportsStore } from '@/stores/reports'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseInput from '@/components/ui/BaseInput.vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import LoadingSpinner from '@/components/ui/LoadingSpinner.vue'
import ReportModal from '@/components/common/ReportModal.vue'

const route = useRoute()
const router = useRouter()
const eventsStore = useEventsStore()
const authStore = useAuthStore()
const reportsStore = useReportsStore()

const loadingInitial = ref(true)
const submitting = ref(false)
const updating = ref(false)
const deleting = ref(false)
const reportingLoading = ref(false)
const agendaSubmitting = ref(false)
const agendaDeletingId = ref(null)

const showEditModal = ref(false)
const showReportModal = ref(false)
const showError = ref(false)
const showAgendaModal = ref(false)
const errorMessage = ref('')
const showReminderToast = ref(false)
let reminderToastTimer = null

const editForm = ref({
  title: '',
  organizer: '',
  description: '',
  startTime: '',
  location: '',
  capacity: 0,
  photoFile: null,
})

const agendaForm = ref({
  id: null,
  description: '',
  agendaTime: '',
  baseDate: '',
})

const event = computed(() => {
  const id = Number(route.params.id)
  return eventsStore.currentEvent?.id === id
    ? eventsStore.currentEvent
    : eventsStore.getEventById(id) || eventsStore.currentEvent
})

const participantsData = computed(() => {
  return eventsStore.participants.map((participant) => ({
    userId: participant?.userId,
    name: participant?.name,
  }))
})

const displayedParticipants = computed(() => {
  return participantsData.value.slice(0, 5)
})

const participantsCount = computed(() => {
  // Use store's normalized participantsCount which now prioritizes AttendantCount from backend
  return event.value?.participantsCount || 0
})

const remainingSeats = computed(() => eventsStore.getRemainingSeats(Number(route.params.id)))

const hasRSVP = computed(() => {
  return eventsStore.hasRSVP(route.params.id, authStore.user?.id)
})

const isOwner = computed(() => {
  return Number(authStore.user?.id) === Number(event.value?.ownerId)
})

const canRegister = computed(
  () => ['student', 'alumni'].includes(authStore.user?.role) && !isOwner.value,
)

const currentStatus = computed(() => {
  if (!event.value) return 'upcoming'
  return eventsStore.getEventStatus(event.value)
})

const isRegisterDisabled = computed(() => {
  if (!event.value) return true
  if (['completed', 'cancelled', 'ongoing'].includes(currentStatus.value)) return true
  if (event.value.capacity > 0 && remainingSeats.value <= 0) return true
  return false
})

const prettyStatus = computed(() => currentStatus.value.replace('_', ' '))

const statusBadgeClass = computed(() => {
  return (
    {
      upcoming: 'badge-primary',
      ongoing: 'badge-success',
      completed: 'badge-warning',
      cancelled: 'badge-error',
    }[currentStatus.value] || 'badge-primary'
  )
})

const seatsLabel = computed(() => {
  if (!isFinite(remainingSeats.value)) return 'Unlimited seats'
  return `${remainingSeats.value} seats remaining`
})


const loadEvent = async () => {
  loadingInitial.value = true
  try {
    await eventsStore.fetchEventById(route.params.id)
    await eventsStore.fetchParticipants(route.params.id)
  } catch (error) {
    errorMessage.value = error?.message || 'Failed to load event detail.'
    showError.value = true
  } finally {
    loadingInitial.value = false
  }
}

onMounted(loadEvent)

watch(
  () => route.params.id,
  async () => {
    await loadEvent()
  },
)

const handleRSVP = async () => {
  submitting.value = true
  try {
    await eventsStore.rsvpEvent(route.params.id)
    // Show 24-hour reminder info toast
    if (reminderToastTimer) clearTimeout(reminderToastTimer)
    showReminderToast.value = true
    reminderToastTimer = setTimeout(() => { showReminderToast.value = false }, 6000)
  } catch (error) {
    errorMessage.value = error?.message || 'Failed to register for event.'
    showError.value = true
  } finally {
    submitting.value = false
  }
}

const handleCancelRSVP = async () => {
  submitting.value = true
  try {
    await eventsStore.cancelRSVP(route.params.id)
  } catch (error) {
    errorMessage.value = error?.message || 'Failed to cancel registration.'
    showError.value = true
  } finally {
    submitting.value = false
  }
}

const openEditModal = () => {
  if (!event.value) return

  editForm.value = {
    title: event.value.title || '',
    organizer: event.value.organizer || '',
    description: event.value.description || '',
    startTime: toDatetimeLocal(event.value.startTime),
    location: event.value.location || '',
    capacity: event.value.capacity || 0,
    photoFile: null,
  }
  showEditModal.value = true
}

const handleEditImageUpload = (e) => {
  editForm.value.photoFile = e.target.files?.[0] || null
}

const handleUpdate = async () => {
  updating.value = true
  try {
    await eventsStore.updateEvent(route.params.id, {
      title: editForm.value.title,
      organizer: editForm.value.organizer,
      description: editForm.value.description,
      startTime: editForm.value.startTime ? new Date(editForm.value.startTime).toISOString() : null,
      location: editForm.value.location,
      capacity: Number(editForm.value.capacity || 0),
      photoFile: editForm.value.photoFile,
    })

    await loadEvent()
    showEditModal.value = false
  } catch (error) {
    errorMessage.value = error?.message || 'Failed to update event.'
    showError.value = true
  } finally {
    updating.value = false
  }
}

const handleDelete = async () => {
  if (!confirm('Delete this event? This action cannot be undone.')) return

  deleting.value = true
  try {
    await eventsStore.deleteEvent(route.params.id)
    router.push('/events')
  } catch (error) {
    errorMessage.value = error?.message || 'Failed to delete event.'
    showError.value = true
  } finally {
    deleting.value = false
  }
}

const openAgendaFormForCreate = () => {
  agendaForm.value = {
    id: null,
    description: '',
    agendaTime: '',
    baseDate: event.value?.startTime || new Date().toISOString(),
  }
  showAgendaModal.value = true
}

const openAgendaFormForEdit = (agenda) => {
  agendaForm.value = {
    id: agenda.id,
    description: agenda.description,
    agendaTime: toTimeInput(agenda.agendaTime),
    baseDate: agenda.agendaTime || event.value?.startTime || new Date().toISOString(),
  }
  showAgendaModal.value = true
}

const handleAgendaSubmit = async () => {
  if (!agendaForm.value.description || !agendaForm.value.agendaTime) {
    errorMessage.value = 'Agenda description and time are required.'
    showError.value = true
    return
  }

  agendaSubmitting.value = true
  try {
    const payload = {
      description: agendaForm.value.description,
      agendaTime: combineDateWithTime(agendaForm.value.baseDate, agendaForm.value.agendaTime),
    }

    if (agendaForm.value.id) {
      await eventsStore.updateAgenda(agendaForm.value.id, payload, route.params.id)
    } else {
      await eventsStore.addAgenda(route.params.id, payload)
    }

    await loadEvent()
    showAgendaModal.value = false
  } catch (error) {
    errorMessage.value = error?.message || 'Failed to save agenda.'
    showError.value = true
  } finally {
    agendaSubmitting.value = false
  }
}

const handleDeleteAgenda = async (agendaId) => {
  if (!confirm('Delete this agenda item?')) return

  agendaDeletingId.value = agendaId
  try {
    await eventsStore.deleteAgenda(agendaId, route.params.id)
    await loadEvent()
  } catch (error) {
    errorMessage.value = error?.message || 'Failed to delete agenda.'
    showError.value = true
  } finally {
    agendaDeletingId.value = null
  }
}

const handleReport = async (reportData) => {
  reportingLoading.value = true
  try {
    await reportsStore.submitReport({
      target_type: 'event',
      target_id: Number(route.params.id),
      report_type: reportData.report_type,
      description: reportData.description || undefined,
    })
    showReportModal.value = false
    alert('Report submitted successfully.')
  } catch (e) {
    if (e.status === 409) {
      alert('You have already submitted a pending report for this event.')
    } else {
      errorMessage.value = e.message || 'Failed to submit report.'
      showError.value = true
    }
  } finally {
    reportingLoading.value = false
  }
}

const formatDate = (dateString) => {
  if (!dateString) return '-'

  const date = new Date(dateString)
  if (Number.isNaN(date.getTime())) return '-'

  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

const toDatetimeLocal = (dateString) => {
  if (!dateString) return ''

  const date = new Date(dateString)
  if (Number.isNaN(date.getTime())) return ''

  const timezoneOffsetMs = date.getTimezoneOffset() * 60 * 1000
  return new Date(date.getTime() - timezoneOffsetMs).toISOString().slice(0, 16)
}

const toTimeInput = (dateString) => {
  if (!dateString) return ''

  const date = new Date(dateString)
  if (Number.isNaN(date.getTime())) return ''

  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  return `${hours}:${minutes}`
}

const formatTime = (dateString) => {
  if (!dateString) return '-'

  const date = new Date(dateString)
  if (Number.isNaN(date.getTime())) return '-'

  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  })
}

const combineDateWithTime = (baseDateString, timeString) => {
  const baseDate = new Date(baseDateString)
  const [hours, minutes] = (timeString || '').split(':').map(Number)

  if (Number.isNaN(baseDate.getTime()) || Number.isNaN(hours) || Number.isNaN(minutes)) {
    return new Date().toISOString()
  }

  baseDate.setHours(hours, minutes, 0, 0)
  return baseDate.toISOString()
}
</script>

<style scoped>
.reminder-toast-enter-active,
.reminder-toast-leave-active {
  transition: all 0.35s ease;
}
.reminder-toast-enter-from {
  opacity: 0;
  transform: translateY(1rem);
}
.reminder-toast-leave-to {
  opacity: 0;
  transform: translateY(1rem);
}

@keyframes shrink {
  from { width: 100%; }
  to { width: 0%; }
}
</style>
