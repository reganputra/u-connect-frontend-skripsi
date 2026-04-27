<template>
  <div class="bg-white rounded-xl border border-gray-200 shadow-sm px-5 py-4 space-y-3">
    <!-- Row 1: Avatar + input trigger -->
    <div class="flex items-center gap-3">
      <div
        class="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold flex-shrink-0 text-sm"
      >
        {{ authStore.user?.name?.charAt(0) || 'U' }}
      </div>
      <button
        @click="showModal = true"
        class="flex-1 text-left px-4 py-2.5 bg-gray-100 hover:bg-gray-200 rounded-full text-sm text-gray-500 transition-colors"
      >
        What's on your mind, {{ authStore.user?.name?.split(' ')[0] }}?
      </button>
    </div>

    <!-- Row 2: Photo | Category | Post button -->
    <div class="flex items-center gap-2 pt-1 border-t border-gray-100">
      <button
        @click="showModal = true"
        class="flex items-center gap-1.5 px-3 py-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-600 text-sm font-medium"
      >
        <svg class="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
        Photo
      </button>
      <button
        @click="showModal = true"
        class="flex items-center gap-1.5 px-3 py-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-600 text-sm font-medium"
      >
        <svg class="w-4 h-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
        </svg>
        Category
      </button>
      <button
        @click="showModal = true"
        class="ml-auto px-5 py-2 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white text-sm font-semibold rounded-full transition-all duration-150 shadow-sm"
      >
        Post
      </button>
    </div>
  </div>

  <!-- Create Post Modal -->
  <BaseModal v-model="showModal" title="Create Post" size="lg">
    <div class="space-y-4">
      <!-- Author Info -->
      <div class="flex items-center gap-3">
        <div
          class="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold"
        >
          {{ authStore.user?.name?.charAt(0) || 'U' }}
        </div>
        <div>
          <p class="font-medium text-gray-900">{{ authStore.user?.name }}</p>
          <p class="text-xs text-gray-500">Public post</p>
        </div>
      </div>

      <!-- Content Textarea -->
      <textarea
        v-model="content"
        placeholder="What's on your mind?"
        class="w-full min-h-[120px] p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
        :maxlength="maxLength"
      ></textarea>

      <!-- Character Count -->
      <div class="flex justify-between items-center text-xs text-gray-500">
        <span>{{ content.length }}/{{ maxLength }} characters</span>
        <span v-if="content.length >= maxLength" class="text-red-500">Character limit reached</span>
      </div>

      <!-- Category Selector -->
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-2"> Category (Optional) </label>
        <select
          v-model="selectedCategory"
          class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option :value="null">No category</option>
          <option v-for="cat in categoriesStore.categoryNames" :key="cat" :value="cat">
            {{ cat }}
          </option>
        </select>
      </div>

      <!-- Image Upload -->
      <div>
        <input
          ref="imageInput"
          type="file"
          accept="image/*"
          multiple
          @change="handleImageUpload"
          class="hidden"
        />
        <button
          @click="$refs.imageInput.click()"
          class="w-full flex items-center justify-center gap-2 px-4 py-3 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors"
        >
          <svg class="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
            />
          </svg>
          <span class="text-sm text-gray-600">Add photos ({{ images.length }} selected)</span>
        </button>
      </div>

      <!-- Image Previews -->
      <div v-if="images.length > 0" class="grid grid-cols-2 gap-2">
        <div v-for="(image, index) in images" :key="index" class="relative group">
          <img :src="image" alt="Preview" class="w-full h-32 object-cover rounded-lg" />
          <button
            @click="removeImage(index)"
            class="absolute top-2 right-2 w-6 h-6 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
          >
            ×
          </button>
        </div>
      </div>
    </div>

    <template #actions>
      <BaseButton variant="secondary" @click="closeModal">Cancel</BaseButton>
      <BaseButton variant="primary" @click="handleSubmit" :disabled="!canPost"> Post </BaseButton>
    </template>
  </BaseModal>

  <!-- Image Cropper -->
  <ImageCropper
    v-model="showCropper"
    :src="cropperSrc"
    :aspect-ratio="null"
    title="Crop Photo"
    :show-skip="true"
    @crop="handleCropComplete"
    @skip="handleSkipCrop"
  />
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { usePostsStore } from '@/stores/posts'
import { useCategoriesStore } from '@/stores/categories'
import BaseModal from '@/components/ui/BaseModal.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import ImageCropper from '@/components/ui/ImageCropper.vue'

const authStore = useAuthStore()
const postsStore = usePostsStore()
const categoriesStore = useCategoriesStore()

onMounted(() => categoriesStore.fetchCategories())

const showModal = ref(false)
const content = ref('')
const selectedCategory = ref(null)
const images = ref([])        // base64 previews
const selectedFiles = ref([]) // File objects sent to API
const submitting = ref(false)
const maxLength = 5000

// Cropper state
const showCropper = ref(false)
const cropperSrc = ref('')
const pendingFiles = ref([]) // queue of raw File objects waiting to be cropped

const canPost = computed(() => {
  return content.value.trim().length > 0 && content.value.length <= maxLength
})

const handleImageUpload = (event) => {
  const files = Array.from(event.target.files)
  if (!files.length) return
  // Reset the input so the same file can be re-selected
  event.target.value = ''

  // Queue all selected files and start cropping from the first one
  pendingFiles.value = files
  openNextCrop()
}

const openNextCrop = () => {
  if (!pendingFiles.value.length) return
  const file = pendingFiles.value[0]
  const reader = new FileReader()
  reader.onload = (e) => {
    cropperSrc.value = e.target.result
    showCropper.value = true
  }
  reader.readAsDataURL(file)
}

const handleCropComplete = (result) => {
  // Push the cropped data
  images.value.push(result.dataUrl)
  selectedFiles.value.push(result.file)
  // Move to next file in queue
  pendingFiles.value.shift()
  openNextCrop()
}

const handleSkipCrop = () => {
  // Use original file without cropping
  const file = pendingFiles.value[0]
  if (file) {
    selectedFiles.value.push(file)
    const reader = new FileReader()
    reader.onload = (e) => images.value.push(e.target.result)
    reader.readAsDataURL(file)
  }
  pendingFiles.value.shift()
  openNextCrop()
}

const removeImage = (index) => {
  images.value.splice(index, 1)
  selectedFiles.value.splice(index, 1)
}

const handleSubmit = async () => {
  if (!canPost.value || submitting.value) return
  submitting.value = true
  await postsStore.createPost(content.value, selectedFiles.value, selectedCategory.value)
  submitting.value = false
  closeModal()
}

const closeModal = () => {
  showModal.value = false
  content.value = ''
  selectedCategory.value = null
  images.value = []
  selectedFiles.value = []
  pendingFiles.value = []
}
</script>
