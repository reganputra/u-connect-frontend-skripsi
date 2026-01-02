<template>
  <BaseModal :show="show" @close="$emit('close')">
    <template #title>Report Content</template>
    <form @submit.prevent="handleSubmit" class="space-y-4">
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">Reason</label>
        <select v-model="form.reason" class="input" required>
          <option value="" disabled>Select a reason</option>
          <option v-for="reason in reasons" :key="reason" :value="reason">
            {{ reason }}
          </option>
        </select>
      </div>

      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">Description</label>
        <textarea
          v-model="form.description"
          rows="4"
          class="input"
          placeholder="Please provide more details about why you are reporting this..."
          required
        ></textarea>
      </div>

      <div class="flex justify-end gap-3 mt-6">
        <BaseButton type="button" variant="secondary" @click="$emit('close')"> Cancel </BaseButton>
        <BaseButton type="submit" variant="danger" :disabled="loading">
          <LoadingSpinner v-if="loading" class="w-5 h-5" />
          <span v-else>Submit Report</span>
        </BaseButton>
      </div>
    </form>
  </BaseModal>
</template>

<script setup>
import { ref } from 'vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import LoadingSpinner from '@/components/ui/LoadingSpinner.vue'
import { useReportsStore } from '@/stores/reports'

const props = defineProps({
  show: Boolean,
  loading: Boolean,
})

const emit = defineEmits(['close', 'submit'])

const reportsStore = useReportsStore()
const reasons = reportsStore.reportReasons

const form = ref({
  reason: '',
  description: '',
})

const handleSubmit = () => {
  emit('submit', { ...form.value })
  // Reset form after submission (view logic handles closing)
  form.value = { reason: '', description: '' }
}
</script>
