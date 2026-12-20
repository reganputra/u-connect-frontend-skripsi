<template>
  <div class="max-w-3xl mx-auto space-y-5">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div class="flex items-center gap-2.5">
        <h1 class="text-2xl font-bold text-slate-900">Notifikasi</h1>
        <span
          v-if="notificationsStore.unreadCount > 0"
          class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-700"
        >
          {{ notificationsStore.unreadCount }} belum dibaca
        </span>
      </div>

      <div class="flex items-center justify-between sm:justify-end gap-2">
        <!-- Filter Tabs -->
        <div class="inline-flex p-0.5 bg-slate-100 rounded-lg border border-slate-200/80">
          <button
            type="button"
            @click="activeFilter = 'all'"
            :class="[
              'px-3 py-1.5 text-xs font-medium rounded-md transition-colors',
              activeFilter === 'all'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900',
            ]"
          >
            Semua
          </button>
          <button
            type="button"
            @click="activeFilter = 'unread'"
            :class="[
              'px-3 py-1.5 text-xs font-medium rounded-md transition-colors',
              activeFilter === 'unread'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900',
            ]"
          >
            Belum dibaca
          </button>
        </div>

        <button
          v-if="notificationsStore.unreadCount > 0"
          type="button"
          @click="markAllRead"
          class="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors"
        >
          <PhChecks class="w-4 h-4" />
          Tandai semua dibaca
        </button>
      </div>
    </div>

    <!-- Initial Loading Skeleton -->
    <div
      v-if="notificationsStore.loading && notificationsStore.notifications.length === 0"
      class="bg-white rounded-xl border border-slate-200/80 divide-y divide-slate-100 animate-pulse"
    >
      <div v-for="n in 5" :key="n" class="px-5 py-4 flex items-start gap-3.5">
        <div class="w-9 h-9 rounded-lg bg-slate-200 shrink-0"></div>
        <div class="flex-1 space-y-2">
          <div class="h-3.5 w-48 bg-slate-200 rounded"></div>
          <div class="h-3 w-4/5 bg-slate-100 rounded"></div>
        </div>
        <div class="h-3 w-12 bg-slate-100 rounded"></div>
      </div>
    </div>

    <!-- Empty State -->
    <div
      v-else-if="filteredNotifications.length === 0"
      class="bg-white rounded-xl border border-slate-200/80 px-6 py-12 text-center"
    >
      <div class="w-11 h-11 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
        <PhBellSlash class="w-5 h-5" />
      </div>
      <p class="text-sm font-semibold text-slate-900">
        {{ activeFilter === 'unread' ? 'Tidak ada notifikasi belum dibaca' : 'Belum ada notifikasi' }}
      </p>
      <p class="text-xs text-slate-500 mt-1">
        {{
          activeFilter === 'unread'
            ? 'Semua notifikasi Anda sudah dibaca.'
            : 'Aktivitas terbaru seperti komentar, pesan, dan pengumuman akan muncul di sini.'
        }}
      </p>
    </div>

    <!-- Grouped Inbox Surface -->
    <div v-else class="bg-white rounded-xl border border-slate-200/80 overflow-hidden">
      <template v-for="group in groupedNotifications" :key="group.label">
        <div
          class="px-5 py-2 bg-slate-50/90 border-y first:border-t-0 border-slate-100 text-[11px] font-semibold text-slate-500 uppercase tracking-wider"
        >
          {{ group.label }}
        </div>

        <div class="divide-y divide-slate-100">
          <div
            v-for="notification in group.items"
            :key="notification.ID"
            role="button"
            tabindex="0"
            @click="handleNotificationClick(notification)"
            @keydown.enter="handleNotificationClick(notification)"
            :class="[
              'group px-5 py-3.5 flex items-start gap-3.5 transition-colors cursor-pointer focus:outline-none focus-visible:bg-blue-50/60',
              !notification.IsRead
                ? 'bg-blue-50/35 hover:bg-blue-50/60'
                : 'bg-white hover:bg-slate-50/80',
            ]"
          >
            <!-- Type Icon -->
            <div
              :class="[
                'w-9 h-9 rounded-lg flex items-center justify-center shrink-0 mt-0.5',
                getNotificationIconClass(notification),
              ]"
            >
              <component :is="getNotificationIcon(notification)" class="w-4 h-4" weight="bold" />
            </div>

            <!-- Content -->
            <div class="flex-1 min-w-0">
              <div class="flex items-start justify-between gap-3">
                <p
                  :class="[
                    'text-sm leading-snug',
                    !notification.IsRead ? 'font-semibold text-slate-900' : 'font-medium text-slate-700',
                  ]"
                >
                  {{ notification.Title }}
                </p>
                <span class="text-xs text-slate-400 whitespace-nowrap shrink-0">
                  {{ formatDate(notification.CreatedAt) }}
                </span>
              </div>
              <p
                v-if="notification.Body"
                :class="[
                  'text-sm mt-0.5 line-clamp-2 leading-relaxed',
                  !notification.IsRead ? 'text-slate-600' : 'text-slate-500',
                ]"
              >
                {{ notification.Body }}
              </p>
            </div>

            <!-- Unread indicator + quick mark-as-read -->
            <div class="flex items-center gap-1.5 shrink-0 self-center">
              <button
                v-if="!notification.IsRead"
                type="button"
                aria-label="Tandai sudah dibaca"
                title="Tandai sudah dibaca"
                @click.stop="notificationsStore.markAsRead(notification.ID)"
                class="p-1.5 rounded-md text-slate-400 hover:text-blue-600 hover:bg-blue-100/70 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-all"
              >
                <PhCheck class="w-4 h-4" weight="bold" />
              </button>
              <span
                v-if="!notification.IsRead"
                class="w-2 h-2 rounded-full bg-blue-600 shrink-0"
                aria-hidden="true"
              ></span>
            </div>
          </div>
        </div>
      </template>
    </div>

    <!-- Load More -->
    <div v-if="notificationsStore.hasMore && activeFilter === 'all'" class="flex justify-center pt-1">
      <BaseButton variant="secondary" :loading="notificationsStore.loading" @click="loadMore">
        Muat lainnya
      </BaseButton>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { PhBellSlash, PhCheck, PhChecks } from '@phosphor-icons/vue'
