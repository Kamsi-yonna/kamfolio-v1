<template>
    <main class="min-h-screen">
        <h1 class="text-2xl font-bold tracking-tight text-zinc-800 dark:text-zinc-100">I listen to music a lot.</h1>

        <p class="mt-10 text-6xl font-bold tracking-tighter tabular-nums sm:text-8xl">
            <span aria-hidden="true">{{ shownMinutes.toLocaleString('en') }}</span>
            <span class="sr-only">{{ musicYear.minutes.toLocaleString('en') }}</span>
        </p>
        <p class="mt-2 text-gray-600 dark:text-gray-400">
            minutes in {{ musicYear.year }}. That's {{ Math.round(musicYear.minutes / 365) }} minutes a day,
            or {{ Math.floor(musicYear.minutes / 1440) }} days straight. No be lie.
        </p>

        <section class="mt-20">
            <h2 class="story-heading">On repeat this year</h2>
            <div class="mt-6 grid items-center gap-8 sm:grid-cols-[15rem_minmax(0,1fr)] sm:gap-10">
                <!-- The record changes with the song that is picked -->
                <div aria-hidden="true" class="relative mx-auto w-56 sm:w-full">
                    <div class="music-record aspect-square rounded-full" :class="{ 'music-record-on': isPickedPlaying }" :style="recordStyle">
                        <div class="music-label"></div>
                    </div>
                    <div class="music-arm" :class="{ 'music-arm-on': isPickedPlaying }"></div>
                </div>

                <ol>
                    <li class="flex items-center gap-4 border-b border-gray-300 py-3 dark:border-gray-800">
                        <span class="w-4 text-sm text-gray-500 tabular-nums dark:text-gray-400">1</span>
                        <span class="text-gray-500 dark:text-gray-400">Ask me. I'll tell you.</span>
                    </li>
                    <li v-for="(song, index) in topSongs" :key="song.title" class="flex items-center gap-2 border-b border-gray-300 last:border-b-0 dark:border-gray-800">
                        <button :aria-label="`${isSongPlaying(song) ? 'Pause' : 'Play'} ${song.title} by ${song.artist}`" class="group flex min-w-0 flex-1 items-center gap-4 py-3 text-left" type="button" @click="playSong(index)">
                            <span class="relative w-4 text-sm text-gray-500 tabular-nums dark:text-gray-400">
                                <span class="group-hover:opacity-0 group-focus-visible:opacity-0" :class="{ 'opacity-0': isSongPlaying(song) }">{{ index + 2 }}</span>
                                <Icon aria-hidden="true" class="absolute top-0.5 -left-0.5 size-4 text-primary group-hover:opacity-100 group-focus-visible:opacity-100" :class="isSongPlaying(song) ? 'opacity-100' : 'opacity-0'"
                                    :name="isSongPlaying(song) ? 'solar:pause-bold' : 'solar:play-bold'" />
                            </span>
                            <span class="min-w-0">
                                <span class="block truncate transition group-hover:text-primary" :class="{ 'text-primary': index === picked }">{{ song.title }}</span>
                                <span class="block truncate text-sm text-gray-500 dark:text-gray-400">{{ song.artist }}</span>
                            </span>
                        </button>
                        <a v-for="player in players" :key="player.name" :aria-label="`Find ${song.title} on ${player.name}`" class="p-2 text-gray-500 hover:text-primary dark:text-gray-400"
                            :href="player.find(song)" rel="noopener" target="_blank">
                            <Icon aria-hidden="true" class="block size-5" :name="player.icon" />
                        </a>
                    </li>
                </ol>
            </div>

            <!-- Spotify's player goes in here -->
            <div class="mt-6 overflow-hidden rounded-xl" :class="{ 'min-h-20 bg-gray-100 dark:bg-gray-900': loadedTrack }"><div ref="playerPlace"></div></div>
            <p aria-live="polite" class="mt-3 text-sm text-gray-500 dark:text-gray-400">
                {{ hasFailed ? 'Spotify didn’t load. You can still open the song with the icons.' : 'Press a song to hear it.' }}
            </p>
        </section>

        <section class="mt-20">
            <h2 class="story-heading">The favourites</h2>
            <dl class="mt-6 grid gap-6 sm:grid-cols-3">
                <div v-for="favourite in musicFavourites" :key="favourite.label" class="border-t border-gray-300 pt-4 dark:border-gray-800">
                    <dt class="text-sm text-gray-500 dark:text-gray-400">{{ favourite.label }}</dt>
                    <dd class="mt-1 text-xl font-bold">{{ favourite.name }}</dd>
                    <dd v-if="favourite.by" class="text-sm text-gray-500 dark:text-gray-400">by {{ favourite.by }}</dd>
                </div>
            </dl>
        </section>

        <section class="mt-20">
            <h2 class="story-heading">Trade me a song</h2>
            <p class="story-text">Tell me one you love and I'll give you one of mine.</p>
            <form class="mt-5 flex gap-2" @submit.prevent="trade">
                <label class="sr-only" for="trade-song">Your song</label>
                <input id="trade-song" v-model="offer" autocomplete="off" class="form-input text-base" maxlength="60" placeholder="Your song" required type="text" />
                <button class="game-btn-main" type="submit">Trade</button>
            </form>
            <p aria-live="polite" class="mt-5 min-h-28">
                <template v-if="traded">
                    <b>{{ traded.song.title }}</b> by {{ traded.song.artist }}.
                    <span class="block text-sm text-gray-500 dark:text-gray-400">That's mine, for your {{ traded.offer }}.</span>
                    <button class="game-btn mt-3" type="button" @click="playSong(topSongs.indexOf(traded.song))">{{ isSongPlaying(traded.song) ? 'Pause it' : 'Play it' }}</button>
                </template>
                <span v-else class="text-sm text-gray-500 dark:text-gray-400">Nothing traded yet. You go first.</span>
            </p>
        </section>
    </main>
