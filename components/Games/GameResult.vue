<template>
    <div aria-live="polite" class="game-result rounded-xl border border-primary p-5 text-center" role="status">
        <p class="text-lg font-bold">{{ title }}</p>
        <p v-if="text" class="mt-1 text-sm text-gray-600 dark:text-gray-400">{{ text }}</p>
        <div v-if="$slots.default" class="mt-4 flex flex-wrap justify-center gap-2">
            <slot />
        </div>
    </div>
</template>

<script setup lang="ts">
defineProps<{ title: string, text?: string }>()
</script>
