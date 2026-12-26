<template>
    <button :aria-label="record.spotify ? `${isPlaying ? 'Stop' : 'Play'} ${record.title}` : 'This record is a secret'" class="turn-table group relative block aspect-4/3 w-full rounded-2xl bg-[#1a1a18] shadow-xl ring-1 ring-gray-900/10 dark:ring-white/10"
        :class="{ 'turn-table-on': isSpinning }" type="button" @click="emit('press')">
        <CoverWaves class="absolute inset-0 size-full rounded-[inherit]" :cover="cover" :is-moving="isSpinning" />
        <span class="turn-table-platter absolute top-[7%] left-[5.25%] block aspect-square w-[64.5%] rounded-full"></span>
        <span ref="platter" class="absolute top-[10%] left-[7.5%] block aspect-square w-3/5">
            <span v-if="!isEmpty" class="turn-table-spin block"><VinylRecord class="block w-full" :record="record" /></span>
            <!-- The light on the record stays still while it turns -->
            <span v-if="!isEmpty" class="turn-table-shine absolute inset-0 rounded-full"></span>
        </span>

        <svg aria-hidden="true" class="absolute inset-0 size-full" fill="none" viewBox="0 0 400 300">
            <circle cx="338" cy="60" fill="#000" fill-opacity="0.3" r="25" stroke="#fff" stroke-opacity="0.12" stroke-width="2" />
            <g class="turn-table-arm" :style="{ rotate: `${armAngle}deg` }">
                <path d="M338 60V214L330 232" stroke="#d6d4cc" stroke-linejoin="round" stroke-width="5" />
                <path d="M333 22H343V52H333Z" fill="#8a887f" />
                <path d="M324 226L337 231L329 251L316 246Z" fill="#ebe9e2" />
                <circle cx="338" cy="60" fill="#d6d4cc" r="10" />
            </g>
            <rect class="fill-black/35 stroke-white/20 transition group-hover:stroke-white/70" height="30" rx="6" stroke-width="2" width="44" x="338" y="252" />
            <path v-if="isPlaying" d="M355 260V274M365 260V274" stroke="#ebe9e2" stroke-width="4" />
            <path v-else d="M354 259L368 267L354 275Z" fill="#ebe9e2" />
            <circle class="transition duration-500" :class="isSpinning ? 'fill-cyan-400' : 'fill-white/25'" cx="322" cy="267" r="4" />
        </svg>
    </button>
</template>

<script setup lang="ts">
import type { MusicRecord } from '~/data/music'

const props = defineProps<{
    record: MusicRecord
    // There is sound
    isPlaying: boolean
    // It also spins without sound, while I am listening somewhere else
    isSpinning: boolean
    // How much of the song has played, from 0 to 1
    progress: number
    // While the next record is on its way
    isEmpty: boolean
    // While the page asks Spotify what is on
    isWaiting: boolean
}>()
const emit = defineEmits<{ press: [] }>()

// The arm rests at 8 degrees, touches the edge at 32, and gets to the middle at 52
const armAngle = computed(() => props.isSpinning && !props.isEmpty ? 32 + props.progress * 20 : 8)

// The secret one keeps its colours to itself, and nothing shows before the first song is known
const cover = computed(() => {
    const { cover, sleeve, spotify } = props.record
    if (!spotify || props.isWaiting)
        return undefined
    return cover || (sleeve && `/records/${sleeve}.webp`)
})

const platter = ref<HTMLElement>()
defineExpose({ platter })
</script>

<style scoped>
.turn-table-platter {
    background: radial-gradient(circle, #0e0e0d 0 90%, transparent 90.5%), repeating-conic-gradient(#8a887f 0 1.5deg, #0e0e0d 1.5deg 5deg);
}

.turn-table-spin {
    animation: turn-table-spin 1.8s linear infinite paused;
}

.turn-table-on .turn-table-spin {
    animation-play-state: running;
}

.turn-table-shine {
    background: conic-gradient(from 25deg, transparent 0 6%, rgb(255 255 255 / .13) 11%, transparent 17% 50%, rgb(255 255 255 / .13) 60%, transparent 67%);
    mask: radial-gradient(circle, transparent 34.5%, #000 35%);
}

.turn-table-arm {
    transform-origin: 338px 60px;
    transition: rotate 0.9s ease;
}

@keyframes turn-table-spin {
    to {
        rotate: 1turn;
    }
}
</style>
