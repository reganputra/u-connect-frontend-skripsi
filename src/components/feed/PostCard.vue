<template>
  <BaseCard class="hover:shadow-md transition-shadow duration-200 group !p-0 overflow-hidden">
    <!-- Card Body -->
    <div class="p-4 sm:p-5">
      <!-- ── Post Header ── -->
      <div class="flex items-start justify-between mb-3">
        <div class="flex items-center gap-2.5">
          <router-link :to="`/profile/${post.authorId}`" class="flex-shrink-0 hover:opacity-80 transition-opacity">
            <UserAvatar
              :src="post.author?.profileImage"
              :name="post.author?.name || 'U'"
              size="md"
            />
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
            type="button"
            aria-label="Menu postingan"
            @click.stop="showMenu = !showMenu"
            class="p-1.5 hover:bg-slate-100 rounded-lg transition-colors text-slate-400 hover:text-slate-700"
          >
            <PhDotsThree class="w-5 h-5" weight="bold" />
          </button>
          <div
            v-if="showMenu"
            v-click-outside="() => (showMenu = false)"
            class="absolute right-0 mt-1 w-48 bg-white rounded-xl shadow-lg border border-slate-200/80 py-1 z-20 overflow-hidden"
          >
            <template v-if="isAuthor">
              <button
                type="button"
                @click="handleEdit"
                class="w-full text-left px-3.5 py-2 hover:bg-slate-50 flex items-center gap-2.5 text-sm font-medium text-slate-700"
              >
                <PhPencilSimple class="w-4 h-4 text-slate-400" />
                Sunting Postingan
              </button>
              <button
                type="button"
                @click="handleDelete"
                class="w-full text-left px-3.5 py-2 hover:bg-red-50 flex items-center gap-2.5 text-sm font-medium text-red-600"
              >
                <PhTrash class="w-4 h-4" />
                Hapus Postingan
              </button>
            </template>
            <template v-else>
              <button
                type="button"
                @click="handleReport"
                class="w-full text-left px-3.5 py-2 hover:bg-red-50 flex items-center gap-2.5 text-sm font-medium text-red-600"
              >
                <PhFlag class="w-4 h-4" />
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

    <!-- ── Compact Engagement Footer ── -->
    <div class="px-4 sm:px-5 py-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
      <div class="flex items-center gap-1.5">
        <!-- Segmented Vote Pill -->
        <div class="inline-flex items-center bg-slate-100/80 rounded-lg p-0.5">
          <button
            type="button"
            @click.stop="handleUpvote"
            :aria-label="'Suara positif'"
            title="Suara +"
            class="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-semibold transition-colors active:scale-95"
            :class="
              hasUpvoted
                ? 'bg-white text-emerald-600 shadow-2xs'
                : 'text-slate-500 hover:text-emerald-600'
            "
          >
            <PhArrowFatUp class="w-4 h-4" :weight="hasUpvoted ? 'fill' : 'regular'" />
          </button>
          <span
            class="px-1.5 text-xs font-semibold tabular-nums"
            :class="
              netVoteScore > 0
                ? 'text-emerald-600'
                : netVoteScore < 0
                  ? 'text-red-500'
                  : 'text-slate-600'
            "
          >
            {{ netVoteScore }}
          </span>
          <button
            type="button"
            @click.stop="handleDownvote"
            :aria-label="'Suara negatif'"
            title="Suara -"
            class="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-semibold transition-colors active:scale-95"
            :class="
              hasDownvoted
                ? 'bg-white text-red-500 shadow-2xs'
                : 'text-slate-500 hover:text-red-500'
            "
          >
            <PhArrowFatDown class="w-4 h-4" :weight="hasDownvoted ? 'fill' : 'regular'" />
          </button>
        </div>

        <!-- Like -->
        <button
          type="button"
          @click.stop="handleLike"
          class="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors active:scale-95"
          :class="
            hasLiked
              ? 'text-blue-600 bg-blue-50'
              : 'text-slate-500 hover:text-blue-600 hover:bg-blue-50/70'
          "
        >
          <PhThumbsUp class="w-4 h-4" :weight="hasLiked ? 'fill' : 'regular'" />
          <span class="tabular-nums">{{ likeCount > 0 ? likeCount : 'Suka' }}</span>
        </button>

        <!-- Comment -->
        <button
          type="button"
          @click="$router.push(`/feed/${post.id}`)"
          class="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors active:scale-95"
        >
          <PhChatCircle class="w-4 h-4" />
          <span class="tabular-nums">
            {{ post.commentCount > 0 ? post.commentCount : 'Komentar' }}
          </span>
        </button>
      </div>

      <!-- Quiet View Count -->
      <span
        v-if="post.viewCount > 0"
        class="inline-flex items-center gap-1 text-xs text-slate-400 tabular-nums"
        title="Jumlah tayangan"
      >
        <PhEye class="w-3.5 h-3.5" />
        {{ formatCount(post.viewCount) }}
      </span>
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

      <div v-if="editImages.length > 0" class="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
        <div v-for="(image, index) in editImages" :key="index" class="relative">
          <img :src="image" alt="Preview" class="w-full h-28 object-cover rounded-xl border border-slate-200" />
          <button
            type="button"
            aria-label="Hapus foto"
            @click="removeEditImage(index)"
            class="absolute top-1.5 right-1.5 w-6 h-6 bg-slate-900/75 hover:bg-red-600 text-white rounded-full flex items-center justify-center transition-colors"
          >
            <PhX class="w-3.5 h-3.5" weight="bold" />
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
import UserAvatar from '@/components/ui/UserAvatar.vue'
import {
  PhArrowFatDown,
  PhArrowFatUp,
  PhChatCircle,
  PhDotsThree,
  PhEye,
  PhFlag,
  PhPencilSimple,
  PhThumbsUp,
  PhTrash,
  PhX,
} from '@phosphor-icons/vue'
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
const netVoteScore = computed(() =>
  props.post.voteCount !== undefined
    ? props.post.voteCount
    : upvoteCount.value - downvoteCount.value,
)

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
