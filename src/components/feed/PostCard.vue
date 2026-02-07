<template>
  <BaseCard class="hover:shadow-md transition-shadow">
    <!-- Post Header -->
    <div class="flex items-start justify-between mb-3">
      <div class="flex items-center gap-3">
        <router-link :to="`/profile/${post.authorId}`">
          <div
            class="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold cursor-pointer hover:opacity-80 transition-opacity"
          >
            {{ post.author?.name?.charAt(0) || 'U' }}
          </div>
        </router-link>
        <div>
          <router-link :to="`/profile/${post.authorId}`" class="hover:underline">
            <p class="font-semibold text-gray-900">{{ post.author?.name }}</p>
          </router-link>
          <div class="flex items-center gap-2 text-xs text-gray-500">
            <span>{{ formatDate(post.createdAt) }}</span>
            <span v-if="post.updatedAt">• Edited</span>
          </div>
        </div>
      </div>

      <!-- Post Menu (Edit/Delete/Report) -->
      <div class="relative">
        <button
          @click="showMenu = !showMenu"
          class="p-2 hover:bg-gray-100 rounded-full transition-colors"
        >
          <svg class="w-5 h-5 text-gray-500" fill="currentColor" viewBox="0 0 20 20">
            <path
              d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z"
            />
          </svg>
        </button>
        <div
          v-if="showMenu"
          class="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-10"
        >
          <!-- Author Options -->
          <template v-if="isAuthor">
            <button
              @click="handleEdit"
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
              Edit Post
            </button>
            <button
              @click="handleDelete"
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
              Delete Post
            </button>
          </template>

          <!-- Non-Author Options -->
          <template v-else>
            <button
              @click="handleReport"
              class="w-full text-left px-4 py-2 hover:bg-gray-100 text-red-600 flex items-center gap-2"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 1H21l-3 6 3 6h-8.5l-1-1H5a2 2 0 00-2 2zm9-13.5V9"
                />
              </svg>
              Report Post
            </button>
          </template>
        </div>
      </div>
    </div>

    <!-- Category Badge -->
    <div v-if="post.category" class="mb-3">
      <span
        class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
      >
        {{ post.category }}
      </span>
    </div>

    <!-- Post Content -->
    <div class="mb-3 cursor-pointer" @click="$router.push(`/feed/${post.id}`)">
      <p class="text-gray-900 whitespace-pre-wrap text-sm leading-relaxed">{{ post.content }}</p>
    </div>

    <!-- Post Images -->
    <div
      v-if="post.images && post.images.length > 0"
      class="mb-3 cursor-pointer"
      @click="$router.push(`/feed/${post.id}`)"
    >
      <div v-if="post.images.length === 1" class="w-full">
        <img :src="post.images[0]" alt="Post image" class="w-full rounded-lg" />
      </div>
      <div v-else-if="post.images.length === 2" class="grid grid-cols-2 gap-2">
        <img
          v-for="(image, index) in post.images"
          :key="index"
          :src="image"
          alt="Post image"
          class="w-full h-64 object-cover rounded-lg"
        />
      </div>
      <div
        v-else
        class="grid gap-0.5"
        :class="{
          'grid-cols-2': post.images.length === 4,
          'grid-cols-3': post.images.length === 3 || post.images.length > 4,
        }"
      >
        <div
          v-for="(image, index) in post.images.slice(0, 6)"
          :key="index"
          class="relative overflow-hidden aspect-square"
        >
          <img :src="image" alt="Post image" class="w-full h-full object-cover" />
          <div
            v-if="index === 5 && post.images.length > 6"
            class="absolute inset-0 bg-black bg-opacity-60 flex items-center justify-center text-white text-2xl font-bold"
          >
            +{{ post.images.length - 6 }}
          </div>
        </div>
      </div>
    </div>

    <!-- Engagement Summary (LinkedIn style) -->
    <div
      v-if="hasReactions || hasVotes || post.commentCount > 0"
      class="flex items-center justify-between py-2 text-xs text-gray-500 border-b border-gray-200"
    >
      <div class="flex items-center gap-4">
        <div v-if="hasReactions" class="flex items-center gap-1">
          <div class="flex -space-x-1">
            <span v-for="emoji in uniqueReactions.slice(0, 3)" :key="emoji" class="text-sm">{{
              emoji
            }}</span>
          </div>
          <span>{{ post.reactions.length }}</span>
        </div>
        <span v-if="post.upvotes.length > 0">{{ post.upvotes.length }} upvotes</span>
      </div>
      <button
        v-if="post.commentCount > 0"
        @click="showComments = !showComments"
        class="hover:underline hover:text-blue-600"
      >
        {{ post.commentCount }} {{ post.commentCount === 1 ? 'comment' : 'comments' }}
      </button>
    </div>

    <!-- Action Buttons (LinkedIn/Twitter style - horizontal) -->
    <div class="flex items-center justify-around py-1 border-b border-gray-200">
      <!-- React Button -->
      <div class="relative flex-1">
        <button
          @click="toggleReactionPicker"
          class="w-full flex items-center justify-center gap-2 px-4 py-2 hover:bg-gray-50 rounded-lg transition-colors group"
          :class="userReaction ? 'text-blue-600' : 'text-gray-600'"
        >
          <span v-if="userReaction" class="text-lg">{{ userReaction }}</span>
          <svg v-else class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <span class="text-sm font-medium">React</span>
        </button>

        <!-- Reaction Picker Popup -->
        <div
          v-if="showReactionPicker"
          class="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 bg-white rounded-lg shadow-lg border border-gray-200 p-2 flex gap-1 z-10"
        >
          <button
            v-for="emoji in ['👍', '❤️', '😂', '😮', '😢', '🙏']"
            :key="emoji"
            @click="selectReaction(emoji)"
            class="text-2xl hover:scale-125 transition-transform p-1 rounded hover:bg-gray-100"
          >
            {{ emoji }}
          </button>
        </div>
      </div>

      <!-- Comment Button -->
      <button
        @click="showComments = !showComments"
        class="flex-1 flex items-center justify-center gap-2 px-4 py-2 hover:bg-gray-50 rounded-lg transition-colors text-gray-600 group"
      >
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
          />
        </svg>
        <span class="text-sm font-medium">Comment</span>
      </button>

      <!-- Upvote Button -->
      <button
        @click="handleUpvote"
        class="flex-1 flex items-center justify-center gap-2 px-4 py-2 hover:bg-gray-50 rounded-lg transition-colors group"
        :class="hasUpvoted ? 'text-green-600' : 'text-gray-600'"
      >
        <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
          <path
            fill-rule="evenodd"
            d="M3.293 9.707a1 1 0 010-1.414l6-6a1 1 0 011.414 0l6 6a1 1 0 01-1.414 1.414L11 5.414V17a1 1 0 11-2 0V5.414L4.707 9.707a1 1 0 01-1.414 0z"
            clip-rule="evenodd"
          />
        </svg>
        <span class="text-sm font-medium">Upvote</span>
      </button>

      <!-- Downvote Button -->
      <button
        @click="handleDownvote"
        class="flex-1 flex items-center justify-center gap-2 px-4 py-2 hover:bg-gray-50 rounded-lg transition-colors group"
        :class="hasDownvoted ? 'text-red-600' : 'text-gray-600'"
      >
        <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
          <path
            fill-rule="evenodd"
            d="M16.707 10.293a1 1 0 010 1.414l-6 6a1 1 0 01-1.414 0l-6-6a1 1 0 111.414-1.414L9 14.586V3a1 1 0 012 0v11.586l4.293-4.293a1 1 0 011.414 0z"
            clip-rule="evenodd"
          />
        </svg>
        <span class="text-sm font-medium">Downvote</span>
      </button>
    </div>

    <!-- Comments Section -->
    <CommentSection v-if="showComments" :post-id="post.id" :comments="comments" />
  </BaseCard>

  <!-- Edit Post Modal -->
  <BaseModal v-model="showEditModal" title="Edit Post" size="lg">
    <div class="space-y-4">
      <!-- Content Textarea -->
      <textarea
        v-model="editContent"
        class="w-full min-h-[120px] p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
        :maxlength="5000"
      ></textarea>

      <!-- Category Selector -->
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-2">Category (Optional)</label>
        <select
          v-model="editCategory"
          class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option :value="null">No category</option>
          <option v-for="cat in postsStore.categories" :key="cat" :value="cat">{{ cat }}</option>
        </select>
      </div>

      <!-- Image Upload -->
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-2">Images</label>
        <input
          ref="editImageInput"
          type="file"
          accept="image/*"
          multiple
          @change="handleEditImageUpload"
          class="hidden"
        />
        <button
          @click="$refs.editImageInput.click()"
          class="w-full flex items-center justify-center gap-2 px-4 py-3 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors"
        >
          <svg class="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
            />
          </svg>
          <span class="text-sm text-gray-600"
            >Add/Replace photos ({{ editImages.length }} selected)</span
          >
        </button>
      </div>

      <!-- Image Previews -->
      <div v-if="editImages.length > 0" class="grid grid-cols-2 gap-2">
        <div v-for="(image, index) in editImages" :key="index" class="relative group">
          <img :src="image" alt="Preview" class="w-full h-32 object-cover rounded-lg" />
          <button
            @click="removeEditImage(index)"
            class="absolute top-2 right-2 w-6 h-6 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
          >
            ×
          </button>
        </div>
      </div>
    </div>
    <template #actions>
      <BaseButton variant="secondary" @click="showEditModal = false">Cancel</BaseButton>
      <BaseButton variant="primary" @click="submitEdit">Save Changes</BaseButton>
    </template>
  </BaseModal>

  <!-- Report Post Modal -->
  <BaseModal v-model="showReportModal" title="Report Post" size="md">
    <div class="space-y-4">
      <p class="text-sm text-gray-600">
        Please select a reason for reporting this post. Our team will review it shortly.
      </p>

      <div>
        <label class="block text-sm font-medium text-gray-700 mb-2">Reason *</label>
        <select
          v-model="reportReason"
          class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="">Select a reason</option>
          <option v-for="reason in reportsStore.reportReasons" :key="reason" :value="reason">
            {{ reason }}
          </option>
        </select>
      </div>

      <div>
        <label class="block text-sm font-medium text-gray-700 mb-2">
          Additional Details (Optional)
        </label>
        <textarea
          v-model="reportDescription"
          placeholder="Provide more context about why you're reporting this post..."
          class="w-full min-h-[100px] p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
          maxlength="500"
        ></textarea>
        <p class="text-xs text-gray-500 mt-1">{{ reportDescription.length }}/500 characters</p>
      </div>
    </div>
    <template #actions>
      <BaseButton variant="secondary" @click="closeReportModal">Cancel</BaseButton>
      <BaseButton variant="primary" @click="submitReport" :disabled="!reportReason">
        Submit Report
      </BaseButton>
    </template>
  </BaseModal>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { usePostsStore } from '@/stores/posts'
