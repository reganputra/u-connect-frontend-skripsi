<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <h2 class="text-xl font-semibold">Pengalaman Kerja</h2>
      <BaseButton v-if="isOwner" type="button" size="sm" @click="openAddModal">
        Tambah Pengalaman
      </BaseButton>
    </div>

    <!-- Empty State -->
    <div
      v-if="!experiences || experiences.length === 0"
      class="text-center py-8 bg-gray-50 rounded-lg border-2 border-dashed border-gray-200"
    >
      <div class="text-gray-400 mb-2">
        <svg class="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
          />
        </svg>
      </div>
      <p class="text-gray-600">Belum ada Pengalaman Kerja.</p>
      <p v-if="isOwner" class="text-sm text-gray-500 mt-1">
        Tambahkan pengalaman kerja Anda untuk menunjukkan rekam jejak profesional Anda.
      </p>
    </div>

    <!-- Experience List -->
    <div v-else class="space-y-4">
      <div
        v-for="exp in sortedExperiences"
        :key="exp.ID"
        class="bg-white rounded-lg border border-gray-200 p-4 transition-shadow hover:shadow-md"
      >
        <div class="flex items-start justify-between">
          <div class="flex-1">
            <h3 class="text-lg font-semibold text-gray-900">{{ exp.Position }}</h3>
            <p class="text-md font-medium text-blue-600">{{ exp.CompanyName }}</p>
            <p class="text-sm text-gray-500 mt-1">
              {{ exp.StartYear }} - {{ exp.EndYear || 'Sekarang' }}
            </p>
            <p class="text-gray-700 mt-3 whitespace-pre-line">{{ exp.Description }}</p>
          </div>

          <!-- Actions -->
          <div v-if="isOwner" class="flex items-center gap-2 ml-4">
            <button
              @click="openEditModal(exp)"
              class="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-colors"
              title="Edit"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                />
              </svg>
            </button>
            <button
              @click="confirmDelete(exp)"
              class="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors"
              title="Hapus"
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
        </div>
      </div>
    </div>

    <!-- Add/Edit Modal -->
    <BaseModal v-model="showModal" @close="closeModal">
      <template #title>
        {{ isEditing ? 'Edit Pengalaman' : 'Tambah Pengalaman' }}
      </template>

      <form @submit.prevent="handleSubmit" class="space-y-4">
        <BaseInput
          v-model="formData.company_name"
          label="Nama Perusahaan"
          placeholder="mis. PT Startup Indonesia"
          required
        />
        <BaseInput
          v-model="formData.position"
          label="Posisi"
          placeholder="mis. Backend Developer"
          required
        />
        
        <div class="grid grid-cols-2 gap-4">
          <BaseInput
            v-model.number="formData.start_year"
            type="number"
            label="Tahun Mulai"
            placeholder="YYYY"
            required
            :min="1980"
            :max="new Date().getFullYear()"
          />
          <BaseInput
            v-model.number="formData.end_year"
            type="number"
            label="Tahun Selesai (Kosongkan jika saat ini)"
            placeholder="YYYY"
            :min="formData.start_year || 1980"
            :max="new Date().getFullYear()"
          />
        </div>

        <div class="space-y-1">
          <label class="block text-sm font-medium text-gray-700">Deskripsi</label>
          <textarea
            v-model="formData.description"
            rows="4"
            class="w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 py-2 focus:border-blue-500 sm:text-sm resize-none"
            placeholder="Deskripsikan peran dan pencapaian Anda..."
            required
          ></textarea>
        </div>

        <!-- Error Message -->
        <div v-if="error" class="p-3 bg-red-50 text-red-700 text-sm rounded-lg">
          {{ error }}
        </div>

        <div class="flex justify-end gap-3 pt-4">
          <BaseButton type="button" variant="secondary" @click="closeModal" :disabled="loading">
            Batal
          </BaseButton>
          <BaseButton type="submit" variant="primary" :disabled="loading || !isFormValid">
            <template v-if="loading">
              <svg
                class="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  class="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  stroke-width="4"
                ></circle>
                <path
                  class="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
              Menyimpan...
            </template>
            <template v-else>
              {{ isEditing ? 'Simpan Perubahan' : 'Tambah Pengalaman' }}
            </template>
          </BaseButton>
        </div>
      </form>
    </BaseModal>

    <!-- Delete Confirmation Modal -->
    <BaseModal v-model="showDeleteModal" @close="closeDeleteModal">
      <template #title> Hapus Pengalaman </template>
      <div class="py-4">
        <p class="text-gray-600">
          Apakah Anda yakin ingin menghapus pengalaman di
          <span class="font-semibold text-gray-900">{{ selectedItem?.CompanyName }}</span>? Tindakan ini tidak dapat dibatalkan.
        </p>
      </div>
      <div class="flex justify-end gap-3">
        <BaseButton variant="secondary" @click="closeDeleteModal" :disabled="loading">
          Batal
        </BaseButton>
        <BaseButton variant="danger" @click="handleDelete" :disabled="loading">
          <template v-if="loading">Menghapus...</template>
          <template v-else>Hapus</template>
        </BaseButton>
      </div>
    </BaseModal>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useUserStore } from '@/stores/user'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import BaseInput from '@/components/ui/BaseInput.vue'

