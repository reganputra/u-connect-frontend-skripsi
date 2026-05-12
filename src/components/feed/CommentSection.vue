<template>
  <div class="space-y-4 pt-4 border-t border-gray-200">
    <!-- Warning Message -->
    <div class="bg-yellow-50 border border-yellow-200 rounded-lg p-3 flex items-start gap-2">
      <svg
        class="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5"
        fill="currentColor"
        viewBox="0 0 20 20"
      >
        <path
          fill-rule="evenodd"
          d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
          clip-rule="evenodd"
        />
      </svg>
      <p class="text-sm text-yellow-800">
        <strong>Catatan:</strong> Komentar tidak dapat diedit atau dihapus setelah diposting. Harap
        periksa sebelum mengirim.
      </p>
    </div>

    <!-- Add Comment Form -->
    <div class="flex gap-3">
      <div
        class="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
      >
        {{ authStore.user?.name?.charAt(0) || 'U' }}
      </div>
      <div class="flex-1">
        <textarea
          v-model="newComment"
          placeholder="Tulis komentar..."
          class="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
          rows="2"
          @keydown.ctrl.enter="submitComment"
        ></textarea>
        <div class="flex justify-end mt-2">
          <BaseButton
            size="sm"
            variant="primary"
            @click="submitComment"
            :disabled="!newComment.trim()"
          >
            Kirim
          </BaseButton>
        </div>
      </div>
    </div>

    <!-- Comments List -->
    <div class="space-y-4">
      <CommentItem
        v-for="comment in topLevelComments"
        :key="comment.id"
        :comment="comment"
        :all-comments="comments"
        :post-id="postId"
      />
    </div>

    <!-- Load More Comments (if needed) -->
    <div v-if="comments.length > 5 && !showAll" class="text-center">
      <button @click="showAll = true" class="text-sm text-blue-600 hover:text-blue-800 font-medium">
        Lihat semua {{ comments.length }} komentar
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { usePostsStore } from '@/stores/posts'
import BaseButton from '@/components/ui/BaseButton.vue'
import CommentItem from './CommentItem.vue'

const props = defineProps({
  postId: {
    type: Number,
    required: true,
  },
  comments: {
    type: Array,
    default: () => [],
  },
})

const authStore = useAuthStore()
const postsStore = usePostsStore()

const newComment = ref('')
const showAll = ref(false)

const topLevelComments = computed(() => {
  const topLevel = props.comments.filter((c) => !c.parentCommentId)
  return showAll.value ? topLevel : topLevel.slice(0, 5)
})

const submitComment = () => {
  if (!newComment.value.trim()) return

  postsStore.addComment(props.postId, newComment.value.trim())
  newComment.value = ''
}
</script>