import { useNotificationsStore } from '@/stores/notifications'
import BaseButton from '@/components/ui/BaseButton.vue'
import {
  getNotificationIcon,
  getNotificationIconClass,
  openNotificationTarget,
} from '@/utils/notificationMeta'

const router = useRouter()
const notificationsStore = useNotificationsStore()
const currentPage = ref(1)
const activeFilter = ref('all')

onMounted(() => {
  currentPage.value = 1
  notificationsStore.fetchNotifications(1)
})

const filteredNotifications = computed(() => {
  if (activeFilter.value === 'unread') {
    return notificationsStore.notifications.filter((n) => !n.IsRead)
  }
  return notificationsStore.notifications
})

const groupedNotifications = computed(() => {
  const now = new Date()
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const startOfWeek = new Date(startOfToday)
  startOfWeek.setDate(startOfWeek.getDate() - 7)

  const buckets = {
    today: [],
    week: [],
    earlier: [],
  }

  for (const item of filteredNotifications.value) {
    const created = new Date(item.CreatedAt)
    if (created >= startOfToday) {
      buckets.today.push(item)
    } else if (created >= startOfWeek) {
      buckets.week.push(item)
    } else {
      buckets.earlier.push(item)
    }
  }

  return [
    { label: 'Hari ini', items: buckets.today },
    { label: 'Minggu ini', items: buckets.week },
    { label: 'Sebelumnya', items: buckets.earlier },
  ].filter((g) => g.items.length > 0)
})

const loadMore = () => {
  currentPage.value++
  notificationsStore.fetchNotifications(currentPage.value)
}

const handleNotificationClick = (notification) => {
  notificationsStore.markAsRead(notification.ID)
  openNotificationTarget(router, notification)
}

const markAllRead = () => {
  notificationsStore.markAllAsRead()
}

const formatDate = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  const diffSec = Math.floor((Date.now() - date.getTime()) / 1000)

  if (diffSec < 60) return 'Baru saja'
  const diffMin = Math.floor(diffSec / 60)
  if (diffMin < 60) return `${diffMin}m lalu`
  const diffHours = Math.floor(diffMin / 60)
  if (diffHours < 24) return `${diffHours}j lalu`
  if (diffHours < 48) return 'Kemarin'
  return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })
}
</script>
