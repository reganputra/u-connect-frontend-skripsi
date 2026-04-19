<template>
  <div v-if="event" class="max-w-5xl mx-auto space-y-6">
    <!-- Event Header -->
    <BaseCard>
      <!-- Event Image -->
      <img
        v-if="event.imageUrl"
        :src="event.imageUrl"
        :alt="event.title"
        class="w-full h-80 object-cover rounded-lg mb-6"
      />

      <div class="flex items-start justify-between mb-4">
        <div class="flex-1">
          <div class="flex items-center gap-3 mb-2">
            <h1 class="text-3xl font-bold text-gray-900">{{ event.title }}</h1>
            <span :class="['badge', statusBadgeClass]">
              {{ eventsStore.getEventStatus(event) }}
            </span>
          </div>
          <p class="text-gray-700 text-lg">{{ event.description }}</p>

          <!-- Reactions -->
          <div class="flex items-center gap-3 mt-4">
            <ReactionPicker
              :reactions="event.reactions"
              :user-reaction="event.userReaction"
              @toggle="handleReactionToggle"
            />
          </div>
        </div>
      </div>

      <!-- Event Details Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div class="space-y-4">
          <div class="flex items-start gap-3">
            <svg
              class="w-6 h-6 text-gray-400 mt-1"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
            <div>
              <p class="text-sm text-gray-600">Date & Time</p>
              <p class="font-medium text-gray-900">{{ formatDate(event.date) }}</p>
            </div>
          </div>

          <div class="flex items-start gap-3">
            <svg
              class="w-6 h-6 text-gray-400 mt-1"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
              />
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
              />
            </svg>
            <div>
              <p class="text-sm text-gray-600">Location</p>
              <p class="font-medium text-gray-900">{{ event.location }}</p>
            </div>
          </div>
        </div>

        <div class="space-y-4">
          <div class="flex items-start gap-3">
            <svg
              class="w-6 h-6 text-gray-400 mt-1"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
              />
            </svg>
            <div>
              <p class="text-sm text-gray-600">Organized by</p>
              <p class="font-medium text-gray-900">{{ event.organizer.name }}</p>
              <p class="text-sm text-gray-600">{{ event.organizer.contact }}</p>
            </div>
          </div>

          <div class="flex items-start gap-3">
            <svg
              class="w-6 h-6 text-gray-400 mt-1"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
              />
            </svg>
            <div>
              <p class="text-sm text-gray-600">Capacity</p>
              <p class="font-medium text-gray-900">
                {{ event.attendees.length }} / {{ event.capacity }} registered
              </p>
              <p
                :class="[
                  'text-sm font-medium',
                  remainingSeats > 0 ? 'text-green-600' : 'text-red-600',
                ]"
              >
                {{ remainingSeats }} seats remaining
              </p>
            </div>
          </div>
        </div>
      </div>

      <!-- RSVP Button -->
      <div class="flex justify-center gap-4 pt-6 border-t border-gray-200">
        <BaseButton
          v-if="!hasRSVP && eventsStore.getEventStatus(event) === 'upcoming'"
          variant="primary"
          size="lg"
          :loading="loading"
          :disabled="remainingSeats === 0"
          @click="handleRSVP"
        >
          RSVP to Event
        </BaseButton>
        <BaseButton
          v-else-if="hasRSVP && eventsStore.getEventStatus(event) === 'upcoming'"
          variant="secondary"
          size="lg"
          :loading="loading"
          @click="handleCancelRSVP"
        >
          Cancel RSVP
        </BaseButton>
        <div v-else-if="eventsStore.getEventStatus(event) === 'past'" class="text-gray-600">
          This event has ended
        </div>
        <div
          v-else-if="eventsStore.getEventStatus(event) === 'ongoing'"
          class="text-green-600 font-medium"
        >
          Event is currently ongoing
        </div>
      </div>

      <!-- Edit/Delete Actions (Creator Only) -->
      <div
        v-if="authStore.user?.id === event.createdBy?.id"
        class="flex gap-2 pt-4 border-t border-gray-200 mt-4"
      >
        <BaseButton variant="secondary" size="sm" @click="openEditModal">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
            />
          </svg>
          Edit Event
        </BaseButton>
        <BaseButton variant="danger" size="sm" @click="handleDelete" :loading="deleting">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
            />
          </svg>
          Delete Event
        </BaseButton>
      </div>

      <!-- Report Button (For non-creators) -->
      <div
        v-if="authStore.user?.id !== event.createdBy?.id"
        class="flex justify-end pt-4 border-t border-gray-200 mt-4"
      >
        <button
          @click="showReportModal = true"
          class="text-sm text-gray-500 hover:text-red-600 flex items-center transition-colors"
        >
          <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
          Report Event
        </button>
      </div>
    </BaseCard>

    <!-- Event Agenda/Rundown -->
    <BaseCard v-if="event.agenda && event.agenda.length > 0">
      <template #header>
        <h2 class="text-2xl font-semibold">Event Agenda</h2>
      </template>
      <div class="space-y-3">
        <div
          v-for="(item, index) in event.agenda"
          :key="index"
          class="flex items-start gap-4 p-3 rounded-lg hover:bg-gray-50"
        >
          <div class="flex-shrink-0 w-20 text-right">
            <span
              class="inline-block px-3 py-1 bg-blue-100 text-blue-800 rounded-lg text-sm font-medium"
            >
              {{ item.time }}
            </span>
          </div>
          <div class="flex-1">
            <p class="text-gray-900 font-medium">{{ item.activity }}</p>
          </div>
        </div>
      </div>
    </BaseCard>

    <!-- Attendees List -->
    <BaseCard v-if="event.attendees.length > 0">
      <template #header>
        <h2 class="text-2xl font-semibold">Attendees ({{ event.attendees.length }})</h2>
      </template>
      <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
        <div
          v-for="attendee in event.attendees"
          :key="attendee.userId"
          class="flex items-center gap-2 p-3 bg-gray-50 rounded-lg"
        >
          <div
            class="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-sm font-medium"
          >
            {{ attendee.userName.charAt(0) }}
          </div>
          <span class="text-sm font-medium text-gray-900 truncate">{{ attendee.userName }}</span>
        </div>
      </div>
    </BaseCard>

    <!-- Edit Modal -->
    <div
      v-if="showEditModal"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      @click.self="showEditModal = false"
    >
      <BaseCard class="max-w-3xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <template #header>
          <h3 class="text-xl font-semibold">Edit Event</h3>
        </template>
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Event Title</label>
            <input v-model="editForm.title" type="text" class="input" />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Image (optional)</label>
            <input
              type="file"
              accept="image/*"
              class="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
              @change="handleImageUpload"
            />
            <p v-if="editForm.imageUrl" class="text-xs text-green-600 mt-1">Image selected</p>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Description</label>
            <textarea v-model="editForm.description" rows="4" class="input"></textarea>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Date & Time</label>
              <input v-model="editForm.date" type="datetime-local" class="input" />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Capacity</label>
              <input v-model.number="editForm.capacity" type="number" min="1" class="input" />
            </div>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Location</label>
            <input v-model="editForm.location" type="text" class="input" />
          </div>
          <div class="flex justify-end gap-3">
            <BaseButton variant="secondary" @click="showEditModal = false">Cancel</BaseButton>
            <BaseButton variant="primary" @click="handleUpdate" :loading="updating">Save Changes</BaseButton>
          </div>
        </div>
      </BaseCard>
    </div>

    <!-- Error Modal -->
    <BaseModal :show="showError" @close="showError = false">
      <template #title>Unable to RSVP</template>
      <p class="text-gray-700">{{ errorMessage }}</p>
      <template #footer>
        <BaseButton variant="primary" @click="showError = false">OK</BaseButton>
      </template>
    </BaseModal>

    <!-- Report Modal -->
    <ReportModal
      :show="showReportModal"
      :loading="reportingLoading"
      @close="showReportModal = false"
      @submit="handleReport"
    />
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useEventsStore } from '@/stores/events'
import { useAuthStore } from '@/stores/auth'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import ReportModal from '@/components/common/ReportModal.vue'
import ReactionPicker from '@/components/common/ReactionPicker.vue'
import { useReportsStore } from '@/stores/reports'

