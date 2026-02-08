<template>
  <div v-if="article && group" class="max-w-4xl mx-auto space-y-4">
    <!-- Header with Back Button and Menu -->
    <div class="flex items-center justify-between">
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

      <!-- Article Menu (for creator only) -->
      <div v-if="isArticleCreator" class="relative">
        <button
          @click="showArticleMenu = !showArticleMenu"
          class="p-2 hover:bg-gray-100 rounded-full transition-colors"
        >
          <svg class="w-5 h-5 text-gray-500" fill="currentColor" viewBox="0 0 20 20">
            <path
              d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z"
            />
          </svg>
        </button>

        <!-- Dropdown Menu -->
        <div
          v-if="showArticleMenu"
          class="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-10"
        >
          <button
            @click="openEditModal"
            class="w-full text-left px-4 py-2 hover:bg-gray-100 flex items-center gap-2"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
              />
            </svg>
            Edit Article
          </button>
          <button
            @click="handleDeleteArticle"
            class="w-full text-left px-4 py-2 hover:bg-gray-100 text-red-600 flex items-center gap-2"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
              />
            </svg>
            Delete Article
          </button>
        </div>
      </div>
    </div>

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

  <!-- Edit Article Modal -->
  <BaseModal v-model="showEditModal" title="Edit Article" @close="closeEditModal">
    <form @submit.prevent="handleUpdateArticle" class="space-y-4">
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">Title</label>
        <input
          v-model="editArticle.title"
          type="text"
          class="input w-full"
          placeholder="Article title..."
          required
        />
      </div>

      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">Content</label>
        <textarea
          v-model="editArticle.content"
          class="input w-full"
          rows="8"
          placeholder="Write your article content..."
          required
        ></textarea>
      </div>

      <!-- Image Upload -->
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-2">Images (Optional)</label>
        <input
          ref="editImageInput"
          type="file"
          accept="image/*"
          @change="handleEditImageUpload"
          class="hidden"
        />
        <button
          type="button"
          @click="$refs.editImageInput.click()"
          class="w-full flex items-center justify-center gap-2 px-4 py-2 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors"
        >
          <svg class="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
            />
          </svg>
          <span class="text-sm text-gray-600">
            {{ editArticle.imageUrl ? 'Change image' : 'Upload image' }}
          </span>
        </button>

        <!-- Image Preview -->
        <div v-if="editArticle.imageUrl" class="mt-2 relative">
          <img
            :src="editArticle.imageUrl"
            alt="Article preview"
            class="w-full h-48 object-cover rounded-lg"
          />
          <button
            type="button"
            @click="removeEditImage"
            class="absolute top-2 right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600"
          >
            ×
          </button>
        </div>
      </div>
    </form>

    <template #actions>
      <BaseButton variant="secondary" @click="closeEditModal">Cancel</BaseButton>
      <BaseButton variant="primary" @click="handleUpdateArticle" :loading="updating">
        Update Article
      </BaseButton>
    </template>
  </BaseModal>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useDiscussionGroupsStore } from '@/stores/discussionGroups'
import { useAuthStore } from '@/stores/auth'
import { useUserStore } from '@/stores/user'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import ArticleComment from '@/components/groups/ArticleComment.vue'

const route = useRoute()
const router = useRouter()
const groupsStore = useDiscussionGroupsStore()
const authStore = useAuthStore()
const userStore = useUserStore()

const article = ref(null)
const group = ref(null)
const newComment = ref('')
const showArticleMenu = ref(false)
const showEditModal = ref(false)
const updating = ref(false)
const editImageInput = ref(null)
const editArticle = ref({
  title: '',
  content: '',
  imageUrl: '',
})

const comments = computed(() => {
  if (!article.value) return []
  return groupsStore.getCommentsByArticle(article.value.id)
})

const topLevelComments = computed(() => {
  return comments.value.filter((c) => !c.parentCommentId)
})

const isArticleCreator = computed(() => {
  if (!article.value || !authStore.user) return false
  return article.value.authorId === authStore.user.id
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

const openEditModal = () => {
  showArticleMenu.value = false
  editArticle.value = {
    title: article.value.title,
    content: article.value.content,
    imageUrl: article.value.images?.[0] || '',
  }
  showEditModal.value = true
}

const closeEditModal = () => {
  showEditModal.value = false
  editArticle.value = { title: '', content: '', imageUrl: '' }
  if (editImageInput.value) {
    editImageInput.value.value = ''
  }
}

const handleEditImageUpload = (event) => {
  const file = event.target.files[0]
  if (file) {
    const reader = new FileReader()
    reader.onload = (e) => {
      editArticle.value.imageUrl = e.target.result
    }
    reader.readAsDataURL(file)
  }
}

const removeEditImage = () => {
  editArticle.value.imageUrl = ''
  if (editImageInput.value) {
    editImageInput.value.value = ''
  }
}

const handleUpdateArticle = async () => {
  if (!authStore.user || !article.value) return
  if (!editArticle.value.title || !editArticle.value.content) return

  updating.value = true
  await new Promise((r) => setTimeout(r, 500))

  const images = editArticle.value.imageUrl ? [editArticle.value.imageUrl] : []
  groupsStore.updateArticle(article.value.id, authStore.user.id, {
    title: editArticle.value.title,
    content: editArticle.value.content,
    images,
  })

  updating.value = false
  showEditModal.value = false

  // Refresh article
  article.value = groupsStore.getArticleById(article.value.id)
}

const handleDeleteArticle = () => {
  showArticleMenu.value = false

  if (confirm('Are you sure you want to delete this article? This action cannot be undone.')) {
    groupsStore.deleteArticle(article.value.id, authStore.user.id)
    router.push(`/groups/${group.value.id}`)
  }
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
