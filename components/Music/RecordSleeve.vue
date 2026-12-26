<template>
    <img v-if="record.cover" alt="" class="block size-full bg-gray-800 object-cover" height="640" sizes="200px" :src="record.cover" :srcset="record.largeCover ? `${record.cover} 300w, ${record.largeCover} 640w` : undefined" width="640" />
    <img v-else-if="record.sleeve" alt="" class="block size-full" height="520" :src="`/records/${record.sleeve}.webp`" width="520" />
    <span v-else class="@container relative block size-full text-left">
        <svg aria-hidden="true" class="block size-full" viewBox="0 0 800 800"><SleeveDrawing :art="art" /></svg>
        <span class="absolute inset-x-[7cqw] top-[6.5cqw]">
            <span class="line-clamp-2 text-[7.4cqw] leading-[1.12] font-bold tracking-tight" :style="{ color: art.title }">{{ record.title }}</span>
            <span class="mt-[1cqw] block truncate text-[4.4cqw] leading-[1.3] font-medium" :style="{ color: art.artist }">{{ record.artist }}</span>
        </span>
    </span>
</template>

<script setup lang="ts">
import type { MusicRecord } from '~/data/music'

const props = defineProps<{ record: MusicRecord }>()

const art = computed(() => sleeveArt(recordKey(props.record)))
</script>
