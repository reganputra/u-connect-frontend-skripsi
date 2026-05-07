<template>
  <div :class="['border-l-2 border-gray-200', level > 0 ? 'ml-8 mt-4' : '']">
    <div class="p-4 bg-white rounded-lg hover:bg-gray-50 transition-colors">
      <!-- Reply Header -->
      <div class="flex items-start justify-between mb-3">
        <div class="flex items-center gap-2">
          <div
            class="w-8 h-8 bg-gradient-to-br from-green-500 to-blue-500 rounded-full flex items-center justify-center text-white text-sm font-medium"
          >
            {{ reply.author.name.charAt(0) }}
          </div>
          <div>
            <UserLink :user-id="reply.author.id" :user-name="reply.author.name" color="gray" />
            <p class="text-xs text-gray-500">{{ formatDate(reply.createdAt) }}</p>
          </div>
        </div>
      </div>

      <!-- Reply Content -->
      <p class="text-gray-700 mb-3 whitespace-pre-wrap ml-10">{{ reply.content }}</p>

      <!-- Reply Actions -->
      <div class="flex items-center gap-4 ml-10">
        <!-- Reactions -->
        <ReactionPicker
          :reactions="reply.reactions"
          :user-reaction="reply.userReaction"
          @toggle="(type) => $emit('toggle-reaction', { replyId: reply.id, reactionType: type })"
        />

        <!-- Reply Button -->
        <button
          @click="showReplyForm = !showReplyForm"
          class="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6"
            />
          </svg>
          Reply
        </button>

        <!-- Report Button -->
        <button
          v-if="authStore.user?.id !== reply.author.id"
          @click="showReportModal = true"
          class="text-sm text-gray-500 hover:text-red-600 font-medium flex items-center gap-1"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
          Report
        </button>
      </div>

      <!-- Report Modal -->
      <ReportModal
        :show="showReportModal"
        :loading="reportingLoading"
        @close="showReportModal = false"
        @submit="handleReport"
      />

      <!-- Nested Reply Form -->
      <div v-if="showReplyForm" class="mt-4 ml-10 p-3 bg-gray-50 rounded-lg">
        <textarea
          v-model="replyContent"
          placeholder="Write your reply..."
          class="input min-h-20 mb-2"
        />
        <div class="flex gap-2">
          <BaseButton variant="primary" size="sm" @click="submitReply">Post Reply</BaseButton>
          <BaseButton variant="secondary" size="sm" @click="showReplyForm = false"
            >Cancel</BaseButton
          >
        </div>
      </div>

      <!-- Nested Replies -->
      <div v-if="reply.replies && reply.replies.length > 0" class="mt-4">
        <ReplyItem
          v-for="nestedReply in reply.replies"
          :key="nestedReply.id"
          :reply="nestedReply"
          :thread-id="threadId"
          :level="level + 1"
          @add-reply="$emit('add-reply', $event)"
          @toggle-reaction="$emit('toggle-reaction', $event)"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useAuthStore } from '@/stores/auth'
import BaseButton from '@/components/ui/BaseButton.vue'
import UserLink from '@/components/ui/UserLink.vue'
import ReportModal from '@/components/common/ReportModal.vue'
import ReactionPicker from '@/components/common/ReactionPicker.vue'
import { useReportsStore } from '@/stores/reports'
import { showAlert } from '@/utils/alert.js'

const props = defineProps({
  reply: {
    type: Object,
    required: true,
  },
  threadId: {
    type: Number,
    required: true,
  },
  level: {
    type: Number,
    default: 0,
  },
})

const emit = defineEmits(['add-reply', 'toggle-reaction'])

const authStore = useAuthStore()
const reportsStore = useReportsStore()
const showReplyForm = ref(false)
const replyContent = ref('')

const showReportModal = ref(false)
const reportingLoading = ref(false)

const handleReport = async (reportData) => {
  reportingLoading.value = true
  try {
    await reportsStore.submitReport({
      target_type: 'comment',
      target_id: props.reply.ID || props.reply.id,
      report_type: reportData.report_type,
      description: reportData.description,
    })
    showAlert('Report submitted successfully.', 'Success')
    showReportModal.value = false
  } catch (e) {
    if (e.status === 409) {
      showAlert('You have already submitted a pending report for this reply.', 'Warning')
    } else {
      showAlert(e.message || 'Failed to submit report.', 'Error')
    }
  } finally {
    reportingLoading.value = false
  }
}

const submitReply = () => {
  if (!replyContent.value.trim()) return

  emit('add-reply', {
    content: replyContent.value,
    parentId: props.reply.id,
  })

  replyContent.value = ''
  showReplyForm.value = false
}

const getReactionEmoji = (type) => {
  const emojis = {
    like: '👍',
    love: '❤️',
    celebrate: '🎉',
    insightful: '💡',
  }
  return emojis[type] || ''
}

const formatDate = (dateString) => {
  const date = new Date(dateString)
  const now = new Date()
  const diff = now - date
  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)

  if (minutes < 60) return `${minutes}m ago`
  if (hours < 24) return `${hours}h ago`
  if (days < 7) return `${days}d ago`

  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}
</script>
