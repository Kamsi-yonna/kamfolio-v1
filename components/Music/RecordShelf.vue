<template>
    <div ref="shelf" class="record-shelf relative" :class="{ 'record-shelf-flat': !isReady }" @pointerleave="scene?.hover(-1)">
        <canvas ref="canvas" aria-hidden="true" class="pointer-events-none absolute"></canvas>

        <ul class="relative grid" :style="{ gridTemplateColumns: `repeat(${perShelf}, minmax(0, 1fr))` }">
            <li v-for="(record, index) in records" :key="recordKey(record)">
                <button :aria-label="record.spotify ? `Put on ${record.title}, ${record.artist}` : `Number 1. ${record.title}`" class="group block w-full text-left" :class="{ 'record-shelf-shake': recordKey(record) === shaking }" :title="`${record.title}, ${record.artist}`" type="button"
                    @blur="scene?.hover(-1)" @click="emit('pick', record, covers[index]!)" @focus="scene?.hover(index)" @pointerenter="scene?.hover(index)">
                    <span :ref="el => covers[index] = el as HTMLElement" class="record-shelf-sleeve relative block aspect-square">
                        <!-- Without 3D, the record is a flat drawing -->
                        <VinylRecord v-if="!isReady && record.spotify" class="record-shelf-vinyl absolute" :class="{ 'opacity-0': recordKey(record) === current }" :record="record" />
                        <img alt="" class="relative block size-full rounded-[2px] bg-gray-300 dark:bg-gray-800" height="640" loading="lazy" sizes="(min-width: 64rem) 160px, 130px" :src="record.cover || `/records/${record.sleeve}.webp`" :srcset="record.largeCover ? `${record.cover} 300w, ${record.largeCover} 640w` : undefined" width="640" />
                    </span>
                    <span class="record-shelf-label flex items-center gap-2">
                        <span v-if="record.rank" class="text-sm font-bold tabular-nums">{{ record.rank }}</span>
                        <span class="min-w-0">
                            <span class="block truncate text-xs font-medium transition group-hover:text-primary" :class="{ 'text-primary': recordKey(record) === current }">{{ record.title }}</span>
                            <span class="block truncate text-[0.6875rem] leading-tight text-gray-500 dark:text-gray-400">{{ detailOf(record) }}</span>
                        </span>
                    </span>
                </button>
            </li>
        </ul>
    </div>
</template>

<script setup lang="ts">
import type { MusicRecord } from '~/data/music'
import type { createShelfScene } from '~/utils/shelfScene'

const props = defineProps<{
    records: MusicRecord[]
    perShelf: number
    current: string
    shaking: string
    detailOf: (record: MusicRecord) => string
}>()
const emit = defineEmits<{ pick: [record: MusicRecord, cover: HTMLElement] }>()

const shelf = ref<HTMLElement>()
const canvas = ref<HTMLCanvasElement>()
const covers = ref<HTMLElement[]>([])
const isReady = ref(false)
const scene = shallowRef<ReturnType<typeof createShelfScene>>()
const colorMode = useColorMode()

const names = computed(() => props.records.map(recordKey).join())
const currentIndex = computed(() => props.records.findIndex(record => recordKey(record) === props.current))

// What the shelf looks like now. When this changes, it has to be built again
const lookNow = () => [colorMode.value, names.value, shelf.value?.clientWidth].join()
let builtLook = ''

// Three.js only comes in when a shelf is about to be seen
const build = async () => {
    try {
        const { createShelfScene } = await import('~/utils/shelfScene')
        const element = shelf.value
        if (!element || !canvas.value || !isSeen)
            return

        // The picture is a bit bigger than the shelf, to leave room for the shadows
        const style = getComputedStyle(element)
        const spill = Number.parseFloat(style.getPropertyValue('--spill'))
        const above = Number.parseFloat(style.getPropertyValue('--above'))
        const front = Number.parseFloat(style.getPropertyValue('--front'))
        const box = element.getBoundingClientRect()
        const sleeves = props.records.map((_, index) => {
            const sleeve = covers.value[index]!.getBoundingClientRect()
            return { x: sleeve.left - box.left + spill, size: sleeve.width }
        })
        const bottom = covers.value[0]!.getBoundingClientRect().bottom - box.top

        scene.value?.remove()
        const isStill = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        const place = { width: box.width + spill * 2, height: box.height + above, shelfTop: bottom + above, shelfFront: front, left: spill, right: box.width + spill, sleeves }
        scene.value = createShelfScene(canvas.value, props.records, place, colorMode.value === 'dark', isStill)
        scene.value.play(currentIndex.value)
        scene.value.open()
        isReady.value = true
        builtLook = lookNow()
    }
    catch {
        // No 3D in this browser, so the flat shelf stays
        scene.value = undefined
        isReady.value = false
        builtLook = lookNow()
    }
}

