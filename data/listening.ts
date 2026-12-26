// What the music page gets from Spotify, through netlify/functions/listening.ts
export interface Song {
    // The end of its Spotify link
    id: string
    title: string
    artist: string
    // The links to its cover, and to a sharper one
    cover: string
    largeCover: string
    // In milliseconds
    length: number
}

export interface Listening {
    // False until Spotify is connected, and when it can't be reached
    isConnected: boolean
    // Null when nothing is playing
    now: Song & { startedAt: number } | null
    // The last songs, newest first
    recent: (Song & { playedAt: number })[]
    // The top five of the last four weeks
    onRepeat: Song[]
}
