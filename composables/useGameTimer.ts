import type { Ref } from 'vue'

// Counts seconds while the game is running and the tab is open
export const useGameTimer = (seconds: Ref<number>, isRunning: Ref<boolean>) => {
    let interval: ReturnType<typeof setInterval> | undefined

    onMounted(() => {
        interval = setInterval(() => {
            if (isRunning.value && !document.hidden)
                seconds.value++
        }, 1000)
    })
    onBeforeUnmount(() => clearInterval(interval))

    return computed(() => `${Math.floor(seconds.value / 60)}:${String(seconds.value % 60).padStart(2, '0')}`)
}
