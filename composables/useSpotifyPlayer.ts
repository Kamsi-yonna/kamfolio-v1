// Plays music with Spotify's own player. It needs no keys, and people without an account hear short previews.
// Nothing is loaded from Spotify until somebody presses play
interface PlaybackData {
    isPaused: boolean
    position: number
    duration: number
}

interface SpotifyController {
    loadUri: (uri: string) => void
    play: () => void
    togglePlay: () => void
    destroy: () => void
    addListener: (event: string, listener: (event: { data: PlaybackData }) => void) => void
}

interface SpotifyApi {
    createController: (element: HTMLElement, options: { uri: string, width: string, height: number }, ready: (controller: SpotifyController) => void) => void
}

declare global {
    interface Window {
        onSpotifyIframeApiReady?: (api: SpotifyApi) => void
    }
}

let apiPromise: Promise<SpotifyApi> | undefined

const loadApi = () => {
    apiPromise ??= new Promise<SpotifyApi>((resolve, reject) => {
        window.onSpotifyIframeApiReady = resolve
        const script = document.createElement('script')
        script.src = 'https://open.spotify.com/embed/iframe-api/v1'
        script.async = true
        script.onerror = () => {
            // Lets the next press try again
            apiPromise = undefined
            script.remove()
            reject(new Error('Spotify did not load'))
        }
        document.head.append(script)
    })
    return apiPromise
}

// From track/abc to spotify:track:abc
const toUri = (link: string) => `spotify:${link.replace('/', ':')}`

// How long Spotify gets to answer, before the page tries again
const PATIENCE = 15000

// The place is the element that the player goes in
export const useSpotifyPlayer = (place: Ref<HTMLElement | undefined>) => {
    const loaded = ref('')
    const isPlaying = ref(false)
    // How much of the song has played, from 0 to 1
    const progress = ref(0)
    // The player is there and answers
    const isReady = ref(false)
    const hasFailed = ref(false)
    // Some phones only start the music when the player itself is pressed
    const needsPress = ref(false)
    let controller: SpotifyController | undefined
    // Only the last try counts
    let attempt = 0
    let soundTimer: ReturnType<typeof setTimeout> | undefined
    let answerTimer: ReturnType<typeof setTimeout> | undefined

    const waitForSound = () => {
        clearTimeout(soundTimer)
        needsPress.value = false
        soundTimer = setTimeout(() => {
            needsPress.value = isReady.value && !isPlaying.value
        }, 5000)
    }

    const remove = () => {
        attempt++
        clearTimeout(soundTimer)
        clearTimeout(answerTimer)
        controller?.destroy()
        controller = undefined
        isReady.value = false
        isPlaying.value = false
        place.value?.replaceChildren()
    }

    const giveUp = () => {
        remove()
        loaded.value = ''
        hasFailed.value = true
    }

    const start = async (triesLeft: number) => {
        const id = ++attempt
        // Spotify sometimes answers with an error page, and then the player never gets ready
        clearTimeout(answerTimer)
        answerTimer = setTimeout(() => {
            if (!triesLeft)
                return giveUp()
            remove()
            start(triesLeft - 1)
        }, PATIENCE)

        try {
            const api = await loadApi()
            if (id !== attempt || !place.value)
                return
            const element = document.createElement('div')
            place.value.append(element)
            const first = loaded.value
            api.createController(element, { uri: toUri(first), width: '100%', height: 152 }, (newController) => {
                if (id !== attempt) {
                    newController.destroy()
                    return
                }
                controller = newController
                newController.addListener('playback_update', ({ data }) => {
                    if (controller !== newController)
                        return
                    isPlaying.value = !data.isPaused
                    progress.value = data.duration ? data.position / data.duration : 0
                    if (isPlaying.value)
                        needsPress.value = false
                })
                newController.addListener('ready', () => {
                    if (controller !== newController || isReady.value)
                        return
                    clearTimeout(answerTimer)
                    isReady.value = true
                    // Plays whatever was pressed last
                    if (loaded.value !== first)
                        newController.loadUri(toUri(loaded.value))
                    newController.play()
                    waitForSound()
                })
            })
        }
        catch {
            if (id === attempt)
                giveUp()
        }
    }

    const toggle = (link: string) => {
        if (loaded.value === link) {
            if (isReady.value)
                controller?.togglePlay()
            return
        }

        const isFirst = !loaded.value
        loaded.value = link
        isPlaying.value = false
        progress.value = 0
        hasFailed.value = false

        if (isReady.value) {
            controller?.loadUri(toUri(link))
            controller?.play()
            waitForSound()
        }
        else if (isFirst) {
            start(1)
        }
    }

    onBeforeUnmount(remove)

    return { loaded, isPlaying, progress, isReady, hasFailed, needsPress, toggle }
}
