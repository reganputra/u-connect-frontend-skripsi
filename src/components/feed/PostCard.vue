<template>
  <BaseCard class="hover:shadow-md transition-shadow duration-200 group !p-0 overflow-hidden">
    <!-- Card Body -->
    <div class="p-4 sm:p-5">
      <!-- ── Post Header ── -->
      <div class="flex items-start justify-between mb-3">
        <div class="flex items-center gap-2.5">
          <router-link :to="`/profile/${post.authorId}`" class="flex-shrink-0">
            <img
              v-if="post.author?.profileImage"
              :src="post.author.profileImage"
              :alt="post.author?.name"
              class="w-10 h-10 rounded-full object-cover cursor-pointer hover:opacity-80 transition-opacity"
            />
            <div
              v-else
              class="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white font-bold text-sm cursor-pointer hover:opacity-80 transition-opacity"
            >
              {{ post.author?.name?.charAt(0)?.toUpperCase() || 'U' }}
            </div>
          </router-link>
          <div class="min-w-0">
            <div class="flex items-center gap-1.5 flex-wrap">
              <router-link :to="`/profile/${post.authorId}`" class="hover:underline">
                <span class="font-semibold text-gray-900 text-sm leading-tight">{{
                  post.author?.name
                }}</span>
              </router-link>
              <span
                v-if="post.author?.role === 'alumni'"
                class="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-blue-100 text-blue-700"
                >Alumni</span
              >
            </div>
            <div class="flex items-center gap-1.5 text-xs text-gray-400 mt-0.5 flex-wrap">
              <span>{{ formatDate(post.createdAt) }}</span>
              <span v-if="post.updatedAt" class="text-gray-300"></span>
              <template v-if="post.category">
                <span class="text-gray-300">·</span>
                <span class="text-blue-500 font-medium">{{ post.category }}</span>
              </template>
            </div>
          </div>
        </div>

        <!-- 3-dot menu -->
        <div class="relative flex-shrink-0">
          <button
            @click.stop="showMenu = !showMenu"
            class="p-1.5 hover:bg-gray-100 rounded-full transition-colors text-gray-400 hover:text-gray-600"
          >
            <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path
                d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z"
              />
            </svg>
          </button>
          <div
            v-if="showMenu"
            v-click-outside="() => (showMenu = false)"
            class="absolute right-0 mt-1 w-48 bg-white rounded-xl shadow-lg border border-gray-100 py-1 z-20 overflow-hidden"
          >
            <template v-if="isAuthor">
              <button
                @click="handleEdit"
                class="w-full text-left px-4 py-2.5 hover:bg-gray-50 flex items-center gap-2.5 text-sm font-medium text-gray-700"
              >
                <svg
                  class="w-4 h-4 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                  />
                </svg>
                Sunting Postingan
              </button>
              <button
                @click="handleDelete"
                class="w-full text-left px-4 py-2.5 hover:bg-red-50 flex items-center gap-2.5 text-sm font-medium text-red-600"
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                  />
                </svg>
                Hapus Postingan
              </button>
            </template>
            <template v-else>
              <button
                @click="handleReport"
                class="w-full text-left px-4 py-2.5 hover:bg-red-50 flex items-center gap-2.5 text-sm font-medium text-red-600"
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 1H21l-3 6 3 6h-8.5l-1-1H5a2 2 0 00-2 2zm9-13.5V9"
                  />
                </svg>
                Laporkan Postingan
              </button>
            </template>
          </div>
        </div>
      </div>

      <!-- ── Post Content ── -->
      <div class="mb-3 cursor-pointer" @click="$router.push(`/feed/${post.id}`)">
        <p
          class="text-gray-800 whitespace-pre-wrap text-[15px] leading-relaxed"
          :class="{ 'line-clamp-3': !isExpanded && needsExpansion }"
        >
          {{ post.content }}
        </p>
        <button
          v-if="needsExpansion"
          @click.stop="isExpanded = !isExpanded"
          class="text-blue-500 hover:text-blue-700 font-medium text-sm mt-1 focus:outline-none transition-colors"
        >
          {{ isExpanded ? 'Tampilkan lebih sedikit' : '…lihat selengkapnya' }}
        </button>
      </div>
    </div>
    <!-- end .p-4 -->

    <!-- ── Post Images (full-bleed) ── -->
    <div
      v-if="post.images && post.images.length > 0"
      class="mb-0 cursor-pointer overflow-hidden"
      @click="$router.push(`/feed/${post.id}`)"
    >
      <ImageCarousel :images="post.images" class="w-full" />
    </div>

    <!-- ── Engagement + Actions ── -->
    <div class="px-4 sm:px-5 pb-2 pt-2">
      <!-- Stats row -->
      <div
        v-if="
          post.viewCount > 0 ||
          likeCount > 0 ||
          upvoteCount > 0 ||
          downvoteCount > 0 ||
          post.commentCount > 0
        "
        class="flex items-center justify-between py-1.5 text-xs text-gray-400 border-b border-gray-100 mb-1"
      >
        <div class="flex items-center gap-3">
          <!-- View count -->
          <span v-if="post.viewCount > 0" class="flex items-center gap-1">
            <svg
              class="w-4 h-4 text-blue-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
              />
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
              />
            </svg>
            <span class="font-medium text-gray-500">{{ formatCount(post.viewCount) }}</span>
          </span>
          <!-- Like count -->
          <span v-if="likeCount > 0" class="flex items-center gap-1">
            <span class="w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
              <svg class="w-2.5 h-2.5 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path
                  d="M2 10.5a1.5 1.5 0 113 0v6a1.5 1.5 0 01-3 0v-6zM6 10.333v5.43a2 2 0 001.106 1.79l.05.025A4 4 0 008.943 18h5.416a2 2 0 001.962-1.608l1.2-6A2 2 0 0015.56 8H12V4a2 2 0 00-2-2 1 1 0 00-1 1v.667a4 4 0 01-.8 2.4L6.8 7.933a4 4 0 00-.8 2.4z"
                />
              </svg>
            </span>
            <span class="font-medium text-gray-500">{{ likeCount }}</span>
          </span>
          <!-- Vote count -->
          <span
            v-if="upvoteCount > 0 || downvoteCount > 0"
            class="flex items-center gap-1 font-medium text-gray-500"
          >
            <span class="text-green-500">↑{{ upvoteCount }}</span>
            <span class="text-red-400">↓{{ downvoteCount }}</span>
          </span>
        </div>
        <!-- Comment count -->
        <button
          v-if="post.commentCount > 0"
          @click="$router.push(`/feed/${post.id}`)"
          class="hover:text-gray-600 hover:underline transition-colors"
        >
          {{ post.commentCount }} komentar
        </button>
      </div>

      <!-- Action bar -->
      <div class="flex items-center gap-0.5 -mx-1">
        <!-- Upvote -->
        <button
          @click.stop="handleUpvote"
          class="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all active:scale-95"
          :class="
            hasUpvoted
              ? 'text-green-600 bg-green-50'
              : 'text-gray-500 hover:text-green-600 hover:bg-green-50'
          "
          title="Suara +"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2.5"
              d="M5 15l7-7 7 7"
            />
          </svg>
          <span class="hidden sm:inline">Suara +</span>
        </button>

        <!-- Downvote -->
        <button
          @click.stop="handleDownvote"
          class="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all active:scale-95"
          :class="
            hasDownvoted
              ? 'text-red-500 bg-red-50'
              : 'text-gray-500 hover:text-red-500 hover:bg-red-50'
          "
          title="Suara -"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2.5"
              d="M19 9l-7 7-7-7"
            />
          </svg>
          <span class="hidden sm:inline">Suara -</span>
        </button>

        <!-- Divider -->
        <div class="flex-1"></div>

        <!-- Like -->
        <button
          @click.stop="handleLike"
          class="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all active:scale-95"
          :class="
            hasLiked
              ? 'text-blue-600 bg-blue-50'
              : 'text-gray-500 hover:text-blue-600 hover:bg-blue-50'
          "
        >
          <svg
            class="w-4 h-4"
            :fill="hasLiked ? 'currentColor' : 'none'"
            stroke="currentColor"
            stroke-width="2"
            viewBox="0 0 24 24"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5"
            />
          </svg>
          <span>Suka</span>
        </button>

        <!-- Comment -->
        <button
          @click="$router.push(`/feed/${post.id}`)"
          class="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-gray-500 hover:text-gray-800 hover:bg-gray-100 transition-all active:scale-95"
        >
          <svg
            class="w-4 h-4"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            viewBox="0 0 24 24"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
            />
          </svg>
          <span>Komentar</span>
        </button>
      </div>
    </div>

    <!-- ── Comments Section (inline, when opened from detail) ── -->
    <CommentSection
      v-if="showComments"
      :post-id="post.id"
      :comments="comments"
      class="px-4 sm:px-5 pb-4"
    />
  </BaseCard>

  <!-- ── Edit Post Modal ── -->
  <BaseModal v-model="showEditModal" title="Sunting Postingan" size="lg">
    <div class="space-y-4">
      <textarea
        v-model="editContent"
        class="w-full min-h-[120px] p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
        :maxlength="5000"
      ></textarea>

      <div>
        <label class="block text-sm font-medium text-gray-700 mb-2">Kategori (Opsional)</label>
        <select
          v-model="editCategory"
          class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option :value="null">Tidak ada kategori</option>
          <option v-for="cat in categoriesStore.categoryNames" :key="cat" :value="cat">
            {{ cat }}
          </option>
        </select>
      </div>

      <div>
        <label class="block text-sm font-medium text-gray-700 mb-2">Gambar</label>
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
            >Tambah/Ganti foto ({{ editImages.length }} terpilih)</span
          >
        </button>
      </div>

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
      <BaseButton variant="secondary" @click="showEditModal = false">Batal</BaseButton>
      <BaseButton variant="primary" @click="submitEdit">Simpan Perubahan</BaseButton>
    </template>
  </BaseModal>

  <!-- ── Report Post Modal ── -->
  <BaseModal v-model="showReportModal" title="Laporkan Postingan" size="md">
    <div class="space-y-4">
      <p class="text-sm text-gray-600">
        Pilih alasan pelaporan untuk postingan ini. Tim kami akan meninjaunya segera.
      </p>
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-2">Alasan *</label>
        <select
          v-model="reportReason"
          class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="">Pilih alasan</option>
          <option
            v-for="reason in reportsStore.reportReasons"
            :key="reason.value"
            :value="reason.value"
          >
            {{ reason.label }}
          </option>
        </select>
      </div>
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-2"
          >Keterangan Tambahan (Opsional)</label
        >
        <textarea
          v-model="reportDescription"
          placeholder="Jelaskan lebih lanjut mengapa Anda melaporkan postingan ini..."
          class="w-full min-h-[100px] p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
          maxlength="500"
        ></textarea>
        <p class="text-xs text-gray-500 mt-1">{{ reportDescription.length }}/500 karakter</p>
      </div>
    </div>
    <template #actions>
      <BaseButton variant="secondary" @click="closeReportModal">Batal</BaseButton>
      <BaseButton
        variant="primary"
        @click="submitReport"
        :loading="reportLoading"
        :disabled="!reportReason || (reportReason === 'other' && !reportDescription.trim())"
        >Kirim Laporan</BaseButton
      >
    </template>
  </BaseModal>

  <!-- ── Delete Post Modal ── -->
  <BaseModal v-model="showDeleteModal" @close="showDeleteModal = false" size="sm">
    <template #title> Hapus Postingan </template>
    <div class="py-4">
      <p class="text-gray-600">
        Apakah Anda yakin ingin menghapus postingan ini? Tindakan ini tidak dapat dibatalkan.
      </p>
    </div>
    <template #actions>
      <BaseButton variant="secondary" @click="showDeleteModal = false">Batal</BaseButton>
      <BaseButton variant="danger" @click="confirmDeletePost" :loading="deletingPost"
        >Hapus</BaseButton
      >
    </template>
  </BaseModal>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { usePostsStore } from '@/stores/posts'
