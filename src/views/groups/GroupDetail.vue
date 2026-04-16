<template>
  <div v-if="group" class="space-y-4">
    <!-- Group Header -->
    <BaseCard>
      <!-- Cover Image -->
      <div
        v-if="group.BannerURL"
        class="h-48 bg-cover bg-center rounded-t-lg -m-6 mb-4"
        :style="{ backgroundImage: `url(${group.BannerURL})` }"
      ></div>
      <div v-else class="h-48 bg-gradient-to-r from-blue-500 to-purple-500 rounded-t-lg -m-6 mb-4"></div>

      <div class="flex items-start justify-between">
        <div class="flex-1">
          <h1 class="text-3xl font-bold text-gray-900 mb-2">{{ group.Title }}</h1>
          <p class="text-gray-600 mb-4">{{ group.Description }}</p>

          <!-- Stats -->
          <div class="flex items-center gap-6 text-sm text-gray-500 mb-4">
            <div class="flex items-center gap-2">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
              <span>{{ group.member_count ?? group.MemberCount ?? members.length }} members</span>
            </div>
            <div class="flex items-center gap-2">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <span>{{ group.article_count ?? group.ArticleCount ?? articles.length }} articles</span>
            </div>
            <span class="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-700 rounded">{{ group.Category }}</span>
          </div>

          <!-- Rules -->
          <div v-if="group.Rules" class="bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-sm">
            <p class="font-medium text-yellow-900 mb-1">Group Rules:</p>
            <p class="text-yellow-800">{{ group.Rules }}</p>
          </div>
        </div>

        <!-- Actions -->
        <div class="flex gap-2 ml-4">
          <BaseButton v-if="!isMember && !isCreator" variant="primary" @click="handleJoinGroup" :loading="joining">
            Join Group
          </BaseButton>
          <BaseButton v-else-if="isMember && !isCreator" variant="secondary" @click="handleLeaveGroup" :loading="leaving">
            Leave Group
          </BaseButton>
          <BaseButton v-if="isCreator" variant="outline" @click="showSettingsModal = true">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </BaseButton>
        </div>
      </div>
    </BaseCard>

    <!-- Create Article (Members only) -->
    <BaseCard v-if="isMember || isCreator">
      <div class="flex items-center gap-3 cursor-pointer" @click="showCreateArticle = !showCreateArticle">
        <div class="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center font-bold text-gray-500">
          {{ authStore.user?.name?.charAt(0) }}
        </div>
        <div class="flex-1 px-4 py-2 bg-gray-100 rounded-full text-gray-500 hover:bg-gray-200 transition-colors">
          Share an article with the group...
        </div>
      </div>

      <!-- Article Form -->
      <div v-if="showCreateArticle" class="mt-4 pt-4 border-t border-gray-200">
        <form @submit.prevent="handleCreateArticle" class="space-y-3">
          <input v-model="newArticle.title" type="text" class="input w-full" placeholder="Article title..." required />
          <textarea v-model="newArticle.content" class="input w-full" rows="4" placeholder="Write your article content..." required></textarea>

          <!-- Image Upload -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Images (Optional)</label>
            <input ref="articleImageInput" type="file" accept="image/*" multiple @change="handleArticleImageSelect" class="hidden" />
            <button
              type="button"
              @click="articleImageInput.click()"
              class="w-full flex items-center justify-center gap-2 px-4 py-2 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors"
            >
              <svg class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span class="text-sm text-gray-600">Upload images</span>
            </button>
            <div v-if="articleImagePreviews.length > 0" class="mt-2 grid grid-cols-2 md:grid-cols-3 gap-2">
              <div v-for="(preview, idx) in articleImagePreviews" :key="idx" class="relative">
                <img :src="preview" alt="Preview" class="w-full h-24 object-cover rounded-lg" />
                <button type="button" @click="removeArticleImage(idx)" class="absolute top-1 right-1 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 text-xs">×</button>
              </div>
            </div>
          </div>

          <div class="flex gap-2 justify-end">
            <BaseButton variant="secondary" @click="cancelCreateArticle">Cancel</BaseButton>
            <BaseButton variant="primary" type="submit" :loading="publishing">Publish Article</BaseButton>
          </div>
        </form>
      </div>
    </BaseCard>

    <!-- Articles List -->
    <div v-if="articles.length > 0" class="space-y-4">
      <div
        v-for="article in articles"
        :key="article.ID"
        class="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow cursor-pointer"
        @click="$router.push(`/groups/${group.ID}/article/${article.ID}`)"
      >
        <!-- Article Header -->
        <div class="flex items-center gap-3 mb-3">
          <div class="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center font-bold text-gray-500">
            {{ (article.User?.Name || article.User?.name || '?').charAt(0) }}
          </div>
          <div>
            <p class="font-medium text-gray-900">{{ article.User?.Name || article.User?.name || 'Unknown' }}</p>
            <p class="text-xs text-gray-500">{{ formatDate(article.CreatedAt) }}</p>
          </div>
        </div>

        <h2 class="text-xl font-semibold text-gray-900 mb-2">{{ article.Title }}</h2>
        <p class="text-gray-700 mb-3 line-clamp-3">{{ article.Content }}</p>

        <!-- Article Images -->
        <ImageCarousel
          v-if="(article.media_urls || article.MediaURLs || article.MediaUrls || article.ImageURLs || article.imageUrls)?.length > 0"
          :images="article.media_urls || article.MediaURLs || article.MediaUrls || article.ImageURLs || article.imageUrls || []"
          aspect-ratio="16/9"
          class="mb-3"
        />

        <!-- Reactions & Comments -->
        <div class="flex items-center gap-4 text-sm text-gray-500">
          <div class="flex items-center gap-1">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
            <span>{{ article.CommentCount ?? article.comment_count ?? article.Comments?.length ?? article.comments?.length ?? 0 }} comments</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Empty -->
    <BaseCard v-else>
      <EmptyState
        title="No articles yet"
        :message="isMember || isCreator ? 'Be the first to publish an article!' : 'Join the group to post articles'"
      />
    </BaseCard>

    <!-- Settings Modal (Creator only) -->
    <BaseModal v-model="showSettingsModal" title="Group Settings" size="lg">
      <div class="space-y-6">
        <!-- Edit Group -->
        <div>
          <h3 class="font-semibold text-gray-900 mb-3">Edit Group Details</h3>
          <div class="space-y-3">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Group Name</label>
              <input v-model="editGroup.title" type="text" class="input w-full" placeholder="Group name" />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea v-model="editGroup.description" class="input w-full" rows="3"></textarea>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Category</label>
              <select v-model="editGroup.category" class="input w-full">
                <option value="Career">Career</option>
                <option value="Technology">Technology</option>
                <option value="Education">Education</option>
                <option value="General">General</option>
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Cover Image</label>
              <input ref="editCoverInput" type="file" accept="image/*" @change="handleEditCoverSelect" class="hidden" />
              <button type="button" @click="editCoverInput.click()" class="w-full flex items-center justify-center gap-2 px-4 py-3 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors">
                <svg class="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <span class="text-sm text-gray-600">{{ editCoverPreview ? 'Change cover' : 'Upload cover' }}</span>
              </button>
              <div v-if="editCoverPreview" class="mt-2 relative">
                <img :src="editCoverPreview" alt="Cover" class="w-full h-32 object-cover rounded-lg" />
                <button type="button" @click="removeEditCover" class="absolute top-2 right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center">×</button>
              </div>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Group Rules</label>
              <textarea v-model="editGroup.rules" class="input w-full" rows="2"></textarea>
            </div>
          </div>
          <BaseButton variant="primary" @click="handleUpdateGroup" :loading="updatingGroup" class="mt-3">Save Changes</BaseButton>
        </div>

        <!-- Members List -->
        <div>
          <h3 class="font-semibold text-gray-900 mb-3">Members ({{ members.length }})</h3>
          <div class="space-y-2 max-h-60 overflow-y-auto">
            <div
              v-for="member in members"
              :key="member.UserID || member.User?.ID || member.ID"
              class="flex items-center justify-between p-2 hover:bg-gray-50 rounded"
            >
              <div class="flex items-center gap-2">
                <div class="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center font-bold text-gray-500 text-sm">
                  {{ (member.Name || member.User?.Name || '?').charAt(0) }}
                </div>
                <span class="text-sm">{{ member.Name || member.User?.Name || 'Unknown' }}</span>
                <span v-if="(member.UserID || member.User?.ID || member.ID) === group.OwnerID" class="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs rounded">Creator</span>
              </div>
              <BaseButton
                v-if="(member.UserID || member.User?.ID || member.ID) !== group.OwnerID"
                variant="danger"
                size="sm"
                @click="handleKickMember(member.UserID || member.User?.ID || member.ID)"
              >
                Remove
              </BaseButton>
            </div>
          </div>
        </div>

        <!-- Danger Zone -->
        <div class="border-t border-gray-200 pt-4">
          <h3 class="font-semibold text-red-600 mb-2">Danger Zone</h3>
          <p class="text-sm text-gray-600 mb-3">Once you delete a group, there is no going back. All articles and data will be permanently removed.</p>
          <BaseButton variant="danger" @click="handleDeleteGroup">Delete Group</BaseButton>
        </div>
      </div>
    </BaseModal>
  </div>

  <!-- Loading -->
  <div v-else class="flex items-center justify-center h-64">
    <div class="text-gray-500">Loading group...</div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useDiscussionGroupsStore } from '@/stores/discussionGroups'
