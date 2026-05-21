<template>
  <div v-if="article && group" class="max-w-4xl mx-auto space-y-4">
    <!-- Back + Menu -->
    <div class="flex items-center justify-between">
      <button
        @click="$router.push(`/groups/${group.id}`)"
        class="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
      >
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M10 19l-7-7m0 0l7-7m-7 7h18"
          />
        </svg>
        Kembali ke {{ group.title }}
      </button>

      <!-- Article menu (own articles only) -->
      <div v-if="isArticleOwner" class="relative">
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
          <button
            @click="openEditModal"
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
            Sunting Artikel
          </button>
          <button
            @click="handleDeleteArticle"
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
            Hapus Artikel
          </button>
        </div>
      </div>
    </div>

    <!-- Article Card -->
    <BaseCard>
      <!-- Author Info -->
      <div class="flex items-center gap-3 mb-4">
        <router-link
          :to="`/profile/${article.authorId || article.author?.id}`"
          class="block shrink-0"
        >
          <img
            v-if="authorPicture"
            :src="authorPicture"
            class="w-12 h-12 rounded-full object-cover border border-gray-100"
          />
          <div
            v-else
            class="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center font-bold text-gray-500"
          >
            {{ authorName.charAt(0) }}
          </div>
        </router-link>
        <div>
          <router-link
            :to="`/profile/${article.authorId || article.author?.id}`"
            class="font-medium text-gray-900 hover:text-blue-600 transition-colors"
          >
            {{ authorName }}
          </router-link>
          <p class="text-sm text-gray-500">{{ formatDate(article.createdAt) }}</p>
        </div>
      </div>

      <h1 class="text-2xl font-bold text-gray-900 mb-3 leading-tight">
        {{ article.title || 'Untitled' }}
      </h1>

      <p class="text-gray-800 leading-relaxed whitespace-pre-wrap mb-4">
        {{ article.content || '' }}
      </p>

      <!-- Images -->
      <div v-if="article.mediaUrls?.length > 0" class="mb-4">
        <ImageCarousel :images="article.mediaUrls" class="rounded-xl overflow-hidden" />
      </div>

      <!-- Reactions summary + buttons -->
      <div class="border-t border-gray-200 mt-4 pt-3 flex items-center justify-end">
        <div class="text-sm text-gray-600 font-medium">{{ topLevelComments.length }} komentar</div>
      </div>
    </BaseCard>

    <!-- Comments Section (members only per API rules) -->
    <BaseCard v-if="isMember || isCreator">
      <h2 class="text-xl font-semibold text-gray-900 mb-4">
        Komentar ({{ topLevelComments.length }})
      </h2>

      <!-- Add Comment -->
      <div class="mb-6">
        <div class="flex gap-3">
          <img
            v-if="authStore.user?.photo || authStore.user?.picture"
            :src="authStore.user?.photo || authStore.user?.picture"
            class="w-10 h-10 rounded-full object-cover shrink-0 border border-gray-100"
          />
          <div
            v-else
            class="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center font-bold text-gray-500 shrink-0"
          >
            {{ authStore.user?.name?.charAt(0) || 'U' }}
          </div>
          <div class="flex-1">
            <textarea
              v-model="newComment"
              class="input w-full"
              rows="3"
              placeholder="Tulis komentar..."
            ></textarea>
            <div class="flex justify-end mt-2">
              <BaseButton
                variant="primary"
                @click="handleAddComment"
                :disabled="!newComment.trim()"
                :loading="commenting"
              >
                Kirim Komentar
              </BaseButton>
            </div>
          </div>
        </div>
      </div>

      <!-- Comments List -->
      <div class="space-y-4">
        <ArticleComment
          v-for="comment in topLevelComments"
          :key="comment.id"
          :comment="comment"
          :all-comments="allComments"
          @reply="handleAddReply"
        />
        <div v-if="topLevelComments.length === 0" class="text-center py-8 text-gray-500">
          <p>Belum ada komentar. Jadilah yang pertama berkomentar!</p>
        </div>
      </div>
    </BaseCard>

    <!-- Non-member prompt -->
    <BaseCard v-else>
      <div class="text-center py-6 text-gray-500">
        <p class="mb-2 font-medium">Komentar hanya terlihat oleh anggota grup.</p>
        <p class="text-sm">Gabung grup untuk membaca dan ikut berdiskusi.</p>
      </div>
    </BaseCard>
  </div>

  <!-- Loading -->
  <div v-else class="flex items-center justify-center h-64">
    <div class="text-gray-500">Memuat artikel...</div>
  </div>

  <!-- Edit Article Modal -->
  <BaseModal v-model="showEditModal" title="Sunting Artikel" @close="closeEditModal">
    <form @submit.prevent="handleUpdateArticle" class="space-y-4">
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">Judul</label>
        <input v-model="editArticle.title" type="text" class="input w-full" required />
      </div>
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">Konten</label>
        <textarea v-model="editArticle.content" class="input w-full" rows="8" required></textarea>
      </div>
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-2">Gambar (Opsional)</label>
        <input
          ref="editImageInput"
          type="file"
          accept="image/*"
          multiple
          @change="handleEditImageSelect"
          class="hidden"
        />
        <button
          type="button"
          @click="editImageInput.click()"
          class="w-full flex items-center justify-center gap-2 px-4 py-2 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors"
        >
          <svg class="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
            />
          </svg>
          <span class="text-sm text-gray-600">Unggah gambar</span>
        </button>
        <div v-if="editImagePreviews.length > 0" class="mt-2 grid grid-cols-2 md:grid-cols-3 gap-2">
          <div v-for="(preview, idx) in editImagePreviews" :key="idx" class="relative">
            <img :src="preview" alt="Preview" class="w-full h-24 object-cover rounded-lg" />
            <button
              type="button"
              @click="removeEditImage(idx)"
              class="absolute top-1 right-1 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 text-xs"
            >
              ×
            </button>
          </div>
        </div>
      </div>
    </form>
    <template #actions>
      <BaseButton variant="secondary" @click="closeEditModal">Batal</BaseButton>
      <BaseButton variant="primary" @click="handleUpdateArticle" :loading="updating"
        >Perbarui Artikel</BaseButton
      >
    </template>
  </BaseModal>

  <!-- Delete Article Modal -->
  <BaseModal v-model="showDeleteModal" @close="showDeleteModal = false">
    <template #title> Hapus Artikel </template>
    <div class="py-4">
      <p class="text-gray-600">
        Hapus artikel ini? Tindakan ini tidak dapat dibatalkan.
      </p>
    </div>
    <template #actions>
      <BaseButton variant="secondary" @click="showDeleteModal = false">Batal</BaseButton>
      <BaseButton variant="danger" @click="confirmDeleteArticle" :loading="deleting"
        >Hapus</BaseButton
      >
    </template>
  </BaseModal>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useDiscussionGroupsStore } from '@/stores/discussionGroups'
