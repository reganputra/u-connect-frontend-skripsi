<template>
  <div class="max-w-4xl mx-auto space-y-6">
    <div class="flex items-center justify-between">
      <h1 class="text-3xl font-bold text-gray-900">Buat Acara</h1>
      <router-link to="/events">
        <BaseButton variant="secondary">Batal</BaseButton>
      </router-link>
    </div>

    <BaseCard>
      <form @submit.prevent="handleSubmit" class="space-y-6">
        <!-- Event Image Upload -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Foto Acara</label>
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

            <div v-if="imagePreview" class="relative cursor-pointer" @click="triggerFilePicker">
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

            <div v-else @click="triggerFilePicker" class="cursor-pointer">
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
              <p class="mt-2 text-sm text-gray-600">Klik untuk mengunggah foto acara</p>
              <p class="text-xs text-gray-500">JPG, JPEG, PNG, WEBP</p>
            </div>
          </div>
        </div>

        <!-- Event Title -->
        <BaseInput
          v-model="formData.title"
          label="Judul Acara"
          placeholder="Masukkan judul acara"
          required
        />

        <!-- Organizer -->
        <BaseInput
          v-model="formData.organizer"
          label="Penyelenggara"
          placeholder="Nama penyelenggara acara"
        />

        <!-- Event Description -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Deskripsi</label>
          <textarea
            v-model="formData.description"
            placeholder="Jelaskan acara Anda..."
            class="input min-h-32"
            required
          />
        </div>

        <!-- Date & Time -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Tanggal</label>
            <input v-model="formData.startDate" type="date" class="input" required />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Waktu</label>
            <input v-model="formData.startTime" type="time" class="input" required />
          </div>
        </div>

        <!-- Capacity -->
        <div>
          <BaseInput
            v-model="formData.capacity"
            label="Kapasitas (0 = tidak terbatas)"
            type="number"
            min="0"
          />
        </div>

        <!-- Location -->
        <BaseInput v-model="formData.location" label="Lokasi" placeholder="Tempat acara" />

        <!-- Agenda -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Agenda Acara</label>
          <p class="text-xs text-gray-500 mb-3">
            Item agenda bersifat opsional dan akan dibuat setelah acara disimpan.
          </p>
          <div class="space-y-3">
            <div v-for="(item, index) in formData.agenda" :key="index" class="flex gap-2">
              <input v-model="item.time" type="time" class="input w-40" placeholder="Waktu" />
              <input
                v-model="item.activity"
                type="text"
                class="input flex-1"
                placeholder="Aktivitas"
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
              + Tambah Item Agenda
            </button>
          </div>
        </div>

        <!-- Submit Button -->
        <div class="flex gap-3 pt-4">
          <BaseButton type="submit" variant="primary" size="lg" :loading="loading">
            Buat Acara
          </BaseButton>
          <router-link to="/events">
            <BaseButton type="button" variant="secondary" size="lg">Batal</BaseButton>
          </router-link>
        </div>
      </form>
    </BaseCard>

    <!-- Success Modal -->
    <BaseModal v-model="showSuccess">
      <template #title>Acara Dibuat!</template>
      <p class="text-gray-700">
        Acara Anda telah berhasil dibuat dan sekarang terlihat oleh semua pengguna.
      </p>
      <template #footer>
        <BaseButton variant="primary" @click="goToEvents">Lihat Acara</BaseButton>
      </template>
    </BaseModal>

    <BaseModal v-model="showError">
      <template #title>Gagal Membuat Acara</template>
      <p class="text-gray-700">{{ errorMessage }}</p>
      <template #footer>
        <BaseButton variant="primary" @click="showError = false">Tutup</BaseButton>
      </template>
    </BaseModal>

    <!-- Image Cropper -->
    <ImageCropper
      v-model="showCropper"
      :src="cropperSrc"
      :aspect-ratio="16 / 9"
      title="Potong Banner Acara"
      :show-skip="true"
      @crop="handleCropComplete"
      @skip="handleSkipCrop"
    />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useEventsStore } from '@/stores/events'
import { useAuthStore } from '@/stores/auth'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseInput from '@/components/ui/BaseInput.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import ImageCropper from '@/components/ui/ImageCropper.vue'

const router = useRouter()
const eventsStore = useEventsStore()
const authStore = useAuthStore()

const fileInput = ref(null)
const imageFile = ref(null)
const imagePreview = ref(null)
const loading = ref(false)
const showSuccess = ref(false)
const showError = ref(false)
const errorMessage = ref('')
const createdEventId = ref(null)

// Cropper state
const showCropper = ref(false)
const cropperSrc = ref('')
const pendingOriginalFile = ref(null)

onMounted(() => {
  if (!['alumni', 'student'].includes(authStore.user?.role)) {
    router.push('/events')
  }
})

const formData = ref({
  title: '',
  organizer: '',
  description: '',
  startDate: '',
  startTime: '',
  location: '',
  capacity: 0,
  agenda: [{ time: '', activity: '' }],
})

const triggerFilePicker = () => {
  fileInput.value?.click()
}

const handleImageSelect = (event) => {
  const file = event.target.files[0]
  if (!file) return
  event.target.value = ''
  pendingOriginalFile.value = file
  const reader = new FileReader()
  reader.onload = (e) => {
    cropperSrc.value = e.target.result
    showCropper.value = true
  }
  reader.readAsDataURL(file)
}

const handleCropComplete = (result) => {
  imageFile.value = result.file
  imagePreview.value = result.dataUrl
  pendingOriginalFile.value = null
}

const handleSkipCrop = () => {
  imageFile.value = pendingOriginalFile.value
  imagePreview.value = cropperSrc.value
  pendingOriginalFile.value = null
}

const removeImage = () => {
  imageFile.value = null
  imagePreview.value = null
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
    // Combine date and time into a single datetime string
    let startDateTime = null
    if (formData.value.startDate && formData.value.startTime) {
      const date = new Date(formData.value.startDate)
      const [hours, minutes] = formData.value.startTime.split(':').map(Number)
      date.setHours(hours, minutes, 0, 0)
      startDateTime = date.toISOString()
    }

    const payload = {
      title: formData.value.title,
      organizer: formData.value.organizer,
      description: formData.value.description,
      startTime: startDateTime,
      location: formData.value.location,
      capacity: Number(formData.value.capacity || 0),
      photoFile: imageFile.value,
    }

    const createdEvent = await eventsStore.createEvent(payload)
    createdEventId.value = createdEvent?.id || null

    const agendaItems = formData.value.agenda.filter((item) => item.time && item.activity)
    if (agendaItems.length > 0 && createdEvent?.id) {
      const agendaBaseDate = createdEvent.startTime || payload.startTime || new Date().toISOString()

      await Promise.all(
        agendaItems.map((item) =>
          eventsStore.addAgenda(createdEvent.id, {
            description: item.activity,
            agendaTime: combineDateWithTime(agendaBaseDate, item.time),
          }),
        ),
      )
    }

    if (createdEvent?.id) {
      router.push(`/events/${createdEvent.id}`)
      return
    }

    showSuccess.value = true
  } catch (error) {
    console.error('Gagal membuat acara:', error)
    errorMessage.value = error?.message || 'Gagal membuat acara. Silakan coba lagi.'
    showError.value = true
  } finally {
    loading.value = false
  }
}

const goToEvents = () => {
  if (createdEventId.value) {
    router.push(`/events/${createdEventId.value}`)
    return
  }

  router.push('/events')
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
