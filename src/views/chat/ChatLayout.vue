<template>
  <div
    class="h-[calc(100vh-6rem)] flex bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden"
  >
    <!-- Sidebar (Conversation List) -->
    <div
      :class="[
        'border-r border-gray-200 flex flex-col transition-all duration-300',
        messagesStore.activePartnerId ? 'hidden md:flex md:w-1/3' : 'w-full md:w-1/3',
      ]"
    >
      <div class="p-4 border-b border-gray-200 flex items-center justify-between">
        <h2 class="text-xl font-semibold text-gray-800">Pesan</h2>
        <button
          v-if="messagesStore.activePartnerId"
          @click="messagesStore.activePartnerId = null"
          class="md:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-lg"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M15 19l-7-7 7-7"
            />
          </svg>
        </button>
      </div>
      <div class="flex-1 overflow-y-auto">
        <div
          v-for="conv in conversations"
          :key="conv.partner_id"
          @click="selectConversation(conv.partner_id)"
          :class="[
            'p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors',
            messagesStore.activePartnerId === conv.partner_id ? 'bg-blue-50' : '',
          ]"
        >
          <div class="flex items-center gap-3">
            <img
              v-if="conv.partner_picture"
              :src="conv.partner_picture"
              class="w-10 h-10 rounded-full object-cover shrink-0 border border-gray-100"
            />
            <div
              v-else
              class="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center font-bold text-gray-500 shrink-0"
            >
              {{ conv.partner_name?.charAt(0) || '?' }}
            </div>
            <div class="flex-1 min-w-0">
              <div class="flex justify-between items-baseline">
                <h3 class="font-medium text-gray-900 truncate">
                  {{ conv.partner_name }}
                </h3>
                <span class="text-xs text-gray-400" v-if="conv.last_message_at">
                  {{ formatTime(conv.last_message_at) }}
                </span>
              </div>
              <p
                class="text-sm text-gray-500 truncate"
                :class="{
                  'font-semibold':
                    conv.unread_count > 0 && messagesStore.activePartnerId !== conv.partner_id,
                }"
              >
                {{ conv.last_message || 'Mulai percakapan' }}
              </p>
            </div>
          </div>
        </div>
        <!-- Empty State -->
        <div v-if="conversations.length === 0" class="p-4 text-center text-gray-500">
          Belum ada percakapan.
        </div>
      </div>
    </div>

    <!-- Chat Window -->
    <div
      :class="[
        'flex-1 flex flex-col bg-gray-50 transition-all duration-300',
        messagesStore.activePartnerId ? 'flex' : 'hidden md:flex',
      ]"
    >
      <div v-if="messagesStore.activePartnerId" class="flex-1 flex flex-col h-full">
        <!-- Header -->
        <div class="p-4 bg-white border-b border-gray-200 flex items-center gap-3">
          <button
            @click="messagesStore.activePartnerId = null"
            class="md:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-lg"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M15 19l-7-7 7-7"
              />
            </svg>
          </button>
          <img
            v-if="activePartnerProfile?.picture_url"
            :src="activePartnerProfile.picture_url"
            class="w-8 h-8 rounded-full object-cover border border-gray-100"
          />
          <div
            v-else
            class="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center font-bold text-gray-500"
          >
            {{ activePartnerProfile?.name?.charAt(0) || 'U' }}
          </div>
          <h3 class="font-semibold text-gray-900">
            {{ activePartnerProfile?.name || 'Pengguna' }}
          </h3>
        </div>

        <!-- Messages -->
        <div class="flex-1 overflow-y-auto p-4 space-y-4" ref="messagesContainer">
          <div
            v-for="msg in activeMessages"
            :key="msg.ID"
            :class="['flex', msg.SenderID === authStore.user?.id ? 'justify-end' : 'justify-start']"
          >
            <div
              :class="[
                'max-w-[70%] rounded-lg px-4 py-2',
                msg.SenderID === authStore.user?.id
                  ? 'bg-blue-600 text-white rounded-br-none'
                  : 'bg-white text-gray-800 border border-gray-200 rounded-bl-none',
              ]"
            >
              <!-- Reply Preview -->
              <div
                v-if="msg.ReplyTo"
                class="mb-2 pb-2 border-b border-gray-200 dark:border-gray-600"
                :class="msg.SenderID === authStore.user?.id ? 'border-blue-400' : 'border-gray-300'"
              >
                <p class="text-xs opacity-75 mb-1">
                  <span class="font-medium">{{ msg.ReplyTo.Sender?.Name || 'Unknown' }}</span>
                </p>
                <p class="text-xs opacity-60 truncate">{{ msg.ReplyTo.Content }}</p>
              </div>
              <p v-html="linkify(msg.Content)"></p>
              <div class="flex items-center justify-between mt-1">
                <p class="text-[10px] opacity-70 text-right">{{ formatTime(msg.CreatedAt) }}</p>
                <button
                  @click="setReplyTo(msg)"
                  class="text-[10px] opacity-70 hover:opacity-100 ml-2 underline"
                  title="Balas"
                >
                  Balas
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Input -->
        <div class="p-4 bg-white border-t border-gray-200">
          <!-- WS error banner -->
          <div
            v-if="wsError"
            class="mb-2 px-3 py-2 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600 flex items-center justify-between"
          >
            <span class="inline-flex items-center gap-1.5">
              <PhWarning class="w-4 h-4 shrink-0" weight="bold" />
              {{ wsError }}
            </span>
            <button
              @click="retryWs"
              class="ml-3 text-red-700 font-semibold hover:underline text-xs"
            >
              Sambungkan ulang
            </button>
          </div>
          <!-- Reply preview -->
          <div
            v-if="replyingTo"
            class="mb-2 px-3 py-2 bg-blue-50 border border-blue-200 rounded-lg flex items-center justify-between"
          >
            <div class="flex-1 min-w-0">
              <p class="text-xs text-blue-700 font-medium mb-1">
                Membalas
                <span>{{
                  replyingTo.SenderID === authStore.user?.id
                    ? 'diri Anda'
                    : activePartnerProfile?.name || 'Pengguna'
                }}</span>
              </p>
              <p class="text-xs text-blue-600 truncate">{{ replyingTo.Content }}</p>
            </div>
            <button
              @click="cancelReply"
              class="ml-3 text-blue-700 hover:text-blue-900 text-sm font-medium"
            >
              ✕
            </button>
          </div>
          <form @submit.prevent="handleSendMessage" class="flex gap-2">
            <input
              v-model="newMessage"
              type="text"
              :placeholder="replyingTo ? 'Ketik balasan...' : 'Ketik pesan...'"
              class="input flex-1"
              required
            />
            <BaseButton type="submit" :loading="sending" :disabled="!!wsError">Kirim</BaseButton>
          </form>
        </div>
      </div>

      <!-- Follow Requirement Error State -->
      <div v-else-if="followError" class="flex-1 flex items-center justify-center text-gray-500">
        <div class="text-center max-w-md p-6">
          <div
            class="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4"
          >
            <svg
              class="w-8 h-8 text-blue-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
              />
            </svg>
          </div>
          <h3 class="text-lg font-semibold text-gray-900 mb-2">Follow Required</h3>
          <p class="text-sm text-gray-600 mb-4">
            You need to follow <span class="font-medium">{{ followError.userName }}</span> before
            you can send them a message.
          </p>
          <div class="flex gap-3 justify-center">
            <BaseButton variant="secondary" @click="followError = null">Cancel</BaseButton>
            <BaseButton variant="primary" @click="handleFollowAndMessage" :loading="sending">
              Follow & Message
            </BaseButton>
          </div>
        </div>
      </div>

      <div v-else class="flex-1 flex items-center justify-center text-gray-500">
        <div class="text-center">
          <p class="text-lg font-medium mb-1">Select a conversation</p>
          <p class="text-sm">or start a new one from a profile.</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, nextTick, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useUserStore } from '@/stores/user'
