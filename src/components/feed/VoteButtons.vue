<template>
  <div class="flex items-center gap-4">
    <!-- Upvote Button -->
    <button
      @click="$emit('upvote')"
      class="flex items-center gap-1 px-3 py-1.5 rounded-full text-sm transition-colors"
      :class="
        hasUpvoted
          ? 'bg-green-100 text-green-700 hover:bg-green-200'
          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
      "
    >
      <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
        <path
          fill-rule="evenodd"
          d="M3.293 9.707a1 1 0 010-1.414l6-6a1 1 0 011.414 0l6 6a1 1 0 01-1.414 1.414L11 5.414V17a1 1 0 11-2 0V5.414L4.707 9.707a1 1 0 01-1.414 0z"
          clip-rule="evenodd"
        />
      </svg>
      <span>{{ upvoteCount }}</span>
    </button>

    <!-- Downvote Button -->
    <button
      @click="$emit('downvote')"
      class="flex items-center gap-1 px-3 py-1.5 rounded-full text-sm transition-colors"
      :class="
        hasDownvoted
          ? 'bg-red-100 text-red-700 hover:bg-red-200'
          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
      "
    >
      <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
        <path
          fill-rule="evenodd"
          d="M16.707 10.293a1 1 0 010 1.414l-6 6a1 1 0 01-1.414 0l-6-6a1 1 0 111.414-1.414L9 14.586V3a1 1 0 012 0v11.586l4.293-4.293a1 1 0 011.414 0z"
          clip-rule="evenodd"
        />
      </svg>
      <span>{{ downvoteCount }}</span>
    </button>

    <!-- Net Score (optional display) -->
    <span v-if="showScore" class="text-sm font-medium text-gray-600"> Score: {{ netScore }} </span>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  upvotes: {
    type: Array,
    default: () => [],
  },
  downvotes: {
    type: Array,
    default: () => [],
  },
  hasUpvoted: {
    type: Boolean,
    default: false,
  },
  hasDownvoted: {
    type: Boolean,
    default: false,
  },
  showScore: {
    type: Boolean,
    default: false,
  },
})

defineEmits(['upvote', 'downvote'])

const upvoteCount = computed(() => props.upvotes.length)
const downvoteCount = computed(() => props.downvotes.length)
const netScore = computed(() => upvoteCount.value - downvoteCount.value)
</script>
