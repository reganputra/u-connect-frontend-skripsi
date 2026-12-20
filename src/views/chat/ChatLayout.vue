<template>
  <div
    class="h-[calc(100dvh-6rem)] flex bg-white rounded-xl shadow-xs border border-slate-200/80 overflow-hidden"
  >
    <!-- Sidebar (Conversation List) -->
    <aside
      :class="[
        'border-r border-slate-200/80 flex flex-col bg-white shrink-0',
        messagesStore.activePartnerId
          ? 'hidden md:flex md:w-80 lg:w-88'
          : 'w-full md:w-80 lg:w-88',
      ]"
    >
      <div class="p-4 border-b border-slate-100 space-y-3">
        <div class="flex items-center justify-between">
          <h2 class="text-lg font-bold text-slate-900">Pesan</h2>
          <span
            v-if="messagesStore.unreadCountTotal > 0"
            class="px-2 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-700"
          >
            {{ messagesStore.unreadCountTotal }} belum dibaca
          </span>
        </div>

        <!-- Search Conversations -->
        <div class="relative">
          <PhMagnifyingGlass
            class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
          />
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Cari percakapan..."
            class="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
          />
        </div>
      </div>

      <div class="flex-1 overflow-y-auto divide-y divide-slate-100">
        <button
          v-for="conv in filteredConversations"
          :key="conv.partner_id"
          type="button"
          @click="selectConversation(conv.partner_id)"
          :class="[
            'w-full text-left px-4 py-3.5 transition-colors flex items-center gap-3 border-l-2',
            messagesStore.activePartnerId === conv.partner_id
              ? 'bg-blue-50/70 border-l-blue-600'
              : 'border-l-transparent hover:bg-slate-50',
          ]"
        >
          <UserAvatar :src="conv.partner_picture" :name="conv.partner_name || '?'" size="md" />
          <div class="flex-1 min-w-0">
            <div class="flex justify-between items-baseline gap-2">
              <h3
                :class="[
                  'text-sm truncate',
                  conv.unread_count > 0 && messagesStore.activePartnerId !== conv.partner_id
                    ? 'font-bold text-slate-900'
                    : 'font-semibold text-slate-800',
                ]"
              >
                {{ conv.partner_name }}
              </h3>
              <span
                v-if="conv.last_message_at"
                class="text-[11px] text-slate-400 whitespace-nowrap shrink-0"
              >
                {{ formatConversationTime(conv.last_message_at) }}
              </span>
            </div>
            <div class="flex items-center justify-between gap-2 mt-0.5">
              <p
                :class="[
                  'text-xs truncate',
                  conv.unread_count > 0 && messagesStore.activePartnerId !== conv.partner_id
                    ? 'font-semibold text-slate-800'
                    : 'text-slate-500',
                ]"
              >
                {{ conv.last_message || 'Mulai percakapan' }}
              </p>
              <span
                v-if="conv.unread_count > 0 && messagesStore.activePartnerId !== conv.partner_id"
                class="min-w-5 h-5 px-1.5 rounded-full bg-blue-600 text-white text-[11px] font-semibold flex items-center justify-center shrink-0"
              >
                {{ conv.unread_count > 99 ? '99+' : conv.unread_count }}
              </span>
            </div>
          </div>
        </button>

        <!-- Empty Sidebar State -->
        <div v-if="filteredConversations.length === 0" class="px-6 py-12 text-center">
          <div
            class="w-11 h-11 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3"
          >
            <PhChatsCircle class="w-5 h-5" />
          </div>
          <p class="text-sm font-medium text-slate-700">
            {{ searchQuery.trim() ? 'Percakapan tidak ditemukan' : 'Belum ada percakapan' }}
          </p>
          <p class="text-xs text-slate-500 mt-1">
            {{
              searchQuery.trim()
                ? 'Coba kata kunci lain.'
                : 'Mulai obrolan baru dari halaman direktori pengguna.'
            }}
          </p>
          <router-link
            v-if="!searchQuery.trim()"
            to="/directory"
            class="inline-block mt-3 text-xs font-semibold text-blue-600 hover:text-blue-700"
          >
            Jelajahi Direktori →
          </router-link>
        </div>
      </div>
    </aside>

    <!-- Chat Window -->
    <section
      :class="[
        'flex-1 flex flex-col bg-slate-50/70 min-w-0',
        messagesStore.activePartnerId ? 'flex' : 'hidden md:flex',
      ]"
    >
      <div v-if="messagesStore.activePartnerId" class="flex-1 flex flex-col h-full min-h-0">
        <!-- Header -->
        <div
          class="px-4 py-3 bg-white border-b border-slate-200/80 flex items-center justify-between gap-3"
        >
          <div class="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Kembali ke daftar pesan"
              @click="messagesStore.activePartnerId = null"
              class="md:hidden p-1.5 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <PhArrowLeft class="w-5 h-5" />
            </button>

            <router-link
              :to="`/profile/${messagesStore.activePartnerId}`"
              class="flex items-center gap-3 min-w-0 group"
            >
              <UserAvatar
                :src="activePartnerProfile?.picture_url"
                :name="activePartnerProfile?.name || 'Pengguna'"
                size="sm"
              />
              <div class="min-w-0">
                <h3
                  class="text-sm font-semibold text-slate-900 truncate group-hover:text-blue-600 transition-colors"
                >
                  {{ activePartnerProfile?.name || 'Pengguna' }}
                </h3>
                <p class="text-[11px] text-slate-500">Lihat profil</p>
              </div>
            </router-link>
          </div>

          <!-- Live WS Connection Pill -->
          <span
            :class="[
              'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium shrink-0',
              wsConnected
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-amber-50 text-amber-700',
            ]"
          >
            <span
              :class="[
                'w-1.5 h-1.5 rounded-full',
                wsConnected ? 'bg-emerald-500' : 'bg-amber-500',
              ]"
            ></span>
            {{ wsConnected ? 'Terhubung' : 'Terputus' }}
          </span>
        </div>

        <!-- Messages -->
        <div class="flex-1 overflow-y-auto px-4 py-4 space-y-1.5" ref="messagesContainer">
          <template v-for="entry in timelineItems" :key="entry.key">
            <!-- Date Divider -->
            <div v-if="entry.type === 'date'" class="flex justify-center py-2">
              <span
                class="px-3 py-1 rounded-full bg-white border border-slate-200/80 text-[11px] font-medium text-slate-500 shadow-2xs"
              >
                {{ entry.label }}
              </span>
            </div>

            <!-- Message Bubble Row -->
            <div
              v-else
              :id="`msg-${entry.msg.ID}`"
              :class="[
                'group flex items-end gap-1.5',
                entry.isOwn ? 'justify-end' : 'justify-start',
                entry.isGroupStart ? 'mt-3' : 'mt-1',
              ]"
            >
              <!-- Reply Button (left of own message) -->
              <button
                v-if="entry.isOwn"
                type="button"
                aria-label="Balas pesan"
                title="Balas"
                @click="setReplyTo(entry.msg)"
                class="p-1.5 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"
              >
                <PhArrowBendUpLeft class="w-4 h-4" />
              </button>

              <div
                :class="[
                  'max-w-[78%] sm:max-w-[70%] rounded-2xl px-3.5 py-2 text-sm leading-relaxed transition-all',
                  entry.isOwn
                    ? 'bg-blue-600 text-white rounded-br-sm'
                    : 'bg-white text-slate-800 border border-slate-200/80 rounded-bl-sm shadow-2xs',
                  highlightedMsgId === entry.msg.ID
                    ? 'ring-2 ring-amber-400 ring-offset-2'
                    : '',
                ]"
              >
                <!-- Bound Reply Quote -->
                <button
                  v-if="resolveReplyTo(entry.msg)"
                  type="button"
                  @click="scrollToMessage(resolveReplyTo(entry.msg).ID)"
                  :class="[
                    'w-full text-left mb-2 pl-2.5 pr-2 py-1.5 rounded-lg border-l-2 transition-opacity hover:opacity-90',
                    entry.isOwn
                      ? 'bg-white/15 border-white/70 text-white'
                      : 'bg-slate-50 border-blue-500 text-slate-700',
                  ]"
                >
                  <p class="text-[11px] font-semibold truncate">
                    {{ getReplySenderName(resolveReplyTo(entry.msg)) }}
                  </p>
                  <p class="text-xs opacity-80 truncate">
                    {{ resolveReplyTo(entry.msg).Content }}
                  </p>
                </button>

                <p class="break-words whitespace-pre-wrap" v-html="linkify(entry.msg.Content)"></p>

                <div
                  :class="[
                    'flex items-center justify-end gap-1 mt-1 text-[10px]',
                    entry.isOwn ? 'text-blue-100' : 'text-slate-400',
                  ]"
                >
                  <span>{{ formatTime(entry.msg.CreatedAt) }}</span>
                  <template v-if="entry.isOwn">
                    <PhChecks v-if="entry.msg.IsRead" class="w-3.5 h-3.5 text-blue-100" weight="bold" />
                    <PhCheck v-else class="w-3.5 h-3.5 text-blue-200/80" weight="bold" />
                  </template>
                </div>
              </div>

              <!-- Reply Button (right of partner message) -->
              <button
                v-if="!entry.isOwn"
                type="button"
                aria-label="Balas pesan"
                title="Balas"
                @click="setReplyTo(entry.msg)"
                class="p-1.5 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"
              >
                <PhArrowBendUpLeft class="w-4 h-4" />
              </button>
            </div>
          </template>

          <div
            v-if="activeMessages.length === 0"
            class="h-full flex items-center justify-center text-center text-slate-400 text-sm py-12"
          >
            Belum ada pesan. Kirim pesan pertama Anda!
          </div>
        </div>

        <!-- Composer -->
        <div class="p-3.5 bg-white border-t border-slate-200/80">
          <!-- WS error banner -->
          <div
            v-if="wsError"
            class="mb-2.5 px-3 py-2 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 flex items-center justify-between gap-2"
          >
            <span class="inline-flex items-center gap-1.5">
              <PhWarning class="w-4 h-4 shrink-0" weight="bold" />
              {{ wsError }}
            </span>
            <button
              type="button"
              @click="retryWs"
              class="text-red-700 font-semibold hover:underline shrink-0"
            >
              Sambungkan ulang
            </button>
          </div>

          <!-- Active Reply Preview -->
          <div
            v-if="replyingTo"
            class="mb-2.5 px-3 py-2 bg-blue-50/80 border-l-2 border-l-blue-600 border border-blue-200/70 rounded-lg flex items-center justify-between gap-3"
          >
            <div class="flex-1 min-w-0">
              <p class="text-xs text-blue-700 font-semibold">
                Membalas
                {{
                  replyingTo.SenderID === authStore.user?.id
                    ? 'diri Anda'
                    : activePartnerProfile?.name || 'Pengguna'
                }}
              </p>
              <p class="text-xs text-slate-600 truncate mt-0.5">{{ replyingTo.Content }}</p>
            </div>
            <button
              type="button"
              aria-label="Batalkan balasan"
              @click="cancelReply"
              class="p-1 text-slate-500 hover:text-slate-800 hover:bg-blue-100/70 rounded-md transition-colors"
            >
              <PhX class="w-4 h-4" weight="bold" />
            </button>
          </div>

          <form @submit.prevent="handleSendMessage" class="flex items-center gap-2">
            <input
              ref="messageInputRef"
              v-model="newMessage"
              type="text"
              :placeholder="replyingTo ? 'Ketik balasan...' : 'Tulis pesan...'"
              class="flex-1 px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              required
            />
            <BaseButton
              type="submit"
              :loading="sending"
              :disabled="!!wsError || !newMessage.trim()"
              class="rounded-xl px-4 py-2.5"
            >
              <PhPaperPlaneRight class="w-4 h-4" weight="fill" />
              <span class="hidden sm:inline">Kirim</span>
            </BaseButton>
          </form>
        </div>
      </div>

      <!-- Follow Requirement Error State -->
      <div v-else-if="followError" class="flex-1 flex items-center justify-center p-6">
        <div class="text-center max-w-sm">
          <div
            class="w-14 h-14 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4"
          >
            <PhUserPlus class="w-7 h-7" />
          </div>
          <h3 class="text-base font-semibold text-slate-900 mb-1.5">Perlu Mengikuti Pengguna</h3>
          <p class="text-sm text-slate-600 mb-5">
            Anda perlu mengikuti <span class="font-semibold">{{ followError.userName }}</span>
            sebelum dapat mengirim pesan.
          </p>
          <div class="flex gap-2.5 justify-center">
            <BaseButton variant="secondary" @click="followError = null">Batal</BaseButton>
            <BaseButton variant="primary" @click="handleFollowAndMessage" :loading="sending">
              Ikuti & Kirim Pesan
            </BaseButton>
          </div>
        </div>
      </div>

      <!-- Empty Right Pane -->
      <div v-else class="flex-1 flex items-center justify-center p-6 text-center">
        <div class="max-w-xs">
          <div
            class="w-14 h-14 rounded-full bg-white border border-slate-200/80 text-slate-400 flex items-center justify-center mx-auto mb-4 shadow-2xs"
          >
            <PhChatsCircle class="w-7 h-7" />
          </div>
          <p class="text-base font-semibold text-slate-800">Pilih percakapan</p>
          <p class="text-sm text-slate-500 mt-1">
            Pilih obrolan di sebelah kiri atau mulai percakapan baru dari profil pengguna.
          </p>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, nextTick, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useUserStore } from '@/stores/user'
