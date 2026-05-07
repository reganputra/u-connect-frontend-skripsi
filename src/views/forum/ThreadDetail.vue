<template>
  <div v-if="thread" class="max-w-4xl mx-auto space-y-6">
    <!-- Thread Header -->
    <BaseCard>
      <!-- Thread Image -->
      <img
        v-if="thread.imageUrl"
        :src="thread.imageUrl"
        :alt="thread.title"
        class="w-full h-64 object-cover rounded-lg mb-4"
      />

      <div class="flex items-start justify-between mb-4">
        <div class="flex-1">
          <div class="flex items-center gap-3 mb-2">
            <h1 class="text-3xl font-bold text-gray-900">{{ thread.title }}</h1>
            <span class="badge badge-primary">{{ thread.category }}</span>
          </div>
          <div class="flex items-center gap-4 text-sm text-gray-600 mb-4">
            <div class="flex items-center gap-2">
              <div
                class="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-sm font-medium"
              >
                {{ thread.author.name.charAt(0) }}
              </div>
              <UserLink :user-id="thread.author.id" :user-name="thread.author.name" color="gray" />
            </div>
            <span>{{ formatDate(thread.createdAt) }}</span>
          </div>
        </div>

        <!-- Voting -->
        <div class="flex flex-col items-center gap-1 ml-4">
          <button @click="handleVote('up')" class="p-1 hover:bg-gray-100 rounded transition-colors">
            <svg
              class="w-6 h-6 text-gray-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M5 15l7-7 7 7"
              />
            </svg>
          </button>
          <span class="font-bold text-lg">{{ thread.votes }}</span>
          <button
            @click="handleVote('down')"
            class="p-1 hover:bg-gray-100 rounded transition-colors"
          >
            <svg
              class="w-6 h-6 text-gray-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </button>
        </div>
      </div>

      <p class="text-gray-700 text-lg mb-6 whitespace-pre-wrap">{{ thread.content }}</p>

      <!-- Reactions -->
      <div class="flex items-center gap-3 pt-4 border-t border-gray-200">
        <span class="text-sm text-gray-600 font-medium">React:</span>
        <ReactionPicker
          :reactions="thread.reactions"
          :user-reaction="thread.userReaction"
          @toggle="handleReaction"
        />
      </div>

      <!-- Edit/Delete Actions (Author Only) -->
      <div
        v-if="authStore.user?.id === thread.author.id"
        class="flex gap-2 pt-4 border-t border-gray-200 mt-4"
      >
        <BaseButton variant="secondary" size="sm" @click="showEditModal = true">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
            />
          </svg>
          Edit
        </BaseButton>
        <BaseButton variant="danger" size="sm" @click="handleDelete" :loading="isDeleting">
          <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
            />
          </svg>
          Delete
        </BaseButton>
      </div>

      <!-- Report Button (For non-authors) -->
      <div
        v-else-if="authStore.user?.id !== thread.author.id"
        class="flex justify-end pt-4 border-t border-gray-200 mt-4"
      >
        <button
          @click="showReportModal = true"
          class="text-sm text-gray-500 hover:text-red-600 flex items-center transition-colors"
        >
          <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
          Report Thread
        </button>
      </div>
    </BaseCard>

    <!-- Edit Modal -->
    <div
      v-if="showEditModal"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      @click.self="showEditModal = false"
    >
      <BaseCard class="max-w-2xl w-full mx-4">
        <template #header>
          <h3 class="text-xl font-semibold">Edit Thread</h3>
        </template>
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Title</label>
            <input v-model="editForm.title" type="text" class="input" />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Category</label>
            <select v-model="editForm.category" class="input">
              <option v-for="cat in categoriesStore.categoryNames" :key="cat" :value="cat">
                {{ cat }}
              </option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Image (optional)</label>
            <input
              type="file"
              accept="image/*"
              class="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
              @change="handleImageUpload"
            />
            <p v-if="editForm.imageUrl" class="text-xs text-green-600 mt-1">Image selected</p>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Content</label>
            <textarea v-model="editForm.content" rows="8" class="input"></textarea>
          </div>
          <div class="flex justify-end gap-3">
            <BaseButton variant="secondary" @click="showEditModal = false">Cancel</BaseButton>
            <BaseButton variant="primary" @click="handleUpdate" :loading="isUpdating"
              >Save Changes</BaseButton
            >
          </div>
        </div>
      </BaseCard>
    </div>

    <!-- Replies Section -->
    <BaseCard>
      <template #header>
        <h2 class="text-2xl font-semibold">Replies ({{ thread.replyCount }})</h2>
      </template>

      <!-- Reply Form -->
      <div class="mb-6 p-4 bg-gray-50 rounded-lg">
        <textarea
          v-model="newReply"
          placeholder="Write your reply..."
          class="input min-h-24 mb-3"
        />
        <BaseButton variant="primary" @click="handleAddReply()" :loading="isAddingReply"
          >Post Reply</BaseButton
        >
      </div>

      <!-- Replies List -->
      <div class="space-y-4">
        <ReplyItem
          v-for="reply in thread.replies"
          :key="reply.id"
          :reply="reply"
          :thread-id="thread.id"
          :level="0"
          @add-reply="handleAddReply"
          @toggle-reaction="handleReplyReaction"
        />
      </div>

      <EmptyState
        v-if="thread.replies.length === 0"
        title="No replies yet"
        message="Be the first to reply to this thread"
      />
    </BaseCard>

    <!-- Report Modal -->
    <ReportModal
      :show="showReportModal"
      :loading="reportingLoading"
      @close="showReportModal = false"
      @submit="handleReport"
    />
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import { useForumStore } from '@/stores/forum'
import { useAuthStore } from '@/stores/auth'
import { useCategoriesStore } from '@/stores/categories'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import ReplyItem from '@/components/forum/ReplyItem.vue'
import UserLink from '@/components/ui/UserLink.vue'
import ReportModal from '@/components/common/ReportModal.vue'
import ReactionPicker from '@/components/common/ReactionPicker.vue'
import { useReportsStore } from '@/stores/reports'
import { showAlert } from '@/utils/alert.js'