import { useAuthStore } from '@/stores/auth'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import ArticleComment from '@/components/groups/ArticleComment.vue'
import ReactionPicker from '@/components/feed/ReactionPicker.vue'
import ImageCarousel from '@/components/ui/ImageCarousel.vue'
import { showAlert } from '@/utils/alert.js'

const route = useRoute()
const router = useRouter()
const groupsStore = useDiscussionGroupsStore()
const authStore = useAuthStore()

const newComment = ref('')
const commenting = ref(false)
const showMenu = ref(false)
const showEditModal = ref(false)
const showDeleteModal = ref(false)
const updating = ref(false)
const deleting = ref(false)
const editImageInput = ref(null)
const editImages = ref([])
const editImagePreviews = ref([])

const editArticle = ref({ title: '', content: '' })

// Derived from store
const article = computed(() => groupsStore.activeArticle)
const groupId = computed(() => parseInt(route.params.groupId))
const articleId = computed(() => parseInt(route.params.articleId))

// Group is loaded separately so the back button title works
const group = computed(() => groupsStore.activeGroup)

// Membership state
const isMember = computed(() => groupsStore.isMember(groupId.value))
const isCreator = computed(() => group.value?.ownerId === authStore.user?.id)

// Author name from normalized data or raw API fields
const authorName = computed(() => {
  const raw = article.value?.raw
  const user = raw?.User || raw?.user
  // Try normalized data first, then raw API fields with various naming conventions
  return (
    article.value?.author?.name ||
    user?.Name ||
    user?.name ||
    user?.user_name ||
    user?.UserName ||
    raw?.author_name ||
    raw?.authorName ||
    raw?.AuthorName ||
    raw?.user_name ||
    raw?.username ||
    'Unknown'
  )
})