import { useReportsStore } from '@/stores/reports'
import { useCategoriesStore } from '@/stores/categories'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import ImageCarousel from '@/components/ui/ImageCarousel.vue'
import CommentSection from './CommentSection.vue'
import { showAlert } from '@/utils/alert.js'

const props = defineProps({
  post: {
    type: Object,
    required: true,
  },
})

const authStore = useAuthStore()
const postsStore = usePostsStore()
const reportsStore = useReportsStore()
const categoriesStore = useCategoriesStore()

const showMenu = ref(false)
const showComments = ref(false)
const showEditModal = ref(false)
const showReportModal = ref(false)
const showDeleteModal = ref(false)
const isExpanded = ref(false)
const editContent = ref('')
const editCategory = ref(null)
const editImages = ref([])
const reportReason = ref('')
const reportDescription = ref('')
const reportLoading = ref(false)
const deletingPost = ref(false)

// Computed: identity / reactions / votes
const isAuthor = computed(() => authStore.user?.id === props.post.authorId)
const userReaction = computed(() => postsStore.getUserReaction(props.post.id, authStore.user?.id))
const hasLiked = computed(() => userReaction.value === 'like')
const hasUpvoted = computed(() => postsStore.hasUserUpvoted(props.post.id, authStore.user?.id))
const hasDownvoted = computed(() => postsStore.hasUserDownvoted(props.post.id, authStore.user?.id))

