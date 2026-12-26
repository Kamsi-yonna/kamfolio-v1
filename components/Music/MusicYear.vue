<template>
    <div>
        <p class="text-6xl font-bold tracking-tighter tabular-nums sm:text-8xl">
            <span aria-hidden="true">{{ shown.toLocaleString('en') }}</span>
            <span class="sr-only">{{ minutes.toLocaleString('en') }}</span>
        </p>
        <p class="mt-2 text-gray-600 dark:text-gray-400">
            minutes in {{ year }}. That's {{ Math.round(minutes / daysInYear) }} minutes a day,
            or {{ Math.floor(minutes / 1440) }} days straight. No be lie.
        </p>

        <!-- One dot for every day of the year -->
        <div aria-hidden="true" class="music-year mt-8">
            <span v-for="day in daysInYear" :key="day" class="aspect-square rounded-full transition-colors duration-300" :class="day <= shown / 1440 ? 'bg-primary' : 'bg-gray-300 dark:bg-gray-800'"></span>
        </div>
        <p class="mt-4 text-sm text-gray-500 dark:text-gray-400">
            Press play on 1 January, don't stop, and the music ends at {{ ending }}.
        </p>
    </div>
</template>

<script setup lang="ts">
const props = defineProps<{ year: number, minutes: number }>()

const daysInYear = (Date.UTC(props.year + 1, 0, 1) - Date.UTC(props.year, 0, 1)) / 86400000
const end = new Date(Date.UTC(props.year, 0, 1) + props.minutes * 60000)
const ending = `${end.toLocaleTimeString('en', { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' })} on ${end.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' })}`

// Counts up when the page opens, and the days light up with it
const shown = ref(props.minutes)
let frame = 0
onMounted(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches)
        return

    const start = performance.now()
    const count = (now: number) => {
        const progress = Math.min(Math.max(now - start, 0) / 1800, 1)
        shown.value = Math.round(props.minutes * (1 - (1 - progress) ** 4))
        if (progress < 1)
            frame = requestAnimationFrame(count)
    }
    count(start)
})
onBeforeUnmount(() => cancelAnimationFrame(frame))
</script>

<style scoped>
/* Seven rows, so every column is a week */
.music-year {
    display: grid;
    grid-template-rows: repeat(7, auto);
    grid-auto-columns: 1fr;
    grid-auto-flow: column;
    gap: clamp(2px, 0.5vw, 5px);
}
</style>