import { useMessagesStore } from '@/stores/messages'
import { linkify } from '@/utils/linkify.js'
import { isSharedSocketOpen, onSharedSocketStatus } from '@/utils/ws'
import BaseButton from '@/components/ui/BaseButton.vue'
import UserAvatar from '@/components/ui/UserAvatar.vue'
import {
  PhArrowBendUpLeft,
  PhArrowLeft,
  PhCheck,
  PhChecks,
  PhChatsCircle,
  PhMagnifyingGlass,
  PhPaperPlaneRight,
  PhUserPlus,
  PhWarning,
  PhX,
} from '@phosphor-icons/vue'

const route = useRoute()
const authStore = useAuthStore()
const userStore = useUserStore()
const messagesStore = useMessagesStore()

const selectedConversationId = ref(null)
const searchQuery = ref('')
const newMessage = ref('')
const sending = ref(false)
const messagesContainer = ref(null)
const messageInputRef = ref(null)
const followError = ref(null)
const wsError = ref('')
const wsConnected = ref(isSharedSocketOpen())
const replyingTo = ref(null)
const highlightedMsgId = ref(null)
let highlightTimer = null
let unsubWsStatus = null

const retryWs = () => {
  wsError.value = ''
  messagesStore.initWebSocket(() => {
    wsError.value = 'Koneksi WebSocket terputus — klik Sambungkan ulang untuk memulihkan koneksi.'
  })
}

