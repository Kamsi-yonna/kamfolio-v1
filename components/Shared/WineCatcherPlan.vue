<template>
    <div>
        <figure class="my-10 rounded-xl border border-gray-300 p-4 dark:border-gray-800 lg:-mx-44 lg:p-8">
            <svg class="h-auto w-full" role="img" viewBox="60 90 880 630" xmlns="http://www.w3.org/2000/svg">
                <title>Floor plan of the Wine Catcher, with the way people walk through it</title>

                <!-- Lit outline of the bottle, on the side and the front -->
                <path class="plan-light" d="M90,420 V610 H872" />

                <!-- Shelves on the left, cold wines at the back, small shelves on the right -->
                <path class="plan-shelf" d="M112,588 H156 V390 Q156,344 202,344 H436 Q486,344 486,300 V250 H452 V302 H112 Z" />
                <path class="plan-cold" d="M456,132 H628 V172 H456 Z" />
                <path class="plan-shelf" d="M866,132 H888 V440 H866 Z" />
                <circle class="plan-shelf" cx="742" cy="476" r="36" />
                <circle class="plan-shelf" cx="742" cy="476" r="20" />

                <!-- Counter -->
                <path class="plan-counter" d="M888,588 H604 Q498,588 498,486 V452 Q498,398 552,398 H690 V440 H568 Q542,440 542,466 V486 Q542,544 604,544 H888 Z" />

                <!-- Walls. The gap at the front is the way in, the thin line is glass -->
                <path class="plan-wall" d="M206,600 H100 V290 H440 V120 H650 M722,120 H900 V600 H876" />
                <path class="plan-glass" d="M100,430 V570 M590,600 H876" />
                <path class="plan-glass" d="M650,120 H722" />

                <g class="plan-name" aria-hidden="true">
                    <text x="296" y="328">Shelves</text>
                    <text x="542" y="157">Cold wines</text>
                    <text x="716" y="572">Counter</text>
                    <text x="600" y="690">Street</text>
                </g>

                <!-- The whole way in grey, and the part already walked on top of it -->
                <path class="plan-way" :d="wholePath" />
                <path ref="walkedPath" class="plan-walked" :d="wholePath" pathLength="1" :stroke-dashoffset="1 - walked" />

                <g v-for="(stop, index) in wineCatcherWalk" :key="stop.place" class="plan-stop" :class="{ 'plan-stop-active': index === current }" @click="walkTo(index)">
                    <circle :cx="stop.x" :cy="stop.y" r="19" />
                    <text :x="stop.x" :y="stop.y + 6">{{ index + 1 }}</text>
                </g>
                <circle v-show="isWalking" class="plan-person" :cx="person.x" :cy="person.y" r="11" />
            </svg>
            <figcaption class="mt-4 text-sm text-gray-500 dark:text-gray-400">The layout, sketched from the 3D model. Not to scale.</figcaption>
        </figure>

        <div class="grid gap-6 sm:grid-cols-[15rem_minmax(0,1fr)]">
            <img :key="stop.image" :alt="stop.alt" class="aspect-4/3 w-full rounded-xl object-cover" height="600" :src="stop.image" width="800" />
            <div class="flex flex-col items-start">
                <div aria-live="polite">
                    <p class="text-sm text-primary">{{ current + 1 }} of {{ wineCatcherWalk.length }}: {{ stop.place }}</p>
                    <h3 class="mt-2 font-medium">{{ stop.heading }}</h3>
                    <p class="mt-2 text-gray-600 dark:text-gray-400">{{ stop.text }}</p>
                </div>
                <div class="mt-5 flex gap-2">
                    <button class="game-btn" :disabled="current === 0" type="button" @click="walkTo(current - 1)">Back</button>
                    <button class="game-btn-main" type="button" @click="walkTo(isLast ? 0 : current + 1)">{{ isLast ? 'Walk again' : 'Keep walking' }}</button>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { wineCatcherWalk } from '~/data/wineCatcher'

const start = wineCatcherWalk[0]!
const wholePath = `M${start.x},${start.y} ${wineCatcherWalk.map(({ path }) => path).join(' ')}`

const current = ref(0)
const stop = computed(() => wineCatcherWalk[current.value]!)
const isLast = computed(() => current.value === wineCatcherWalk.length - 1)

