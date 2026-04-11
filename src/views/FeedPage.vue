<template>
  <div class="space-y-4">
    <!-- Main Content with 3 Columns -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
      <!-- Left Sidebar - User Profile (hidden on mobile) -->
      <div class="hidden lg:block lg:col-span-3">
        <UserProfileSidebar />
      </div>

      <!-- Feed Column -->
      <div class="lg:col-span-6 space-y-4">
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

      <!-- Right Sidebar - Activity Widgets (hidden on mobile) -->
      <div class="hidden lg:block lg:col-span-3">
        <ActivityWidgets />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { usePostsStore } from '@/stores/posts'
import BaseCard from '@/components/ui/BaseCard.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import PostCreator from '@/components/feed/PostCreator.vue'
import PostCard from '@/components/feed/PostCard.vue'
import UserProfileSidebar from '@/components/feed/UserProfileSidebar.vue'
import ActivityWidgets from '@/components/feed/ActivityWidgets.vue'

const postsStore = usePostsStore()

const sortBy = ref('recent')
const selectedCategory = ref(null)

onMounted(async () => {
  await postsStore.fetchFeed(1, 100) // fetch initially
})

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