const likeCount = computed(() => {
  if (!props.post?.reactions) return 0
  return props.post.reactions.filter((r) => r.emoji === 'like').length
})
const upvoteCount = computed(() => props.post.upvotes?.length || 0)
const downvoteCount = computed(() => props.post.downvotes?.length || 0)

const comments = computed(() => props.post.comments || [])

// Content truncation
const needsExpansion = computed(() => {
  if (!props.post?.content) return false
  return props.post.content.length > 200 || props.post.content.split('\n').length > 3
})

const formatDate = (dateString) => {
  const date = new Date(dateString)
  const now = new Date()
  const diff = now - date
  const seconds = Math.floor(diff / 1000)
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)

  if (days > 7) return date.toLocaleDateString()
  if (days > 0) return `${days} hari lalu`
  if (hours > 0) return `${hours} jam lalu`
  if (minutes > 0) return `${minutes} menit lalu`
  return 'Baru saja'
}

const formatCount = (num) => {
  if (!num) return '0'
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M'
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'k'
  }
  return num.toString()
}

// Actions
const handleLike = () => {
  if (userReaction.value === 'like') {
    postsStore.removeReaction(props.post.id)
  } else {
    postsStore.addReaction(props.post.id, 'like')
  }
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

const submitEdit = async () => {
  await postsStore.updatePost(props.post.id, editContent.value, null, editCategory.value)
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
  showMenu.value = false
  showDeleteModal.value = true
}

const confirmDeletePost = async () => {
  deletingPost.value = true
  try {
    await postsStore.deletePost(props.post.id)
    showDeleteModal.value = false
  } catch (e) {
    showAlert('Gagal menghapus postingan', 'Error')
  } finally {
    deletingPost.value = false
  }
}

const handleReport = () => {
  showReportModal.value = true
  showMenu.value = false
}

const submitReport = async () => {
  if (!reportReason.value) return
  if (reportReason.value === 'other' && !reportDescription.value.trim()) return
  reportLoading.value = true
  try {
    await reportsStore.submitReport({
      target_type: 'post',
      target_id: props.post.ID || props.post.id,
      report_type: reportReason.value,
      description: reportDescription.value,
    })
    showAlert('Terima kasih atas laporannya. Tim kami akan meninjaunya segera.', 'Success')
    closeReportModal()
  } catch (e) {
    if (e.status === 409) {
      showAlert('Anda sudah mengirim laporan yang menunggu untuk postingan ini.', 'Warning')
    } else {
      showAlert(e.message || 'Gagal mengirim laporan.', 'Error')
    }
  } finally {
    reportLoading.value = false
  }
}

const closeReportModal = () => {
  showReportModal.value = false
  reportReason.value = ''
  reportDescription.value = ''
}

// Always fetch full post data on mount so reactions + votes are up-to-date
// (the feed list endpoint may omit Reactions array, only individual endpoint is complete)
onMounted(async () => {
  if (props.post) {
    await postsStore.getPostById(props.post.id)
  }
})
</script>