import { useReportsStore } from '@/stores/reports'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import CommentSection from './CommentSection.vue'

const props = defineProps({
  post: {
    type: Object,
    required: true,
  },
})

const authStore = useAuthStore()
const postsStore = usePostsStore()
const reportsStore = useReportsStore()

const showMenu = ref(false)
const showComments = ref(false)
const showEditModal = ref(false)
const showReportModal = ref(false)
const showReactionPicker = ref(false)
const editContent = ref('')
const editCategory = ref(null)
const editImages = ref([])
const reportReason = ref('')
const reportDescription = ref('')

const isAuthor = computed(() => authStore.user?.id === props.post.authorId)
const userReaction = computed(() => postsStore.getUserReaction(props.post.id, authStore.user?.id))
const hasUpvoted = computed(() => postsStore.hasUserUpvoted(props.post.id, authStore.user?.id))
const hasDownvoted = computed(() => postsStore.hasUserDownvoted(props.post.id, authStore.user?.id))

const hasReactions = computed(() => props.post.reactions.length > 0)
const hasVotes = computed(() => props.post.upvotes.length > 0 || props.post.commentCount > 0)
const uniqueReactions = computed(() => {
  const emojis = props.post.reactions.map((r) => r.emoji)
  return [...new Set(emojis)]
})

