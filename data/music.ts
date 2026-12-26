// The saved part of the music page. The recent songs and what is playing come from Spotify by themselves
export interface MusicRecord {
    title: string
    artist: string
    // What it is to me
    note: string
    // Its place in the top five
    rank?: number
    // The end of its Spotify link, like track/… or artist/… or album/… The secret one has none
    spotify?: string
    // Its drawing in public/records. Without one, a sleeve is drawn from its name
    sleeve?: string
    // The link to its real cover, for songs that come from Spotify
    cover?: string
}

// Spotify only gives this number in Wrapped, so it is changed by hand once a year
export const musicYear = {
    year: 2026,
    minutes: 59141
}

// My 2026. They also fill the crate when Spotify can't be reached
export const records: MusicRecord[] = [
    { title: 'Ask me. I’ll tell you.', artist: 'It’s a secret', note: 'On repeat, number 1', rank: 1, sleeve: 'number-one' },
    { title: 'subtle senses', artist: 'copperplate', note: 'On repeat, number 2', rank: 2, spotify: 'track/19gAk1PFuQmycPkc12Ja1k', sleeve: 'subtle-senses' },
    { title: 'Do You Ever Wonder?', artist: 'Meltt', note: 'On repeat, number 3', rank: 3, spotify: 'track/0OHZI4XXFZ5zrVIwL0JQNk', sleeve: 'do-you-ever-wonder' },
    { title: 'Of Me and You', artist: 'Yumi Zouma', note: 'On repeat, number 4', rank: 4, spotify: 'track/65KK8PqVPTRRZ1YqQAzvMS', sleeve: 'of-me-and-you' },
    { title: 'El Camino High', artist: 'Moody Joody', note: 'On repeat, number 5', rank: 5, spotify: 'track/3Z2wJWmkgIcfk4Kb0yWFl4', sleeve: 'el-camino-high' },
    { title: 'Drake', artist: 'His top songs', note: 'Led the year', spotify: 'artist/3TVXtAsR1Inumwj472S9r4', sleeve: 'drake' },
    { title: 'Passenger', artist: 'His top songs', note: 'Favourite of all time', spotify: 'artist/0gadJ2b9A4SKsB1RFkBb66', sleeve: 'passenger' },
    { title: 'Boy Alone', artist: 'Omah Lay', note: 'For the night', spotify: 'album/5NLjxx8nRy9ooUmgpOvfem', sleeve: 'boy-alone' }
]
