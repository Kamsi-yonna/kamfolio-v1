<template>
    <div class="group/label relative inline-flex">
        <slot />
        <span aria-hidden="true"
            class="pointer-events-none absolute z-20 flex h-6 items-center whitespace-nowrap rounded-sm bg-white px-2 text-xs font-normal text-gray-900 opacity-0 shadow-sm ring-1 ring-gray-200 transition-opacity duration-200 group-hover/label:opacity-100 dark:bg-gray-900 dark:text-white dark:ring-gray-800"
            :class="side === 'right' ? 'left-full top-1/2 ml-2 -translate-y-1/2' : 'left-1/2 top-full mt-2 -translate-x-1/2'">
            {{ text }}
        </span>
    </div>
</template>

<script setup lang="ts">
withDefaults(defineProps<{ text: string, side?: 'bottom' | 'right' }>(), { side: 'bottom' })
</script>