const walkedPath = ref<SVGPathElement>()
const person = ref({ x: start.x, y: start.y })
const isWalking = ref(false)

// How much of the way is behind you, from 0 to 1
const walked = ref(0)

// How far along the way each stop is, from 0 to 1
let distances: number[] = []
let wholeLength = 0
let frame = 0

onMounted(() => {
    wholeLength = walkedPath.value!.getTotalLength()
    let pathSoFar = `M${start.x},${start.y}`
    distances = wineCatcherWalk.map(({ path }) => {
        if (!path)
            return 0
        pathSoFar += ` ${path}`
        const part = document.createElementNS('http://www.w3.org/2000/svg', 'path')
        part.setAttribute('d', pathSoFar)
        return part.getTotalLength() / wholeLength
    })
    new Image().src = wineCatcherWalk[1]!.image
})
onBeforeUnmount(() => cancelAnimationFrame(frame))

const walkTo = (index: number) => {
    cancelAnimationFrame(frame)
    current.value = index

    // Gets the next picture ready
    const next = wineCatcherWalk[index + 1]
    if (next)
        new Image().src = next.image

    const from = walked.value
    const to = distances[index] ?? 0
    const place = (amount: number) => {
        walked.value = amount
        const { x, y } = walkedPath.value!.getPointAtLength(amount * wholeLength)
        person.value = { x, y }
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        isWalking.value = false
        place(to)
        return
    }

    const time = Math.min(600 + Math.abs(to - from) * 2600, 2200)
    const began = performance.now()
    isWalking.value = true
    const step = (now: number) => {
        const progress = Math.min(Math.max(now - began, 0) / time, 1)
        const eased = progress < 0.5 ? 2 * progress ** 2 : 1 - (2 - 2 * progress) ** 2 / 2
        place(from + (to - from) * eased)
        isWalking.value = progress < 1
        if (progress < 1)
            frame = requestAnimationFrame(step)
    }
    step(began)
}
</script>

<style scoped>
.plan-wall,
.plan-glass,
.plan-light,
.plan-way,
.plan-walked {
    fill: none;
}

.plan-wall {
    stroke: currentColor;
    stroke-width: 12;
}

.plan-glass {
    stroke: currentColor;
    stroke-width: 3;
    opacity: 0.6;
}

.plan-light {
    stroke: #f59e0b;
    stroke-width: 5;
    stroke-linejoin: round;
    filter: drop-shadow(0 0 8px #f59e0b);
}

.plan-shelf {
    fill: rgb(74 124 89 / 0.25);
    stroke: #4a7c59;
    stroke-width: 2;
}

.plan-counter {
    fill: rgb(74 124 89 / 0.5);
    stroke: #4a7c59;
    stroke-width: 2;
}

.plan-cold {
    fill: rgb(6 182 212 / 0.2);
    stroke: var(--color-cyan-500);
    stroke-width: 2;
}

.plan-name text {
    fill: currentColor;
    font-size: 17px;
    text-anchor: middle;
}

.plan-way {
    stroke: currentColor;
    stroke-width: 3;
    stroke-dasharray: 2 10;
    stroke-linecap: round;
    opacity: 0.5;
}

.plan-walked {
    stroke: var(--color-cyan-500);
    stroke-width: 5;
    stroke-dasharray: 1;
    stroke-linecap: round;
}

.plan-stop {
    cursor: pointer;
}

.plan-stop circle {
    fill: #fff;
    stroke: var(--color-cyan-500);
    stroke-width: 3;
    transition: fill 0.3s;
}

.plan-stop text {
    fill: #171717;
    font-size: 17px;
    font-weight: 600;
    text-anchor: middle;
}

.plan-stop:hover circle,
.plan-stop-active circle {
    fill: var(--color-cyan-400);
}

.plan-person {
    fill: #f59e0b;
    stroke: #fff;
    stroke-width: 3;
}

/* The plan is small on phones, so its words need to be bigger */
@media (max-width: 40rem) {
    .plan-name text {
        font-size: 27px;
    }

    .plan-stop circle {
        r: 26px;
    }

    .plan-stop text {
        font-size: 26px;
        transform: translateY(3px);
    }

    .plan-person {
        r: 17px;
    }
}
</style>
