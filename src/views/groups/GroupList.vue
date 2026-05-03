<template>
  <div class="space-y-4">
    <!-- Header with Create Button -->
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-gray-900">Discussion Groups</h1>
        <p class="text-sm text-gray-600 mt-1">Join groups and share knowledge with the community</p>
      </div>
      <BaseButton variant="primary" @click="showCreateModal = true">
        <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M12 4v16m8-8H4"
          />
        </svg>
        Create Group
      </BaseButton>
    </div>

    <!-- Search and Filter -->
    <BaseCard>
      <div class="flex flex-col sm:flex-row gap-4">
        <div class="flex-1 relative">
          <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <svg
              class="w-5 h-5 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </div>
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Search groups by name or description..."
            class="input w-full pl-10"
          />
        </div>
        <div class="sm:w-64">
          <select v-model="selectedCategory" class="input w-full">
            <option value="">All Categories</option>
            <option value="Career">Career</option>
            <option value="Technology">Technology</option>
            <option value="Education">Education</option>
            <option value="General">General</option>
          </select>
        </div>
      </div>

      <!-- Active Filters -->
      <div v-if="searchQuery || selectedCategory" class="mt-3 flex items-center gap-2">
        <span class="text-sm text-gray-600">Active filters:</span>
        <span
          v-if="searchQuery"
          class="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-700 text-sm rounded"
        >
          Search: "{{ searchQuery }}"
          <button @click="searchQuery = ''">
            <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path
                fill-rule="evenodd"
                d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                clip-rule="evenodd"
              />
            </svg>
          </button>
        </span>
        <span
          v-if="selectedCategory"
          class="inline-flex items-center gap-1 px-2 py-1 bg-purple-100 text-purple-700 text-sm rounded"
        >
          Category: {{ selectedCategory }}
          <button @click="selectedCategory = ''">
            <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path
                fill-rule="evenodd"
                d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                clip-rule="evenodd"
              />
            </svg>
          </button>
        </span>
        <button @click="clearFilters" class="text-sm text-gray-600 hover:text-gray-900 underline">
          Clear all
        </button>
      </div>
    </BaseCard>

    <!-- Loading -->
    <div v-if="loading" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      <div
        v-for="n in 6"
        :key="n"
        class="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden animate-pulse"
      >
        <div class="h-32 bg-gray-200"></div>
        <div class="p-4 space-y-2">
          <div class="h-5 bg-gray-200 rounded w-3/4"></div>
          <div class="h-4 bg-gray-200 rounded w-full"></div>
          <div class="h-4 bg-gray-200 rounded w-1/2"></div>
        </div>
      </div>
    </div>

    <!-- Groups Grid -->
    <div
      v-else-if="filteredGroups.length > 0"
      class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
    >
      <div
        v-for="group in filteredGroups"
        :key="group.ID"
        class="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow cursor-pointer"
        @click="$router.push(`/groups/${group.ID}`)"
      >
        <!-- Cover Image -->
        <div
          v-if="group.BannerURL"
          class="h-32 bg-cover bg-center"
          :style="{ backgroundImage: `url(${group.BannerURL})` }"
        ></div>
        <div v-else class="h-32 bg-gradient-to-r from-blue-500 to-purple-500"></div>

        <!-- Group Info -->
        <div class="p-4">
          <h3 class="font-semibold text-lg text-gray-900 mb-1">{{ group.Title }}</h3>
          <p class="text-sm text-gray-600 mb-3 line-clamp-2">{{ group.Description }}</p>

          <!-- Stats -->
          <div class="flex items-center gap-4 text-xs text-gray-500 mb-3">
            <div class="flex items-center gap-1">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
                />
              </svg>
              <span
                >{{
                  group.member_count ?? group.MemberCount ?? group.Members?.length ?? 0
                }}
                members</span
              >
            </div>
            <div class="flex items-center gap-1">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
              <span
                >{{
                  group.article_count ?? group.ArticleCount ?? group.Articles?.length ?? 0
                }}
                articles</span
              >
            </div>
          </div>

          <!-- Category Badge -->
          <span
            class="inline-block px-2 py-1 text-xs font-medium bg-blue-100 text-blue-700 rounded"
          >
            {{ group.Category }}
          </span>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <BaseCard v-else padding="tight">
      <EmptyState
        title="No groups found"
        message="Try adjusting your search or create a new group"
      />
    </BaseCard>

    <!-- Pagination -->
    <BasePagination
      v-if="groupsStore.groupsPagination.total > groupsStore.groupsPagination.limit"
      :current-page="groupsStore.groupsPagination.page"
      :total-pages="
        Math.ceil(groupsStore.groupsPagination.total / groupsStore.groupsPagination.limit)
      "
      :loading="loading"
      @change="handlePageChange"
    />

    <!-- Create Group Modal -->
    <BaseModal v-model="showCreateModal" title="Create Discussion Group" size="lg">
      <form @submit.prevent="handleCreateGroup" class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Group Name *</label>
          <input
            v-model="newGroup.title"
            type="text"
            class="input w-full"
            placeholder="e.g., Career Development"
            required
          />
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Description</label>
          <textarea
            v-model="newGroup.description"
            class="input w-full"
            rows="3"
            placeholder="Describe what this group is about..."
          ></textarea>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Category *</label>
          <select v-model="newGroup.category" class="input w-full" required>
            <option value="">Select a category</option>
            <option value="Career">Career</option>
            <option value="Technology">Technology</option>
            <option value="Education">Education</option>
            <option value="General">General</option>
          </select>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Cover Image (Optional)</label>
          <input
            ref="coverImageInput"
            type="file"
            accept="image/*"
            @change="handleCoverImageSelect"
            class="hidden"
          />
          <button
            type="button"
            @click="coverImageInput.click()"
            class="w-full flex items-center justify-center gap-2 px-4 py-3 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors"
          >
            <svg
              class="w-6 h-6 text-gray-400"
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
            <span class="text-sm text-gray-600">{{
              coverImagePreview ? 'Change cover image' : 'Upload cover image'
            }}</span>
          </button>
          <div v-if="coverImagePreview" class="mt-2 relative">
            <img
              :src="coverImagePreview"
              alt="Cover preview"
              class="w-full h-32 object-cover rounded-lg"
            />
            <button
              type="button"
              @click="removeCoverImage"
              class="absolute top-2 right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600"
            >
              ×
            </button>
          </div>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Group Rules (Optional)</label>
          <textarea
            v-model="newGroup.rules"
            class="input w-full"
            rows="2"
            placeholder="Set guidelines for group members..."
          ></textarea>
        </div>
      </form>

      <template #actions>
        <BaseButton variant="secondary" @click="closeCreateModal">Cancel</BaseButton>
        <BaseButton
          variant="primary"
          @click="handleCreateGroup"
          :loading="creating"
          :disabled="creating"
        >
          Create Group
        </BaseButton>
      </template>
    </BaseModal>

    <!-- Image Cropper Modal -->
    <ImageCropper
      v-model="showCropper"
      :src="cropperSrc"
      :aspect-ratio="16 / 9"
      title="Crop Group Cover"
      @crop="handleCropComplete"
      @skip="handleSkipCrop"
    />
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useGroupList } from '@/composables'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import BasePagination from '@/components/ui/BasePagination.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import ImageCropper from '@/components/ui/ImageCropper.vue'

