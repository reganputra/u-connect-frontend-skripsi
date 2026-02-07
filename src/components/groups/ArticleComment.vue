<template>
  <div class="space-y-3">
    <!-- Comment -->
    <div
      :class="[
        'flex gap-3 p-4 rounded-lg',
        depth === 0 ? 'bg-gray-50' : 'bg-white border border-gray-200',
      ]"
    >
      <div
        :class="[
          'rounded-full bg-gray-200 flex items-center justify-center font-bold text-gray-500 flex-shrink-0',
          depth === 0 ? 'w-10 h-10' : 'w-8 h-8 text-sm',
        ]"
      >
        {{ getAuthorName(comment.authorId)?.charAt(0) }}
      </div>
      <div class="flex-1">
        <div class="flex items-center gap-2 mb-1">
          <p :class="['font-medium text-gray-900', depth > 0 && 'text-sm']">
            {{ getAuthorName(comment.authorId) }}
          </p>
          <span class="text-xs text-gray-500">{{ formatDate(comment.createdAt) }}</span>
        </div>
        <p :class="['text-gray-700 mb-2', depth > 0 && 'text-sm']">{{ comment.content }}</p>

        <!-- Comment Reactions -->
        <div class="flex items-center gap-3">
          <div v-if="Object.keys(comment.reactions).length > 0" class="flex items-center gap-2">
            <span
              v-for="(count, emoji) in comment.reactions"
              :key="emoji"
              :class="['flex items-center gap-1', depth > 0 ? 'text-xs' : 'text-sm']"
            >
              {{ emoji }} {{ count }}
            </span>
          </div>
          <button
            v-for="emoji in ['👍', '❤️', '😂']"
            :key="emoji"
            @click="$emit('react', comment.id, emoji)"
            :class="['hover:scale-125 transition-transform', depth > 0 ? 'text-sm' : 'text-lg']"
          >
            {{ emoji }}
          </button>
          <button
            @click="toggleReply"
            class="text-sm text-blue-600 hover:text-blue-700 font-medium"
          >
            Reply
          </button>
        </div>

        <!-- Reply Form -->
        <div v-if="showReplyForm" class="mt-3 ml-4">
          <div class="flex gap-2">
            <textarea
              v-model="replyText"
              class="input w-full text-sm"
              rows="2"
              placeholder="Write a reply..."
            ></textarea>
          </div>
          <div class="flex gap-2 justify-end mt-2">
            <BaseButton variant="secondary" size="sm" @click="cancelReply">Cancel</BaseButton>
            <BaseButton
              variant="primary"
              size="sm"
              @click="submitReply"
              :disabled="!replyText.trim()"
            >
              Reply
            </BaseButton>
          </div>
        </div>
      </div>
    </div>

    <!-- Nested Replies (Recursive) -->
    <div v-if="replies.length > 0" :class="depth === 0 ? 'ml-12' : 'ml-8'">
      <ArticleComment
        v-for="reply in replies"
        :key="reply.id"
        :comment="reply"
        :all-comments="allComments"
        :depth="depth + 1"
        @react="$emit('react', $event, $event)"
        @reply="$emit('reply', $event, $event)"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useUserStore } from '@/stores/user'
import BaseButton from '@/components/ui/BaseButton.vue'

const props = defineProps({
  comment: {
    type: Object,
    required: true,
  },
  allComments: {
    type: Array,
    required: true,
  },
  depth: {
    type: Number,
    default: 0,
  },
})

const emit = defineEmits(['react', 'reply'])

const userStore = useUserStore()
const showReplyForm = ref(false)
const replyText = ref('')

const replies = computed(() => {
  return props.allComments.filter((c) => c.parentCommentId === props.comment.id)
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

const toggleReply = () => {
  showReplyForm.value = !showReplyForm.value
  if (!showReplyForm.value) {
    replyText.value = ''
  }
}

const cancelReply = () => {
  showReplyForm.value = false
  replyText.value = ''
}

const submitReply = () => {
  if (replyText.value.trim()) {
    emit('reply', props.comment.id, replyText.value)
    replyText.value = ''
    showReplyForm.value = false
  }
}
</script>
