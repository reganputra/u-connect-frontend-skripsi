<template>
  <div v-if="group" class="space-y-4">
    <!-- Group Header -->
    <BaseCard>
      <!-- Cover Image -->
      <div
        v-if="group.coverImage"
        class="h-48 bg-cover bg-center rounded-t-lg -m-6 mb-4"
        :style="{ backgroundImage: `url(${group.coverImage})` }"
      ></div>
      <div
        v-else
        class="h-48 bg-gradient-to-r from-blue-500 to-purple-500 rounded-t-lg -m-6 mb-4"
      ></div>

      <div class="flex items-start justify-between">
        <div class="flex-1">
          <h1 class="text-3xl font-bold text-gray-900 mb-2">{{ group.name }}</h1>
          <p class="text-gray-600 mb-4">{{ group.description }}</p>

          <!-- Stats -->
          <div class="flex items-center gap-6 text-sm text-gray-500 mb-4">
            <div class="flex items-center gap-2">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
                />
              </svg>
              <span>{{ group.memberIds.length }} members</span>
            </div>
            <div class="flex items-center gap-2">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
              <span>{{ group.articleCount }} articles</span>
            </div>
            <span class="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-700 rounded">
              {{ group.category }}
            </span>
          </div>

          <!-- Rules -->
          <div
            v-if="group.rules"
            class="bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-sm"
          >
            <p class="font-medium text-yellow-900 mb-1">Group Rules:</p>
            <p class="text-yellow-800">{{ group.rules }}</p>
          </div>
        </div>

        <!-- Actions -->
        <div class="flex gap-2">
          <!-- Join/Leave Button -->
          <BaseButton
            v-if="!isMember && !isCreator"
            variant="primary"
            @click="handleJoinGroup"
            :loading="joining"
          >
            Join Group
          </BaseButton>
          <BaseButton
            v-else-if="isMember && !isCreator"
            variant="secondary"
            @click="handleLeaveGroup"
            :loading="leaving"
          >
            Leave Group
          </BaseButton>

          <!-- Group Settings (Creator only) -->
          <BaseButton v-if="isCreator" variant="outline" @click="showSettingsModal = true">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
              />
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
              />
            </svg>
          </BaseButton>
        </div>
      </div>
    </BaseCard>

    <!-- Create Article (Members only) -->
    <BaseCard v-if="isMember || isCreator">
      <div
        class="flex items-center gap-3 cursor-pointer"
        @click="showCreateArticle = !showCreateArticle"
      >
        <div
          class="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center font-bold text-gray-500"
        >
          {{ authStore.user?.name?.charAt(0) }}
        </div>
        <div
          class="flex-1 px-4 py-2 bg-gray-100 rounded-full text-gray-500 hover:bg-gray-200 transition-colors"
        >
          Share an article with the group...
        </div>
      </div>

      <!-- Create Article Form -->
      <div v-if="showCreateArticle" class="mt-4 pt-4 border-t border-gray-200">
        <form @submit.prevent="handleCreateArticle" class="space-y-3">
          <input
            v-model="newArticle.title"
            type="text"
            class="input w-full"
            placeholder="Article title..."
            required
          />
          <textarea
            v-model="newArticle.content"
            class="input w-full"
            rows="4"
            placeholder="Write your article content..."
            required
          ></textarea>

          <!-- Image Upload -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Images (Optional)</label>
            <input
              ref="articleImageInput"
              type="file"
              accept="image/*"
              @change="handleArticleImageUpload"
              class="hidden"
            />
            <button
              type="button"
              @click="$refs.articleImageInput.click()"
              class="w-full flex items-center justify-center gap-2 px-4 py-2 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors"
            >
              <svg
                class="w-5 h-5 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
              <span class="text-sm text-gray-600">
                {{ newArticle.imageUrl ? 'Change image' : 'Upload image' }}
              </span>
            </button>

            <!-- Image Preview -->
            <div v-if="newArticle.imageUrl" class="mt-2 relative">
              <img
                :src="newArticle.imageUrl"
                alt="Article preview"
                class="w-full h-32 object-cover rounded-lg"
              />
              <button
                type="button"
                @click="removeArticleImage"
                class="absolute top-2 right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600"
              >
                ×
              </button>
            </div>
          </div>

          <div class="flex gap-2 justify-end">
            <BaseButton variant="secondary" @click="cancelCreateArticle">Cancel</BaseButton>
            <BaseButton variant="primary" type="submit" :loading="publishing">
              {{ isEditMode ? 'Update Article' : 'Publish Article' }}
            </BaseButton>
          </div>
        </form>
      </div>
    </BaseCard>

    <!-- Articles List -->
    <div v-if="articles.length > 0" class="space-y-4">
      <div
        v-for="article in articles"
        :key="article.id"
        class="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow cursor-pointer"
        @click="$router.push(`/groups/${group.id}/article/${article.id}`)"
      >
        <!-- Pinned Badge -->
        <div
          v-if="article.isPinned"
          class="inline-flex items-center gap-1 px-2 py-1 bg-yellow-100 text-yellow-700 text-xs font-medium rounded mb-2"
        >
          <svg class="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
            <path
              d="M10 2a1 1 0 011 1v1.323l3.954 1.582 1.599-.8a1 1 0 01.894 1.79l-1.233.616 1.738 5.42a1 1 0 01-.285 1.05A3.989 3.989 0 0115 15a3.989 3.989 0 01-2.667-1.019 1 1 0 01-.285-1.05l1.738-5.42-1.233-.617a1 1 0 01.894-1.788l1.599.799L11 4.323V3a1 1 0 011-1zm-5 8.274l-.818 2.552c-.25.78.409 1.565 1.225 1.462L10 13.863l4.593.425c.816.103 1.475-.682 1.225-1.462L15 10.274v-1.548l-4.595-1.838a1 1 0 00-.81 0L5 8.726v1.548z"
            />
          </svg>
          Pinned
        </div>

        <!-- Article Header -->
        <div class="flex items-start justify-between mb-3">
          <div class="flex items-center gap-3">
            <div
              class="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center font-bold text-gray-500"
            >
              {{ getAuthorName(article.authorId)?.charAt(0) }}
            </div>
            <div>
              <p class="font-medium text-gray-900">{{ getAuthorName(article.authorId) }}</p>
              <p class="text-xs text-gray-500">{{ formatDate(article.createdAt) }}</p>
            </div>
          </div>
        </div>

        <!-- Article Content -->
        <h2 class="text-xl font-semibold text-gray-900 mb-2">{{ article.title }}</h2>
        <p class="text-gray-700 mb-3 line-clamp-3">{{ article.content }}</p>

        <!-- Article Image -->
        <div v-if="article.images && article.images.length > 0" class="mb-3">
          <img
            :src="article.images[0]"
            alt="Article image"
            class="w-full h-64 object-cover rounded-lg"
          />
        </div>

        <!-- Reactions and Comments -->
        <div class="flex items-center gap-4 text-sm text-gray-500">
          <div v-if="Object.keys(article.reactions).length > 0" class="flex items-center gap-2">
            <div class="flex -space-x-1">
              <span v-for="(count, emoji) in article.reactions" :key="emoji" class="text-lg">
                {{ emoji }}
              </span>
            </div>
            <span>{{ getTotalReactions(article.reactions) }}</span>
          </div>
          <div class="flex items-center gap-1">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
              />
            </svg>
            <span>{{ article.commentCount }} comments</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <BaseCard v-else>
      <EmptyState
        title="No articles yet"
        :message="
          isMember || isCreator
            ? 'Be the first to publish an article!'
            : 'Join the group to see articles'
        "
      />
    </BaseCard>

    <!-- Group Settings Modal (Creator only) -->
    <BaseModal v-model="showSettingsModal" title="Group Settings" size="lg">
      <div class="space-y-6">
        <!-- Edit Group -->
        <div>
          <h3 class="font-semibold text-gray-900 mb-3">Edit Group Details</h3>
          <div class="space-y-3">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Group Name</label>
              <input
                v-model="editGroup.name"
                type="text"
                class="input w-full"
                placeholder="Group name"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea
                v-model="editGroup.description"
                class="input w-full"
                rows="3"
                placeholder="Description"
              ></textarea>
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
              <input
                ref="editCoverImageInput"
                type="file"
                accept="image/*"
                @change="handleEditCoverImageUpload"
                class="hidden"
              />
              <button
                type="button"
                @click="$refs.editCoverImageInput.click()"
                class="w-full flex items-center justify-center gap-2 px-4 py-3 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors"
              >
                <svg
                  class="w-6 h-6 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
                <span class="text-sm text-gray-600">
                  {{ editGroup.coverImage ? 'Change cover image' : 'Upload cover image' }}
                </span>
              </button>

              <!-- Image Preview -->
              <div v-if="editGroup.coverImage" class="mt-2 relative">
                <img
                  :src="editGroup.coverImage"
                  alt="Cover preview"
                  class="w-full h-32 object-cover rounded-lg"
                />
                <button
                  type="button"
                  @click="removeEditCoverImage"
                  class="absolute top-2 right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600"
                >
                  ×
                </button>
              </div>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Group Rules</label>
              <textarea
                v-model="editGroup.rules"
                class="input w-full"
                rows="2"
                placeholder="Group rules"
              ></textarea>
            </div>
          </div>
          <BaseButton variant="primary" @click="handleUpdateGroup" class="mt-3">
            Save Changes
          </BaseButton>
        </div>

        <!-- Members List -->
        <div>
          <h3 class="font-semibold text-gray-900 mb-3">Members ({{ group.memberIds.length }})</h3>
          <div class="space-y-2 max-h-60 overflow-y-auto">
            <div
              v-for="memberId in group.memberIds"
              :key="memberId"
              class="flex items-center justify-between p-2 hover:bg-gray-50 rounded"
            >
              <div class="flex items-center gap-2">
                <div
                  class="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center font-bold text-gray-500 text-sm"
                >
                  {{ getAuthorName(memberId)?.charAt(0) }}
                </div>
                <span class="text-sm">{{ getAuthorName(memberId) }}</span>
                <span
                  v-if="memberId === group.creatorId"
                  class="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs rounded"
                  >Creator</span
                >
              </div>
              <BaseButton
                v-if="memberId !== group.creatorId"
                variant="danger"
                size="sm"
                @click="handleRemoveMember(memberId)"
              >
                Remove
              </BaseButton>
            </div>
          </div>
        </div>

        <!-- Delete Group -->
        <div class="border-t border-gray-200 pt-4">
          <h3 class="font-semibold text-red-600 mb-2">Danger Zone</h3>
          <p class="text-sm text-gray-600 mb-3">
            Once you delete a group, there is no going back. All articles and data will be
            permanently removed.
          </p>
          <BaseButton
            variant="danger"
            @click="handleDeleteGroup"
            class="hover:bg-red-700 hover:shadow-lg hover:scale-105 transition-all duration-200"
          >
            Delete Group
          </BaseButton>
        </div>
      </div>
    </BaseModal>
  </div>

  <!-- Loading State -->
  <div v-else class="flex items-center justify-center h-64">
    <div class="text-gray-500">Loading group...</div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useDiscussionGroupsStore } from '@/stores/discussionGroups'
