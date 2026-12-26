<template>
    <main class="min-h-screen">
        <h1 class="text-2xl font-bold tracking-tight text-zinc-800 dark:text-zinc-100">I listen to music a lot.</h1>

        <section class="mt-10">
            <h2 class="story-heading flex items-center gap-2">
                <template v-if="isLive || isChecking"><Icon aria-hidden="true" class="size-4" name="simple-icons:spotify" />Straight from my Spotify</template>
                <template v-else>Dig through my crate</template>
            </h2>
            <div class="mt-6 grid grid-cols-[minmax(0,1fr)] gap-x-10 gap-y-8 lg:-mx-44 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
                <TurnTable ref="turnTable" :is-empty="isEmpty || isChecking || !record.spotify" :is-playing="isPlaying" :is-spinning="isPlaying || isOnNow" :progress="isPlaying ? progress : liveProgress" :record="record" @press="press" />

                <div class="flex flex-col justify-center">
                    <div class="transition-opacity duration-500" :class="{ 'opacity-0': isChecking }">
                        <div aria-live="polite">
                            <p class="flex items-center gap-2 text-sm text-primary">
                                <span v-if="isOnNow" aria-hidden="true" class="music-live-dot size-2 rounded-full bg-primary"></span>{{ note }}
                            </p>
                            <p class="music-title mt-1 line-clamp-3 text-3xl font-bold tracking-tight text-balance sm:text-4xl" :title="record.title">{{ record.title }}</p>
                            <p class="mt-1 text-gray-600 dark:text-gray-400">{{ record.artist }}</p>
                        </div>
                        <div class="mt-5 flex flex-wrap items-center gap-2">
                            <button v-if="record.spotify" class="game-btn-main" type="button" @click="press">{{ isPlaying ? 'Stop' : isOnNow ? 'Listen with me' : 'Play' }}</button>
                            <button class="game-btn" type="button" @click="surprise">Surprise me</button>
                            <MusicLinks class="ml-1" :record="record" />
                        </div>
                    </div>

                    <!-- Spotify's player goes in here. It only shows once it works -->
                    <div v-show="loaded" class="relative mt-6 h-38 overflow-hidden rounded-xl bg-gray-200 dark:bg-gray-900">
                        <p v-if="!isReady" class="absolute inset-0 grid place-items-center text-sm text-gray-500 dark:text-gray-400">Getting it from Spotify…</p>
                        <div ref="playerPlace" class="transition-opacity" :class="{ 'opacity-0': !isReady }"></div>
                    </div>
                    <p aria-live="polite" class="mt-3 min-h-5 text-sm text-gray-500 dark:text-gray-400">
                        <button v-if="nowRecord && !isOnNow && !problem" class="text-left hover:text-primary" type="button" @click="backToNow">I'm on <b>{{ nowRecord.title }}</b> right now. <span class="text-primary underline-offset-4 hover:underline">Back to it</span></button>
                        <template v-else>{{ hint }}</template>
                    </p>
                </div>

                <RecordCrate ref="crate" class="lg:col-span-2" :current="recordKey(record)" :label="isLive ? 'Last played' : isChecking ? '' : `${crateRecords.length} records`" :records="crateRecords" :shaking="shaking" @pick="putOn" />
            </div>
        </section>

        <template v-if="isLive">
            <section class="mt-20">
                <h2 class="story-heading">Just played</h2>
                <ul class="mt-3">
                    <MusicRow v-for="item in justPlayed" :key="recordKey(item)" :detail="item.artist" :is-current="isCurrent(item)" :is-live="isNow(item)" :record="item" :when="noteOf(item)" @pick="putOn(item, $event)" />
                </ul>
            </section>

            <section v-if="onRepeat.length" class="mt-20">
                <h2 class="story-heading">On repeat these four weeks</h2>
                <ol class="mt-3">
                    <MusicRow v-for="item in onRepeat" :key="recordKey(item)" :detail="item.artist" :is-current="isCurrent(item)" :record="item" @pick="putOn(item, $event)" />
                </ol>
            </section>
        </template>

        <section class="mt-24">
            <h2 class="story-heading mb-6">My {{ musicYear.year }}</h2>
            <MusicYear :minutes="musicYear.minutes" :year="musicYear.year" />
            <ol class="mt-12">
                <MusicRow v-for="item in yearSongs" :key="recordKey(item)" :detail="item.artist" :is-current="isCurrent(item)" :is-shaking="shaking === recordKey(item)" :record="item" @pick="putOn(item, $event)" />
            </ol>
        </section>

        <section class="mt-20">
            <h2 class="story-heading">The favourites</h2>
            <ul class="mt-3">
                <MusicRow v-for="item in favourites" :key="recordKey(item)" :detail="item.note" :is-current="isCurrent(item)" :record="item" @pick="putOn(item, $event)" />
            </ul>
        </section>

        <section class="mt-20">
            <h2 class="story-heading">Trade me a song</h2>
            <p class="story-text">Tell me one you love and I'll give you one of mine.</p>
            <form class="mt-5 flex gap-2" @submit.prevent="trade">
                <label class="sr-only" for="trade-song">Your song</label>
                <input id="trade-song" v-model="offer" autocomplete="off" class="form-input text-base" maxlength="60" placeholder="Your song" required type="text" />
                <button class="game-btn-main" type="submit">Trade</button>
            </form>
            <div aria-live="polite" class="mt-5 min-h-20">
                <div v-if="traded" class="flex items-center gap-4">
                    <span ref="tradedSleeve" class="block size-20 shrink-0 overflow-hidden rounded-sm"><RecordSleeve :record="traded.record" /></span>
                    <div>
                        <p><b>{{ traded.record.title }}</b> by {{ traded.record.artist }}</p>
                        <p class="text-sm text-gray-500 dark:text-gray-400">That's mine, for your {{ traded.offer }}.</p>
                        <button class="mt-1 text-sm font-medium text-primary hover:underline" type="button" @click="putOn(traded.record, tradedSleeve)">Put it on</button>
                    </div>
                </div>
                <p v-else class="text-sm text-gray-500 dark:text-gray-400">Nothing traded yet. You go first.</p>
            </div>
        </section>

        <!-- The record on its way to the turntable -->
        <div v-if="flying" ref="flyingRecord" aria-hidden="true" class="pointer-events-none fixed top-0 left-0 z-40"><VinylRecord class="block w-full" :record="flying" /></div>
    </main>
