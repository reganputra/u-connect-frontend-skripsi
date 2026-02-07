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
          :key="conv.id"
          @click="selectConversation(conv.id)"
          :class="[
            'p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors',
            selectedConversationId === conv.id ? 'bg-blue-50' : '',
          ]"
        >
          <div class="flex items-center gap-3">
            <div
              class="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center font-bold text-gray-500 flex-shrink-0"
            >
              {{ getOtherParticipant(conv)?.name?.charAt(0) || '?' }}
            </div>
            <div class="flex-1 min-w-0">
              <div class="flex justify-between items-baseline">
                <h3 class="font-medium text-gray-900 truncate">
                  {{ getOtherParticipant(conv)?.name }}
                </h3>
                <span class="text-xs text-gray-400" v-if="conv.lastMessage">
                  {{ formatTime(conv.lastMessage.timestamp) }}
                </span>
              </div>
              <p
                class="text-sm text-gray-500 truncate"
                :class="{
                  'font-semibold': conv.unreadCount > 0 && selectedConversationId !== conv.id,
                }"
              >
                {{ conv.lastMessage?.text || 'Start a conversation' }}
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
      <div v-if="selectedConversation" class="flex-1 flex flex-col h-full">
        <!-- Header -->
        <div class="p-4 bg-white border-b border-gray-200 flex items-center gap-3">
          <div
            class="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center font-bold text-gray-500"
          >
            {{ getOtherParticipant(selectedConversation)?.name?.charAt(0) }}
          </div>
          <h3 class="font-semibold text-gray-900">
            {{ getOtherParticipant(selectedConversation)?.name }}
          </h3>
        </div>

        <!-- Messages -->
        <div class="flex-1 overflow-y-auto p-4 space-y-4" ref="messagesContainer">
          <div
            v-for="msg in selectedConversation.messages"
            :key="msg.id"
            :class="['flex', msg.senderId === authStore.user?.id ? 'justify-end' : 'justify-start']"
          >
            <div
              :class="[
                'max-w-[70%] rounded-lg px-4 py-2',
                msg.senderId === authStore.user?.id
                  ? 'bg-blue-600 text-white rounded-br-none'
                  : 'bg-white text-gray-800 border border-gray-200 rounded-bl-none',
              ]"
            >
              <p>{{ msg.text }}</p>
              <p class="text-[10px] mt-1 opacity-70 text-right">{{ formatTime(msg.timestamp) }}</p>
            </div>
          </div>
        </div>

        <!-- Input -->
        <div class="p-4 bg-white border-t border-gray-200">
          <form @submit.prevent="handleSendMessage" class="flex gap-2">
            <input
              v-model="newMessage"
              type="text"
              placeholder="Type a message..."
              class="input flex-1"
              required
            />
            <BaseButton type="submit" :loading="sending">Send</BaseButton>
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
            <BaseButton variant="primary" @click="handleFollowAndMessage">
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
import { ref, computed, onMounted, nextTick, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useUserStore } from '@/stores/user'
import { useMessagesStore } from '@/stores/messages'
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

const conversations = computed(() => {
  return messagesStore.getConversationsForUser(authStore.user?.id)
})

const selectedConversation = computed(() => {
  if (!selectedConversationId.value) return null
  return messagesStore.getConversation(selectedConversationId.value)
})

const getOtherParticipant = (conv) => {
  const otherId = conv.participants.find((p) => p !== authStore.user?.id)
  return userStore.getUserById(otherId)
}

const selectConversation = (id) => {
  selectedConversationId.value = id
  messagesStore.markAsRead(id)
  scrollToBottom()
}

const handleSendMessage = async () => {
  if (!newMessage.value.trim() || !selectedConversationId.value) return

  sending.value = true
  // Simulate network delay
  await new Promise((r) => setTimeout(r, 300))

  messagesStore.sendMessage(selectedConversationId.value, authStore.user?.id, newMessage.value)

  newMessage.value = ''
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

// Watch for route param userId to start/open conversation
onMounted(() => {
  if (route.params.userId) {
    const targetUserId = parseInt(route.params.userId)
    if (targetUserId === authStore.user?.id) return // Can't chat with self

    // Check if conversation exists or can be created
    const result = messagesStore.createConversation(authStore.user.id, targetUserId, userStore)

    if (result.success) {
      selectedConversationId.value = result.conversation.id
      followError.value = null
    } else if (result.needsFollow) {
      // Show follow requirement error
      const targetUser = userStore.getUserById(targetUserId)
      followError.value = {
        userId: targetUserId,
        userName: targetUser?.name || 'this user',
        message: result.error,
      }
    }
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

watch(
  () => selectedConversation.value?.messages.length,
  () => {
    scrollToBottom()
  },
)
</script>
