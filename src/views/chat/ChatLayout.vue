<template>
  <div
    class="h-[calc(100vh-6rem)] flex bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden"
  >
    <!-- Sidebar (Conversation List) -->
    <div class="w-1/3 border-r border-gray-200 flex flex-col">
      <div class="p-4 border-b border-gray-200">
        <h2 class="text-xl font-semibold text-gray-800">Messages</h2>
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
                {{ conv.last_message || 'Start a conversation' }}
              </p>
            </div>
          </div>
        </div>
        <!-- Empty State -->
        <div v-if="conversations.length === 0" class="p-4 text-center text-gray-500">
          No conversations yet.
        </div>
      </div>
    </div>

    <!-- Chat Window -->
    <div class="flex-1 flex flex-col bg-gray-50">
      <div v-if="messagesStore.activePartnerId" class="flex-1 flex flex-col h-full">
        <!-- Header -->
        <div class="p-4 bg-white border-b border-gray-200 flex items-center gap-3">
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
            {{ activePartnerProfile?.name || 'User' }}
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
              <p v-html="linkify(msg.Content)"></p>
              <p class="text-[10px] mt-1 opacity-70 text-right">{{ formatTime(msg.CreatedAt) }}</p>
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
            <span>⚠️ {{ wsError }}</span>
            <button
              @click="retryWs"
              class="ml-3 text-red-700 font-semibold hover:underline text-xs"
            >
              Reconnect
            </button>
          </div>
          <form @submit.prevent="handleSendMessage" class="flex gap-2">
            <input
              v-model="newMessage"
              type="text"
              placeholder="Type a message..."
              class="input flex-1"
              required
            />
            <BaseButton type="submit" :loading="sending" :disabled="!!wsError">Send</BaseButton>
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
  await messagesStore.fetchConversationByID(partnerId)
  await messagesStore.markAsRead(partnerId)
  scrollToBottom()
}

const handleSendMessage = () => {
  if (!newMessage.value.trim() || !messagesStore.activePartnerId) return

  sending.value = true
  const err = messagesStore.sendMessage(messagesStore.activePartnerId, newMessage.value)
  if (err) {
    wsError.value = err
  } else {
    newMessage.value = ''
  }
  sending.value = false
  scrollToBottom()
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
    wsError.value = 'WebSocket disconnected — click Reconnect to restore the connection.'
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
