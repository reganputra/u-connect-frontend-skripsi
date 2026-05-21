<template>
  <div class="space-y-4">
    <!-- Header -->
    <div class="flex items-center justify-between">
      <h2 class="text-xl font-semibold text-gray-900">Portfolio</h2>
      <BaseButton
        v-if="isOwner"
        variant="outline"
        size="sm"
        type="button"
        @click="showModal = true"
      >
        Tambah Portofolio
      </BaseButton>
    </div>

    <!-- Portfolio Grid -->
    <div v-if="portfolio && portfolio.length > 0" class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div
        v-for="item in portfolio"
        :key="item?.id || Math.random()"
        class="border border-gray-200 rounded-lg overflow-hidden hover:shadow-md transition-shadow bg-white flex flex-col h-full"
      >
        <!-- Image Preview (if image) -->
        <div
          v-if="
            (item?.fileUrl || item?.MediaURL) &&
            (item?.fileType === 'image' ||
              (item?.MediaURL && item.MediaURL.match(/\.(jpeg|jpg|gif|png|webp)$/i)))
          "
          class="h-48 overflow-hidden"
        >
          <img
            :src="item.fileUrl || item.MediaURL"
            :alt="item.title || item.Title || 'Project Image'"
            class="w-full h-full object-cover"
          />
        </div>
        <!-- Generic File Icon (if not image but has file) -->
        <div
          v-else-if="item?.fileUrl || item?.MediaURL"
          class="h-48 bg-gray-100 flex items-center justify-center text-gray-400"
        >
          <svg class="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="1.5"
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
        </div>
        <!-- Placeholder (no file) -->
        <div v-else class="h-48 bg-gray-100 flex items-center justify-center text-gray-400">
          <svg class="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
            />
          </svg>
        </div>

        <div class="p-4 flex-1 flex flex-col">
          <div class="flex items-start justify-between mb-2">
            <h3 class="font-semibold text-gray-900">
              {{ item?.title || item?.Title || 'Untitled Project' }}
            </h3>
            <div class="flex items-center gap-2">
              <span
                v-if="item?.category || item?.Category"
                class="px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800"
              >
                {{ item.category || item.Category }}
              </span>
              <!-- Action Buttons -->
              <div v-if="isOwner" class="flex items-center gap-1">
                <button
                  type="button"
                  @click.stop="editItem(item)"
                  class="p-1 text-gray-400 hover:text-blue-600 transition-colors"
                  title="Edit Project"
                >
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                    />
                  </svg>
                </button>
                <button
                  type="button"
                  @click.stop="deleteItem(item)"
                  class="p-1 text-gray-400 hover:text-red-600 transition-colors"
                  title="Delete Project"
                >
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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

          <p class="text-sm text-gray-600 mb-3 line-clamp-2">
            {{ item?.description || item?.Description || 'No description available.' }}
          </p>

          <!-- Tags (array or comma-string) -->
          <div
            v-if="(item?.tags && item.tags.length) || item?.Tags"
            class="flex flex-wrap gap-1 mb-3"
          >
            <span
              v-for="tag in Array.isArray(item.tags)
                ? item.tags
                : item?.Tags
                  ? item.Tags.split(',')
                  : []"
              :key="tag"
              class="px-2 py-0.5 rounded-full text-xs bg-gray-100 text-gray-600"
            >
              #{{ tag.trim() }}
            </span>
          </div>

          <div
            class="mt-auto pt-3 border-t border-gray-100 flex items-center justify-between text-sm"
          >
            <!-- Dates -->
            <div class="text-gray-500 text-xs">
              <span v-if="item?.startDate || item?.StartDate">
                {{ formatDate(item?.startDate || item?.StartDate) }}
                <span v-if="item?.endDate || item?.EndDate">
                  - {{ formatDate(item?.endDate || item?.EndDate) }}</span
                >
                <span v-else> - Present</span>
              </span>
            </div>

            <!-- Links/Actions -->
            <div class="flex gap-3">
              <a
                v-if="item?.fileUrl || item?.MediaURL"
                :href="item?.fileUrl || item?.MediaURL"
                target="_blank"
                class="text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1"
                :download="item.fileType !== 'image'"
              >
                {{ item.fileType === 'image' ? 'View Image' : 'Download File' }}
              </a>
              <a
                v-if="item?.link || item?.Link"
                :href="item.link || item.Link"
                target="_blank"
                rel="noopener noreferrer"
                class="text-gray-600 hover:text-gray-900 flex items-center gap-1"
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                  />
                </svg>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <div
      v-else
      class="text-center py-8 text-gray-500 border-2 border-dashed border-gray-200 rounded-lg"
    >
      <svg
        class="w-12 h-12 mx-auto mb-3 text-gray-400"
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
      <p>Belum ada portofolio</p>
    </div>

    <!-- Add/Edit Project Modal -->
    <BaseModal
      v-model="showModal"
      :title="isEditing ? 'Edit Portofolio' : 'Tambah Portofolio'"
      @close="closeModal"
    >
      <form @submit.prevent="submit" class="space-y-4">
        <!-- File Upload -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">File/Gambar Proyek</label>
          <div
            class="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md"
          >
            <div class="space-y-1 text-center">
              <div v-if="newItem.fileUrl" class="mb-2">
                <p class="text-sm text-green-600 font-medium">File Dipilih</p>
                <img
                  v-if="newItem.fileType === 'image'"
                  :src="newItem.fileUrl"
                  class="h-20 mx-auto object-cover rounded"
                />
              </div>
              <svg
                v-if="!newItem.fileUrl"
                class="mx-auto h-12 w-12 text-gray-400"
                stroke="currentColor"
                fill="none"
                viewBox="0 0 48 48"
                aria-hidden="true"
              >
                <path
                  d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
              <div class="flex text-sm text-gray-600 justify-center">
                <label
                  for="file-upload"
                  class="relative cursor-pointer bg-white rounded-md font-medium text-blue-600 hover:text-blue-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-blue-500"
                >
                  <span>Unggah file</span>
                </label>
                <p class="pl-1">atau seret dan lepas</p>
              </div>
              <p class="text-xs text-gray-500">PNG, JPG, GIF, PDF hingga 10MB</p>
            </div>
            <input
              id="file-upload"
              name="file-upload"
              type="file"
              class="sr-only"
              @change="handleFileSelect"
              accept="image/*,.pdf"
            />
          </div>
        </div>

        <!-- Title & Category -->
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Judul Proyek</label>
            <input
              v-model="newItem.title"
              type="text"
              required
              class="input w-full"
              placeholder="mis. Website E-Commerce"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Kategori</label>
            <select v-model="newItem.category" class="input w-full">
              <option value="">Pilih Kategori</option>
              <option value="Web Development">Web Development</option>
              <option value="Mobile App">Mobile App</option>
              <option value="Data Science">Data Science</option>
              <option value="Design">Design</option>
              <option value="Research">Research</option>
              <option value="Other">Lainnya</option>
            </select>
          </div>
        </div>

        <!-- Description -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Deskripsi</label>
          <textarea
            v-model="newItem.description"
            rows="3"
            required
            class="input w-full"
            placeholder="Deskripsi singkat proyek..."
          ></textarea>
        </div>

        <!-- Tags -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Tag (pisahkan dengan koma)</label>
          <input
            v-model="newItem.tagsInput"
            type="text"
            class="input w-full"
            placeholder="Vue.js, Design, API"
          />
        </div>

        <!-- Dates -->
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Tanggal Mulai</label>
            <input v-model="newItem.startDate" type="date" class="input w-full" />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Tanggal Selesai</label>
            <input v-model="newItem.endDate" type="date" class="input w-full" />
            <p class="text-xs text-gray-500 mt-1">Kosongkan jika masih berlangsung</p>
          </div>
        </div>

        <!-- External Link -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1"
            >Tautan Eksternal (Opsional)</label
          >
          <input v-model="newItem.link" type="url" class="input w-full" placeholder="https://..." />
        </div>

        <div class="flex justify-end gap-3 pt-4">
          <BaseButton type="button" variant="ghost" @click="closeModal">Batal</BaseButton>
          <BaseButton type="submit" :loading="submitting">
            {{ isEditing ? 'Perbarui Portofolio' : 'Tambah Portofolio' }}
          </BaseButton>
        </div>
      </form>
    </BaseModal>

    <!-- Delete Confirmation Modal -->
    <BaseModal v-model="showDeleteModal" @close="closeDeleteModal">
      <template #title> Hapus Portofolio </template>
      <div class="py-4">
        <p class="text-gray-600">
          Apakah Anda yakin ingin menghapus
          <span class="font-semibold text-gray-900">{{
            itemToDelete?.title || itemToDelete?.Title
          }}</span
          >? Tindakan ini tidak dapat dibatalkan.
        </p>
      </div>
      <div class="flex justify-end gap-3">
        <BaseButton variant="secondary" @click="closeDeleteModal" :disabled="submitting">
          Batal
        </BaseButton>
        <BaseButton variant="danger" @click="confirmDelete" :disabled="submitting">
          <template v-if="submitting">Menghapus...</template>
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
import { showAlert } from '@/utils/alert.js'

