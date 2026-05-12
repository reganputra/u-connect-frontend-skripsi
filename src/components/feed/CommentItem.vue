<template>
  <div class="flex gap-3">
    <!-- Avatar -->
    <router-link :to="`/profile/${comment.authorId}`">
      <img
        v-if="comment.author?.picture || comment.author?.photo"
        :src="comment.author?.picture || comment.author?.photo"
        :alt="comment.author?.name"
        class="w-8 h-8 rounded-full object-cover shrink-0 cursor-pointer hover:opacity-80"
      />
      <div
        v-else
        class="w-8 h-8 bg-linear-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-sm font-bold shrink-0 cursor-pointer hover:opacity-80"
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
        <p
          class="text-sm text-gray-800 mt-1 whitespace-pre-wrap"
          v-html="linkify(comment.content)"
        ></p>
      </div>

      <!-- Comment Actions -->
      <div class="flex items-center gap-3 mt-1 px-2">
        <span class="text-xs text-gray-500">{{ formatDate(comment.createdAt) }}</span>

        <!-- Reply Button -->
        <button
          @click="showReplyForm = !showReplyForm"
          class="text-xs font-medium text-gray-600 hover:underline"
        >
          Balas
        </button>
      </div>

      <!-- Reply Form -->
      <div v-if="showReplyForm" class="mt-3 flex gap-2">
        <img
          v-if="authStore.user?.photo || authStore.user?.picture"
          :src="authStore.user?.photo || authStore.user?.picture"
          class="w-6 h-6 rounded-full object-cover shrink-0"
        />
        <div
          v-else
          class="w-6 h-6 bg-linear-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0"
        >
          {{ authStore.user?.name?.charAt(0) || 'U' }}
        </div>
        <div class="flex-1">
          <textarea
            v-model="replyText"
            placeholder="Tulis balasan..."
            class="w-full p-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            rows="2"
          ></textarea>
          <div class="flex justify-end gap-2 mt-1">
            <BaseButton size="sm" variant="secondary" @click="showReplyForm = false">
              Batal
            </BaseButton>
            <BaseButton
              size="sm"
              variant="primary"
              @click="submitReply"
              :disabled="!replyText.trim()"
            >
              Kirim
            </BaseButton>
          </div>
        </div>
      </div>

      <!-- Nested Replies -->
      <div v-if="replies.length > 0" class="mt-2 text-sm">
        <button
          @click="showReplies = !showReplies"
          class="font-semibold text-gray-500 hover:text-gray-700 flex items-center gap-1"
        >
          <svg
            class="w-4 h-4 transition-transform duration-200"
            :class="{ 'rotate-180': showReplies }"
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
          {{ showReplies ? 'Sembunyikan' : 'Lihat' }} {{ replies.length }}
          {{ replies.length === 1 ? 'balasan' : 'balasan' }}
        </button>

        <div
          v-if="showReplies"
          class="mt-3 space-y-3 border-l-2 border-gray-100 pl-4 border-l-blue-200"
        >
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
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { usePostsStore } from '@/stores/posts'
import { linkify } from '@/utils/linkify.js'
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
const showReplies = ref(false)
const replyText = ref('')

const emojis = ['👍', '❤️', '😂', '😮', '😢', '🙏']

const replies = computed(() => {
  return props.comment.replies || []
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
    return `${days} hari lalu`
  } else if (hours > 0) {
    return `${hours} jam lalu`
  } else if (minutes > 0) {
    return `${minutes} menit lalu`
  } else {
    return 'Baru saja'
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

const submitReply = async () => {
  if (!replyText.value.trim()) return

  await postsStore.addComment(props.postId, replyText.value.trim(), props.comment.id)
  replyText.value = ''
  showReplyForm.value = false
  showReplies.value = true
}
</script>
