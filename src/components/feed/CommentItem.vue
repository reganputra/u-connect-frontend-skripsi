<template>
  <div class="flex gap-3">
    <!-- Avatar -->
    <router-link :to="`/profile/${comment.authorId}`">
      <div
        class="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0 cursor-pointer hover:opacity-80"
      >
        {{ comment.author?.name?.charAt(0) || 'U' }}
      </div>
    </router-link>

    <!-- Comment Content -->
    <div class="flex-1">
      <!-- Comment Body -->
      <div class="bg-gray-100 rounded-lg px-3 py-2">
        <router-link :to="`/profile/${comment.authorId}`" class="hover:underline">
          <p class="font-semibold text-sm text-gray-900">{{ comment.author?.name }}</p>
        </router-link>
        <p class="text-sm text-gray-800 mt-1 whitespace-pre-wrap">{{ comment.content }}</p>
      </div>

      <!-- Comment Actions -->
      <div class="flex items-center gap-3 mt-1 px-2">
        <span class="text-xs text-gray-500">{{ formatDate(comment.createdAt) }}</span>

        <!-- Reaction Picker for Comment -->
        <button
          @click="showReactionPicker = !showReactionPicker"
          class="text-xs font-medium hover:underline relative"
          :class="userReaction ? 'text-blue-600' : 'text-gray-600'"
        >
          <span v-if="userReaction">{{ userReaction }}</span>
          <span v-else>React</span>
          <span v-if="comment.reactions.length > 0" class="ml-1"
            >({{ comment.reactions.length }})</span
          >

          <!-- Reaction Picker Popup -->
          <div
            v-if="showReactionPicker"
            class="absolute bottom-full left-0 mb-2 bg-white rounded-lg shadow-lg border border-gray-200 p-2 flex gap-1 z-10"
          >
            <button
              v-for="emoji in emojis"
              :key="emoji"
              @click.stop="selectReaction(emoji)"
              class="text-lg hover:scale-125 transition-transform p-1 rounded hover:bg-gray-100"
            >
              {{ emoji }}
            </button>
          </div>
        </button>

        <!-- Vote Buttons -->
        <button
          @click="handleUpvote"
          class="text-xs font-medium hover:underline"
          :class="hasUpvoted ? 'text-green-600' : 'text-gray-600'"
        >
          ↑ {{ comment.upvotes.length }}
        </button>
        <button
          @click="handleDownvote"
          class="text-xs font-medium hover:underline"
          :class="hasDownvoted ? 'text-red-600' : 'text-gray-600'"
        >
          ↓ {{ comment.downvotes.length }}
        </button>

        <!-- Reply Button -->
        <button
          @click="showReplyForm = !showReplyForm"
          class="text-xs font-medium text-gray-600 hover:underline"
        >
          Reply
        </button>
      </div>

      <!-- Reply Form -->
      <div v-if="showReplyForm" class="mt-3 flex gap-2">
        <div
          class="w-6 h-6 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
        >
          {{ authStore.user?.name?.charAt(0) || 'U' }}
        </div>
        <div class="flex-1">
          <textarea
            v-model="replyText"
            placeholder="Write a reply..."
            class="w-full p-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            rows="2"
          ></textarea>
          <div class="flex justify-end gap-2 mt-1">
            <BaseButton size="sm" variant="secondary" @click="showReplyForm = false">
              Cancel
            </BaseButton>
            <BaseButton
              size="sm"
              variant="primary"
              @click="submitReply"
              :disabled="!replyText.trim()"
            >
              Reply
            </BaseButton>
          </div>
        </div>
      </div>

      <!-- Nested Replies -->
      <div v-if="replies.length > 0" class="mt-3 space-y-3">
        <CommentItem
          v-for="reply in replies"
          :key="reply.id"
          :comment="reply"
          :all-comments="allComments"
          :post-id="postId"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { usePostsStore } from '@/stores/posts'
import BaseButton from '@/components/ui/BaseButton.vue'

const props = defineProps({
  comment: {
    type: Object,
    required: true,
  },
  allComments: {
    type: Array,
    default: () => [],
  },
  postId: {
    type: Number,
    required: true,
  },
})

const authStore = useAuthStore()
const postsStore = usePostsStore()

const showReactionPicker = ref(false)
const showReplyForm = ref(false)
const replyText = ref('')

const emojis = ['👍', '❤️', '😂', '😮', '😢', '🙏']

const replies = computed(() => {
  return props.allComments.filter((c) => c.parentCommentId === props.comment.id)
})

const userReaction = computed(() => {
  const reaction = props.comment.reactions.find((r) => r.userId === authStore.user?.id)
  return reaction ? reaction.emoji : null
})

const hasUpvoted = computed(() => {
  return props.comment.upvotes.includes(authStore.user?.id)
})

const hasDownvoted = computed(() => {
  return props.comment.downvotes.includes(authStore.user?.id)
})

const formatDate = (dateString) => {
  const date = new Date(dateString)
  const now = new Date()
  const diff = now - date
  const seconds = Math.floor(diff / 1000)
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)

  if (days > 7) {
    return date.toLocaleDateString()
  } else if (days > 0) {
    return `${days}d ago`
  } else if (hours > 0) {
    return `${hours}h ago`
  } else if (minutes > 0) {
    return `${minutes}m ago`
  } else {
    return 'Just now'
  }
}

const selectReaction = (emoji) => {
  if (userReaction.value === emoji) {
    postsStore.removeCommentReaction(props.comment.id)
  } else {
    postsStore.addCommentReaction(props.comment.id, emoji)
  }
  showReactionPicker.value = false
}

const handleUpvote = () => {
  postsStore.upvoteComment(props.comment.id)
}

const handleDownvote = () => {
  postsStore.downvoteComment(props.comment.id)
}

const submitReply = () => {
  if (!replyText.value.trim()) return

  postsStore.addComment(props.postId, replyText.value.trim(), props.comment.id)
  replyText.value = ''
  showReplyForm.value = false
}
</script>
