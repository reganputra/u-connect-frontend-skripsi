<template>
  <div class="max-w-4xl mx-auto space-y-6">
    <!-- Header -->
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-gray-900">Following</h1>
        <p class="text-gray-600 mt-1">People {{ userName }} is following</p>
      </div>
      <router-link :to="`/profile/${userId}`" class="text-blue-600 hover:text-blue-700">
        ← Back to Profile
      </router-link>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="text-center py-12">
      <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      <p class="text-gray-500 mt-2">Loading following...</p>
    </div>

    <!-- Empty State -->
    <BaseCard v-else-if="!following.length" class="text-center py-12">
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
          d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
        />
      </svg>
      <h3 class="text-lg font-medium text-gray-900 mb-2">Not following anyone yet</h3>
      <p class="text-gray-500">{{ userName }} hasn't followed anyone yet.</p>
    </BaseCard>

    <!-- Following List -->
    <div v-else class="space-y-4">
      <BaseCard
        v-for="user in following"
        :key="user.ID || user.id"
        class="hover:shadow-md transition-shadow"
      >
        <div
          class="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 sm:p-6 gap-4"
        >
          <div class="flex items-center gap-3 sm:gap-4 w-full sm:w-auto">
            <!-- Profile Image -->
            <img
              v-if="user.picture_url || user.ProfilePicture"
              :src="user.picture_url || user.ProfilePicture"
              :alt="user.Name || user.name"
              class="w-10 h-10 sm:w-12 sm:h-12 rounded-full object-cover border-2 border-gray-200 shrink-0"
            />
            <div
              v-else
              class="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold shrink-0"
            >
              {{ (user.Name || user.name || '?').charAt(0).toUpperCase() }}
            </div>

            <!-- User Info -->
            <div class="flex-1 min-w-0">
              <h3 class="font-semibold text-gray-900">{{ user.Name || user.name }}</h3>
              <p class="text-sm text-gray-600">{{ user.Email || user.email }}</p>
              <div class="flex flex-wrap items-center gap-2 mt-1">
                <span class="badge badge-sm" :class="getRoleBadgeClass(user.Role || user.role)">
                  {{ user.Role || user.role }}
                </span>
                <span
                  v-if="user.Profile?.Position || user.Profile?.position"
                  class="text-xs text-gray-500"
                >
                  {{ user.Profile?.Position || user.Profile?.position }}
                </span>
                <span
                  v-if="user.Profile?.CompanyName || user.Profile?.company_name"
                  class="text-xs text-gray-500"
                >
                  at {{ user.Profile?.CompanyName || user.Profile?.company_name }}
                </span>
              </div>
            </div>
          </div>

          <!-- Actions -->
          <div class="flex items-center gap-3 w-full sm:w-auto justify-start sm:justify-end">
            <router-link
              :to="`/profile/${user.ID || user.id}`"
              class="text-blue-600 hover:text-blue-700 text-sm font-medium"
            >
              View Profile
            </router-link>
            <BaseButton
              v-if="showFollowButton(user)"
              size="sm"
              :variant="isFollowingUser(user.ID || user.id) ? 'secondary' : 'primary'"
              :loading="followLoading === (user.ID || user.id)"
              @click="handleFollowClick(user)"
            >
              {{ isFollowingUser(user.ID || user.id) ? 'Following' : 'Follow' }}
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
const following = ref([])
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
    // Fetch user profile, target user's following, and current user's following in parallel
    const promises = [userStore.getUserById(userId.value), userStore.fetchFollowing(userId.value)]

    // Only load current user's following if it's a different user and current user is logged in
    if (userId.value !== authStore.user?.id && authStore.user?.id) {
      promises.push(userStore.fetchFollowing(authStore.user.id))
    }

    const [profileData, followingData] = await Promise.all(promises)

    userProfile.value = profileData
    following.value = followingData || []
  } catch (error) {
    console.error('Failed to load following:', error)
  } finally {
    loading.value = false
  }
})
</script>
