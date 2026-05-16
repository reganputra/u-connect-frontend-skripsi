<template>
  <div class="max-w-4xl mx-auto space-y-6">
    <!-- Header -->
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-gray-900">Followers</h1>
        <p class="text-gray-600 mt-1">People following {{ userName }}</p>
      </div>
      <router-link :to="`/profile/${userId}`" class="text-blue-600 hover:text-blue-700">
        ← Back to Profile
      </router-link>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="text-center py-12">
      <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      <p class="text-gray-500 mt-2">Loading followers...</p>
    </div>

    <!-- Empty State -->
    <BaseCard v-else-if="!followers.length" class="text-center py-12">
      <svg
        class="w-16 h-16 text-gray-400 mx-auto mb-4"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
        />
      </svg>
      <h3 class="text-lg font-medium text-gray-900 mb-2">No followers yet</h3>
      <p class="text-gray-500">{{ userName }} doesn't have any followers yet.</p>
    </BaseCard>

    <!-- Followers List -->
    <div v-else class="space-y-4">
      <BaseCard
        v-for="follower in followers"
        :key="follower.ID || follower.id"
        class="hover:shadow-md transition-shadow"
      >
        <div
          class="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 sm:p-6 gap-4"
        >
          <div class="flex items-center gap-3 sm:gap-4 w-full sm:w-auto">
            <!-- Profile Image -->
            <img
              v-if="follower.picture_url || follower.ProfilePicture"
              :src="follower.picture_url || follower.ProfilePicture"
              :alt="follower.Name || follower.name"
              class="w-10 h-10 sm:w-12 sm:h-12 rounded-full object-cover border-2 border-gray-200 shrink-0"
            />
            <div
              v-else
              class="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold shrink-0"
            >
              {{ (follower.Name || follower.name || '?').charAt(0).toUpperCase() }}
            </div>

            <!-- User Info -->
            <div class="flex-1 min-w-0">
              <h3 class="font-semibold text-gray-900">{{ follower.Name || follower.name }}</h3>
              <p class="text-sm text-gray-600">{{ follower.Email || follower.email }}</p>
              <div class="flex flex-wrap items-center gap-2 mt-1">
                <span
                  class="badge badge-sm"
                  :class="getRoleBadgeClass(follower.Role || follower.role)"
                >
                  {{ follower.Role || follower.role }}
                </span>
                <span
                  v-if="follower.Profile?.Position || follower.Profile?.position"
                  class="text-xs text-gray-500"
                >
                  {{ follower.Profile?.Position || follower.Profile?.position }}
                </span>
                <span
                  v-if="follower.Profile?.CompanyName || follower.Profile?.company_name"
                  class="text-xs text-gray-500"
                >
                  at {{ follower.Profile?.CompanyName || follower.Profile?.company_name }}
                </span>
              </div>
            </div>
          </div>

          <!-- Actions -->
          <div class="flex items-center gap-3 w-full sm:w-auto justify-start sm:justify-end">
            <router-link
              :to="`/profile/${follower.ID || follower.id}`"
              class="text-blue-600 hover:text-blue-700 text-sm font-medium"
            >
              View Profile
            </router-link>
            <BaseButton
              v-if="showFollowButton(follower)"
              size="sm"
              :variant="isFollowingUser(follower.ID || follower.id) ? 'secondary' : 'primary'"
              :loading="followLoading === (follower.ID || follower.id)"
              @click="handleFollowClick(follower)"
            >
              {{ isFollowingUser(follower.ID || follower.id) ? 'Following' : 'Follow' }}
            </BaseButton>
          </div>
        </div>
      </BaseCard>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useUserStore } from '@/stores/user'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'

const route = useRoute()
const authStore = useAuthStore()
const userStore = useUserStore()

const loading = ref(true)
const followers = ref([])
const followLoading = ref(null)
const userProfile = ref(null)

const userId = computed(() => parseInt(route.params.userId))
const userName = computed(() => userProfile.value?.name || 'User')

const showFollowButton = (user) => {
  return (
    authStore.user?.id !== (user.ID || user.id) &&
    (user.Role || user.role) !== 'partner' &&
    (authStore.user?.role === 'student' || authStore.user?.role === 'alumni')
  )
}

const isFollowingUser = (targetId) => {
  return userStore.isFollowingUser(targetId, authStore.user?.id)
}

const getRoleBadgeClass = (role) => {
  switch (role) {
    case 'admin':
      return 'badge-danger'
    case 'alumni':
      return 'badge-primary'
    case 'partner':
      return 'badge-warning'
    case 'student':
      return 'badge-secondary'
    default:
      return 'badge-secondary'
  }
}

const handleFollowClick = async (user) => {
  const targetId = user.ID || user.id
  followLoading.value = targetId

  try {
    if (isFollowingUser(targetId)) {
      await userStore.unfollowUser(targetId)
    } else {
      await userStore.followUser(targetId)
    }
  } catch (error) {
    console.error('Follow action failed:', error)
  } finally {
    followLoading.value = null
  }
}

onMounted(async () => {
  try {
    // Fetch user profile, target user's followers, and current user's following in parallel
    const promises = [userStore.getUserById(userId.value), userStore.fetchFollowers(userId.value)]

    // Only load current user's following if it's a different user and current user is logged in
    if (userId.value !== authStore.user?.id && authStore.user?.id) {
      promises.push(userStore.fetchFollowing(authStore.user.id))
    }

    const [profileData, followersData] = await Promise.all(promises)

    userProfile.value = profileData
    followers.value = followersData || []
  } catch (error) {
    console.error('Failed to load followers:', error)
  } finally {
    loading.value = false
  }
})
</script>