</template>

<script setup lang="ts">
import type { Song } from '~/data/listening'
import { type MusicRecord, musicYear, records } from '~/data/music'

usePageSeo({
    title: 'Music | Kamsiyonna',
    description: 'What I’m listening to right now, straight from my Spotify. Dig through my crate, put a record on, and trade me a song.'
})

const yearSongs = records.filter(({ rank }) => rank)
const favourites = records.filter(({ rank }) => !rank)

// What is on my Spotify
const { status, listening, checkedAt, liveProgress } = useListening()
const isChecking = computed(() => status.value === 'checking')
const isLive = computed(() => status.value === 'live')

const toRecord = (song: Song, rank?: number): MusicRecord => ({
    title: song.title,
    artist: song.artist,
    note: rank ? `On repeat, number ${rank}` : '',
    rank,
    spotify: `track/${song.id}`,
    cover: song.cover,
    // Songs from my year keep their own sleeve
    sleeve: records.find(({ spotify }) => spotify === `track/${song.id}`)?.sleeve
})

const nowRecord = computed(() => listening.value?.now ? toRecord(listening.value.now) : undefined)
const justPlayed = computed(() => {
    const now = listening.value?.now
    const before = (listening.value?.recent ?? []).filter(({ id }) => id !== now?.id)
    return [...(now ? [now] : []), ...before].slice(0, 10).map(song => toRecord(song))
})
const onRepeat = computed(() => (listening.value?.onRepeat ?? []).map((song, index) => toRecord(song, index + 1)))
const crateRecords = computed(() => {
    if (isChecking.value)
        return []
    return justPlayed.value.length ? justPlayed.value.slice(0, 8) : records
})

const isNow = (item: MusicRecord) => !!nowRecord.value && recordKey(item) === recordKey(nowRecord.value)
const noteOf = (item: MusicRecord) => {
    if (isNow(item))
        return 'Listening now'
    const played = listening.value?.recent.find(({ id }) => `track/${id}` === item.spotify)
    return played ? timeAgo(played.playedAt, checkedAt.value) : 'just now'
}

// The record on the turntable
const record = shallowRef(records.find(({ spotify }) => spotify)!)
const isCurrent = (item: MusicRecord) => !isChecking.value && recordKey(item) === recordKey(record.value)
const isOnNow = computed(() => isNow(record.value))
const note = computed(() => {
    if (record.value.note)
        return isOnNow.value ? 'Listening now' : record.value.note
    const when = noteOf(record.value)
    return isOnNow.value ? when : `Played ${when}`
})

const turnTable = ref<{ platter?: HTMLElement }>()
const crate = ref<{ sleeveOf: (key: string) => HTMLElement | undefined }>()
const flyingRecord = ref<HTMLElement>()
const playerPlace = ref<HTMLElement>()
const flying = shallowRef<MusicRecord>()
const isEmpty = ref(false)
const shaking = ref('')

const { loaded, isPlaying: hasSound, progress, isReady, hasFailed, needsPress, toggle } = useSpotifyPlayer(playerPlace)
const isPlaying = computed(() => hasSound.value && loaded.value === record.value.spotify)

const problem = computed(() => {
    if (hasFailed.value)
        return 'Spotify isn’t answering right now. Try again, or open it with the icons.'
    if (needsPress.value)
        return 'Press play on the Spotify player to start it.'
    return ''
})
const hint = computed(() => {
    if (isChecking.value)
        return ''
    if (problem.value)
        return problem.value
    if (!record.value.spotify)
        return 'This one stays in its wrapping.'
    if (loaded.value)
        return ''
    if (isOnNow.value)
        return 'It spins for as long as I’m listening.'
    if (isLive.value)
        return 'Nothing playing right now. Pick a record and put it on.'
    return 'Pick a record and put it on.'
})

