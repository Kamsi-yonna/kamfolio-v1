// What I'm listening to, for the music page
import type { Listening, Song } from '../../data/listening'
import { askSpotify, getAccessToken, hasKeys, NotConnected } from '../spotify/account'

export const config = { path: '/api/listening' }

interface SpotifyTrack {
    id: string | null
    name: string
    duration_ms: number
    artists: { name: string }[]
    album: { images: { url: string, width: number | null }[] }
}

interface NowPlaying {
    is_playing: boolean
    progress_ms: number | null
    currently_playing_type: string
    item: SpotifyTrack | null
}

const toSong = (track: SpotifyTrack): Song => ({
    id: track.id!,
    title: track.name,
    artist: track.artists.map(({ name }) => name).join(', '),
    // They come widest first, and the smallest one that is still sharp is enough
    cover: (track.album.images.findLast(({ width }) => (width ?? 0) >= 200) ?? track.album.images[0])?.url ?? '',
    largeCover: track.album.images[0]?.url ?? '',
    length: track.duration_ms
})

// Songs that aren't on Spotify itself have no id, and can't be played here
const onSpotify = (track: SpotifyTrack | null): track is SpotifyTrack => !!track?.id

const readListening = async (): Promise<Listening> => {
    const token = await getAccessToken()
    const [now, recent, top] = await Promise.all([
        askSpotify<NowPlaying>('/me/player/currently-playing', token),
        askSpotify<{ items: { track: SpotifyTrack, played_at: string }[] }>('/me/player/recently-played?limit=50', token),
        askSpotify<{ items: SpotifyTrack[] }>('/me/top/tracks?time_range=short_term&limit=5', token)
    ])

    // Podcasts and adverts are left out
    const isSong = now?.is_playing && now.currently_playing_type === 'track' && onSpotify(now.item)
    return {
        isConnected: true,
        now: isSong ? { ...toSong(now.item!), startedAt: Date.now() - (now.progress_ms ?? 0) } : null,
        // A song that was played more than once only shows its last time
        recent: (recent?.items ?? [])
            .filter(({ track }, index, all) => onSpotify(track) && all.findIndex(other => other.track.id === track.id) === index)
            .slice(0, 12)
            .map(({ track, played_at }) => ({ ...toSong(track), playedAt: Date.parse(played_at) })),
        onRepeat: (top?.items ?? []).filter(onSpotify).map(toSong)
    }
}

// Netlify keeps an answer for a few seconds, so many visitors are still one question to Spotify
const answer = (body: Listening, seconds: number) => Response.json(body, {
    headers: {
        'Cache-Control': 'public, max-age=0, must-revalidate',
        'Netlify-CDN-Cache-Control': `public, durable, s-maxage=${seconds}`
    }
})

const nothing: Listening = { isConnected: false, now: null, recent: [], onRepeat: [] }

export default async () => {
    if (!hasKeys())
        return answer(nothing, 60)
    try {
        return answer(await readListening(), 20)
    }
    catch (error) {
        console.error(error)
        // The page shows the saved records until it works again
        return answer(nothing, error instanceof NotConnected ? 30 : 10)
    }
}