const comments = computed(() => postsStore.getCommentsByPostId(props.post.id))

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

const handleReact = (emoji) => {
  postsStore.addReaction(props.post.id, emoji)
}

const handleUnreact = () => {
  postsStore.removeReaction(props.post.id)
}

const toggleReactionPicker = () => {
  showReactionPicker.value = !showReactionPicker.value
}

const selectReaction = (emoji) => {
  if (userReaction.value === emoji) {
    postsStore.removeReaction(props.post.id)
  } else {
    postsStore.addReaction(props.post.id, emoji)
  }
  showReactionPicker.value = false
}

const handleUpvote = () => {
  postsStore.upvotePost(props.post.id)
}

const handleDownvote = () => {
  postsStore.downvotePost(props.post.id)
}

const handleEdit = () => {
  editContent.value = props.post.content
  editCategory.value = props.post.category
  editImages.value = [...(props.post.images || [])]
  showEditModal.value = true
  showMenu.value = false
}

const submitEdit = () => {
  postsStore.updatePost(props.post.id, editContent.value, editImages.value, editCategory.value)
  showEditModal.value = false
}

const handleEditImageUpload = (event) => {
  const files = Array.from(event.target.files)
  files.forEach((file) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      editImages.value.push(e.target.result)
    }
    reader.readAsDataURL(file)
  })
}

const removeEditImage = (index) => {
  editImages.value.splice(index, 1)
}

const handleDelete = () => {
  if (confirm('Are you sure you want to delete this post?')) {
    postsStore.deletePost(props.post.id)
    showMenu.value = false
  }
}

const handleReport = () => {
  showReportModal.value = true
  showMenu.value = false
}

const submitReport = () => {
  reportsStore.submitReport({
    type: 'post',
    contentId: props.post.id,
    contentTitle:
      props.post.content.substring(0, 50) + (props.post.content.length > 50 ? '...' : ''),
    reason: reportReason.value,
    description: reportDescription.value,
    reporterId: authStore.user.id,
    reporterName: authStore.user.name,
  })

  alert('Thank you for your report. Our team will review it shortly.')
  closeReportModal()
}

const closeReportModal = () => {
  showReportModal.value = false
  reportReason.value = ''
  reportDescription.value = ''
}
</script>