const router = useRouter()
const authStore = useAuthStore()

// Use extracted composable for group list management
const { groups, loading, searchQuery, selectedCategory, pagination, clearFilters, init } =
  useGroupList()

// Form state (separate from list management)
const showCreateModal = ref(false)
const creating = ref(false)
const coverImageInput = ref(null)
const coverImageFile = ref(null)
const coverImagePreview = ref('')

// Image Cropper State
const showCropper = ref(false)
const cropperSrc = ref('')
const currentFile = ref(null)

const newGroup = ref({ title: '', description: '', category: '', rules: '' })

const filteredGroups = groups

const handleCoverImageSelect = (event) => {
  const file = event.target.files[0]
  if (!file) return

  currentFile.value = file
  const reader = new FileReader()
  reader.onload = (e) => {
    cropperSrc.value = e.target.result
    showCropper.value = true
  }
  reader.readAsDataURL(file)

  // Reset input
  event.target.value = ''
}

const handleSkipCrop = () => {
  coverImageFile.value = currentFile.value
  coverImagePreview.value = cropperSrc.value
  showCropper.value = false
  currentFile.value = null
}

const handleCropComplete = (result) => {
  coverImageFile.value = result.file
  coverImagePreview.value = result.dataUrl
  showCropper.value = false
}

const removeCoverImage = () => {
  coverImageFile.value = null
  coverImagePreview.value = ''
  if (coverImageInput.value) coverImageInput.value.value = ''
}

const resetForm = () => {
  newGroup.value = { title: '', description: '', category: '', rules: '' }
  removeCoverImage()
}

const closeCreateModal = () => {
  showCreateModal.value = false
  resetForm()
}

const handleCreateGroup = async () => {
  if (!authStore.user) return
  if (!newGroup.value.title || !newGroup.value.category) return
  if (creating.value) return

  creating.value = true
  try {
    const fd = new FormData()
    fd.append('title', newGroup.value.title)
    fd.append('category', newGroup.value.category)
    if (newGroup.value.description) fd.append('description', newGroup.value.description)
    if (newGroup.value.rules) fd.append('rules', newGroup.value.rules)
    if (coverImageFile.value) fd.append('banner', coverImageFile.value)

    const group = await groupsStore.createGroup(fd)
    showCreateModal.value = false
    resetForm()
    if (group?.ID) router.push(`/groups/${group.ID}`)
  } catch (e) {
    alert('Failed to create group. Please try again.')
  } finally {
    creating.value = false
  }
}

const handlePageChange = async (page) => {
  // Handled by composable watch, but can be called directly if needed
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

// Initialize composable on mount
init()
</script>