let isSeen = false
let observer: IntersectionObserver | undefined

const follow = (event: PointerEvent) => {
    if (event.pointerType === 'touch' || !scene.value || !shelf.value)
        return
    const box = shelf.value.getBoundingClientRect()
    scene.value.follow({ x: event.clientX - box.left, y: event.clientY - box.top })
}
const letGo = () => scene.value?.follow(undefined)

// Phones have no cursor, so there the records lean with the scrolling
const lean = () => {
    if (!scene.value || !shelf.value || !window.matchMedia('(hover: none)').matches)
        return
    const box = shelf.value.getBoundingClientRect()
    const way = 1 - (box.top + box.height) / (window.innerHeight + box.height)
    scene.value.follow({ x: way * box.width, y: box.height * 0.4 })
}
// A shelf that is out of sight waits, and catches up when it comes back
const refresh = () => {
    if (isSeen && builtLook !== lookNow())
        build()
}

onMounted(() => {
    observer = new IntersectionObserver(([entry]) => {
        isSeen = !!entry?.isIntersecting
        const change = isSeen ? 'addEventListener' : 'removeEventListener'
        window[change]('pointermove', follow as EventListener, { passive: true })
        window[change]('scroll', lean, { passive: true })
        document.documentElement[change]('pointerleave', letGo)
        if (isSeen)
            refresh()
        else
            scene.value?.rest()
    }, { rootMargin: '150px' })
    observer.observe(shelf.value!)
    window.addEventListener('resize', refresh)
})
onBeforeUnmount(() => {
    observer?.disconnect()
    isSeen = false
    window.removeEventListener('pointermove', follow)
    window.removeEventListener('scroll', lean)
    window.removeEventListener('resize', refresh)
    document.documentElement.removeEventListener('pointerleave', letGo)
    scene.value?.remove()
})

watch(currentIndex, index => scene.value?.play(index))
watch([names, () => colorMode.value], refresh, { flush: 'post' })
</script>

<style scoped>
.record-shelf {
    --spill: 16;
    --front: 44;
    --above: 40;
    padding: .2rem 0.75rem 5rem;
}

.record-shelf canvas {
    top: calc(var(--above) * -1px);
    left: calc(var(--spill) * -1px);
    width: calc(100% + var(--spill) * 2px);
    height: calc(100% + var(--above) * 1px);
}

.record-shelf ul {
    column-gap: 0.75rem;
}

/* The rest of the width is for the record that sticks out */
.record-shelf-sleeve {
    width: 70%;
}

.record-shelf-label {
    height: calc(var(--front) * 1px);
    margin-top: 2px;
    padding-right: 0.25rem;
}

/* The flat shelf, for before the 3D is there and for browsers without it */
.record-shelf-flat::before {
    content: '';
    position: absolute;
    inset-inline: 0;
    bottom: calc(5rem - 2px);
    height: calc(var(--front) * 1px);
    background: #fff;
    box-shadow: 0 1.5rem 1.5rem -1rem rgb(0 0 0 / 0.35);
}

.dark .record-shelf-flat::before {
    background: #1f1f1d;
}

.record-shelf-vinyl {
    width: 95%;
    top: 4%;
    left: 35%;
}

.record-shelf-shake {
    animation: record-shelf-shake 0.5s;
}

@media (min-width: 64rem) {
    .record-shelf {
        --spill: 48;
        --front: 48;
        padding-inline: 2rem;
    }

    .record-shelf ul {
        column-gap: 1rem;
    }
}

@keyframes record-shelf-shake {
    20%, 60% {
        transform: rotate(-3deg);
    }

    40%, 80% {
        transform: rotate(3deg);
    }
}
</style>
