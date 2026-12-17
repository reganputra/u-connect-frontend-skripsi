<template>
  <div v-if="post" class="max-w-2xl mx-auto space-y-4">
    <!-- Back Button -->
    <button
      @click="$router.push('/feed')"
      class="flex items-center gap-2 text-gray-500 hover:text-gray-900 transition-colors text-sm font-medium"
    >
      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="M10 19l-7-7m0 0l7-7m-7 7h18"
        />
      </svg>
      Back to Feed
    </button>

    <!-- Post Card (reused component — consistent with feed) -->
    <PostCard :post="post" />

    <!-- Comments Section -->
    <BaseCard>
      <h2 class="text-lg font-semibold text-gray-900 mb-4">
        Comments ({{ post.commentCount ?? comments.length }})
      </h2>

      <!-- Add Comment -->
      <div class="mb-6">
        <div class="flex gap-3">
          <img
            v-if="authStore.user?.photo || authStore.user?.picture"
            :src="authStore.user?.photo || authStore.user?.picture"
            class="w-9 h-9 rounded-full object-cover shrink-0"
          />
          <div
            v-else
            class="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center font-bold text-white text-sm shrink-0"
          >
            {{ authStore.user?.name?.charAt(0)?.toUpperCase() }}
          </div>
          <div class="flex-1">
            <textarea
              v-model="newComment"
              class="input w-full"
              rows="3"
              placeholder="Write a comment…"
            ></textarea>
            <div class="flex justify-end mt-2">
              <BaseButton
                variant="primary"
                @click="handleAddComment"
                :loading="isCommenting"
                :disabled="!newComment.trim()"
              >
                Post Comment
              </BaseButton>
            </div>
          </div>
        </div>
      </div>

      <!-- Comments List -->
      <div class="space-y-4">
        <CommentItem
          v-for="comment in topLevelComments"
          :key="comment.id"
          :comment="comment"
          :post-id="post.id"
        />
        <div v-if="comments.length === 0" class="text-center py-8 text-gray-500">
          <p>No comments yet. Be the first to comment!</p>
        </div>
        <div v-if="post.commentPagination?.has_next" class="pt-2 text-center">
          <BaseButton
            variant="secondary"
            :loading="isLoadingMoreComments"
            @click="handleLoadMoreComments"
          >
            Load more comments
          </BaseButton>
        </div>
      </div>
    </BaseCard>
  </div>

  <!-- Loading State -->
  <div v-else class="flex items-center justify-center h-64">
    <div class="text-gray-500">Loading post…</div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { usePostsStore } from '@/stores/posts'
import { useAuthStore } from '@/stores/auth'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import CommentItem from '@/components/feed/CommentItem.vue'
import PostCard from '@/components/feed/PostCard.vue'

const route = useRoute()
const router = useRouter()
const postsStore = usePostsStore()
const authStore = useAuthStore()

const post = computed(() => postsStore.posts.find((p) => p.id === parseInt(route.params.postId)))
const newComment = ref('')
const isCommenting = ref(false)
const isLoadingMoreComments = ref(false)

const comments = computed(() => {
  if (!post.value) return []
  return post.value.comments || []
})

const topLevelComments = computed(() => {
  return comments.value.filter((c) => !c.parentCommentId)
})

const handleAddComment = async () => {
  if (!authStore.user || !post.value || !newComment.value.trim()) return
  isCommenting.value = true
  try {
    await postsStore.addComment(post.value.id, newComment.value, null)
    newComment.value = ''
  } finally {
    isCommenting.value = false
  }
}

const handleLoadMoreComments = async () => {
  if (!post.value?.commentPagination?.has_next || isLoadingMoreComments.value) return
  isLoadingMoreComments.value = true
  try {
    await postsStore.getPostById(post.value.id, {
      commentPage: (post.value.commentPagination.page || 1) + 1,
      commentLimit: post.value.commentPagination.limit || 20,
      appendComments: true,
    })
  } finally {
    isLoadingMoreComments.value = false
  }
}

onMounted(async () => {
  const postId = parseInt(route.params.postId)
  await postsStore.getPostById(postId)
  if (!post.value) {
    router.push('/feed')
  }
})
</script>
