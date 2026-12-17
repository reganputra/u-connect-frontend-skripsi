<template>
  <img
    v-if="src"
    :src="src"
    :alt="name || 'Avatar'"
    :class="['rounded-full object-cover shrink-0', sizeClass]"
  />
  <div
    v-else
    :class="[
      'rounded-full bg-blue-100 text-blue-700 font-semibold flex items-center justify-center shrink-0 select-none',
      sizeClass,
    ]"
  >
    {{ initial }}
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  src: { type: String, default: null },
  name: { type: String, default: '' },
  size: {
    type: String,
    default: 'md', // xs, sm, md, lg, xl
  },
})

const initial = computed(() => (props.name?.trim()?.charAt(0) || '?').toUpperCase())

const sizeClass = computed(() => {
  switch (props.size) {
    case 'xs':
      return 'w-6 h-6 text-xs'
    case 'sm':
      return 'w-8 h-8 text-xs'
    case 'lg':
      return 'w-12 h-12 text-base'
    case 'xl':
      return 'w-16 h-16 text-xl'
    default:
      return 'w-10 h-10 text-sm'
  }
})
</script>
