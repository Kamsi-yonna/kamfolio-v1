<template>
    <svg aria-hidden="true" viewBox="0 0 240 240">
        <circle cx="120" cy="120" fill="#111110" r="119" stroke="#2c2c2a" />
        <circle v-for="groove in 13" :key="groove" cx="120" cy="120" fill="none" :r="44 + groove * 5.4" stroke="#2b2b29" :stroke-width="groove % 4 ? 1 : 2.4" />
        <!-- Two short scratches, so you can see it turn -->
        <path d="M120 20A100 100 0 0 1 170 33M120 214A94 94 0 0 1 82 206" fill="none" stroke="#55544f" stroke-linecap="round" stroke-width="1.6" />
        <!-- The cover is the label. Records without one use the middle of their drawn sleeve -->
        <clipPath :id="id"><circle cx="120" cy="120" r="41" /></clipPath>
        <g :clip-path="`url(#${id})`">
            <image v-if="record.cover" height="82" :href="record.cover" preserveAspectRatio="xMidYMid slice" width="82" x="79" y="79" />
            <image v-else-if="record.sleeve" height="120" :href="`/records/${record.sleeve}.webp`" width="120" x="60" y="50" />
            <svg v-else height="120" viewBox="0 0 800 800" width="120" x="60" y="45"><SleeveDrawing :art="art" /></svg>
        </g>
        <circle cx="120" cy="120" fill="#fafafa" r="4" stroke="#111110" />
    </svg>
</template>

<script setup lang="ts">
import type { MusicRecord } from '~/data/music'

const props = defineProps<{ record: MusicRecord }>()

const art = computed(() => sleeveArt(recordKey(props.record)))
const id = useId()
</script>
