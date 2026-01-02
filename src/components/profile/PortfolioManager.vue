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
        Add Project
      </BaseButton>
    </div>

    <!-- Portfolio Grid -->
    <div v-if="portfolio && portfolio.length > 0" class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div
        v-for="item in portfolio"
        :key="item?.id || Math.random()"
        class="border border-gray-200 rounded-lg overflow-hidden hover:shadow-md transition-shadow bg-white"
      >
        <img
          v-if="item?.imageUrl"
          :src="item.imageUrl"
          :alt="item.title || 'Project Image'"
          class="w-full h-48 object-cover"
        />
        <div v-else class="w-full h-48 bg-gray-100 flex items-center justify-center text-gray-400">
          <svg class="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
            />
          </svg>
        </div>
        <div class="p-4">
          <h3 class="font-semibold text-gray-900 mb-1">{{ item?.title || 'Untitled Project' }}</h3>
          <p class="text-sm text-gray-600 mb-4 line-clamp-2">
            {{ item?.description || 'No description available.' }}
          </p>
          <a
            v-if="item?.link"
            :href="item.link"
            target="_blank"
            rel="noopener noreferrer"
            class="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1"
          >
            View Project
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
      <p>No portfolio items yet</p>
    </div>

    <!-- Add Project Modal -->
    <BaseModal :show="showModal" title="Add Project" @close="closeModal">
      <form @submit.prevent="submit" class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Project Title</label>
          <input
            v-model="newItem.title"
            type="text"
            required
            class="input w-full"
            placeholder="e.g. E-Commerce Website"
          />
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Description</label>
          <textarea
            v-model="newItem.description"
            rows="3"
            required
            class="input w-full"
            placeholder="Brief description of the project..."
          ></textarea>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Image URL</label>
          <input
            v-model="newItem.imageUrl"
            type="url"
            class="input w-full"
            placeholder="https://..."
          />
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Project Link</label>
          <input v-model="newItem.link" type="url" class="input w-full" placeholder="https://..." />
        </div>

        <div class="flex justify-end gap-3 pt-4">
          <BaseButton type="button" variant="ghost" @click="closeModal">Cancel</BaseButton>
          <BaseButton type="submit" :loading="submitting">Add Project</BaseButton>
        </div>
      </form>
    </BaseModal>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useUserStore } from '@/stores/user'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseModal from '@/components/ui/BaseModal.vue'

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
const submitting = ref(false)
const newItem = ref({
  title: '',
  description: '',
  imageUrl: '',
  link: '',
})

const closeModal = () => {
  showModal.value = false
  newItem.value = { title: '', description: '', imageUrl: '', link: '' }
}

const submit = async () => {
  submitting.value = true
  await new Promise((resolve) => setTimeout(resolve, 500))

  const success = userStore.addPortfolioItem(props.userId, newItem.value)
  if (success) {
    emit('updated')
    closeModal()
  }
  submitting.value = false
}
</script>