const conversations = computed(() => messagesStore.conversationList)
const filteredConversations = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  if (!q) return conversations.value
  return conversations.value.filter(
    (c) =>
      c.partner_name?.toLowerCase().includes(q) || c.last_message?.toLowerCase().includes(q),
  )
})

const activeMessages = computed(() => messagesStore.activeConversationHistory)
const partnerName = ref('')
const partnerPicture = ref(null)

const activePartnerProfile = computed(() => {
  if (!messagesStore.activePartnerId) return null
  const fromList = conversations.value.find((c) => c.partner_id === messagesStore.activePartnerId)
  if (fromList?.partner_name)
    return { name: fromList.partner_name, picture_url: fromList.partner_picture }
  return { name: partnerName.value || 'Pengguna', picture_url: partnerPicture.value || null }
})

const formatDateDivider = (isoString) => {
  const d = new Date(isoString)
  const now = new Date()
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const startOfYesterday = new Date(startOfToday)
  startOfYesterday.setDate(startOfYesterday.getDate() - 1)
  const msgDay = new Date(d.getFullYear(), d.getMonth(), d.getDate())

  if (msgDay.getTime() === startOfToday.getTime()) return 'Hari ini'
  if (msgDay.getTime() === startOfYesterday.getTime()) return 'Kemarin'
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
}

