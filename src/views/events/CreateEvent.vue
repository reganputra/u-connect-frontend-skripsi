<template>
  <div class="max-w-4xl mx-auto space-y-6">
    <div class="flex items-center justify-between">
      <h1 class="text-3xl font-bold text-gray-900">Create Event</h1>
      <router-link to="/events">
        <BaseButton variant="secondary">Cancel</BaseButton>
      </router-link>
    </div>

    <BaseCard>
      <form @submit.prevent="handleSubmit" class="space-y-6">
        <!-- Event Image Upload -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Event Image</label>
          <div
            class="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-500 transition-colors"
          >
            <input
              type="file"
              ref="fileInput"
              @change="handleImageSelect"
              accept="image/*"
              class="hidden"
            />

            <div v-if="imagePreview" class="relative">
              <img :src="imagePreview" alt="Preview" class="max-h-64 mx-auto rounded-lg" />
              <button
                type="button"
                @click="removeImage"
                class="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full hover:bg-red-600"
              >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            <div v-else @click="$refs.fileInput.click()" class="cursor-pointer">
              <svg
                class="mx-auto h-12 w-12 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
              <p class="mt-2 text-sm text-gray-600">Click to upload event image</p>
              <p class="text-xs text-gray-500">PNG, JPG, GIF up to 10MB</p>
            </div>
          </div>
          <p class="text-xs text-gray-500 mt-1">
            Note: This is a demo. Images will use placeholder URLs.
          </p>
        </div>

        <!-- Event Title -->
        <BaseInput
          v-model="formData.title"
          label="Event Title"
          placeholder="Enter event title"
          required
        />

        <!-- Event Description -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Description</label>
          <textarea
            v-model="formData.description"
            placeholder="Describe your event..."
            class="input min-h-32"
            required
          />
        </div>

        <!-- Date & Time -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <BaseInput v-model="formData.date" label="Date" type="datetime-local" required />
          <BaseInput v-model="formData.capacity" label="Capacity" type="number" min="1" required />
        </div>

        <!-- Location -->
        <BaseInput
          v-model="formData.location"
          label="Location"
          placeholder="Event venue"
          required
        />

        <!-- Organizer Info -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <BaseInput
            v-model="formData.organizerName"
            label="Organizer Name"
            placeholder="Organization or person"
            required
          />
          <BaseInput
            v-model="formData.organizerContact"
            label="Contact Email"
            type="email"
            placeholder="contact@example.com"
            required
          />
        </div>

        <!-- Agenda -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Event Agenda</label>
          <div class="space-y-3">
            <div v-for="(item, index) in formData.agenda" :key="index" class="flex gap-2">
              <input v-model="item.time" type="time" class="input w-32" placeholder="Time" />
              <input
                v-model="item.activity"
                type="text"
                class="input flex-1"
                placeholder="Activity"
              />
              <button
                type="button"
                @click="removeAgendaItem(index)"
                class="px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg"
              >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                  />
                </svg>
              </button>
            </div>
            <button
              type="button"
              @click="addAgendaItem"
              class="text-sm text-blue-600 hover:text-blue-700 font-medium"
            >
              + Add Agenda Item
            </button>
          </div>
        </div>

        <!-- Submit Button -->
        <div class="flex gap-3 pt-4">
          <BaseButton type="submit" variant="primary" size="lg" :disabled="loading">
            <LoadingSpinner v-if="loading" class="w-5 h-5" />
            <span v-else>Create Event</span>
          </BaseButton>
          <router-link to="/events">
            <BaseButton type="button" variant="secondary" size="lg">Cancel</BaseButton>
          </router-link>
        </div>
      </form>
    </BaseCard>

    <!-- Success Modal -->
    <BaseModal :show="showSuccess" @close="$router.push('/events')">
      <template #title>Event Created!</template>
      <p class="text-gray-700">
        Your event has been created successfully and is now visible to all users.
      </p>
      <template #footer>
        <BaseButton variant="primary" @click="$router.push('/events')">View Events</BaseButton>
      </template>
    </BaseModal>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useEventsStore } from '@/stores/events'
import { useAuthStore } from '@/stores/auth'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseInput from '@/components/ui/BaseInput.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import LoadingSpinner from '@/components/ui/LoadingSpinner.vue'

const router = useRouter()
const eventsStore = useEventsStore()
const authStore = useAuthStore()

const fileInput = ref(null)
const imagePreview = ref(null)
const loading = ref(false)
const showSuccess = ref(false)

const formData = ref({
  title: '',
  description: '',
  date: '',
  location: '',
  capacity: 50,
  organizerName: '',
  organizerContact: '',
  imageUrl: '',
  agenda: [{ time: '', activity: '' }],
})

const handleImageSelect = (event) => {
  const file = event.target.files[0]
  if (file) {
    const reader = new FileReader()
    reader.onload = (e) => {
      imagePreview.value = e.target.result
      // In a real app, you would upload to a server here
      // For demo, we'll use a placeholder
      formData.value.imageUrl =
        'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&h=400&fit=crop'
    }
    reader.readAsDataURL(file)
  }
}

const removeImage = () => {
  imagePreview.value = null
  formData.value.imageUrl = ''
  if (fileInput.value) {
    fileInput.value.value = ''
  }
}

const addAgendaItem = () => {
  formData.value.agenda.push({ time: '', activity: '' })
}

const removeAgendaItem = (index) => {
  formData.value.agenda.splice(index, 1)
}

const handleSubmit = async () => {
  loading.value = true

  try {
    // Filter out empty agenda items
    const agenda = formData.value.agenda.filter((item) => item.time && item.activity)

    const eventData = {
      title: formData.value.title,
      description: formData.value.description,
      date: formData.value.date,
      location: formData.value.location,
      capacity: parseInt(formData.value.capacity),
      imageUrl:
        formData.value.imageUrl ||
        'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&h=400&fit=crop',
      organizer: {
        name: formData.value.organizerName,
        contact: formData.value.organizerContact,
      },
      agenda: agenda.length > 0 ? agenda : [{ time: '10:00', activity: 'Event starts' }],
      author: { id: authStore.user.id, name: authStore.user.name },
      attendees: [],
    }

    eventsStore.createEvent(eventData)
    showSuccess.value = true
  } catch (error) {
    console.error('Error creating event:', error)
    alert('Failed to create event. Please try again.')
  } finally {
    loading.value = false
  }
}
</script>