import { useAuthStore } from '@/stores/auth'
import { useUserStore } from '@/stores/user'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import EmptyState from '@/components/ui/EmptyState.vue'

const route = useRoute()
const router = useRouter()
const groupsStore = useDiscussionGroupsStore()
const authStore = useAuthStore()
const userStore = useUserStore()

const group = ref(null)
const joining = ref(false)
const leaving = ref(false)
const publishing = ref(false)
const showCreateArticle = ref(false)
const showSettingsModal = ref(false)
const editCoverImageInput = ref(null)
const articleImageInput = ref(null)

const newArticle = ref({
  title: '',
  content: '',
  imageUrl: '',
})

const editingArticleId = ref(null)
const isEditMode = computed(() => editingArticleId.value !== null)

const editGroup = ref({
  name: '',
  description: '',
  category: '',
  coverImage: '',
  rules: '',
})

const isMember = computed(() => {
  if (!group.value || !authStore.user) return false
  return groupsStore.isMember(group.value.id, authStore.user.id)
})

const isCreator = computed(() => {
  if (!group.value || !authStore.user) return false
  return groupsStore.isCreator(group.value.id, authStore.user.id)
})

const articles = computed(() => {
  if (!group.value) return []
  // Only show articles if user is a member
  if (!isMember.value && !isCreator.value) return []
  return groupsStore.getArticlesByGroup(group.value.id)
})