</template>

<script setup lang="ts">
import type { Song } from '~/data/music'
import { musicFavourites, musicYear, topSongs } from '~/data/music'

usePageSeo({
    title: 'Music | Kamsiyonna',
    description: `${musicYear.minutes.toLocaleString('en')} minutes of music in ${musicYear.year}. What I had on repeat, my favourites, and a song trade.`
})

const players = [
    { name: 'Spotify', icon: 'simple-icons:spotify', find: (song: Song) => `https://open.spotify.com/track/${song.spotify}` },
    { name: 'Apple Music', icon: 'simple-icons:applemusic', find: (song: Song) => `https://music.apple.com/search?term=${encodeURIComponent(`${song.title} ${song.artist}`)}` }
]

const picked = ref(0)
const recordStyle = computed(() => {
    const [light, dark] = topSongs[picked.value]!.colors
    return { '--label-light': light, '--label-dark': dark }
})

const playerPlace = ref<HTMLElement>()
const { loadedTrack, isPlaying, hasFailed, toggle } = useSpotifyPlayer(playerPlace)
const isSongPlaying = (song: Song) => isPlaying.value && loadedTrack.value === song.spotify
const isPickedPlaying = computed(() => isSongPlaying(topSongs[picked.value]!))
const playSong = (index: number) => {
    picked.value = index
    toggle(topSongs[index]!.spotify)
}

const offer = ref('')
const traded = shallowRef<{ offer: string, song: Song }>()
let turn = 0
const trade = () => {
    const song = topSongs[turn++ % topSongs.length]!
    traded.value = { offer: offer.value.trim(), song }
    picked.value = topSongs.indexOf(song)
    offer.value = ''
}

// Counts up to the minutes when the page opens
const shownMinutes = ref(musicYear.minutes)
let frame = 0
onMounted(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches)
        return

    const start = performance.now()
    const count = (now: number) => {
        const progress = Math.min(Math.max(now - start, 0) / 1800, 1)
        shownMinutes.value = Math.round(musicYear.minutes * (1 - (1 - progress) ** 4))
        if (progress < 1)
            frame = requestAnimationFrame(count)
    }
    count(start)
})
onBeforeUnmount(() => cancelAnimationFrame(frame))
</script>

<style scoped>
.music-record {
    display: grid;
    place-items: center;
    background:
        conic-gradient(from 20deg, transparent 0 8%, rgb(255 255 255 / .14) 12%, transparent 17% 50%, rgb(255 255 255 / .14) 58%, transparent 65%),
        repeating-radial-gradient(circle, #171717 0 2px, #262626 2px 4px);
    box-shadow: 0 1rem 2.5rem rgb(0 0 0 / .18);
    animation: music-spin 3s linear infinite paused;
}

.music-record-on {
    animation-play-state: running;
}

.music-label {
    width: 36%;
    aspect-ratio: 1;
    border-radius: 50%;
    background:
        radial-gradient(circle, #fafafa 0 7%, transparent 8%),
        linear-gradient(135deg, var(--label-light) 50%, var(--label-dark) 50%);
}

.music-arm {
    position: absolute;
    top: -2%;
    right: 2%;
    width: 4px;
    height: 48%;
    border-radius: 4px;
    background: #a3a3a3;
    transform: rotate(-4deg);
    transform-origin: top;
    transition: transform 0.8s ease;
}

/* The arm moves onto the record when a song plays */
.music-arm-on {
    transform: rotate(24deg);
}

.music-arm::before {
    content: '';
    position: absolute;
    top: -8px;
    left: -8px;
    width: 20px;
    height: 20px;
    border-radius: 50%;
    background: #737373;
}

.music-arm::after {
    content: '';
    position: absolute;
    bottom: -4px;
    left: -3px;
    width: 10px;
    height: 18px;
    border-radius: 2px;
    background: #737373;
}

@keyframes music-spin {
    to {
        transform: rotate(1turn);
    }
}
</style>
