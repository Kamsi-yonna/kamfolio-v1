<template>
    <!-- Wider than the text on big screens -->
    <img :alt="image.alt" class="my-10 h-auto w-full max-w-none rounded-xl border border-gray-300 dark:border-gray-800 lg:-mx-44 lg:w-[calc(100%+22rem)]"
        :height="image.height" :loading="isFirst ? 'eager' : 'lazy'" :src="image.src" :width="image.width" />
</template>

<script setup lang="ts">
import type { StoryImage } from '~/data/stories'

defineProps<{ image: StoryImage, isFirst?: boolean }>()
</script>