const timelineItems = computed(() => {
  const items = []
  let lastDayKey = ''
  let lastSenderId = null
  const ownId = authStore.user?.id

  for (const msg of activeMessages.value) {
    const d = new Date(msg.CreatedAt)
    const dayKey = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`
    if (dayKey !== lastDayKey) {
      items.push({ type: 'date', key: `date-${dayKey}`, label: formatDateDivider(msg.CreatedAt) })
      lastDayKey = dayKey
      lastSenderId = null
    }
    const isGroupStart = msg.SenderID !== lastSenderId
    items.push({
      type: 'message',
      key: `msg-${msg.ID}`,
      msg,
      isOwn: msg.SenderID === ownId,
      isGroupStart,
    })
    lastSenderId = msg.SenderID
  }
  return items
})

const resolveReplyTo = (msg) => {
  if (msg.ReplyTo) return msg.ReplyTo
  if (!msg.ReplyToID) return null
  return activeMessages.value.find((m) => m.ID === msg.ReplyToID) || null
}

const getReplySenderName = (reply) => {
  if (!reply) return 'Pengguna'
  if (reply.SenderID === authStore.user?.id) return 'Anda'
  return reply.Sender?.Name || activePartnerProfile.value?.name || 'Pengguna'
}

const scrollToMessage = (msgId) => {
  const el = document.getElementById(`msg-${msgId}`)
  if (!el) return
  el.scrollIntoView({ behavior: 'smooth', block: 'center' })
  highlightedMsgId.value = msgId
  clearTimeout(highlightTimer)
  highlightTimer = setTimeout(() => {
    highlightedMsgId.value = null
  }, 1500)
}

const selectConversation = async (partnerId) => {
  replyingTo.value = null
  await messagesStore.fetchConversationByID(partnerId)
  await messagesStore.markAsRead(partnerId)
  scrollToBottom()
}

const handleSendMessage = () => {
  if (!newMessage.value.trim() || !messagesStore.activePartnerId) return

  sending.value = true
  const messageContent = newMessage.value.trim()
  const targetReply = replyingTo.value
  const replyToId = targetReply?.ID || null

  const optimisticReplyTo = targetReply
    ? {
        ID: targetReply.ID,
        SenderID: targetReply.SenderID,
        Content: targetReply.Content,
        Sender: {
          ID: targetReply.SenderID,
          Name:
            targetReply.SenderID === authStore.user?.id
              ? authStore.user?.name || 'Anda'
              : activePartnerProfile.value?.name || 'Pengguna',
        },
      }
    : null

  // Optimistic update: add message immediately to UI with bound ReplyTo
  const tempMessage = {
    ID: Date.now(),
    SenderID: authStore.user?.id,
    ReceiverID: messagesStore.activePartnerId,
    Content: messageContent,
    ReplyToID: replyToId,
    ReplyTo: optimisticReplyTo,
    IsRead: false,
    CreatedAt: new Date().toISOString(),
  }
  messagesStore.activeConversationHistory.push(tempMessage)

  const err = messagesStore.sendMessage(messagesStore.activePartnerId, messageContent, replyToId)
  if (err) {
    wsError.value = err
    messagesStore.activeConversationHistory.pop()
  } else {
    newMessage.value = ''
    replyingTo.value = null
  }
  sending.value = false
  scrollToBottom()
}

const setReplyTo = (msg) => {
  replyingTo.value = msg
  nextTick(() => {
    messageInputRef.value?.focus()
  })
}

const cancelReply = () => {
  replyingTo.value = null
}

const scrollToBottom = () => {
  nextTick(() => {
    if (messagesContainer.value) {
      messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
    }
  })
}

const formatTime = (isoString) => {
  const date = new Date(isoString)
  return date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
}

const formatConversationTime = (isoString) => {
  const d = new Date(isoString)
  const now = new Date()
  const isSameDay =
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate()
  if (isSameDay) return formatTime(isoString)
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })
}

onMounted(async () => {
  unsubWsStatus = onSharedSocketStatus((status) => {
    wsConnected.value = status === 'open'
    if (status === 'open') wsError.value = ''
  })

  const waitForToken = () =>
    new Promise((resolve) => {
      if (authStore.token) return resolve()
      const stop = watch(
        () => authStore.token,
        (val) => {
          if (val) {
            stop()
            resolve()
          }
        },
      )
    })
  await waitForToken()

  messagesStore.initWebSocket(() => {
    wsError.value = 'Koneksi WebSocket terputus — klik Sambungkan ulang untuk memulihkan koneksi.'
  })
  wsConnected.value = isSharedSocketOpen()
  await messagesStore.fetchConversations()

  if (route.params.userId) {
    const targetUserId = parseInt(route.params.userId)
    if (targetUserId === authStore.user?.id) return

    try {
      const { useDirectoryStore } = await import('@/stores/directory')
      const directoryStore = useDirectoryStore()
      const profile = await directoryStore.fetchUserById(targetUserId)
      if (profile) {
        const u = profile.User || profile.user || {}
        partnerName.value = u.Name || u.name || `User ${targetUserId}`
        partnerPicture.value =
          profile.ProfilePicture ||
          profile.PictureURL ||
          profile.picture_url ||
          u.picture_url ||
          null
      }
    } catch {
      partnerName.value = `User ${targetUserId}`
    }

    await messagesStore.fetchConversationByID(targetUserId)
    scrollToBottom()
  }
})

const handleFollowAndMessage = async () => {
  if (!followError.value) return
  await userStore.followUser(authStore.user.id, followError.value.userId)

  const result = messagesStore.createConversation(
    authStore.user.id,
    followError.value.userId,
    userStore,
  )

  if (result.success) {
    selectedConversationId.value = result.conversation.id
    followError.value = null
  }
}

onUnmounted(() => {
  clearTimeout(highlightTimer)
  if (unsubWsStatus) unsubWsStatus()
  messagesStore.disconnectWebSocket()
})

watch(
  () => activeMessages.value.length,
  () => {
    scrollToBottom()
  },
  { flush: 'post' },
)
</script>
