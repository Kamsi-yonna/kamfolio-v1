<template>
    <svg aria-hidden="true" viewBox="0 0 100 100">
        <rect class="fill-white stroke-gray-800" height="94" rx="18" stroke-width="2" width="94" x="3" y="3" />
        <circle v-for="spot in spots[value]" :key="spot.join()" :class="value === 1 ? 'fill-cyan-500' : 'fill-gray-900'" :cx="spot[0]" :cy="spot[1]" :r="value === 1 ? 13 : 9" />
    </svg>
</template>

<script setup lang="ts">
defineProps<{ value: number }>()

const spots: Record<number, [number, number][]> = {
    1: [[50, 50]],
    2: [[28, 28], [72, 72]],
    3: [[28, 28], [50, 50], [72, 72]],
    4: [[28, 28], [72, 28], [28, 72], [72, 72]],
    5: [[28, 28], [72, 28], [50, 50], [28, 72], [72, 72]],
    6: [[28, 25], [72, 25], [28, 50], [72, 50], [28, 75], [72, 75]]
}
</script>