const route = useRoute()
const forumStore = useForumStore()
const authStore = useAuthStore()
const reportsStore = useReportsStore()
const categoriesStore = useCategoriesStore()

const thread = computed(() => forumStore.getThreadById(route.params.id))
const newReply = ref('')
const showEditModal = ref(false)
const showReportModal = ref(false)
const reportingLoading = ref(false)
const isUpdating = ref(false)
const isDeleting = ref(false)
const isAddingReply = ref(false)
const editForm = ref({
  title: '',
  category: '',
  content: '',
  imageUrl: '',
})

// Initialize edit form when modal opens
const openEditModal = () => {
  if (thread.value) {
    editForm.value = {
      title: thread.value.title,
      category: thread.value.category,
      content: thread.value.content,
      imageUrl: thread.value.imageUrl,
    }
    showEditModal.value = true
  }
}

const handleImageUpload = (event) => {
  const file = event.target.files[0]
  if (file) {
    const reader = new FileReader()
    reader.onload = (e) => {
      editForm.value.imageUrl = e.target.result
    }
    reader.readAsDataURL(file)
  }
}

const handleVote = (direction) => {
  forumStore.voteThread(parseInt(route.params.id), direction)
}

const handleReaction = (type) => {
  forumStore.toggleReaction(parseInt(route.params.id), type)
}

const handleReplyReaction = ({ replyId, reactionType }) => {
  forumStore.toggleReaction(parseInt(route.params.id), reactionType, replyId)
}

const handleAddReply = async (parentReplyId = null) => {
  if (!newReply.value.trim() && !parentReplyId) return

  const content = parentReplyId ? parentReplyId.content : newReply.value

  isAddingReply.value = true
  try {
    await forumStore.addReply(parseInt(route.params.id), {
      content,
      author: { id: authStore.user.id, name: authStore.user.name },
      parentReplyId: parentReplyId ? parentReplyId.parentId : null,
    })
    newReply.value = ''
  } finally {
    isAddingReply.value = false
  }
}

const handleUpdate = async () => {
  isUpdating.value = true
  try {
    const success = await forumStore.updateThread(parseInt(route.params.id), editForm.value)
    if (success) {
      showEditModal.value = false
    }
  } finally {
    isUpdating.value = false
  }
}

const handleDelete = async () => {
  if (confirm('Are you sure you want to delete this thread? This action cannot be undone.')) {
    isDeleting.value = true
    try {
      const success = await forumStore.deleteThread(parseInt(route.params.id))
      if (success) {
        // Redirect to forum list
        window.location.href = '/forum'
      }
    } finally {
      isDeleting.value = false
    }
  }
}

const handleReport = async (reportData) => {
  reportingLoading.value = true
  try {
    await reportsStore.submitReport({
      target_type: 'post',
      target_id: thread.value.ID || thread.value.id,
      report_type: reportData.report_type,
      description: reportData.description,
    })
    showAlert('Report submitted successfully. Administrators will review it shortly.', 'Success')
    showReportModal.value = false
  } catch (e) {
    if (e.status === 409) {
      showAlert('You have already submitted a pending report for this thread.', 'Warning')
    } else {
      showAlert(e.message || 'Failed to submit report.', 'Error')
    }
  } finally {
    reportingLoading.value = false
  }
}

const formatDate = (dateString) => {
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}
</script>
