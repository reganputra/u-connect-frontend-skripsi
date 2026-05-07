<template>
  <div
    v-if="images && images.length > 0"
    class="relative select-none overflow-hidden rounded-lg bg-gray-100"
  >
    <!-- Image -->
    <transition :name="direction === 'next' ? 'slide-left' : 'slide-right'" mode="out-in">
      <img
        :key="current"
        :src="images[current]"
        alt="Post image"
        class="w-full h-auto object-cover"
      />
    </transition>

    <!-- Prev / Next — only when > 1 image -->
    <template v-if="images.length > 1">
      <button
        @click.stop="prev"
        class="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/50 hover:bg-black/70 text-white flex items-center justify-center transition-colors"
        aria-label="Previous image"
      >
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2.5"
            d="M15 19l-7-7 7-7"
          />
        </svg>
      </button>
      <button
        @click.stop="next"
        class="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/50 hover:bg-black/70 text-white flex items-center justify-center transition-colors"
        aria-label="Next image"
      >
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2.5"
            d="M9 5l7 7-7 7"
          />
        </svg>
      </button>

      <!-- Dot indicators -->
      <div class="absolute bottom-2 left-1/2 -translate-x-1/2 flex items-center gap-1.5">
        <button
          v-for="(_, i) in images"
          :key="i"
          @click.stop="goTo(i)"
          :class="[
            'rounded-full transition-all duration-200',
            i === current ? 'w-4 h-1.5 bg-white' : 'w-1.5 h-1.5 bg-white/50 hover:bg-white/80',
          ]"
          :aria-label="`Image ${i + 1}`"
        />
      </div>

      <!-- Counter badge -->
      <div
        class="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-black/50 text-white text-xs font-medium"
      >
        {{ current + 1 }} / {{ images.length }}
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const props = defineProps({
  images: { type: Array, required: true },
  aspectRatio: { type: String, default: '16/9' },
})

const current = ref(0)
const direction = ref('next')

const next = () => {
  direction.value = 'next'
  current.value = (current.value + 1) % props.images.length
}

const prev = () => {
  direction.value = 'prev'
  current.value = (current.value - 1 + props.images.length) % props.images.length
}

const goTo = (i) => {
  direction.value = i > current.value ? 'next' : 'prev'
  current.value = i
}
</script>

<style scoped>
/* Slide left (next) */
.slide-left-enter-active,
.slide-left-leave-active,
.slide-right-enter-active,
.slide-right-leave-active {
  transition: all 0.25s ease;
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.slide-left-enter-from {
  transform: translateX(100%);
  opacity: 0;
}
.slide-left-leave-to {
  transform: translateX(-100%);
  opacity: 0;
}
.slide-right-enter-from {
  transform: translateX(-100%);
  opacity: 0;
}
.slide-right-leave-to {
  transform: translateX(100%);
  opacity: 0;
}
</style>