const props = defineProps({
  userId: {
    type: [Number, String],
    required: true,
  },
  experiences: {
    type: Array,
    default: () => [],
  },
  isOwner: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['updated'])
const userStore = useUserStore()

const showModal = ref(false)
const showDeleteModal = ref(false)
const loading = ref(false)
const error = ref('')
const selectedItem = ref(null)

const formData = ref({
  company_name: '',
  position: '',
  start_year: '',
  end_year: '',
  description: '',
})

// Sort experiences: most recent first (descending start_year)
const sortedExperiences = computed(() => {
  return [...props.experiences].sort((a, b) => {
    // If end year is missing, treat it as very high number so it appears at top
    const endA = a.EndYear || 9999
    const endB = b.EndYear || 9999
    if (endA !== endB) {
      return endB - endA
    }
    return (b.StartYear || 0) - (a.StartYear || 0)
  })
})

const isEditing = computed(() => !!selectedItem.value)

const isFormValid = computed(() => {
  return (
    formData.value.company_name &&
    formData.value.position &&
    formData.value.start_year &&
    formData.value.description
  )
})

const resetForm = () => {
  formData.value = {
    company_name: '',
    position: '',
    start_year: '',
    end_year: '',
    description: '',
  }
  selectedItem.value = null
  error.value = ''
}

const openAddModal = () => {
  resetForm()
  showModal.value = true
}

const openEditModal = (item) => {
  selectedItem.value = item
  formData.value = {
    company_name: item.CompanyName,
    position: item.Position,
    start_year: item.StartYear,
    end_year: item.EndYear || '',
    description: item.Description,
  }
  showModal.value = true
  error.value = ''
}

const closeModal = () => {
  if (loading.value) return
  showModal.value = false
  resetForm()
}

const confirmDelete = (item) => {
  selectedItem.value = item
  showDeleteModal.value = true
}

const closeDeleteModal = () => {
  if (loading.value) return
  showDeleteModal.value = false
  selectedItem.value = null
}

const handleSubmit = async () => {
  if (!isFormValid.value) return

  loading.value = true
  error.value = ''

  try {
    const payload = JSON.stringify({
      company_name: formData.value.company_name,
      position: formData.value.position,
      start_year: parseInt(formData.value.start_year),
      end_year: formData.value.end_year ? parseInt(formData.value.end_year) : null,
      description: formData.value.description,
    })

    if (isEditing.value) {
      await userStore.updateExperience(selectedItem.value.ID, payload)
    } else {
      await userStore.addExperience(payload)
    }

    emit('updated')
    loading.value = false
    closeModal()
  } catch (e) {
    error.value = e.message || 'Failed to save experience'
    console.error('Experience save error:', e)
  } finally {
    loading.value = false
  }
}

const handleDelete = async () => {
  if (!selectedItem.value) return

  loading.value = true
  try {
    await userStore.deleteExperience(selectedItem.value.ID)
    emit('updated')
    loading.value = false
    closeDeleteModal()
  } catch (e) {
    console.error('Failed to delete experience:', e)
  } finally {
    loading.value = false
  }
}
</script>