import { useAuthStore } from '@/stores/auth'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import ImageCarousel from '@/components/ui/ImageCarousel.vue'
import EmptyState from '@/components/ui/EmptyState.vue'

const route = useRoute()
const router = useRouter()
const groupsStore = useDiscussionGroupsStore()
const authStore = useAuthStore()

const joining = ref(false)
const leaving = ref(false)
const publishing = ref(false)
const updatingGroup = ref(false)
const showCreateArticle = ref(false)
const showSettingsModal = ref(false)

// File refs
const articleImageInput = ref(null)
const articleImages = ref([])
const articleImagePreviews = ref([])
const editCoverInput = ref(null)
const editCoverFile = ref(null)
const editCoverPreview = ref('')

const newArticle = ref({ title: '', content: '' })
const editGroup = ref({ title: '', description: '', category: '', rules: '' })

// Computed from store
const group = computed(() => groupsStore.activeGroup)
const groupId = computed(() => parseInt(route.params.groupId))
const members = computed(() => groupsStore.membersMap[groupId.value] || [])
const isMember = computed(() => groupsStore.isMember(groupId.value))
const isCreator = computed(() => group.value?.OwnerID === authStore.user?.id)

// Articles — use dedicated ref (populated from embed OR optimistically on create)
const articles = computed(() => groupsStore.activeGroupArticles)