const press = () => record.value.spotify ? toggle(record.value.spotify) : shake(record.value)

const stopSound = () => {
    if (hasSound.value)
        toggle(loaded.value)
}

const shake = async (item: MusicRecord) => {
    shaking.value = ''
    await nextTick()
    shaking.value = recordKey(item)
}

const putOn = (next: MusicRecord, sleeve?: HTMLElement) => {
    // The secret one never comes out
    if (!next.spotify) {
        if (crateRecords.value.includes(next)) {
            cancelFlight()
            stopSound()
            record.value = next
        }
        shake(next)
        return
    }
    if (isCurrent(next) && !flying.value) {
        press()
        showTurnTable()
        return
    }

    isFollowing = isNow(next)
    // Has to happen right after the press, or the browser won't allow sound
    if (loaded.value !== next.spotify || !hasSound.value)
        toggle(next.spotify)
    showTurnTable()
    changeRecord(next, sleeve)
}

let flight = 0
const cancelFlight = () => {
    flight++
    flying.value = undefined
    isEmpty.value = false
}

const changeRecord = async (next: MusicRecord, sleeve?: HTMLElement, isNew = false) => {
    // Only the last pick counts, so a record that is still on its way is dropped
    cancelFlight()
    const id = flight
    record.value = next
    const platter = turnTable.value?.platter
    if (isNew) {
        // A new song first comes up out of the crate
        isEmpty.value = true
        await new Promise(resolve => setTimeout(resolve, 700))
        if (id !== flight)
            return
    }
    sleeve ??= crate.value?.sleeveOf(recordKey(next))
    if (sleeve && platter && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        isEmpty.value = true
        flying.value = next
        await nextTick()
        await fly(flyingRecord.value!, sleeve, platter)
        // Another record was picked in the meantime
        if (id !== flight)
            return
    }
    flying.value = undefined
    isEmpty.value = false
}

const fly = (element: HTMLElement, sleeve: HTMLElement, platter: HTMLElement) => {
    const from = sleeve.getBoundingClientRect()
    const to = platter.getBoundingClientRect()
    const size = from.width * 0.94
    element.getAnimations().forEach(animation => animation.cancel())
    element.style.width = `${to.width}px`
    element.style.transformOrigin = 'top left'
    const at = (x: number, y: number, scale: number) => `translate(${x}px, ${y}px) scale(${scale})`
    const small = size / to.width
    // Up out of the sleeve, then over to the turntable
    return element.animate([
        { transform: at(from.left, from.top, small), opacity: 0 },
        { transform: at(from.left, from.top - size * 0.6, small), opacity: 1, offset: 0.35, easing: 'ease-in-out' },
        { transform: at(to.left, to.top, 1), opacity: 1 }
    ], { duration: 900, easing: 'ease-out', fill: 'forwards' }).finished.catch(() => {})
}

const showTurnTable = () => {
    const top = turnTable.value?.platter?.getBoundingClientRect().top ?? 0
    if (top < 80 || top > window.innerHeight * 0.6)
        window.scrollBy({ top: top - 130, behavior: 'instant' })
}

// When my song changes, the turntable changes with it, unless the visitor has put something else on
let isFollowing = true
watch(listening, () => {
    // With nothing playing, the first answer puts on the last song
    const next = nowRecord.value ?? (record.value.cover ? undefined : justPlayed.value[0])
    if (!next || !isFollowing || isCurrent(next) || hasSound.value || flying.value)
        return
    if (!nowRecord.value) {
        record.value = next
        return
    }
    changeRecord(next, undefined, true)
})

const backToNow = () => {
    isFollowing = true
    stopSound()
    showTurnTable()
    changeRecord(nowRecord.value!)
}

const surprise = () => putOn(shuffle(crateRecords.value.filter(item => item.spotify && !isCurrent(item)))[0]!)

// Gives away the songs on repeat, one after the other
const offer = ref('')
const traded = shallowRef<{ offer: string, record: MusicRecord }>()
const tradedSleeve = ref<HTMLElement>()
let turn = 0
const trade = () => {
    const mine = (onRepeat.value.length ? onRepeat.value : yearSongs).filter(({ spotify }) => spotify)
    traded.value = { offer: offer.value.trim(), record: mine[turn++ % mine.length]! }
    offer.value = ''
}
</script>

<style scoped>
.music-live-dot {
    animation: music-live-dot 1.6s ease-out infinite;
}

@keyframes music-live-dot {
    from {
        box-shadow: 0 0 0 0 color-mix(in srgb, var(--primary) 60%, transparent);
    }

    to {
        box-shadow: 0 0 0 0.5rem transparent;
    }
}
</style>
