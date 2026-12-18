<template>
  <div class="bg-white rounded-xl border border-slate-200/80 shadow-xs p-4 space-y-3">
    <!-- Row 1: Avatar + input trigger -->
    <div class="flex items-center gap-3">
      <UserAvatar
        :src="authStore.user?.photo || authStore.user?.picture"
        :name="authStore.user?.name || 'U'"
        size="md"
      />
      <button
        type="button"
        @click="openModal()"
        class="flex-1 text-left px-4 py-2.5 bg-slate-100/80 hover:bg-slate-200/70 rounded-full text-sm text-slate-500 transition-colors"
      >
        Bagikan pemikiran atau kabar terbaru, {{ authStore.user?.name?.split(' ')[0] }}...
      </button>
    </div>

    <!-- Row 2: Photo | Post button -->
    <div class="flex items-center justify-between pt-2 border-t border-slate-100">
      <button
        type="button"
        @click="openModalWithPhoto"
        class="inline-flex items-center gap-1.5 px-3 py-1.5 hover:bg-slate-100 rounded-lg transition-colors text-slate-600 text-sm font-medium"
      >
        <PhImage class="w-4 h-4 text-blue-600" weight="bold" />
        Foto
      </button>
      <BaseButton size="sm" variant="primary" @click="openModal()" class="rounded-full px-4">
        <PhPaperPlaneRight class="w-3.5 h-3.5" weight="fill" />
        Buat Postingan
      </BaseButton>
    </div>
  </div>

  <!-- Create Post Modal -->
  <BaseModal v-model="showModal" title="Buat Postingan" size="lg">
    <div class="space-y-4">
      <!-- Author Info + Category -->
      <div class="flex items-center justify-between gap-3">
        <div class="flex items-center gap-3 min-w-0">
          <UserAvatar
            :src="authStore.user?.photo || authStore.user?.picture"
            :name="authStore.user?.name || 'U'"
            size="md"
          />
          <div class="min-w-0">
            <p class="font-semibold text-sm text-slate-900 truncate">{{ authStore.user?.name }}</p>
            <p class="text-xs text-slate-500">Postingan publik</p>
          </div>
        </div>

        <select
          v-model="selectedCategory"
          aria-label="Kategori postingan"
          class="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option :value="null">Tanpa kategori</option>
          <option v-for="cat in categoriesStore.categoryNames" :key="cat" :value="cat">
            {{ cat }}
          </option>
        </select>
      </div>

      <!-- Content Textarea (first, natural writing flow) -->
      <div>
        <textarea
          ref="contentTextareaRef"
          v-model="content"
          placeholder="Apa yang ingin Anda bagikan hari ini?"
          class="w-full min-h-[130px] p-3.5 text-sm text-slate-900 bg-slate-50/60 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none leading-relaxed"
          :maxlength="maxLength"
        ></textarea>
        <div class="flex justify-between items-center text-xs text-slate-400 mt-1.5">
          <span>{{ content.length }}/{{ maxLength }} karakter</span>
          <span v-if="content.length >= maxLength" class="text-red-600 font-medium">
            Batas karakter tercapai
          </span>
        </div>
      </div>

      <!-- Image Previews -->
      <div v-if="images.length > 0" class="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
        <div v-for="(image, index) in images" :key="index" class="relative">
          <img
            :src="image"
            alt="Preview"
            class="w-full h-28 object-cover rounded-xl border border-slate-200"
          />
          <button
            type="button"
            aria-label="Hapus foto"
            @click="removeImage(index)"
            class="absolute top-1.5 right-1.5 w-6 h-6 bg-slate-900/75 hover:bg-red-600 text-white rounded-full flex items-center justify-center transition-colors"
          >
            <PhX class="w-3.5 h-3.5" weight="bold" />
          </button>
        </div>
      </div>

      <!-- Image Upload Trigger -->
      <div>
        <input
          ref="imageInput"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          @change="handleImageUpload"
          class="hidden"
        />
        <button
          type="button"
          @click="imageInput?.click()"
          class="w-full flex items-center justify-center gap-2 px-4 py-2.5 border border-dashed border-slate-300 rounded-xl hover:border-blue-500 hover:bg-blue-50/50 text-slate-600 hover:text-blue-700 transition-colors"
        >
          <PhImage class="w-5 h-5" />
          <span class="text-sm font-medium">
            {{ images.length > 0 ? `Tambah foto lagi (${images.length} terpilih)` : 'Tambah foto (opsional)' }}
          </span>
        </button>
      </div>
    </div>

    <template #actions>
      <BaseButton variant="secondary" @click="closeModal" :disabled="submitting">Batal</BaseButton>
      <BaseButton variant="primary" @click="handleSubmit" :loading="submitting" :disabled="!canPost">
        Posting
      </BaseButton>
    </template>
  </BaseModal>

  <!-- Image Cropper -->
  <ImageCropper
    v-model="showCropper"
    :src="cropperSrc"
    :aspect-ratio="null"
    title="Potong Foto"
    :show-skip="true"
    @crop="handleCropComplete"
    @skip="handleSkipCrop"
  />
</template>

<script setup>
import { ref, computed, onMounted, nextTick } from 'vue'
import { PhImage, PhPaperPlaneRight, PhX } from '@phosphor-icons/vue'
import { useAuthStore } from '@/stores/auth'
import { usePostsStore } from '@/stores/posts'
import { useCategoriesStore } from '@/stores/categories'
import BaseModal from '@/components/ui/BaseModal.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import UserAvatar from '@/components/ui/UserAvatar.vue'
import ImageCropper from '@/components/ui/ImageCropper.vue'

const authStore = useAuthStore()
const postsStore = usePostsStore()
const categoriesStore = useCategoriesStore()

onMounted(() => categoriesStore.fetchCategories())

const showModal = ref(false)
const imageInput = ref(null)
const contentTextareaRef = ref(null)

const openModal = () => {
  showModal.value = true
  nextTick(() => contentTextareaRef.value?.focus())
}

const openModalWithPhoto = () => {
  showModal.value = true
  nextTick(() => imageInput.value?.click())
}
const content = ref('')
const selectedCategory = ref(null)
const images = ref([]) // base64 previews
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