const route = useRoute()
const router = useRouter()
const eventsStore = useEventsStore()

const authStore = useAuthStore()
const reportsStore = useReportsStore()

const event = computed(() => eventsStore.getEventById(route.params.id))
const remainingSeats = computed(() => eventsStore.getRemainingSeats(parseInt(route.params.id)))
const hasRSVP = computed(() => eventsStore.hasRSVP(parseInt(route.params.id), authStore.user?.id))

const loading = ref(false)
const showError = ref(false)
const errorMessage = ref('')

const statusBadgeClass = computed(() => {
  if (!event.value) return 'badge-primary'
  const status = eventsStore.getEventStatus(event.value)
  return (
    {
      upcoming: 'badge-primary',
      ongoing: 'badge-success',
      past: 'badge-warning',
    }[status] || 'badge-primary'
  )
})

const handleRSVP = async () => {
  loading.value = true
  try {
    await eventsStore.rsvpEvent(parseInt(route.params.id), authStore.user.id, authStore.user.name)
  } catch (error) {
    errorMessage.value = error
    showError.value = true
  } finally {
    loading.value = false
  }
}

const handleCancelRSVP = () => {
  eventsStore.cancelRSVP(parseInt(route.params.id), authStore.user.id)
}

const handleReactionToggle = (type) => {
  eventsStore.toggleReaction(parseInt(route.params.id), type)
}

