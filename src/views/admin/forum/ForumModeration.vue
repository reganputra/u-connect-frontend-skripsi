<template>
  <div class="space-y-6">
    <h1 class="text-3xl font-bold text-gray-900">Forum Moderation</h1>

    <BaseCard>
      <template #header>
        <h2 class="text-xl font-semibold">All Threads</h2>
      </template>
      <div class="space-y-3">
        <div
          v-for="thread in forumStore.threads"
          :key="thread.id"
          class="p-4 border border-gray-200 rounded-lg hover:bg-gray-50"
        >
          <div class="flex items-start justify-between">
            <div class="flex-1">
              <h3 class="font-semibold text-gray-900 mb-1">{{ thread.title }}</h3>
              <p class="text-sm text-gray-600 mb-2">
                by {{ thread.author.name }} • {{ thread.category }}
              </p>
              <p class="text-gray-700 line-clamp-2">{{ thread.content }}</p>
            </div>
            <div class="flex gap-2 ml-4">
              <BaseButton variant="ghost" size="sm">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                  />
                </svg>
              </BaseButton>
              <BaseButton variant="ghost" size="sm">
                <svg
                  class="w-4 h-4 text-red-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                  />
                </svg>
              </BaseButton>
            </div>
          </div>
        </div>
      </div>
    </BaseCard>
  </div>
</template>

<script setup>
import { useForumStore } from '@/stores/forum'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'

const forumStore = useForumStore()
</script>
