<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl p-8 text-white">
      <h1 class="text-3xl font-bold mb-2">Activity Feed</h1>
      <p class="text-blue-100">Updates from people you follow</p>
    </div>

    <!-- Feed Content -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div class="lg:col-span-2">
        <BaseCard>
          <ActivityFeed :activities="feedActivities" />
        </BaseCard>
      </div>

      <div class="lg:col-span-1 space-y-6">
        <BaseCard>
          <template #header>
            <h2 class="text-xl font-semibold">Suggested for You</h2>
          </template>
          <div class="text-sm text-gray-500 text-center py-4">
            Find more alumni to connect with in the directory!
            <router-link to="/directory" class="block mt-2 text-blue-600 hover:underline"
              >Browse Directory</router-link
            >
          </div>
        </BaseCard>

        <div class="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <h3 class="font-semibold text-gray-900 mb-2">Filters</h3>
          <div class="space-y-2">
            <label class="flex items-center space-x-2 cursor-pointer">
              <input type="checkbox" checked class="rounded text-blue-600 focus:ring-blue-500" />
              <span class="text-sm text-gray-700">Discussions</span>
            </label>
            <label class="flex items-center space-x-2 cursor-pointer">
              <input type="checkbox" checked class="rounded text-blue-600 focus:ring-blue-500" />
              <span class="text-sm text-gray-700">Jobs</span>
            </label>
            <label class="flex items-center space-x-2 cursor-pointer">
              <input type="checkbox" checked class="rounded text-blue-600 focus:ring-blue-500" />
              <span class="text-sm text-gray-700">Events</span>
            </label>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useUserStore } from '@/stores/user'
import { useActivityStore } from '@/stores/activity'
import BaseCard from '@/components/ui/BaseCard.vue'
import ActivityFeed from '@/components/dashboard/ActivityFeed.vue'

const authStore = useAuthStore()
const userStore = useUserStore()
const activityStore = useActivityStore()

const currentUser = computed(() => userStore.getUserById(authStore.user?.id))

const feedActivities = computed(() => {
  if (!currentUser.value) return []
  return activityStore.getFeedForUser(currentUser.value.id, currentUser.value.following || [])
})
</script>