import { useMessagesStore } from '@/stores/messages'
import { linkify } from '@/utils/linkify.js'
import BaseButton from '@/components/ui/BaseButton.vue'
import { PhWarning } from '@phosphor-icons/vue'

const route = useRoute()
const authStore = useAuthStore()
const userStore = useUserStore()
const messagesStore = useMessagesStore()

const selectedConversationId = ref(null)
const newMessage = ref('')
const sending = ref(false)
const messagesContainer = ref(null)
const followError = ref(null)
const wsError = ref('')
const replyingTo = ref(null)

const retryWs = () => {
  wsError.value = ''
  messagesStore.initWebSocket()
}

const conversations = computed(() => messagesStore.conversationList)
const activeMessages = computed(() => messagesStore.activeConversationHistory)
const partnerName = ref('')
const partnerPicture = ref(null)

const activePartnerProfile = computed(() => {
  if (!messagesStore.activePartnerId) return null
  // First try conversation list (for existing chats)
  const fromList = conversations.value.find((c) => c.partner_id === messagesStore.activePartnerId)
  if (fromList?.partner_name)
    return { name: fromList.partner_name, picture_url: fromList.partner_picture }
  // Fall back to name resolved from directory on mount
  return { name: partnerName.value || 'User', picture_url: partnerPicture.value || null }
})

const selectConversation = async (partnerId) => {
  replyingTo.value = null // Clear reply state when switching conversations
  await messagesStore.fetchConversationByID(partnerId)
  await messagesStore.markAsRead(partnerId)
  scrollToBottom()
}

const handleSendMessage = () => {
  if (!newMessage.value.trim() || !messagesStore.activePartnerId) return

  sending.value = true
  const messageContent = newMessage.value
  const replyToId = replyingTo.value?.ID || null

  // Optimistic update: add message immediately to UI
  const tempMessage = {
    ID: Date.now(), // Temporary ID
    SenderID: authStore.user?.id,
    ReceiverID: messagesStore.activePartnerId,
    Content: messageContent,
    ReplyToID: replyToId,
    ReplyTo: replyingTo.value?.ReplyTo || null,
    IsRead: false,
    CreatedAt: new Date().toISOString(),
  }
  messagesStore.activeConversationHistory.push(tempMessage)

  const err = messagesStore.sendMessage(messagesStore.activePartnerId, messageContent, replyToId)
  if (err) {
    wsError.value = err
    // Remove optimistic update on error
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
    const input = document.querySelector('input[type="text"]')
    if (input) input.focus()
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
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

onMounted(async () => {
  // Wait until token is guaranteed available before opening WS
  // (auth state is restored from localStorage, which may be async)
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
  await messagesStore.fetchConversations()

  if (route.params.userId) {
    const targetUserId = parseInt(route.params.userId)
    if (targetUserId === authStore.user?.id) return

    // Resolve partner display name from directory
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
    } catch (e) {
      partnerName.value = `User ${targetUserId}`
    }

    await messagesStore.fetchConversationByID(targetUserId)
  }
})

const handleFollowAndMessage = async () => {
  if (!followError.value) return

  // Follow the user
  await userStore.followUser(authStore.user.id, followError.value.userId)

  // Try creating conversation again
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
  messagesStore.disconnectWebSocket()
})

watch(
  () => activeMessages.value.length,
  () => {
    scrollToBottom()
  },
  { deep: true, flush: 'post' },
)
</script>
