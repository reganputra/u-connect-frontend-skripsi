<template>
  <div class="space-y-4">
    <!-- Main Content with 3 Columns -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
      <!-- Left Sidebar (hidden on mobile) — compact -->
      <div class="hidden lg:block lg:col-span-2">
        <UserProfileSidebar />
      </div>

      <!-- Feed Column — wider -->
      <div class="lg:col-span-7 space-y-3">
        <!-- Post Creator -->
        <PostCreator />

        <!-- Search + Filter bar -->
        <div
          class="bg-white rounded-xl border border-gray-200 px-4 py-3 flex flex-wrap items-center gap-3 shadow-sm"
        >
          <!-- Search -->
          <div class="flex-1 min-w-[180px] relative">
            <svg
              class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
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
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Cari postingan..."
              class="w-full pl-9 pr-3 py-1.5 text-sm border border-gray-200 rounded-lg bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:bg-white transition"
            />
          </div>

          <!-- Sort -->
          <select
            v-model="sortBy"
            class="px-3 py-1.5 border border-gray-200 rounded-lg text-sm bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="recent">Terbaru</option>
            <option value="popular">Paling Populer</option>
            <option value="trending">Trending</option>
          </select>

          <!-- Category -->
          <select
            v-model="selectedCategory"
            class="px-3 py-1.5 border border-gray-200 rounded-lg text-sm bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option :value="null">Semua Kategori</option>
            <option v-for="cat in categoriesStore.categoryNames" :key="cat" :value="cat">
              {{ cat }}
            </option>
          </select>
        </div>

        <!-- Posts List -->
        <div v-if="loading" class="space-y-3 animate-pulse">
          <div v-for="n in 3" :key="n" class="card p-5 space-y-4">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-full bg-slate-200"></div>
              <div class="space-y-2 flex-1">
                <div class="h-3.5 w-36 bg-slate-200 rounded"></div>
                <div class="h-3 w-24 bg-slate-100 rounded"></div>
              </div>
            </div>
            <div class="space-y-2">
              <div class="h-3.5 w-full bg-slate-200 rounded"></div>
              <div class="h-3.5 w-4/5 bg-slate-200 rounded"></div>
            </div>
          </div>
        </div>
        <div v-else-if="filteredPosts.length > 0" class="space-y-3">
          <PostCard v-for="post in filteredPosts" :key="post.id" :post="post" />

          <!-- Load More Spinner -->
          <div v-if="loadingMore" class="flex justify-center py-6">
            <LoadingSpinner size="md" />
          </div>

          <!-- No More Posts Indicator -->
          <div
            v-else-if="!hasMorePosts && filteredPosts.length > 0"
            class="text-center py-6 text-gray-500 text-sm"
          >
            Anda telah mencapai akhir feed
          </div>
        </div>

        <!-- Empty State -->
        <BaseCard v-else>
          <EmptyState
            title="Tidak ada postingan ditemukan"
            message="Coba pencarian atau kategori yang berbeda, atau jadilah yang pertama memposting!"
          />
        </BaseCard>
      </div>

      <!-- Right Sidebar (hidden on mobile) — compact -->
      <div class="hidden lg:block lg:col-span-3">
        <ActivityWidgets />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch, onUnmounted } from 'vue'
import { usePostsStore } from '@/stores/posts'
import { useCategoriesStore } from '@/stores/categories'
import { useRoute } from 'vue-router'
import BaseCard from '@/components/ui/BaseCard.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import LoadingSpinner from '@/components/ui/LoadingSpinner.vue'
import PostCreator from '@/components/feed/PostCreator.vue'
import PostCard from '@/components/feed/PostCard.vue'
import UserProfileSidebar from '@/components/feed/UserProfileSidebar.vue'
import ActivityWidgets from '@/components/feed/ActivityWidgets.vue'

const postsStore = usePostsStore()
const categoriesStore = useCategoriesStore()
const route = useRoute()

