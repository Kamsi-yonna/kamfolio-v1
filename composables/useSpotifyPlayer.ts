// Plays songs with Spotify's own player. It needs no keys, and people without an account hear a short preview.
// Nothing is loaded from Spotify until somebody presses play
interface SpotifyController {
    loadUri: (uri: string) => void
    play: () => void
    togglePlay: () => void
    destroy: () => void
    addListener: (event: string, listener: (event: { data: { isPaused: boolean } }) => void) => void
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

// The place is the element that the player goes in
export const useSpotifyPlayer = (place: Ref<HTMLElement | undefined>) => {
    const loadedTrack = ref('')
    const isPlaying = ref(false)
    const hasFailed = ref(false)
    let controller: SpotifyController | undefined
    let hasLeft = false

    const toggle = async (track: string) => {
        if (controller && loadedTrack.value === track) {
            controller.togglePlay()
            return
        }

        const uri = `spotify:track:${track}`
        const isFirst = !loadedTrack.value
        loadedTrack.value = track
        isPlaying.value = false
        hasFailed.value = false

        if (controller) {
            controller.loadUri(uri)
            controller.play()
            return
        }

        // The player is already on its way, and plays whatever was pressed last
        if (!isFirst)
            return

        try {
            const api = await loadApi()
            if (hasLeft || !place.value)
                return
            const element = document.createElement('div')
            place.value.append(element)
            const firstUri = `spotify:track:${loadedTrack.value}`
            api.createController(element, { uri: firstUri, width: '100%', height: 80 }, (newController) => {
                if (hasLeft) {
                    newController.destroy()
                    return
                }
                controller = newController
                controller.addListener('playback_update', ({ data }) => {
                    isPlaying.value = !data.isPaused
                })
                controller.addListener('ready', () => {
                    const lastUri = `spotify:track:${loadedTrack.value}`
                    if (lastUri !== firstUri)
                        newController.loadUri(lastUri)
                    newController.play()
                })
            })
        }
        catch {
            loadedTrack.value = ''
            hasFailed.value = true
        }
    }

    onBeforeUnmount(() => {
        hasLeft = true
        controller?.destroy()
    })

    return { loadedTrack, isPlaying, hasFailed, toggle }
}
