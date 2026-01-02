<template>
  <router-link
    :to="`/profile/${userId}`"
    class="font-medium hover:underline transition-colors"
    :class="colorClass"
  >
    {{ userName }}
  </router-link>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  userId: {
    type: Number,
    required: true,
  },
  userName: {
    type: String,
    required: true,
  },
  color: {
    type: String,
    default: 'blue',
    validator: (value) => ['blue', 'gray', 'purple', 'green'].includes(value),
  },
})

const colorClass = computed(() => {
  const colors = {
    blue: 'text-blue-600 hover:text-blue-700',
    gray: 'text-gray-700 hover:text-gray-900',
    purple: 'text-purple-600 hover:text-purple-700',
    green: 'text-green-600 hover:text-green-700',
  }
  return colors[props.color]
})
</script>
