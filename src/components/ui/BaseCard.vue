<template>
  <div :class="['card', { 'card-hover': hover }]">
    <div v-if="$slots.header" :class="['border-b border-gray-200', paddingClasses.header]">
      <slot name="header" />
    </div>
    <div :class="paddingClasses.body">
      <slot />
    </div>
    <div v-if="$slots.footer" :class="['border-t border-gray-200 bg-gray-50', paddingClasses.footer]">
      <slot name="footer" />
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  hover: {
    type: Boolean,
    default: false,
  },
  padding: {
    type: String,
    default: 'normal', // none, tight, normal, relaxed
  },
})

const paddingClasses = computed(() => {
  switch (props.padding) {
    case 'none':
      return { header: 'px-0 py-0', body: 'p-0', footer: 'px-0 py-0' }
    case 'tight':
      return { header: 'px-4 py-2', body: 'p-4', footer: 'px-4 py-2' }
    case 'relaxed':
      return { header: 'px-8 py-6', body: 'p-8', footer: 'px-8 py-6' }
    default: // normal
      return { header: 'px-6 py-4', body: 'p-6', footer: 'px-6 py-4' }
  }
})
</script>
