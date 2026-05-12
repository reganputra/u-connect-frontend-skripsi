<template>
  <div class="flex gap-3 mt-3">
    <!-- Avatar -->
    <router-link :to="`/profile/${comment.authorId || comment.author?.id}`" class="block shrink-0">
      <img
        v-if="
          comment.author?.picture ||
          comment.raw?.User?.picture_url ||
          comment.raw?.user?.picture_url
        "
        :src="
          comment.author?.picture ||
          comment.raw?.User?.picture_url ||
          comment.raw?.user?.picture_url
        "
        class="w-8 h-8 rounded-full object-cover border border-gray-100"
      />
      <div
        v-else
        class="w-8 h-8 bg-linear-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-sm font-bold shrink-0 cursor-pointer hover:opacity-80"
      >
        {{
          (
            comment.author?.name ||
            comment.raw?.User?.Name ||
            comment.raw?.User?.name ||
            comment.raw?.user?.Name ||
            comment.raw?.user?.name ||
            '?'
          ).charAt(0)
        }}
      </div>
    </router-link>

    <!-- Content Area -->
    <div class="flex-1">
      <!-- Comment Body -->
      <div class="bg-gray-100 rounded-lg px-3 py-2 inline-block min-w-[200px] w-full">
        <router-link
          :to="`/profile/${comment.authorId || comment.author?.id}`"
          class="font-semibold text-sm text-gray-900 hover:text-blue-600 transition-colors"
        >
          {{
            comment.author?.name ||
            comment.raw?.User?.Name ||
            comment.raw?.User?.name ||
            comment.raw?.user?.Name ||
            comment.raw?.user?.name ||
            'Unknown'
          }}
        </router-link>
        <p
          class="text-sm text-gray-800 mt-1 whitespace-pre-wrap"
          v-html="linkify(comment.content)"
        ></p>
      </div>

      <!-- Actions Bar -->
      <div class="flex items-center flex-wrap gap-x-3 gap-y-1 mt-1 px-2">
        <span class="text-xs text-gray-500">{{ formatDate(createdAtStr) }}</span>

        <!-- Reply Button -->
        <button
          @click="toggleReply"
          class="text-xs font-medium text-gray-600 hover:underline border-l border-gray-300 pl-2"
        >
          Balas
        </button>
      </div>

      <!-- Reply Form -->
      <div v-if="showReplyForm" class="mt-3 flex gap-2">
        <img
          v-if="authStore.profileImage"
          :src="authStore.profileImage"
          class="w-6 h-6 rounded-full object-cover shrink-0 border border-gray-100"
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
            class="w-full p-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            rows="2"
            placeholder="Tulis balasan..."
          ></textarea>
          <div class="flex gap-2 justify-end mt-1">
            <BaseButton variant="secondary" size="sm" @click="cancelReply">Batal</BaseButton>
            <BaseButton
              variant="primary"
              size="sm"
              @click="submitReply"
              :disabled="!replyText.trim()"
              >Balas</BaseButton
            >
          </div>
        </div>
      </div>

      <!-- Nested Replies Accordion -->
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
          <ArticleComment
            v-for="reply in replies"
            :key="reply.id"
            :comment="reply"
            :all-comments="allComments"
            :depth="depth + 1"
            @reply="(cid, text) => $emit('reply', cid, text)"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import { useAuthStore } from '@/stores/auth'
import { linkify } from '@/utils/linkify.js'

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

const emit = defineEmits(['reply'])

const authStore = useAuthStore()

const showReplyForm = ref(false)
const showReplies = ref(false) // Accordion state for nested replies
const replyText = ref('')

// Author name from normalized data
const authorName = computed(() => {
  return props.comment.author?.name || 'Unknown'
})

// Replies from normalized data
const replies = computed(() => {
  // If normalized replies are present
  if (props.comment.replies?.length > 0) {
    return props.comment.replies
  }
  // Otherwise filter from allComments by parentId
  return props.allComments.filter((c) => c.parentId === props.comment.id)
})

const createdAtStr = computed(() => props.comment.createdAt)

const formatDate = (dateString) => {
  if (!dateString) return 'Tanggal tidak valid'

  const date = new Date(dateString)
  const now = new Date()
  const diff = now - date
  const seconds = Math.floor(diff / 1000)
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)

  if (days > 7) {
    return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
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

const toggleReply = () => {
  showReplyForm.value = !showReplyForm.value
  if (!showReplyForm.value) replyText.value = ''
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
    showReplies.value = true // automatically open replies to show the inserted one
  }
}
</script>