const showEditModal = ref(false)
const showReportModal = ref(false)
const reportingLoading = ref(false)
const updating = ref(false)
const deleting = ref(false)
const editForm = ref({
  title: '',
  description: '',
  date: '',
  location: '',
  capacity: 0,
  imageUrl: '',
})

const openEditModal = () => {
  if (event.value) {
    editForm.value = {
      title: event.value.title,
      description: event.value.description,
      date: new Date(event.value.date).toISOString().slice(0, 16),
      location: event.value.location,
      capacity: event.value.capacity,
      imageUrl: event.value.imageUrl,
    }
    showEditModal.value = true
  }
}

const handleUpdate = async () => {
  updating.value = true
  try {
    const success = await eventsStore.updateEvent(parseInt(route.params.id), editForm.value)
    if (success) {
      showEditModal.value = false
    }
  } finally {
    updating.value = false
  }
}

const handleImageUpload = (event) => {
  const file = event.target.files[0]
  if (file) {
    const reader = new FileReader()
    reader.onload = (e) => {
      editForm.value.imageUrl = e.target.result
    }
    reader.readAsDataURL(file)
  }
}

const handleReport = async (reportData) => {
  reportingLoading.value = true
  try {
    const success = await reportsStore.submitReport({
      type: 'event',
      contentId: event.value.id,
      contentTitle: event.value.title,
      reporterId: authStore.user.id,
      reporterName: authStore.user.name,
      ...reportData,
    })

    if (success) {
      alert('Report submitted successfully.')
      showReportModal.value = false
    }
  } catch (error) {
    alert('Failed to submit report.')
  } finally {
    reportingLoading.value = false
  }
}

const handleDelete = async () => {
  if (confirm('Are you sure you want to delete this event? This action cannot be undone.')) {
    deleting.value = true
    try {
      const success = await eventsStore.deleteEvent(parseInt(route.params.id))
      if (success) {
        router.push('/events')
      }
    } finally {
      deleting.value = false
    }
  }
}

const formatDate = (dateString) => {
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}
</script>