// Author picture from normalized data or raw API fields
const authorPicture = computed(() => {
  const raw = article.value?.raw
  const user = raw?.User || raw?.user
  return (
    article.value?.author?.picture ||
    user?.picture_url ||
    user?.picture ||
    user?.profile_picture ||
    user?.ProfilePicture ||
    raw?.picture_url ||
    raw?.picture ||
    null
  )
})

const createdAt = computed(() => {
  return article.value?.createdAt
})

const articleImageUrls = computed(() => {
  return article.value?.mediaUrls || []
})

// Comments — normalized from API response
const allComments = computed(() => article.value?.comments || [])
const topLevelComments = computed(() => allComments.value.filter((c) => !c.parentId))

const isArticleOwner = computed(() => {
  if (!article.value || !authStore.user) return false
  // Article owner OR the group owner can edit/delete
  return article.value.authorId === authStore.user.id || group.value?.ownerId === authStore.user.id
})

const userReaction = computed(() => {
  if (!article.value || !authStore.user) return null
  const reactions = article.value.reactions || []
  const match = reactions.find((r) => r.userId === authStore.user.id)
  return match ? match.emoji : null
})

const formatDate = (iso) => {
  if (!iso) return 'Tanggal tidak valid'
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

const handleReaction = async (emoji) => {
  if (!authStore.user) return
  await groupsStore.reactToArticle(articleId.value, emoji)
}

const handleCommentReaction = async (commentId, emoji) => {
  if (!authStore.user) return
  await groupsStore.reactToComment(commentId, emoji, articleId.value)
}

const handleAddComment = async () => {
  if (!authStore.user || !newComment.value.trim()) return
  commenting.value = true
  try {
    await groupsStore.addComment(articleId.value, newComment.value)
    newComment.value = ''
  } finally {
    commenting.value = false
  }
}

const handleAddReply = async (parentId, text) => {
  if (!authStore.user || !text.trim()) return
  await groupsStore.addComment(articleId.value, text, parentId)
}

// Edit modal
const openEditModal = () => {
  showMenu.value = false
  editArticle.value = {
    title: article.value.Title || article.value.title,
    content: article.value.Content || article.value.content,
  }
  editImagePreviews.value = articleImageUrls.value ? [...articleImageUrls.value] : []
  editImages.value = []
  showEditModal.value = true
}

const closeEditModal = () => {
  showEditModal.value = false
  editArticle.value = { title: '', content: '' }
  editImagePreviews.value = []
  editImages.value = []
  if (editImageInput.value) editImageInput.value.value = ''
}

const handleEditImageSelect = (e) => {
  const files = Array.from(e.target.files)
  files.forEach((file) => {
    editImages.value.push(file)
    const reader = new FileReader()
    reader.onload = (ev) => {
      editImagePreviews.value.push(ev.target.result)
    }
    reader.readAsDataURL(file)
  })
}

const removeEditImage = (idx) => {
  // If removing an existing URL, editImages might be shorter than editImagePreviews initially
  if (idx < editImages.value.length) {
    // Determine real index offset logic or simply wipe both to prevent mismatching indices
    editImages.value.splice(idx, 1)
  }
  editImagePreviews.value.splice(idx, 1)
  if (editImageInput.value && editImages.value.length === 0) editImageInput.value.value = ''
}

const handleUpdateArticle = async () => {
  if (!editArticle.value.title || !editArticle.value.content) return
  updating.value = true
  try {
    const fd = new FormData()
    fd.append('title', editArticle.value.title)
    fd.append('content', editArticle.value.content)
    if (editImages.value.length > 0) {
      editImages.value.forEach((f) => fd.append('medias', f))
    }
    await groupsStore.updateArticle(articleId.value, fd)
    closeEditModal()
  } catch (e) {
    showAlert('Gagal memperbarui artikel.', 'Error')
  } finally {
    updating.value = false
  }
}

const handleDeleteArticle = () => {
  showMenu.value = false
  showDeleteModal.value = true
}

const confirmDeleteArticle = async () => {
  deleting.value = true
  try {
    await groupsStore.deleteArticle(articleId.value)
    showDeleteModal.value = false
    router.push(`/groups/${groupId.value}`)
  } catch (e) {
    showAlert('Gagal menghapus artikel.', 'Error')
  } finally {
    deleting.value = false
  }
}

onMounted(async () => {
  await Promise.all([
    groupsStore.fetchArticle(articleId.value),
    groupsStore.fetchGroupById(groupId.value),
    groupsStore.fetchJoinedGroups(),
  ])
  // Non-members can view article content, but comments are hidden (enforced below in template)
})
</script>
