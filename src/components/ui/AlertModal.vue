<template>
  <BaseModal v-model="show" :title="title" size="sm">
    <div class="space-y-4">
      <p class="text-gray-700">{{ message }}</p>
      <div class="flex justify-end gap-3">
        <BaseButton variant="primary" @click="handleClose">
          {{ confirmText || 'OK' }}
        </BaseButton>
      </div>
    </div>
  </BaseModal>
</template>

<script setup>
import { computed } from 'vue'
import BaseModal from './BaseModal.vue'
import BaseButton from './BaseButton.vue'

const props = defineProps({
  show: { type: Boolean, default: false },
  title: { type: String, default: 'Alert' },
  message: { type: String, required: true },
  confirmText: { type: String, default: 'OK' }
})

const emit = defineEmits(['update:show', 'close'])

const show = computed({
  get: () => props.show,
  set: (value) => emit('update:show', value)
})

const handleClose = () => {
  emit('close')
  emit('update:show', false)
}
</script>
