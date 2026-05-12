<template>
  <div class="space-y-4">
    <!-- User Profile Card -->
    <BaseCard>
      <div class="text-center">
        <!-- Cover Background -->
        <div class="h-16 bg-gradient-to-r from-blue-500 to-purple-500 -m-6 mb-0 rounded-t-lg"></div>

        <!-- Profile Photo -->
        <div class="relative -mt-8 mb-3">
          <div
            v-if="authStore.user?.photo || authStore.user?.picture"
            class="w-16 h-16 rounded-full mx-auto border-4 border-white bg-cover bg-center"
            :style="{ backgroundImage: `url(${authStore.user?.photo || authStore.user?.picture})` }"
          ></div>
          <div
            v-else
            class="w-16 h-16 rounded-full bg-gray-300 flex items-center justify-center mx-auto border-4 border-white font-bold text-gray-600 text-xl"
          >
            {{ authStore.user?.name?.charAt(0) }}
          </div>
        </div>

        <!-- User Info -->
        <h3 class="font-semibold text-gray-900">{{ authStore.user?.name }}</h3>
        <p class="text-sm text-gray-600 mb-1">{{ authStore.user?.role || 'Mahasiswa' }}</p>

        <!-- Employment Status -->
        <p v-if="employmentInfo" class="text-xs text-gray-500 mb-3">
          {{ employmentInfo }}
        </p>

        <!-- Stats -->
        <div class="grid grid-cols-3 gap-2 py-3 border-t border-gray-200 mt-3">
          <div class="text-center">
            <p class="text-sm font-semibold text-gray-900">{{ followersCount }}</p>
            <p class="text-[10px] sm:text-xs text-gray-600 truncate">Pengikut</p>
          </div>
          <div class="text-center border-l border-r border-gray-100">
            <p class="text-sm font-semibold text-gray-900">{{ userPostsCount }}</p>
            <p class="text-[10px] sm:text-xs text-gray-600 truncate">Postingan</p>
          </div>
          <div class="text-center">
            <p class="text-sm font-semibold text-gray-900">{{ userGroupsCount }}</p>
            <p class="text-[10px] sm:text-xs text-gray-600 truncate">Grup</p>
          </div>
        </div>

        <!-- Edit Profile Button -->
        <router-link
          to="/profile/edit"
          class="block w-full mt-3 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
        >
          Sunting Profil
        </router-link>
      </div>
    </BaseCard>

    <!-- Quick Links -->
    <BaseCard>
      <template #header>
        <h3 class="font-semibold text-gray-900">Tautan Cepat</h3>
      </template>
      <div class="space-y-2">
        <router-link
          to="/profile"
          class="flex items-center gap-2 text-sm text-gray-700 hover:text-blue-600 transition-colors"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
            />
          </svg>
          Profil Saya
        </router-link>
        <router-link
          to="/"
          class="flex items-center gap-2 text-sm text-gray-700 hover:text-blue-600 transition-colors"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
            />
          </svg>
          Aktivitas Saya
        </router-link>
        <router-link
          to="/groups"
          class="flex items-center gap-2 text-sm text-gray-700 hover:text-blue-600 transition-colors"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
            />
          </svg>
          Grup Saya
        </router-link>
      </div>
    </BaseCard>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useUserStore } from '@/stores/user'
import { usePostsStore } from '@/stores/posts'
import { useDiscussionGroupsStore } from '@/stores/discussionGroups'
import BaseCard from '@/components/ui/BaseCard.vue'

const authStore = useAuthStore()
const userStore = useUserStore()
const postsStore = usePostsStore()
const groupsStore = useDiscussionGroupsStore()

const employmentInfo = computed(() => {
  const user = authStore.user
  if (user?.employmentStatus === 'employed' && user?.jobTitle && user?.company) {
    return `${user.jobTitle} at ${user.company}`
  }
  if (user?.employmentStatus === 'unemployed') {
    return 'Sedang mencari peluang'
  }
  return null
})

const followersCount = computed(() => {
  return userStore.followersOf[authStore.user?.id]?.length || 0
})

const userPostsCount = computed(() => {
  return (
    userStore.activitySummary?.posts_created ||
    postsStore.posts.filter((p) => p.authorId === authStore.user?.id).length
  )
})

const userGroupsCount = computed(() => {
  return (
    (userStore.activitySummary?.groups_joined || 0) +
    (userStore.activitySummary?.groups_owned || groupsStore.joinedGroupIds?.size || 0)
  )
})

onMounted(() => {
  userStore.fetchActivitySummary()
  if (authStore.user?.id) {
    userStore.fetchFollowers(authStore.user.id)
  }
})
</script>
