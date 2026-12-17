<template>
  <div v-if="post" class="max-w-2xl mx-auto space-y-4">
    <!-- Back Button -->
    <button
      @click="$router.push('/feed')"
      class="flex items-center gap-2 text-gray-500 hover:text-gray-900 transition-colors text-sm font-medium"
    >
      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="M10 19l-7-7m0 0l7-7m-7 7h18"
        />
      </svg>
      Kembali ke Beranda
    </button>

    <!-- Post Card (reused component — consistent with feed) -->
    <PostCard :post="post" />

    <!-- Comments Section -->
    <BaseCard>
      <h2 class="text-lg font-semibold text-slate-900 mb-4">
        Komentar ({{ post.commentCount ?? comments.length }})
      </h2>

      <!-- Add Comment -->
      <div class="mb-6">
        <div class="flex gap-3">
          <UserAvatar
            :src="authStore.user?.photo || authStore.user?.picture"
            :name="authStore.user?.name"
            size="sm"
          />
          <div class="flex-1">
            <textarea
              v-model="newComment"
              class="input w-full"
              rows="3"
              placeholder="Tulis komentar…"
            ></textarea>
            <div class="flex justify-end mt-2">
              <BaseButton
                variant="primary"
                @click="handleAddComment"
                :loading="isCommenting"
                :disabled="!newComment.trim()"
              >
                Kirim Komentar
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
        <div v-if="comments.length === 0" class="text-center py-8 text-slate-500">
          <p>Belum ada komentar. Jadilah yang pertama berkomentar!</p>
        </div>
        <div v-if="post.commentPagination?.has_next" class="pt-2 text-center">
          <BaseButton
            variant="secondary"
            :loading="isLoadingMoreComments"
            @click="handleLoadMoreComments"
          >
            Muat komentar lainnya
          </BaseButton>
        </div>
      </div>
    </BaseCard>
  </div>

  <!-- Loading Skeleton -->
  <div v-else class="max-w-2xl mx-auto space-y-4 animate-pulse">
    <div class="h-4 w-32 bg-slate-200 rounded"></div>
    <div class="card p-6 space-y-4">
      <div class="flex items-center gap-3">
        <div class="w-10 h-10 rounded-full bg-slate-200"></div>
        <div class="space-y-2 flex-1">
          <div class="h-3.5 w-40 bg-slate-200 rounded"></div>
          <div class="h-3 w-24 bg-slate-100 rounded"></div>
        </div>
      </div>
      <div class="space-y-2">
        <div class="h-3.5 w-full bg-slate-200 rounded"></div>
        <div class="h-3.5 w-5/6 bg-slate-200 rounded"></div>
        <div class="h-3.5 w-2/3 bg-slate-100 rounded"></div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { usePostsStore } from '@/stores/posts'
import { useAuthStore } from '@/stores/auth'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import UserAvatar from '@/components/ui/UserAvatar.vue'
import CommentItem from '@/components/feed/CommentItem.vue'
import PostCard from '@/components/feed/PostCard.vue'

const route = useRoute()
const router = useRouter()
const postsStore = usePostsStore()
const authStore = useAuthStore()

const post = computed(() => postsStore.posts.find((p) => p.id === parseInt(route.params.postId)))
const newComment = ref('')
const isCommenting = ref(false)
const isLoadingMoreComments = ref(false)

const comments = computed(() => {
  if (!post.value) return []
  return post.value.comments || []
})

const topLevelComments = computed(() => {
  return comments.value.filter((c) => !c.parentCommentId)
})

const handleAddComment = async () => {
  if (!authStore.user || !post.value || !newComment.value.trim()) return
  isCommenting.value = true
  try {
    await postsStore.addComment(post.value.id, newComment.value, null)
    newComment.value = ''
  } finally {
    isCommenting.value = false
  }
}

const handleLoadMoreComments = async () => {
  if (!post.value?.commentPagination?.has_next || isLoadingMoreComments.value) return
  isLoadingMoreComments.value = true
  try {
    await postsStore.getPostById(post.value.id, {
      commentPage: (post.value.commentPagination.page || 1) + 1,
      commentLimit: post.value.commentPagination.limit || 20,
      appendComments: true,
    })
  } finally {
    isLoadingMoreComments.value = false
  }
}

onMounted(async () => {
  const postId = parseInt(route.params.postId)
  await postsStore.getPostById(postId)
  if (!post.value) {
    router.push('/feed')
  }
})
</script>
