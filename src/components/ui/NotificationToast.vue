<template>
  <Transition name="toast">
    <div
      v-if="store.activeToast"
      class="fixed bottom-4 right-4 z-[100] max-w-sm w-full bg-white rounded-xl shadow-2xl border border-gray-100 overflow-hidden cursor-pointer"
      @click="handleClick"
    >
      <div class="p-4 flex items-start gap-3">
        <div class="flex-shrink-0 pt-1">
          <div :class="['w-10 h-10 rounded-full flex items-center justify-center', iconClass]">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path v-if="isReport" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
              <path v-else-if="isForum" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z"/>
              <path v-else-if="isJob" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
              <path v-else-if="isEvent" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
              <path v-else-if="isMessage" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"/>
              <path v-else stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
            </svg>
          </div>
        </div>
        <div class="flex-1 min-w-0">
          <h4 class="text-sm font-bold text-gray-900 truncate">{{ store.activeToast.Title }}</h4>
          <p class="text-sm text-gray-600 line-clamp-2 mt-0.5">{{ store.activeToast.Body }}</p>
        </div>
        <button @click.stop="store.clearToast()" class="flex-shrink-0 text-gray-400 hover:text-gray-500">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  </Transition>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useNotificationsStore } from '@/stores/notifications'

const router = useRouter()
const store = useNotificationsStore()

const isReport = computed(() => store.activeToast?.ReferenceType === 'report' || ['report_rejected', 'report_resolved_deleted', 'content_deleted_by_admin'].includes(store.activeToast?.NotificationType))
const isForum = computed(() => ['post', 'comment', 'forum', 'group', 'group_article', 'group_comment'].includes(store.activeToast?.ReferenceType))
const isJob = computed(() => ['job', 'job_application'].includes(store.activeToast?.ReferenceType))
const isEvent = computed(() => store.activeToast?.ReferenceType === 'event')
const isMentoring = computed(() => store.activeToast?.ReferenceType === 'mentor_request')
const isMessage = computed(() => store.activeToast?.ReferenceType === 'message')

const iconClass = computed(() => {
  if (isReport.value) return 'bg-red-100 text-red-600'
  if (isForum.value) return 'bg-blue-100 text-blue-600'
  if (isJob.value) return 'bg-green-100 text-green-600'
  if (isEvent.value) return 'bg-purple-100 text-purple-600'
  if (isMentoring.value) return 'bg-orange-100 text-orange-600'
  if (isMessage.value) return 'bg-teal-100 text-teal-600'
  return 'bg-gray-100 text-gray-600'
})

const handleClick = () => {
  const notif = store.activeToast
  if (!notif) return
  
  store.markAsRead(notif.ID)
  store.clearToast()
  
  if (notif.RedirectURL) {
    router.push(notif.RedirectURL)
  }
}
</script>

<style scoped>
.toast-enter-active,
.toast-leave-active {
  transition: all 0.3s ease;
}
.toast-enter-from {
  opacity: 0;
  transform: translateY(100%);
}
.toast-leave-to {
  opacity: 0;
  transform: translateY(100%);
}
</style>