const getAuthorName = (userId) => {
  const user = userStore.getUserById(userId)
  return user?.name || 'Unknown User'
}

const formatDate = (isoString) => {
  const date = new Date(isoString)
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

const getTotalReactions = (reactions) => {
  return Object.values(reactions).reduce((sum, count) => sum + count, 0)
}

const handleJoinGroup = async () => {
  if (!authStore.user) return
  joining.value = true
  await new Promise((r) => setTimeout(r, 500))
  groupsStore.joinGroup(group.value.id, authStore.user.id)
  joining.value = false
}

const handleLeaveGroup = async () => {
  if (!authStore.user) return
  if (!confirm('Are you sure you want to leave this group?')) return

  leaving.value = true
  await new Promise((r) => setTimeout(r, 500))
  const success = groupsStore.leaveGroup(group.value.id, authStore.user.id)
  leaving.value = false

  if (success) {
    router.push('/groups')
  }
}

const handleArticleImageUpload = (event) => {
  const file = event.target.files[0]
  if (file) {
    const reader = new FileReader()
    reader.onload = (e) => {
      newArticle.value.imageUrl = e.target.result
    }
    reader.readAsDataURL(file)
  }
}

const removeArticleImage = () => {
  newArticle.value.imageUrl = ''
  if (articleImageInput.value) {
    articleImageInput.value.value = ''
  }
}

const cancelCreateArticle = () => {
  showCreateArticle.value = false
  editingArticleId.value = null
  newArticle.value = { title: '', content: '', imageUrl: '' }
  if (articleImageInput.value) {
    articleImageInput.value.value = ''
  }
}

const handleCreateArticle = async () => {
  if (!authStore.user) return
  if (!newArticle.value.title || !newArticle.value.content) return

  publishing.value = true
  await new Promise((r) => setTimeout(r, 500))

  const images = newArticle.value.imageUrl ? [newArticle.value.imageUrl] : []

  if (isEditMode.value) {
    // Update existing article
    groupsStore.updateArticle(editingArticleId.value, authStore.user.id, {
      title: newArticle.value.title,
      content: newArticle.value.content,
      images,
    })
  } else {
    // Create new article
    groupsStore.createArticle(
      group.value.id,
      newArticle.value.title,
      newArticle.value.content,
      authStore.user.id,
      images,
    )
  }

  publishing.value = false
  showCreateArticle.value = false
  editingArticleId.value = null
  newArticle.value = { title: '', content: '', imageUrl: '' }
  if (articleImageInput.value) {
    articleImageInput.value.value = ''
  }

  // Refresh group data
  group.value = groupsStore.getGroupById(group.value.id)
}

const handleEditCoverImageUpload = (event) => {
  const file = event.target.files[0]
  if (file) {
    const reader = new FileReader()
    reader.onload = (e) => {
      editGroup.value.coverImage = e.target.result
    }
    reader.readAsDataURL(file)
  }
}

const removeEditCoverImage = () => {
  editGroup.value.coverImage = ''
  if (editCoverImageInput.value) {
    editCoverImageInput.value.value = ''
  }
}

const handleUpdateGroup = () => {
  if (!isCreator.value) return
  groupsStore.updateGroup(group.value.id, {
    name: editGroup.value.name,
    description: editGroup.value.description,
    category: editGroup.value.category,
    coverImage: editGroup.value.coverImage,
    rules: editGroup.value.rules,
  })
  group.value = groupsStore.getGroupById(group.value.id)
  showSettingsModal.value = false
}

const handleRemoveMember = (memberId) => {
  if (!isCreator.value) return
  if (!confirm('Remove this member from the group?')) return
  groupsStore.removeMember(group.value.id, authStore.user.id, memberId)
  group.value = groupsStore.getGroupById(group.value.id)
}

const handleDeleteGroup = () => {
  if (!isCreator.value) return
  if (!confirm('Are you sure you want to delete this group? This action cannot be undone.')) return

  const success = groupsStore.deleteGroup(group.value.id, authStore.user.id)
  if (success) {
    router.push('/groups')
  }
}

onMounted(() => {
  const groupId = parseInt(route.params.groupId)
  group.value = groupsStore.getGroupById(groupId)

  if (group.value) {
    editGroup.value = {
      name: group.value.name,
      description: group.value.description,
      category: group.value.category,
      coverImage: group.value.coverImage || '',
      rules: group.value.rules || '',
    }
  }

  // Check for edit article query parameter
  if (route.query.editArticle) {
    const articleId = parseInt(route.query.editArticle)
    const article = groupsStore.getArticleById(articleId)

    if (article && article.authorId === authStore.user?.id) {
      editingArticleId.value = articleId
      newArticle.value = {
        title: article.title,
        content: article.content,
        imageUrl: article.images?.[0] || '',
      }
      showCreateArticle.value = true

      // Clear the query parameter
      router.replace({ query: {} })
    }
  }
})

// Watch for settings modal opening to refresh edit form
watch(showSettingsModal, (newVal) => {
  if (newVal && group.value) {
    editGroup.value = {
      name: group.value.name,
      description: group.value.description,
      category: group.value.category,
      coverImage: group.value.coverImage || '',
      rules: group.value.rules || '',
    }
  }
})
</script>
