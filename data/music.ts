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
    // The links to its real cover on Spotify, and to a sharper one
    cover?: string
    largeCover?: string
}

// Spotify only gives this number in Wrapped, so it is changed by hand once a year
export const musicYear = {
    year: 2026,
    minutes: 59141
}

// My 2026. They also fill the crate when Spotify can't be reached
export const records: MusicRecord[] = [
    { title: 'Ask me. I’ll tell you.', artist: 'It’s a secret', note: 'On repeat, number 1', rank: 1, sleeve: 'number-one' },
    { title: 'subtle senses', artist: 'copperplate', note: 'On repeat, number 2', rank: 2, spotify: 'track/19gAk1PFuQmycPkc12Ja1k', cover: 'https://i.scdn.co/image/ab67616d0000b273b66a983e4b1a205cac11f32c', sleeve: 'subtle-senses' },
    { title: 'Do You Ever Wonder?', artist: 'Meltt', note: 'On repeat, number 3', rank: 3, spotify: 'track/0OHZI4XXFZ5zrVIwL0JQNk', cover: 'https://i.scdn.co/image/ab67616d0000b2731605c07acc88a55bc7684d66', sleeve: 'do-you-ever-wonder' },
    { title: 'Of Me and You', artist: 'Yumi Zouma', note: 'On repeat, number 4', rank: 4, spotify: 'track/65KK8PqVPTRRZ1YqQAzvMS', cover: 'https://i.scdn.co/image/ab67616d0000b27364591461d0cd827a04cb50e2', sleeve: 'of-me-and-you' },
    { title: 'El Camino High', artist: 'Moody Joody', note: 'On repeat, number 5', rank: 5, spotify: 'track/3Z2wJWmkgIcfk4Kb0yWFl4', cover: 'https://i.scdn.co/image/ab67616d0000b273ea6ed9c1d84e89f02274cf72', sleeve: 'el-camino-high' },
    { title: 'Drake', artist: 'His top songs', note: 'Led the year', spotify: 'artist/3TVXtAsR1Inumwj472S9r4', sleeve: 'drake' },
    { title: 'Passenger', artist: 'His top songs', note: 'Favourite of all time', spotify: 'artist/0gadJ2b9A4SKsB1RFkBb66', sleeve: 'passenger' },
    { title: 'Boy Alone', artist: 'Omah Lay', note: 'For the night', spotify: 'album/5NLjxx8nRy9ooUmgpOvfem', cover: 'https://i.scdn.co/image/ab67616d0000b27315ceaa196b94c1f61db08d7b', sleeve: 'boy-alone' }
]
