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
                    <div class="music-record aspect-square rounded-full" :style="recordStyle">
                        <div class="music-label"></div>
                    </div>
                    <div class="music-arm"></div>
                </div>

                <ol>
                    <li class="flex items-center gap-4 border-b border-gray-300 py-3 dark:border-gray-800">
                        <span class="w-4 text-sm text-gray-500 tabular-nums dark:text-gray-400">1</span>
                        <span class="text-gray-500 dark:text-gray-400">Ask me. I'll tell you.</span>
                    </li>
                    <li v-for="(song, index) in topSongs" :key="song.title" class="flex items-center gap-2 border-b border-gray-300 last:border-b-0 dark:border-gray-800">
                        <button :aria-pressed="index === picked" class="group flex min-w-0 flex-1 items-center gap-4 py-3 text-left" type="button" @click="picked = index">
                            <span class="w-4 text-sm text-gray-500 tabular-nums dark:text-gray-400">{{ index + 2 }}</span>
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
            <p aria-live="polite" class="mt-5 min-h-14">
                <template v-if="traded">
                    <b>{{ traded.song.title }}</b> by {{ traded.song.artist }}.
                    <span class="block text-sm text-gray-500 dark:text-gray-400">That's mine, for your {{ traded.offer }}.</span>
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

const search = ({ title, artist }: Song) => encodeURIComponent(`${title} ${artist}`)
const players = [
    { name: 'Spotify', icon: 'simple-icons:spotify', find: (song: Song) => `https://open.spotify.com/search/${search(song)}` },
    { name: 'Apple Music', icon: 'simple-icons:applemusic', find: (song: Song) => `https://music.apple.com/search?term=${search(song)}` }
]

const picked = ref(0)
const recordStyle = computed(() => {
    const [light, dark] = topSongs[picked.value]!.colors
    return { '--label-light': light, '--label-dark': dark }
})

const offer = ref('')
const traded = ref<{ offer: string, song: Song }>()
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
    animation: music-spin 6s linear infinite;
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
    transform: rotate(24deg);
    transform-origin: top;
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
