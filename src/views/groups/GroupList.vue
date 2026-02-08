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
        <!-- Search Input -->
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

        <!-- Category Filter -->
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

      <!-- Active Filters Display -->
      <div v-if="searchQuery || selectedCategory" class="mt-3 flex items-center gap-2">
        <span class="text-sm text-gray-600">Active filters:</span>
        <span
          v-if="searchQuery"
          class="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-700 text-sm rounded"
        >
          Search: "{{ searchQuery }}"
          <button @click="searchQuery = ''" class="hover:text-blue-900">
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
          <button @click="selectedCategory = ''" class="hover:text-purple-900">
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

    <!-- Groups Grid -->
    <div
      v-if="filteredGroups.length > 0"
      class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
    >
      <div
        v-for="group in filteredGroups"
        :key="group.id"
        class="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow cursor-pointer"
        @click="$router.push(`/groups/${group.id}`)"
      >
        <!-- Cover Image -->
        <div
          v-if="group.coverImage"
          class="h-32 bg-cover bg-center"
          :style="{ backgroundImage: `url(${group.coverImage})` }"
        ></div>
        <div v-else class="h-32 bg-gradient-to-r from-blue-500 to-purple-500"></div>

        <!-- Group Info -->
        <div class="p-4">
          <h3 class="font-semibold text-lg text-gray-900 mb-1">{{ group.name }}</h3>
          <p class="text-sm text-gray-600 mb-3 line-clamp-2">{{ group.description }}</p>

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
              <span>{{ group.memberIds.length }} members</span>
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
              <span>{{ group.articleCount }} articles</span>
            </div>
          </div>

          <!-- Category Badge -->
          <span
            class="inline-block px-2 py-1 text-xs font-medium bg-blue-100 text-blue-700 rounded"
          >
            {{ group.category }}
          </span>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <BaseCard v-else>
      <EmptyState
        title="No groups found"
        message="Try adjusting your search or create a new group"
      />
    </BaseCard>

    <!-- Create Group Modal -->
    <BaseModal v-model="showCreateModal" title="Create Discussion Group" size="lg">
      <form @submit.prevent="handleCreateGroup" class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Group Name *</label>
          <input
            v-model="newGroup.name"
            type="text"
            class="input w-full"
            placeholder="e.g., Career Development"
            required
          />
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Description *</label>
          <textarea
            v-model="newGroup.description"
            class="input w-full"
            rows="3"
            placeholder="Describe what this group is about..."
            required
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
            @change="handleCoverImageUpload"
            class="hidden"
          />
          <button
            type="button"
            @click="$refs.coverImageInput.click()"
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
            <span class="text-sm text-gray-600">
              {{ newGroup.coverImage ? 'Change cover image' : 'Upload cover image' }}
            </span>
          </button>

          <!-- Image Preview -->
          <div v-if="newGroup.coverImage" class="mt-2 relative">
            <img
              :src="newGroup.coverImage"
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
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useDiscussionGroupsStore } from '@/stores/discussionGroups'
import { useAuthStore } from '@/stores/auth'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import EmptyState from '@/components/ui/EmptyState.vue'

const router = useRouter()
const groupsStore = useDiscussionGroupsStore()
const authStore = useAuthStore()

const searchQuery = ref('')
const selectedCategory = ref('')
const showCreateModal = ref(false)
const creating = ref(false)
const coverImageInput = ref(null)

const newGroup = ref({
  name: '',
  description: '',
  category: '',
  coverImage: '',
  rules: '',
})

const filteredGroups = computed(() => {
  let groups = groupsStore.publicGroups

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    groups = groups.filter(
      (g) => g.name.toLowerCase().includes(query) || g.description.toLowerCase().includes(query),
    )
  }

  if (selectedCategory.value) {
    groups = groups.filter((g) => g.category === selectedCategory.value)
  }

  return groups
})

const clearFilters = () => {
  searchQuery.value = ''
  selectedCategory.value = ''
}

const handleCoverImageUpload = (event) => {
  const file = event.target.files[0]
  if (file) {
    const reader = new FileReader()
    reader.onload = (e) => {
      newGroup.value.coverImage = e.target.result
    }
    reader.readAsDataURL(file)
  }
}

const removeCoverImage = () => {
  newGroup.value.coverImage = ''
  if (coverImageInput.value) {
    coverImageInput.value.value = ''
  }
}

const resetForm = () => {
  newGroup.value = {
    name: '',
    description: '',
    category: '',
    coverImage: '',
    rules: '',
  }
  if (coverImageInput.value) {
    coverImageInput.value.value = ''
  }
}

const closeCreateModal = () => {
  showCreateModal.value = false
  resetForm()
}

const handleCreateGroup = async () => {
  if (!authStore.user) return
  if (!newGroup.value.name || !newGroup.value.description || !newGroup.value.category) return
  if (creating.value) return // Prevent double submission

  creating.value = true

  try {
    await new Promise((r) => setTimeout(r, 500))

    const group = groupsStore.createGroup(
      newGroup.value.name,
      newGroup.value.description,
      authStore.user.id,
      newGroup.value.category,
      newGroup.value.coverImage || null,
      newGroup.value.rules,
    )

    // Close modal and reset form
    showCreateModal.value = false
    resetForm()

    // Navigate to the new group
    router.push(`/groups/${group.id}`)
  } finally {
    creating.value = false
  }
}
</script>
