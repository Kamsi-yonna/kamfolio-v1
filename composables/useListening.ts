// What I'm listening to on Spotify. It asks again by itself while the page is open
import type { Listening } from '~/data/listening'

const CHECK_EVERY = 30000

export const useListening = () => {
    // Checking at first, then live, or saved when Spotify isn't connected
    const status = ref<'checking' | 'live' | 'saved'>('checking')
    const listening = shallowRef<Listening>()
    const checkedAt = ref(0)
    // Ticks every second while a song plays, so the needle can move
    const time = ref(0)
    let checkTimer: ReturnType<typeof setTimeout> | undefined
    let tickTimer: ReturnType<typeof setInterval> | undefined

    const check = async () => {
        clearTimeout(checkTimer)
        try {
            const response = await fetch('/api/listening', { signal: AbortSignal.timeout(6000) })
            const answer = await response.json() as Listening
            if (answer.isConnected) {
                listening.value = answer
                status.value = 'live'
            }
        }
        catch {
            // The page keeps what it already has
        }
        if (status.value === 'checking')
            status.value = 'saved'
        checkedAt.value = time.value = Date.now()
        plan()
    }

    const plan = () => {
        clearTimeout(checkTimer)
        if (document.hidden)
            return
        const now = listening.value?.now
        const timeLeft = now ? now.startedAt + now.length - Date.now() : CHECK_EVERY
        // Looks again as soon as the song should be over
        const wait = Math.min(Math.max(timeLeft + 2000, 10000), CHECK_EVERY)
        checkTimer = setTimeout(check, status.value === 'live' ? wait : CHECK_EVERY * 2)
    }

    // Rests while the visitor is in another tab
    const onVisibility = () => {
        if (document.hidden)
            clearTimeout(checkTimer)
        else if (Date.now() - checkedAt.value > CHECK_EVERY)
            check()
        else
            plan()
    }

    onMounted(() => {
        check()
        document.addEventListener('visibilitychange', onVisibility)
        tickTimer = setInterval(() => {
            if (listening.value?.now && !document.hidden)
                time.value = Date.now()
        }, 1000)
    })
    onBeforeUnmount(() => {
        clearTimeout(checkTimer)
        clearInterval(tickTimer)
        document.removeEventListener('visibilitychange', onVisibility)
    })

    // How much of the song has played, from 0 to 1
    const liveProgress = computed(() => {
        const now = listening.value?.now
        return now ? Math.min(Math.max((time.value - now.startedAt) / now.length, 0), 1) : 0
    })

    return { status, listening, checkedAt, liveProgress }
}