const sortBy = ref('recent')
const selectedCategory = ref(null)
const searchQuery = ref('')
const loading = ref(false)
const loadingMore = ref(false)
const currentPage = ref(1)
const hasMorePosts = ref(true)
const postsPerPage = 10

const loadFeed = async (reset = true) => {
  if (loading.value) return

  if (reset) {
    currentPage.value = 1
    hasMorePosts.value = true
    loading.value = true
  } else {
    loadingMore.value = true
  }

  try {
    const result = await postsStore.fetchFeed(currentPage.value, postsPerPage)
    if (reset) {
      currentPage.value = 1
    }
    // Check if there are more posts based on the response
    if (result && result.posts) {
      hasMorePosts.value =
        result.hasMore !== undefined ? result.hasMore : result.posts.length === postsPerPage
    } else {
      hasMorePosts.value = false
    }
  } finally {
    loading.value = false
    loadingMore.value = false
  }
}

const loadMorePosts = async () => {
  if (loadingMore.value || !hasMorePosts.value) return

  currentPage.value++
  await loadFeed(false)
}

const handleScroll = () => {
  if (loadingMore.value || !hasMorePosts.value) return

  const scrollTop = window.scrollY || document.documentElement.scrollTop
  const windowHeight = window.innerHeight
  const documentHeight = document.documentElement.scrollHeight

  // Load more posts when user is within 300px of the bottom
  if (scrollTop + windowHeight >= documentHeight - 300) {
    loadMorePosts()
  }
}

onMounted(() => {
  loadFeed()
  categoriesStore.fetchCategories()
  window.addEventListener('scroll', handleScroll)
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})

// Re-fetch when navigating back to feed
watch(
  () => route.path,
  (newPath) => {
    if (newPath === '/feed') {
      loadFeed()
    }
  },
)

// Reset pagination when filters change
watch([sortBy, selectedCategory, searchQuery], () => {
  loadFeed(true)
})

const filteredPosts = computed(() => {
  if (!Array.isArray(postsStore.allPosts)) return []
  let posts = [...postsStore.allPosts]

  // Search filter
  if (searchQuery.value && searchQuery.value.trim()) {
    const q = searchQuery.value.toLowerCase()
    posts = posts.filter(
      (p) =>
        (p.content && p.content.toLowerCase().includes(q)) ||
        (p.author && p.author.name && p.author.name.toLowerCase().includes(q)) ||
        (p.category && p.category.toLowerCase().includes(q)),
    )
  }

  // Category filter
  if (selectedCategory.value) {
    posts = posts.filter((p) => p.category === selectedCategory.value)
  }

  // Sort
  if (sortBy.value === 'popular') {
    posts = [...posts].sort((a, b) => {
      const aScore = (a.reactionCount ?? a.reactions?.length ?? 0) + (a.voteCount ?? a.upvotes?.length ?? 0) + (a.commentCount || 0)
      const bScore = (b.reactionCount ?? b.reactions?.length ?? 0) + (b.voteCount ?? b.upvotes?.length ?? 0) + (b.commentCount || 0)
      return bScore - aScore
    })
  } else if (sortBy.value === 'trending') {
    posts = [...posts].sort((a, b) => {
      const now = new Date()
      const aAge = (now - new Date(a.createdAt)) / (1000 * 60 * 60)
      const bAge = (now - new Date(b.createdAt)) / (1000 * 60 * 60)
      const aScore =
        ((a.reactionCount ?? a.reactions?.length ?? 0) + (a.voteCount ?? a.upvotes?.length ?? 0) + (a.commentCount || 0)) / (aAge + 1)
      const bScore =
        ((b.reactionCount ?? b.reactions?.length ?? 0) + (b.voteCount ?? b.upvotes?.length ?? 0) + (b.commentCount || 0)) / (bAge + 1)
      return bScore - aScore
    })
  }

  return posts
})
</script>