const formatDate = (iso) => {
  const d = new Date(iso)
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

const handleJoinGroup = async () => {
  if (!authStore.user) return
  joining.value = true
  try { await groupsStore.joinGroup(groupId.value) } finally { joining.value = false }
}

const handleLeaveGroup = async () => {
  if (!authStore.user) return
  if (!confirm('Are you sure you want to leave this group?')) return
  leaving.value = true
  try {
    await groupsStore.leaveGroup(groupId.value)
    router.push('/groups')
  } finally { leaving.value = false }
}

// Article image handling
const handleArticleImageSelect = (e) => {
  const files = Array.from(e.target.files)
  files.forEach(file => {
    articleImages.value.push(file)
    const reader = new FileReader()
    reader.onload = (ev) => { articleImagePreviews.value.push(ev.target.result) }
    reader.readAsDataURL(file)
  })
}

const removeArticleImage = (idx) => {
  articleImages.value.splice(idx, 1)
  articleImagePreviews.value.splice(idx, 1)
  if (articleImageInput.value && articleImages.value.length === 0) articleImageInput.value.value = ''
}

const cancelCreateArticle = () => {
  showCreateArticle.value = false
  newArticle.value = { title: '', content: '' }
  articleImages.value = []
  articleImagePreviews.value = []
  if (articleImageInput.value) articleImageInput.value.value = ''
}

const handleCreateArticle = async () => {
  if (!authStore.user || !newArticle.value.title || !newArticle.value.content) return
  publishing.value = true
  try {
    const fd = new FormData()
    fd.append('title', newArticle.value.title)
    fd.append('content', newArticle.value.content)
    if (articleImages.value.length > 0) {
      articleImages.value.forEach(f => fd.append('medias', f))
    }
    await groupsStore.createArticle(groupId.value, fd)
    showCreateArticle.value = false
    newArticle.value = { title: '', content: '' }
    articleImages.value = []
    articleImagePreviews.value = []
    if (articleImageInput.value) articleImageInput.value.value = ''
  } catch (e) {
    alert('Failed to publish article.')
  } finally {
    publishing.value = false
  }
}

// Edit cover image
const handleEditCoverSelect = (e) => {
  const file = e.target.files[0]
  if (!file) return
  editCoverFile.value = file
  const reader = new FileReader()
  reader.onload = (ev) => { editCoverPreview.value = ev.target.result }
  reader.readAsDataURL(file)
}

const removeEditCover = () => {
  editCoverFile.value = null
  editCoverPreview.value = ''
  if (editCoverInput.value) editCoverInput.value.value = ''
}

const handleUpdateGroup = async () => {
  if (!isCreator.value) return
  updatingGroup.value = true
  try {
    const fd = new FormData()
    if (editGroup.value.title) fd.append('title', editGroup.value.title)
    if (editGroup.value.description) fd.append('description', editGroup.value.description)
    if (editGroup.value.category) fd.append('category', editGroup.value.category)
    if (editGroup.value.rules) fd.append('rules', editGroup.value.rules)
    if (editCoverFile.value) fd.append('banner', editCoverFile.value)
    await groupsStore.updateGroup(groupId.value, fd)
    showSettingsModal.value = false
  } catch (e) {
    alert('Failed to update group.')
  } finally {
    updatingGroup.value = false
  }
}

const handleKickMember = async (userId) => {
  if (!isCreator.value) return
  if (!confirm('Remove this member from the group?')) return
  await groupsStore.kickMember(groupId.value, userId)
}

const handleDeleteGroup = async () => {
  if (!isCreator.value) return
  if (!confirm('Are you sure you want to delete this group? This cannot be undone.')) return
  await groupsStore.deleteGroup(groupId.value)
  router.push('/groups')
}

// Sync edit form when settings modal opens
watch(showSettingsModal, (open) => {
  if (open && group.value) {
    editGroup.value = {
      title: group.value.Title || '',
      description: group.value.Description || '',
      category: group.value.Category || '',
      rules: group.value.Rules || '',
    }
    editCoverPreview.value = group.value.BannerURL || ''
    editCoverFile.value = null
  }
})

onMounted(async () => {
  const id = parseInt(route.params.groupId)
  // Clear stale articles from previous group immediately
  groupsStore.activeGroupArticles = []
  await Promise.all([
    groupsStore.fetchGroupById(id),
    groupsStore.fetchJoinedGroups(),
    groupsStore.fetchMembers(id),
  ])
})
</script>
