<template>
  <div v-if="activeBanner" :class="['w-full text-white px-4 py-2.5 shadow-xs transition-all relative z-40', getPriorityBg(activeBanner.priority)]">
    <div class="max-w-7xl mx-auto flex items-center justify-between gap-3 text-xs sm:text-sm font-medium">
      <div class="flex items-center gap-2.5 flex-1 min-w-0">
        <!-- Priority Icon -->
        <svg v-if="activeBanner.priority === 'urgent'" class="w-5 h-5 shrink-0 text-white animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
        <svg v-else-if="activeBanner.priority === 'warning'" class="w-5 h-5 shrink-0 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <svg v-else class="w-5 h-5 shrink-0 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A2.501 2.501 0 013 11.2V8.8C3 7.475 4.075 6.4 5.4 6.4h.6" />
        </svg>

        <!-- Message Body -->
        <div class="truncate">
          <span class="font-bold mr-1.5 uppercase tracking-wider text-[11px] bg-black/20 px-1.5 py-0.5 rounded">
            {{ activeBanner.title }}
          </span>
          <span class="font-normal">{{ activeBanner.message }}</span>
        </div>
      </div>

      <!-- Action Button & Dismiss -->
      <div class="flex items-center gap-3 shrink-0">
        <router-link
          v-if="activeBanner.action_url && activeBanner.action_url.startsWith('/')"
          :to="activeBanner.action_url"
          class="px-3 py-1 bg-white/20 hover:bg-white/30 rounded text-xs font-semibold text-white underline transition-colors whitespace-nowrap"
        >
          {{ activeBanner.action_text || 'Lihat Detail' }} →
        </router-link>
        <a
          v-else-if="activeBanner.action_url"
          :href="activeBanner.action_url"
          target="_blank"
          rel="noopener noreferrer"
          class="px-3 py-1 bg-white/20 hover:bg-white/30 rounded text-xs font-semibold text-white underline transition-colors whitespace-nowrap"
        >
          {{ activeBanner.action_text || 'Lihat Detail' }} →
        </a>

        <button
          type="button"
          aria-label="Tutup pengumuman"
          @click="onDismiss(activeBanner.id)"
          class="p-1 hover:bg-black/20 rounded-full transition-colors text-white/80 hover:text-white"
          title="Tutup Pengumuman"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useAnnouncementStore } from '@/stores/announcements'

const announcementStore = useAnnouncementStore()

const activeBanner = computed(() => {
  return announcementStore.activeBanners[0] || null
})

const getPriorityBg = (priority) => {
  switch (priority) {
    case 'urgent':
      return 'bg-red-600'
    case 'warning':
      return 'bg-amber-600'
    case 'info':
    default:
      return 'bg-blue-600'
  }
}

const onDismiss = (id) => {
  announcementStore.dismissBanner(id)
}

onMounted(() => {
  announcementStore.fetchActiveBanners()
})
</script>
