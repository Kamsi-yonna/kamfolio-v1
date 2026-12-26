// Everything on the music page
export interface Song {
    title: string
    artist: string
    // The end of the song's Spotify link: open.spotify.com/track/…
    spotify: string
    // The colours of its record label
    colors: [string, string]
}

export const musicYear = {
    year: 2026,
    minutes: 59141
}

// Numbers 2 to 5. Number 1 is a secret on purpose
export const topSongs: Song[] = [
    { title: 'subtle senses', artist: 'copperplate', spotify: '19gAk1PFuQmycPkc12Ja1k', colors: ['#f97316', '#7c2d12'] },
    { title: 'Do You Ever Wonder?', artist: 'Meltt', spotify: '0OHZI4XXFZ5zrVIwL0JQNk', colors: ['#a78bfa', '#312e81'] },
    { title: 'Of Me and You', artist: 'Yumi Zouma', spotify: '65KK8PqVPTRRZ1YqQAzvMS', colors: ['#f9a8d4', '#9d174d'] },
    { title: 'El Camino High', artist: 'Moody Joody', spotify: '3Z2wJWmkgIcfk4Kb0yWFl4', colors: ['#facc15', '#166534'] }
]

export const musicFavourites = [
    { label: 'Led the year', name: 'Drake' },
    { label: 'Favourite of all time', name: 'Passenger' },
    { label: 'For the night', name: 'Boy Alone', by: 'Omah Lay' }
]
