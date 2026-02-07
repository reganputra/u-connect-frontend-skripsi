<template>
  <div v-if="article && group" class="max-w-4xl mx-auto space-y-4">
    <!-- Back Button -->
    <button
      @click="$router.push(`/groups/${group.id}`)"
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
      Back to {{ group.name }}
    </button>

    <!-- Article Card -->
    <BaseCard>
      <!-- Pinned Badge -->
      <div
        v-if="article.isPinned"
        class="inline-flex items-center gap-1 px-2 py-1 bg-yellow-100 text-yellow-700 text-xs font-medium rounded mb-3"
      >
        <svg class="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
          <path
            d="M10 2a1 1 0 011 1v1.323l3.954 1.582 1.599-.8a1 1 0 01.894 1.79l-1.233.616 1.738 5.42a1 1 0 01-.285 1.05A3.989 3.989 0 0115 15a3.989 3.989 0 01-2.667-1.019 1 1 0 01-.285-1.05l1.738-5.42-1.233-.617a1 1 0 01.894-1.788l1.599.799L11 4.323V3a1 1 0 011-1zm-5 8.274l-.818 2.552c-.25.78.409 1.565 1.225 1.462L10 13.863l4.593.425c.816.103 1.475-.682 1.225-1.462L15 10.274v-1.548l-4.595-1.838a1 1 0 00-.81 0L5 8.726v1.548z"
          />
        </svg>
        Pinned
      </div>

      <!-- Author Info -->
      <div class="flex items-center gap-3 mb-4">
        <div
          class="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center font-bold text-gray-500"
        >
          {{ getAuthorName(article.authorId)?.charAt(0) }}
        </div>
        <div>
          <p class="font-medium text-gray-900">{{ getAuthorName(article.authorId) }}</p>
          <p class="text-sm text-gray-500">{{ formatDate(article.createdAt) }}</p>
        </div>
      </div>

      <!-- Article Title -->
      <h1 class="text-3xl font-bold text-gray-900 mb-4">{{ article.title }}</h1>

      <!-- Article Content -->
      <div class="prose max-w-none mb-4">
        <p class="text-gray-700 whitespace-pre-wrap">{{ article.content }}</p>
      </div>

      <!-- Article Images -->
      <div v-if="article.images && article.images.length > 0" class="mb-6">
        <img
          v-for="(image, index) in article.images"
          :key="index"
          :src="image"
          alt="Article image"
          class="w-full rounded-lg mb-2"
        />
      </div>

      <!-- Reactions -->
      <div class="border-t border-gray-200 pt-4">
        <div class="flex items-center gap-4 mb-4">
          <div v-if="Object.keys(article.reactions).length > 0" class="flex items-center gap-2">
            <div class="flex gap-1">
              <span v-for="(count, emoji) in article.reactions" :key="emoji" class="text-2xl">
                {{ emoji }}
              </span>
            </div>
            <span class="text-sm text-gray-600">{{ getTotalReactions(article.reactions) }}</span>
          </div>
          <div class="text-sm text-gray-600">{{ comments.length }} comments</div>
        </div>

        <!-- Reaction Buttons -->
        <div class="flex gap-2 mb-6">
          <button
            v-for="emoji in ['👍', '❤️', '😂', '😮', '💡', '🎉']"
            :key="emoji"
            @click="handleReaction(emoji)"
            class="px-3 py-2 text-2xl hover:bg-gray-100 rounded-lg transition-colors"
          >
            {{ emoji }}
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
        <ArticleComment
          v-for="comment in topLevelComments"
          :key="comment.id"
          :comment="comment"
          :all-comments="comments"
          @react="handleCommentReaction"
          @reply="handleAddReply"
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
    <div class="text-gray-500">Loading article...</div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useDiscussionGroupsStore } from '@/stores/discussionGroups'
import { useAuthStore } from '@/stores/auth'
import { useUserStore } from '@/stores/user'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import ArticleComment from '@/components/groups/ArticleComment.vue'

const route = useRoute()
const router = useRouter()
const groupsStore = useDiscussionGroupsStore()
const authStore = useAuthStore()
const userStore = useUserStore()

const article = ref(null)
const group = ref(null)
const newComment = ref('')

const comments = computed(() => {
  if (!article.value) return []
  return groupsStore.getCommentsByArticle(article.value.id)
})

const topLevelComments = computed(() => {
  return comments.value.filter((c) => !c.parentCommentId)
})

const getAuthorName = (userId) => {
  const user = userStore.getUserById(userId)
  return user?.name || 'Unknown User'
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

const getTotalReactions = (reactions) => {
  return Object.values(reactions).reduce((sum, count) => sum + count, 0)
}

const handleReaction = (emoji) => {
  if (!authStore.user || !article.value) return
  groupsStore.addReaction(article.value.id, 'article', emoji, authStore.user.id)
  // Refresh article
  article.value = groupsStore.getArticleById(article.value.id)
}

const handleCommentReaction = (commentId, emoji) => {
  if (!authStore.user) return
  groupsStore.addReaction(commentId, 'comment', emoji, authStore.user.id)
}

const handleAddComment = () => {
  if (!authStore.user || !article.value || !newComment.value.trim()) return

  groupsStore.addComment(article.value.id, newComment.value, authStore.user.id)
  newComment.value = ''

  // Refresh article
  article.value = groupsStore.getArticleById(article.value.id)
}

const handleAddReply = (parentCommentId, replyText) => {
  if (!authStore.user || !article.value || !replyText.trim()) return

  groupsStore.addComment(article.value.id, replyText, authStore.user.id, parentCommentId)

  // Refresh article
  article.value = groupsStore.getArticleById(article.value.id)
}

onMounted(() => {
  const groupId = parseInt(route.params.groupId)
  const articleId = parseInt(route.params.articleId)

  group.value = groupsStore.getGroupById(groupId)
  article.value = groupsStore.getArticleById(articleId)

  // Check if user is member
  if (group.value && !groupsStore.isMember(groupId, authStore.user?.id)) {
    router.push(`/groups/${groupId}`)
  }
})
</script>
