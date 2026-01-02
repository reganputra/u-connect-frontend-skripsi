<template>
  <div class="max-w-4xl mx-auto space-y-6">
    <!-- Loading State -->
    <div v-if="loading" class="text-center py-12">
      <p class="text-gray-500">Loading profile...</p>
    </div>

    <!-- User Not Found -->
    <div v-else-if="!userProfile" class="text-center py-12">
      <h2 class="text-2xl font-bold text-gray-900 mb-2">User Not Found</h2>
      <p class="text-gray-600 mb-6">The user you're looking for doesn't exist.</p>
      <router-link to="/" class="btn btn-primary">Go to Dashboard</router-link>
    </div>

    <!-- Profile Content -->
    <div v-else>
      <!-- Header Card -->
      <BaseCard>
        <div class="flex flex-col md:flex-row gap-6">
          <!-- Profile Image -->
          <div class="flex-shrink-0">
            <img
              v-if="userProfile.photo"
              :src="userProfile.photo"
              :alt="userProfile.name"
              class="w-32 h-32 rounded-full object-cover border-4 border-gray-100"
            />
            <div
              v-else
              class="w-32 h-32 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-4xl font-bold"
            >
              {{ userProfile.name.charAt(0).toUpperCase() }}
            </div>
          </div>

          <!-- Profile Info -->
          <div class="flex-1">
            <div class="flex items-start justify-between mb-4">
              <div>
                <h1 class="text-3xl font-bold text-gray-900 mb-1">{{ userProfile.name }}</h1>
                <p class="text-lg text-gray-600 mb-4">
                  <span class="badge" :class="roleBadgeClass">{{ userProfile.role }}</span>
                </p>

                <!-- Follow Counts -->
                <div class="flex items-center gap-6 mb-4">
                  <div class="text-center">
                    <span class="block font-bold text-gray-900">{{
                      userProfile.followers?.length || 0
                    }}</span>
                    <span class="text-sm text-gray-500">Followers</span>
                  </div>
                  <div class="text-center">
                    <span class="block font-bold text-gray-900">{{
                      userProfile.following?.length || 0
                    }}</span>
                    <span class="text-sm text-gray-500">Following</span>
                  </div>
                </div>

                <!-- Follow Button -->
                <div v-if="authStore.user?.id !== userProfile.id">
                  <BaseButton
                    v-if="isFollowing"
                    variant="secondary"
                    :loading="followLoading"
                    @click="handleUnfollow"
                  >
                    Unfollow
                  </BaseButton>
                  <BaseButton
                    v-else
                    variant="primary"
                    :loading="followLoading"
                    @click="handleFollow"
                  >
                    Follow
                  </BaseButton>
                </div>
              </div>
            </div>

            <!-- Academic Info -->
            <div class="space-y-2 text-gray-700">
              <div class="flex items-center gap-2">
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
                    d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                  />
                </svg>
                <span>{{ userProfile.major }} - {{ userProfile.faculty }}</span>
              </div>
              <div class="flex items-center gap-2">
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
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
                <span>Graduated {{ userProfile.graduationYear }}</span>
              </div>
            </div>
          </div>
        </div>
      </BaseCard>

      <!-- Private Profile Notice -->
      <BaseCard v-if="!userProfile.profilePublic">
        <div class="text-center py-8">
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
              d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
            />
          </svg>
          <h3 class="text-xl font-semibold text-gray-900 mb-2">Private Profile</h3>
          <p class="text-gray-600">This user has set their profile to private.</p>
        </div>
      </BaseCard>

      <!-- Public Profile Content -->
      <template v-else>
        <!-- Employment Information -->
        <BaseCard v-if="userProfile.employmentStatus === 'employed'">
          <template #header>
            <h2 class="text-xl font-semibold">Employment Information</h2>
          </template>

          <div class="space-y-4">
            <div class="flex items-start gap-3">
              <svg
                class="w-6 h-6 text-gray-400 mt-1"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                />
              </svg>
              <div>
                <p class="text-sm text-gray-500">Position</p>
                <p class="font-semibold text-gray-900">{{ userProfile.jobTitle }}</p>
              </div>
            </div>

            <div class="flex items-start gap-3">
              <svg
                class="w-6 h-6 text-gray-400 mt-1"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                />
              </svg>
              <div>
                <p class="text-sm text-gray-500">Company</p>
                <p class="font-semibold text-gray-900">{{ userProfile.company }}</p>
              </div>
            </div>

            <div class="flex items-start gap-3">
              <svg
                class="w-6 h-6 text-gray-400 mt-1"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                />
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
              <div>
                <p class="text-sm text-gray-500">Location</p>
                <p class="font-semibold text-gray-900">{{ userProfile.location }}</p>
              </div>
            </div>
          </div>
        </BaseCard>

        <!-- Skills -->
        <BaseCard v-if="userProfile.skills && userProfile.skills.length > 0">
          <template #header>
            <h2 class="text-xl font-semibold">Skills</h2>
          </template>

          <div class="flex flex-wrap gap-2">
            <span
              v-for="skill in userProfile.skills"
              :key="skill"
              class="badge badge-primary text-sm"
            >
              {{ skill }}
            </span>
          </div>
        </BaseCard>

        <!-- Portfolio Section (Placeholder for future Task #9) -->
        <BaseCard>
          <template #header>
            <h2 class="text-xl font-semibold">Portfolio</h2>
          </template>

          <div class="text-center py-8 text-gray-500">
            <svg
              class="w-12 h-12 mx-auto mb-3 text-gray-400"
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
            <p>No portfolio items yet</p>
          </div>
        </BaseCard>
      </template>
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

const loading = ref(true)
const userProfile = ref(null)
const followLoading = ref(false)
const userStore = useUserStore()

const isFollowing = computed(() => {
  if (!userProfile.value || !authStore.user) return false
  return userProfile.value.followers?.includes(authStore.user.id)
})

const handleFollow = async () => {
  if (!authStore.user) return
  followLoading.value = true
  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 500))

  const success = userStore.followUser(userProfile.value.id, authStore.user.id)
  if (success) {
    // Refresh local profile data to show updated counts
    userProfile.value = userStore.getUserById(userProfile.value.id)
  }
  followLoading.value = false
}

const handleUnfollow = async () => {
  if (!authStore.user) return
  followLoading.value = true
  await new Promise((resolve) => setTimeout(resolve, 500))

  const success = userStore.unfollowUser(userProfile.value.id, authStore.user.id)
  if (success) {
    userProfile.value = userStore.getUserById(userProfile.value.id)
  }
  followLoading.value = false
}

const roleBadgeClass = computed(() => {
  const role = userProfile.value?.role
  if (role === 'admin') return 'badge-danger'
  if (role === 'alumni') return 'badge-primary'
  return 'badge-secondary'
})

onMounted(async () => {
  // Simulate API call to fetch user profile
  setTimeout(() => {
    const userId = parseInt(route.params.userId)

    // Fetch from store instead of local mock
    // In a real app, this might trigger a store action to fetch from API
    const user = useUserStore().getUserById(userId)

    userProfile.value = user || null
    loading.value = false
  }, 500)
})
</script>
