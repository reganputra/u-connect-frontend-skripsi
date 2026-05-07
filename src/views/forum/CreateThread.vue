<template>
  <div class="max-w-3xl mx-auto">
    <BaseCard>
      <template #header>
        <h2 class="text-2xl font-bold">Create New Thread</h2>
      </template>

      <form @submit.prevent="handleSubmit" class="space-y-6">
        <!-- Thread Image Upload -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2"
            >Thread Image (Optional)</label
          >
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
              <img :src="imagePreview" alt="Preview" class="max-h-48 mx-auto rounded-lg" />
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
              <p class="mt-2 text-sm text-gray-600">Click to upload image</p>
              <p class="text-xs text-gray-500">PNG, JPG, GIF up to 10MB</p>
            </div>
          </div>
          <p class="text-xs text-gray-500 mt-1">
            Note: This is a demo. Images will use placeholder URLs.
          </p>
        </div>

        <div class="mb-4">
          <label for="category" class="block text-sm font-medium text-gray-700 mb-2">
            Category <span class="text-red-500">*</span>
          </label>
          <select id="category" v-model="formData.category" class="input" required>
            <option value="">Select a category</option>
            <option
              v-for="category in categoriesStore.categoryNames"
              :key="category"
              :value="category"
            >
              {{ category }}
            </option>
          </select>
        </div>

        <BaseInput
          id="title"
          v-model="formData.title"
          label="Title"
          placeholder="What's your thread about?"
          required
        />

        <div class="mb-4">
          <label for="content" class="block text-sm font-medium text-gray-700 mb-2">
            Content <span class="text-red-500">*</span>
          </label>
          <textarea
            id="content"
            v-model="formData.content"
            rows="8"
            class="input"
            placeholder="Share your thoughts, questions, or ideas..."
            required
          ></textarea>
        </div>

        <div class="flex justify-end gap-3">
          <BaseButton type="button" variant="secondary" @click="$router.push('/forum')">
            Cancel
          </BaseButton>
          <BaseButton type="submit" variant="primary" :loading="loading">
            Create Thread
          </BaseButton>
        </div>
      </form>
    </BaseCard>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useForumStore } from '@/stores/forum'
import { useAuthStore } from '@/stores/auth'
import { useCategoriesStore } from '@/stores/categories'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseInput from '@/components/ui/BaseInput.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import { showAlert } from '@/utils/alert.js'

const router = useRouter()
const forumStore = useForumStore()
const authStore = useAuthStore()
const categoriesStore = useCategoriesStore()

onMounted(() => categoriesStore.fetchCategories())

const fileInput = ref(null)
const imagePreview = ref(null)
const loading = ref(false)
const formData = ref({
  category: '',
  title: '',
  content: '',
  imageUrl: '',
})

const handleImageSelect = (event) => {
  const file = event.target.files[0]
  if (file) {
    const reader = new FileReader()
    reader.onload = (e) => {
      imagePreview.value = e.target.result
      // In a real app, upload to server
      formData.value.imageUrl =
        'https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?w=800&h=400&fit=crop'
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

const handleSubmit = async () => {
  loading.value = true

  try {
    const threadData = {
      ...formData.value,
      author: { id: authStore.user.id, name: authStore.user.name },
    }

    forumStore.createThread(threadData)
    router.push('/forum')
  } catch (error) {
    console.error('Error creating thread:', error)
    showAlert('Failed to create thread. Please try again.', 'Error')
  } finally {
    loading.value = false
  }
}
</script>