const props = defineProps({
  userId: {
    type: Number,
    required: true,
  },
  portfolio: {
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
const submitting = ref(false)
const selectedFile = ref(null)
const itemToDelete = ref(null)

const newItem = ref({
  id: null,
  title: '',
  description: '',
  category: '',
  tagsInput: '',
  startDate: '',
  endDate: '',
  fileUrl: '',
  fileType: '',
  link: '',
})

const isEditing = computed(() => !!newItem.value.id)

const formatDate = (dateString) => {
  if (!dateString) return ''
  return new Date(dateString).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
}

const handleFileSelect = (event) => {
  const file = event.target.files[0]
  if (file) {
    if (file.size > 10 * 1024 * 1024) {
      showAlert('File too large. Max 10MB.', 'Error')
      return
    }

    selectedFile.value = file
    const reader = new FileReader()
    reader.onload = (e) => {
      newItem.value.fileUrl = e.target.result
      newItem.value.fileType = file.type.startsWith('image/') ? 'image' : 'document'
    }
    reader.readAsDataURL(file)
  }
}

const editItem = (item) => {
  let tagsStr = ''
  if (Array.isArray(item.tags)) tagsStr = item.tags.join(', ')
  else if (item.Tags) tagsStr = item.Tags

  newItem.value = {
    id: item.id || item.ID,
    title: item.title || item.Title || '',
    description: item.description || item.Description || '',
    category: item.category || item.Category || '',
    tagsInput: tagsStr,
    startDate:
      item.startDate || item.StartDate
        ? new Date(item.startDate || item.StartDate).toISOString().split('T')[0]
        : '',
    endDate:
      item.endDate || item.EndDate
        ? new Date(item.endDate || item.EndDate).toISOString().split('T')[0]
        : '',
    fileUrl: item.fileUrl || item.MediaURL || '',
    fileType:
      item.fileType ||
      (item.MediaURL && item.MediaURL.match(/\.(jpeg|jpg|gif|png|webp)$/i) ? 'image' : 'document'),
    link: item.link || item.Link || '',
  }
  showModal.value = true
}

const deleteItem = (item) => {
  itemToDelete.value = item
  showDeleteModal.value = true
}

const closeDeleteModal = () => {
  if (submitting.value) return
  showDeleteModal.value = false
  itemToDelete.value = null
}

const confirmDelete = async () => {
  if (!itemToDelete.value) return

  submitting.value = true
  const itemId = itemToDelete.value.ID || itemToDelete.value.id

  try {
    await userStore.deletePortfolioItem(itemId)
    emit('updated')
    submitting.value = false
    closeDeleteModal()
  } catch (e) {
    showAlert('Failed to delete item', 'Error')
  } finally {
    submitting.value = false
  }
}

const closeModal = () => {
  showModal.value = false
  newItem.value = {
    id: null,
    title: '',
    description: '',
    category: '',
    tagsInput: '',
    startDate: '',
    endDate: '',
    fileUrl: '',
    fileType: '',
    link: '',
  }
}

const submit = async () => {
  submitting.value = true

  const fd = new FormData()
  fd.append('title', newItem.value.title)
  if (newItem.value.description) fd.append('description', newItem.value.description)
  if (newItem.value.category) fd.append('category', newItem.value.category)
  if (newItem.value.tagsInput) fd.append('tags', newItem.value.tagsInput)
  if (newItem.value.startDate) fd.append('start_date', newItem.value.startDate)
  if (newItem.value.endDate) fd.append('end_date', newItem.value.endDate)
  if (selectedFile.value) fd.append('media', selectedFile.value)
  if (newItem.value.link) fd.append('link', newItem.value.link)

  try {
    if (isEditing.value) {
      await userStore.updatePortfolioItem(newItem.value.id || newItem.value.ID, fd)
    } else {
      await userStore.addPortfolioItem(fd)
    }
    emit('updated')
    closeModal()
  } catch (e) {
    showAlert('Failed to save portfolio item', 'Error')
  } finally {
    submitting.value = false
  }
}
</script>
