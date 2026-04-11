<template>
  <div v-if="post" class="max-w-4xl mx-auto space-y-4">
    <!-- Back Button -->
    <button
      @click="$router.push('/feed')"
      class="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
    >
      <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="M10 19l-7-7m0 0l7-7m-7 7h18"
        />
      </svg>
      Back to Feed
    </button>

    <!-- Post Card -->
    <BaseCard>
      <!-- Author Info -->
      <div class="flex items-center gap-3 mb-4">
        <div
          class="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center font-bold text-gray-500"
        >
          {{ (post.author?.name || getAuthorName(post.authorId))?.charAt(0) || 'U' }}
        </div>
        <div>
          <p class="font-medium text-gray-900">{{ post.author?.name || getAuthorName(post.authorId) }}</p>
          <p class="text-sm text-gray-500">{{ formatDate(post.createdAt) }}</p>
        </div>
      </div>

      <!-- Post Content -->
      <div class="prose max-w-none mb-4">
        <p class="text-gray-900 text-lg whitespace-pre-wrap">{{ post.content }}</p>
      </div>

      <!-- Post Images -->
      <div v-if="post.images && post.images.length > 0" class="mb-6 space-y-2">
        <img
          v-for="(image, index) in post.images"
          :key="index"
          :src="image"
          alt="Post image"
          class="w-full rounded-lg"
        />
      </div>

      <!-- Reactions and Stats -->
      <div class="border-t border-gray-200 pt-4">
        <div class="flex items-center gap-4 mb-4">
          <div v-if="post.reactions && post.reactions.length > 0" class="flex items-center gap-2">
            <div class="flex gap-2">
              <div v-for="[emoji, count] in aggregatedReactions" :key="emoji" class="flex items-center gap-1">
                <span class="text-2xl">{{ postsStore.getReactionEmoji(emoji) }}</span>
                <span class="text-sm font-semibold text-gray-500">{{ count }}</span>
              </div>
            </div>
          </div>
          <div class="text-sm text-gray-600">{{ comments.length }} comments</div>
        </div>

        <!-- Upvote/Downvote -->
        <div class="flex items-center gap-4 mb-4 pb-4 border-b border-gray-200">
          <div class="flex items-center gap-2">
            <button
              @click="handleUpvote"
              :class="[
                'p-2 rounded-lg transition-colors',
                hasUpvoted ? 'bg-blue-100 text-blue-600' : 'hover:bg-gray-100 text-gray-600',
              ]"
            >
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M5 15l7-7 7 7"
                />
              </svg>
            </button>
            <span class="font-semibold text-gray-900">{{ upvoteCount }}</span>
          </div>

          <div class="flex items-center gap-2">
            <button
              @click="handleDownvote"
              :class="[
                'p-2 rounded-lg transition-colors',
                hasDownvoted ? 'bg-red-100 text-red-600' : 'hover:bg-gray-100 text-gray-600',
              ]"
            >
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </button>
            <span class="font-semibold text-gray-900">{{ downvoteCount }}</span>
          </div>
        </div>

        <!-- Reaction Buttons -->
        <div class="flex gap-2 mb-6">
          <button
            v-for="(emojiIcon, emojiStr) in postsStore.reactionEmojiMap"
            :key="emojiStr"
            @click="handleReaction(emojiIcon)"
            :class="[
              'px-3 py-2 text-2xl rounded-lg transition-colors',
              hasUserReacted(emojiStr) ? 'bg-blue-100' : 'hover:bg-gray-100',
            ]"
          >
            {{ emojiIcon }}
          </button>
        </div>
      </div>
    </BaseCard>

    <!-- Comments Section -->
    <BaseCard>
      <h2 class="text-xl font-semibold text-gray-900 mb-4">Comments ({{ comments.length }})</h2>

      <!-- Add Comment -->
      <div class="mb-6">
        <div class="flex gap-3">
          <div
            class="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center font-bold text-gray-500"
          >
            {{ authStore.user?.name?.charAt(0) }}
          </div>
          <div class="flex-1">
            <textarea
              v-model="newComment"
              class="input w-full"
              rows="3"
              placeholder="Write a comment..."
            ></textarea>
            <div class="flex justify-end mt-2">
              <BaseButton
                variant="primary"
                @click="handleAddComment"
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

        <!-- Empty State -->
        <div v-if="comments.length === 0" class="text-center py-8 text-gray-500">
          <p>No comments yet. Be the first to comment!</p>
        </div>
      </div>
    </BaseCard>
  </div>

  <!-- Loading State -->
  <div v-else class="flex items-center justify-center h-64">
    <div class="text-gray-500">Loading post...</div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { usePostsStore } from '@/stores/posts'
import { useAuthStore } from '@/stores/auth'
import { useUserStore } from '@/stores/user'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import CommentItem from '@/components/feed/CommentItem.vue'

const route = useRoute()
const router = useRouter()
const postsStore = usePostsStore()
const authStore = useAuthStore()
const userStore = useUserStore()

const post = computed(() => postsStore.posts.find(p => p.id === parseInt(route.params.postId)))
const newComment = ref('')

const comments = computed(() => {
  if (!post.value) return []
  return post.value.comments || []
})

const topLevelComments = computed(() => {
  return comments.value.filter((c) => !c.parentCommentId)
})

const aggregatedReactions = computed(() => {
  if (!post.value || !post.value.reactions) return []
  const counts = {}
  post.value.reactions.forEach(r => {
    counts[r.emoji] = (counts[r.emoji] || 0) + 1
  })
  return Object.entries(counts) // returns [ ['like', 2], ['haha', 1] ]
})

const hasUserReacted = (emoji) => {
  if (!post.value || !authStore.user) return false
  return post.value.reactions.some((r) => r.userId === authStore.user.id && r.emoji === emoji)
}

const upvoteCount = computed(() => {
  if (!post.value) return 0
  return post.value.upvotes?.length || 0
})

const downvoteCount = computed(() => {
  if (!post.value) return 0
  return post.value.downvotes?.length || 0
})

const hasUpvoted = computed(() => {
  if (!post.value || !authStore.user) return false
  return post.value.upvotes?.includes(authStore.user.id) || false
})

const hasDownvoted = computed(() => {
  if (!post.value || !authStore.user) return false
  return post.value.downvotes?.includes(authStore.user.id) || false
})

const getAuthorName = (userId) => {
  if (!userId) return 'Unknown User'
  const user = userStore.getUserById(userId)
  // userStore.getUserById returns a promise if not cached, so this is optimistic UI logic
  // but if the post has the author obj, we use it directly instead.
  return typeof user === 'object' && user?.name ? user.name : 'Unknown User'
}

const formatDate = (isoString) => {
  const date = new Date(isoString)
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

const handleReaction = async (emoji) => {
  if (!authStore.user || !post.value) return
  await postsStore.addReaction(post.value.id, emoji)
}

const handleUpvote = async () => {
  if (!authStore.user || !post.value) return
  await postsStore.upvotePost(post.value.id)
}

const handleDownvote = async () => {
  if (!authStore.user || !post.value) return
  await postsStore.downvotePost(post.value.id)
}

const handleAddComment = async () => {
  if (!authStore.user || !post.value || !newComment.value.trim()) return

  await postsStore.addComment(post.value.id, newComment.value, null)
  newComment.value = ''
}

onMounted(async () => {
  const postId = parseInt(route.params.postId)
  await postsStore.getPostById(postId)

  if (!post.value) {
    router.push('/feed')
  }
})
</script>
