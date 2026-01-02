<template>
  <div class="flex flex-wrap items-center gap-2">
    <button
      v-for="(emoji, type) in availableReactions"
      :key="type"
      @click="$emit('toggle', type)"
      :class="[
        'px-3 py-1.5 rounded-full text-sm font-medium transition-all flex items-center gap-1.5',
        userReaction === type
          ? 'bg-blue-100 text-blue-700 ring-2 ring-blue-500 transform scale-105'
          : 'bg-gray-100 text-gray-700 hover:bg-gray-200 hover:scale-105',
      ]"
      :title="capitalize(type)"
    >
      <span class="text-base">{{ emoji }}</span>
      <span v-if="showCount && reactions[type] > 0" class="text-xs">{{ reactions[type] }}</span>
    </button>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  reactions: {
    type: Object,
    required: true,
  },
  userReaction: {
    type: String,
    default: null,
  },
  showCount: {
    type: Boolean,
    default: true,
  },
})

defineEmits(['toggle'])

const availableReactions = {
  like: '👍',
  love: '❤️',
  celebrate: '🎉',
  insightful: '💡',
}

const capitalize = (s) => s.charAt(0).toUpperCase() + s.slice(1)
</script>
