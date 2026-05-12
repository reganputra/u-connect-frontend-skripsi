<template>
  <div class="relative inline-block">
    <!-- Reaction Button -->
    <button
      @click="togglePicker"
      class="flex items-center gap-1 px-3 py-1.5 rounded-full text-sm transition-colors"
      :class="
        userReaction
          ? 'bg-blue-100 text-blue-700 hover:bg-blue-200'
          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
      "
    >
      <span v-if="userReaction" class="text-base">{{ userReaction }}</span>
      <svg v-else class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
        />
      </svg>
      <span v-if="totalReactions > 0">{{ totalReactions }}</span>
      <span v-else>Reaksi</span>
    </button>

    <!-- Reaction Picker Popup -->
    <div
      v-if="showPicker"
      class="absolute bottom-full left-0 mb-2 bg-white rounded-lg shadow-lg border border-gray-200 p-2 flex gap-1 z-10"
    >
      <button
        v-for="emoji in emojis"
        :key="emoji"
        @click="selectReaction(emoji)"
        class="text-2xl hover:scale-125 transition-transform p-1 rounded hover:bg-gray-100"
        :class="{ 'bg-blue-100': userReaction === emoji }"
      >
        {{ emoji }}
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'

const props = defineProps({
  reactions: {
    type: Array,
    default: () => [],
  },
  userReaction: {
    type: String,
    default: null,
  },
})

const emit = defineEmits(['react', 'unreact'])

const emojis = ['👍', '❤️', '😂', '😮', '😢', '🙏']
const showPicker = ref(false)

const totalReactions = computed(() => {
  return props.reactions.reduce((sum, r) => {
    if (r.Count !== undefined || r.count !== undefined) {
      return sum + Number(r.Count || r.count || 0)
    }
    return sum + 1
  }, 0)
})

const togglePicker = () => {
  showPicker.value = !showPicker.value
}

const selectReaction = (emoji) => {
  if (props.userReaction === emoji) {
    emit('unreact')
  } else {
    emit('react', emoji)
  }
  showPicker.value = false
}

// Close picker when clicking outside
const handleClickOutside = (event) => {
  if (showPicker.value && !event.target.closest('.relative')) {
    showPicker.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>
