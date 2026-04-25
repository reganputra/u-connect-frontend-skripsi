<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <h1 class="text-3xl font-bold text-gray-900">Forum Discussions</h1>
      <router-link v-if="!authStore.isCompanyEmployee" to="/forum/create">
        <BaseButton variant="primary">Create Thread</BaseButton>
      </router-link>
    </div>

    <!-- Search and Filter -->
    <BaseCard>
      <div class="flex flex-wrap gap-4">
        <div class="flex-1 min-w-64">
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Search discussions..."
            class="input"
          />
        </div>
        <select v-model="selectedCategory" class="input w-48">
          <option value="">All Categories</option>
          <option v-for="category in categoriesStore.categoryNames" :key="category" :value="category">
            {{ category }}
          </option>
        </select>
      </div>
    </BaseCard>

    <!-- Thread List -->
    <div class="space-y-4">
      <BaseCard
        v-for="thread in filteredThreads"
        :key="thread.id"
        hover
        class="cursor-pointer"
        @click="$router.push(`/forum/${thread.id}`)"
      >
        <div class="flex gap-4">
          <!-- Thread Image -->
          <div v-if="thread.imageUrl" class="flex-shrink-0">
            <img
              :src="thread.imageUrl"
              :alt="thread.title"
              class="w-32 h-24 object-cover rounded-lg"
            />
          </div>

          <!-- Thread Content -->
          <div class="flex-1 min-w-0">
            <div class="flex items-start justify-between mb-2">
              <h3 class="text-xl font-semibold text-gray-900 hover:text-blue-600 transition-colors">
                {{ thread.title }}
              </h3>
              <span class="badge badge-primary ml-2">{{ thread.category }}</span>
            </div>

            <p class="text-gray-600 mb-3 line-clamp-2">{{ thread.content }}</p>

            <div class="flex items-center gap-4 text-sm text-gray-500">
              <div class="flex items-center gap-1">
                <div
                  class="w-6 h-6 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-xs font-medium"
                >
                  {{ thread.author.name.charAt(0) }}
                </div>
                <span>{{ thread.author.name }}</span>
              </div>

              <div class="flex items-center gap-1">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z"
                  />
                </svg>
                <span>{{ thread.replyCount }} replies</span>
              </div>

              <div class="flex items-center gap-1">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M5 15l7-7 7 7"
                  />
                </svg>
                <span>{{ thread.votes }} votes</span>
              </div>

              <!-- Reaction Summary -->
              <div v-if="thread.reactions" class="flex items-center gap-2 ml-auto">
                <span v-if="thread.reactions.like > 0" class="flex items-center gap-1">
                  👍 {{ thread.reactions.like }}
                </span>
                <span v-if="thread.reactions.love > 0" class="flex items-center gap-1">
                  ❤️ {{ thread.reactions.love }}
                </span>
                <span v-if="thread.reactions.celebrate > 0" class="flex items-center gap-1">
                  🎉 {{ thread.reactions.celebrate }}
                </span>
                <span v-if="thread.reactions.insightful > 0" class="flex items-center gap-1">
                  💡 {{ thread.reactions.insightful }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </BaseCard>

      <EmptyState
        v-if="filteredThreads.length === 0"
        title="No discussions found"
        message="Try adjusting your search or create a new thread"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useForumStore } from '@/stores/forum'
import { useAuthStore } from '@/stores/auth'
import { useCategoriesStore } from '@/stores/categories'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import EmptyState from '@/components/ui/EmptyState.vue'

const forumStore = useForumStore()
const authStore = useAuthStore()
const categoriesStore = useCategoriesStore()
const searchQuery = ref('')
const selectedCategory = ref('')

onMounted(() => categoriesStore.fetchCategories())

const filteredThreads = computed(() => {
  let threads = forumStore.threads

  if (selectedCategory.value) {
    threads = threads.filter((t) => t.category === selectedCategory.value)
  }

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    threads = threads.filter(
      (t) => t.title.toLowerCase().includes(query) || t.content.toLowerCase().includes(query),
    )
  }

  return threads
})
</script>
