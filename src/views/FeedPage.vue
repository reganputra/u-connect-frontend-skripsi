<template>
  <div class="space-y-4">
    <!-- Main Content -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <!-- Feed Column -->
      <div class="lg:col-span-2 space-y-4">
        <!-- Post Creator -->
        <PostCreator />

        <!-- Sorting and Filtering -->
        <BaseCard>
          <div class="flex flex-wrap items-center justify-between gap-4">
            <!-- Sort Options -->
            <div class="flex items-center gap-2">
              <label class="text-sm font-medium text-gray-700">Sort by:</label>
              <select
                v-model="sortBy"
                class="px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="recent">Most Recent</option>
                <option value="popular">Most Popular</option>
                <option value="trending">Trending</option>
              </select>
            </div>

            <!-- Category Filter -->
            <div class="flex items-center gap-2">
              <label class="text-sm font-medium text-gray-700">Category:</label>
              <select
                v-model="selectedCategory"
                class="px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option :value="null">All Categories</option>
                <option v-for="cat in postsStore.categories" :key="cat" :value="cat">
                  {{ cat }}
                </option>
              </select>
            </div>
          </div>
        </BaseCard>

        <!-- Posts List -->
        <div v-if="filteredPosts.length > 0" class="space-y-4">
          <PostCard v-for="post in filteredPosts" :key="post.id" :post="post" />
        </div>

        <!-- Empty State -->
        <BaseCard v-else>
          <EmptyState
            title="No posts yet"
            message="Be the first to share something with the community!"
          />
        </BaseCard>
      </div>

      <!-- Sidebar -->
      <div class="lg:col-span-1 space-y-4">
        <!-- Stats Card (moved to top) -->
        <BaseCard>
          <template #header>
            <h2 class="text-xl font-semibold">Community Stats</h2>
          </template>
          <div class="space-y-3">
            <div class="flex items-center justify-between">
              <span class="text-sm text-gray-600">Total Posts</span>
              <span class="font-semibold text-gray-900">{{ postsStore.posts.length }}</span>
            </div>
            <div class="flex items-center justify-between">
              <span class="text-sm text-gray-600">Total Comments</span>
              <span class="font-semibold text-gray-900">{{ postsStore.comments.length }}</span>
            </div>
            <div class="flex items-center justify-between">
              <span class="text-sm text-gray-600">Active Today</span>
              <span class="font-semibold text-gray-900">{{ activeTodayCount }}</span>
            </div>
          </div>
        </BaseCard>

        <!-- Categories Card -->
        <BaseCard>
          <template #header>
            <h2 class="text-xl font-semibold">Categories</h2>
          </template>
          <div class="space-y-2">
            <button
              @click="selectedCategory = null"
              class="w-full text-left px-3 py-2 rounded-lg transition-colors"
              :class="
                selectedCategory === null
                  ? 'bg-blue-100 text-blue-700 font-medium'
                  : 'hover:bg-gray-100 text-gray-700'
              "
            >
              All Posts
            </button>
            <button
              v-for="cat in postsStore.categories"
              :key="cat"
              @click="selectedCategory = cat"
              class="w-full text-left px-3 py-2 rounded-lg transition-colors"
              :class="
                selectedCategory === cat
                  ? 'bg-blue-100 text-blue-700 font-medium'
                  : 'hover:bg-gray-100 text-gray-700'
              "
            >
              {{ cat }}
            </button>
          </div>
        </BaseCard>

        <!-- Tips Card -->
        <div class="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h3 class="font-semibold text-blue-900 mb-2 flex items-center gap-2">
            <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path
                fill-rule="evenodd"
                d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                clip-rule="evenodd"
              />
            </svg>
            Community Guidelines
          </h3>
          <ul class="text-sm text-blue-800 space-y-1">
            <li>• Be respectful and professional</li>
            <li>• Share valuable insights</li>
            <li>• Comments are permanent</li>
            <li>• Use categories to organize posts</li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { usePostsStore } from '@/stores/posts'
import BaseCard from '@/components/ui/BaseCard.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import PostCreator from '@/components/feed/PostCreator.vue'
import PostCard from '@/components/feed/PostCard.vue'

const postsStore = usePostsStore()

const sortBy = ref('recent')
const selectedCategory = ref(null)

const filteredPosts = computed(() => {
  let posts = postsStore.allPosts

  // Filter by category
  if (selectedCategory.value) {
    posts = posts.filter((p) => p.category === selectedCategory.value)
  }

  // Sort posts
  if (sortBy.value === 'popular') {
    posts = [...posts].sort((a, b) => {
      const aScore = a.reactions.length + a.upvotes.length + a.commentCount
      const bScore = b.reactions.length + b.upvotes.length + b.commentCount
      return bScore - aScore
    })
  } else if (sortBy.value === 'trending') {
    posts = [...posts].sort((a, b) => {
      const now = new Date()
      const aAge = (now - new Date(a.createdAt)) / (1000 * 60 * 60) // hours
      const bAge = (now - new Date(b.createdAt)) / (1000 * 60 * 60)
      const aScore = (a.reactions.length + a.upvotes.length + a.commentCount) / (aAge + 1)
      const bScore = (b.reactions.length + b.upvotes.length + b.commentCount) / (bAge + 1)
      return bScore - aScore
    })
  }
  // 'recent' is already sorted by default

  return posts
})

const activeTodayCount = computed(() => {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return postsStore.posts.filter((p) => new Date(p.createdAt) >= today).length
})
</script>
