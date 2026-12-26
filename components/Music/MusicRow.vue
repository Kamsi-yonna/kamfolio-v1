<template>
    <li class="flex items-center gap-2 border-b border-gray-300 last:border-b-0 dark:border-gray-800">
        <button :aria-label="record.spotify ? `Put on ${record.title}, ${record.artist}` : `Number 1. ${record.title}`" class="group flex min-w-0 flex-1 items-center gap-4 py-3 text-left" :class="{ 'music-row-shake': isShaking }" type="button" @click="emit('pick', cover!)">
            <span v-if="record.rank" class="w-4 text-sm text-gray-500 tabular-nums dark:text-gray-400">{{ record.rank }}</span>
            <img ref="cover" alt="" class="size-11 shrink-0 rounded-sm" height="300" loading="lazy" :src="record.cover || `/records/${record.sleeve}.webp`" width="300" />
            <span class="min-w-0">
                <span class="block truncate transition group-hover:text-primary" :class="{ 'text-primary': isCurrent }" :title="record.title">{{ record.title }}</span>
                <span class="block truncate text-sm text-gray-500 dark:text-gray-400">{{ detail }}</span>
            </span>
        </button>
        <span v-if="when" class="shrink-0 text-xs text-gray-500 max-sm:hidden dark:text-gray-400" :class="{ 'text-primary!': isLive }">{{ when }}</span>
        <MusicLinks :record="record" />
    </li>
</template>

<script setup lang="ts">
import type { MusicRecord } from '~/data/music'

defineProps<{
    record: MusicRecord
    // The small line under the title
    detail: string
    // When it was played
    when?: string
    isCurrent?: boolean
    isLive?: boolean
    isShaking?: boolean
}>()
const emit = defineEmits<{ pick: [cover: HTMLElement] }>()

const cover = ref<HTMLElement>()
</script>

<style scoped>
.music-row-shake {
    animation: music-row-shake 0.4s;
}

@keyframes music-row-shake {
    25%, 75% {
        transform: translateX(-4px);
    }

    50% {
        transform: translateX(4px);
    }
}
</style>
