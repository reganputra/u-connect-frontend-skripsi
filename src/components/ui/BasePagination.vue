<template>
  <div class="flex items-center justify-center gap-2 py-4">
    <button
      :disabled="currentPage <= 1 || loading"
      @click="$emit('change', currentPage - 1)"
      class="px-3 py-1.5 rounded border border-gray-300 text-sm font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-50 text-gray-700"
    >
      Previous
    </button>

    <div class="flex items-center gap-1 mx-2">
      <span class="text-sm font-medium text-gray-900">Page {{ currentPage }}</span>
      <span v-if="totalPages" class="text-sm text-gray-500">of {{ totalPages }}</span>
    </div>

    <button
      :disabled="currentPage >= totalPages || loading"
      @click="$emit('change', currentPage + 1)"
      class="px-3 py-1.5 rounded border border-gray-300 text-sm font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-50 text-gray-700"
    >
      Next
    </button>
  </div>
</template>

<script setup>
defineProps({
  currentPage: {
    type: Number,
    required: true
  },
  totalPages: {
    type: Number,
    required: true
  },
  loading: {
    type: Boolean,
    default: false
  }
})

defineEmits(['change'])
</script>
