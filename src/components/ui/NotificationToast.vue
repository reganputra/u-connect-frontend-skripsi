<template>
  <Transition name="toast">
    <div
      v-if="store.activeToast"
      class="fixed bottom-4 right-4 z-[100] max-w-sm w-full bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden cursor-pointer"
      @click="handleClick"
    >
      <div class="p-3.5 flex items-start gap-3">
        <div
          :class="[
            'w-9 h-9 rounded-lg flex items-center justify-center shrink-0 mt-0.5',
            getNotificationIconClass(store.activeToast),
          ]"
        >
          <component :is="getNotificationIcon(store.activeToast)" class="w-4 h-4" weight="bold" />
        </div>
        <div class="flex-1 min-w-0">
          <h4 class="text-sm font-semibold text-slate-900 truncate">{{ store.activeToast.Title }}</h4>
          <p class="text-xs text-slate-600 line-clamp-2 mt-0.5 leading-relaxed">
            {{ store.activeToast.Body }}
          </p>
        </div>
        <button
          type="button"
          aria-label="Tutup notifikasi"
          @click.stop="store.clearToast()"
          class="shrink-0 p-1 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
        >
          <PhX class="w-4 h-4" weight="bold" />
        </button>
      </div>
    </div>
  </Transition>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { PhX } from '@phosphor-icons/vue'
import { useNotificationsStore } from '@/stores/notifications'
import {
  getNotificationIcon,
  getNotificationIconClass,
  openNotificationTarget,
} from '@/utils/notificationMeta'

const router = useRouter()
const store = useNotificationsStore()

const handleClick = () => {
  const notif = store.activeToast
  if (!notif) return

  store.markAsRead(notif.ID)
  store.clearToast()
  openNotificationTarget(router, notif)
}
</script>

<style scoped>
.toast-enter-active,
.toast-leave-active {
  transition: all 0.25s ease-out;
}
.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateY(16px);
}
</style>
