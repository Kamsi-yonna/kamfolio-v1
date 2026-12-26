<template>
    <div class="mx-auto max-w-xl space-y-5">
        <div class="flex flex-wrap items-center justify-between gap-4">
            <GameLevels v-model="level" :done="done" :total="Math.max(10, level, ...done)" />
        </div>
        <div class="flex justify-between text-sm tabular-nums">
            <p>{{ goal }}</p>
            <p class="text-gray-500 dark:text-gray-400">{{ steps }} {{ steps === 1 ? 'step' : 'steps' }} · {{ time }}</p>
        </div>

        <canvas ref="canvas" :aria-label="`Maze level ${level}. ${goal}`" class="aspect-square w-full touch-none rounded-xl border border-gray-800 bg-white dark:border-gray-600 dark:bg-gray-950" role="img"
            @pointerdown="startSwipe" @pointermove="swipe" @pointerup="endSwipe" @pointercancel="endSwipe"></canvas>

        <GameResult v-if="isOut" :text="`${steps} steps in ${time}. The shortest way is ${maze.best}.`" title="You are out!">
            <button class="game-btn-main" type="button" @click="level++">Level {{ level + 1 }}</button>
            <button class="game-btn" type="button" @click="build">Another level {{ level }}</button>
        </GameResult>
        <div v-else class="flex items-end justify-between gap-4">
            <div class="flex gap-2">
                <button class="game-btn" type="button" @click="restart">Start again</button>
                <button class="game-btn" type="button" @click="build">New maze</button>
            </div>
            <div class="grid grid-cols-3 gap-1">
                <button v-for="pad in pads" :key="pad.step" :aria-label="pad.step" class="size-12 rounded-lg border border-gray-400 text-lg transition hover:border-primary active:bg-primary dark:border-gray-600" :class="pad.place"
                    type="button" @click="run(pad.step)">
                    {{ pad.arrow }}
                </button>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import type { MazeStep } from '~/utils/maze'

const level = useSaved('maze-level', 1)
const done = useSaved<number[]>('maze-done', [])
const maze = shallowRef(makeMaze(level.value))
const player = ref(maze.value.start)
const found = ref<number[]>([])
const trail = ref(new Set<number>([maze.value.start]))
const steps = ref(0)
const seconds = ref(0)
const isOut = ref(false)
const canvas = ref<HTMLCanvasElement | null>(null)
const colorMode = useColorMode()

const time = useGameTimer(seconds, computed(() => steps.value > 0 && !isOut.value))
const keysLeft = computed(() => maze.value.keys.length - found.value.length)
const goal = computed(() => {
    const light = maze.value.torch ? ' in the dark' : ''
    return keysLeft.value ? `Find ${keysLeft.value} ${keysLeft.value === 1 ? 'key' : 'keys'}${light}` : `Get to the door${light}`
})

const pads: { step: MazeStep, arrow: string, place: string }[] = [
    { step: 'up', arrow: '↑', place: 'col-start-2' },
    { step: 'left', arrow: '←', place: 'col-start-1' },
    { step: 'down', arrow: '↓', place: 'col-start-2' },
    { step: 'right', arrow: '→', place: 'col-start-3' }
]

// The dot glides to its square instead of jumping
let shownX = 0
let shownY = 0
let frame = 0

const draw = () => {
    const context = canvas.value?.getContext('2d')
    if (!canvas.value || !context)
        return

    const isDark = colorMode.value === 'dark'
    const { columns, open, exit, keys, torch } = maze.value
    const width = canvas.value.clientWidth
    const ratio = window.devicePixelRatio || 1
    if (canvas.value.width !== Math.round(width * ratio)) {
        canvas.value.width = Math.round(width * ratio)
        canvas.value.height = Math.round(width * ratio)
    }

    const edge = 10
    const cell = (width - edge * 2) / columns
    const x = (square: number) => edge + (square % columns) * cell
    const y = (square: number) => edge + Math.floor(square / columns) * cell
    const middle = cell / 2
    const accent = isDark ? '#22d3ee' : '#0891b2'
    const ink = isDark ? '#d4d4d4' : '#262626'

    context.setTransform(ratio, 0, 0, ratio, 0, 0)
    context.clearRect(0, 0, width, width)

    // Where you have been
    context.fillStyle = isDark ? '#164e6366' : '#cffafe'
    trail.value.forEach(square => context.fillRect(x(square), y(square), cell + 0.5, cell + 0.5))

    // The door
    const isLocked = keysLeft.value > 0
    context.fillStyle = isLocked ? (isDark ? '#737373' : '#a3a3a3') : accent
    context.beginPath()
    context.roundRect(x(exit) + cell * 0.24, y(exit) + cell * 0.14, cell * 0.52, cell * 0.76, [cell * 0.26, cell * 0.26, 0, 0])
    context.fill()
    context.fillStyle = isDark ? '#0a0a0a' : '#ffffff'
    context.beginPath()
    context.arc(x(exit) + cell * 0.62, y(exit) + cell * 0.56, cell * 0.06, 0, Math.PI * 2)
    context.fill()

    // The keys
    context.strokeStyle = isDark ? '#fbbf24' : '#b45309'
    context.lineWidth = Math.max(1.5, cell * 0.1)
    keys.filter(key => !found.value.includes(key)).forEach((key) => {
        context.beginPath()
        context.arc(x(key) + cell * 0.32, y(key) + middle, cell * 0.15, 0, Math.PI * 2)
        context.moveTo(x(key) + cell * 0.47, y(key) + middle)
        context.lineTo(x(key) + cell * 0.82, y(key) + middle)
        context.lineTo(x(key) + cell * 0.82, y(key) + cell * 0.68)
        context.moveTo(x(key) + cell * 0.67, y(key) + middle)
        context.lineTo(x(key) + cell * 0.67, y(key) + cell * 0.64)
        context.stroke()
    })

    // The walls
    context.strokeStyle = ink
    context.lineWidth = Math.max(1.5, Math.min(3, cell * 0.12))
    context.lineCap = 'round'
    context.beginPath()
    open.forEach((ways, square) => {
        if (!ways.has('up')) {
            context.moveTo(x(square), y(square))
            context.lineTo(x(square) + cell, y(square))
        }
        if (!ways.has('left')) {
            context.moveTo(x(square), y(square))
            context.lineTo(x(square), y(square) + cell)
        }
    })
    context.moveTo(width - edge, edge)
    context.lineTo(width - edge, width - edge)
    context.lineTo(edge, width - edge)
    context.stroke()

    const playerX = edge + shownX * cell + middle
    const playerY = edge + shownY * cell + middle

    // Everything outside the torch is dark. The light comes back when you are out
    if (torch && !isOut.value) {
        const light = context.createRadialGradient(playerX, playerY, cell * 0.6, playerX, playerY, cell * torch)
        light.addColorStop(0, '#0a0a0a00')
        light.addColorStop(0.65, '#0a0a0a55')
        light.addColorStop(1, '#0a0a0a')
        context.fillStyle = light
        context.fillRect(0, 0, width, width)
    }

    context.fillStyle = torch && !isOut.value ? '#22d3ee' : accent
    context.beginPath()
    context.arc(playerX, playerY, cell * 0.3, 0, Math.PI * 2)
    context.fill()
}

const glide = () => {
    const targetX = player.value % maze.value.columns
    const targetY = Math.floor(player.value / maze.value.columns)
    const isClose = Math.abs(targetX - shownX) + Math.abs(targetY - shownY) < 0.02
    shownX = isClose ? targetX : shownX + (targetX - shownX) * 0.4
    shownY = isClose ? targetY : shownY + (targetY - shownY) * 0.4
    draw()
    frame = isClose ? 0 : requestAnimationFrame(glide)
}

const move = (step: MazeStep) => {
    if (isOut.value || !maze.value.open[player.value]!.has(step))
        return false

    player.value = nextSquare(maze.value, player.value, step)
    trail.value.add(player.value)
    steps.value++

    if (maze.value.keys.includes(player.value) && !found.value.includes(player.value))
        found.value.push(player.value)

    if (player.value === maze.value.exit && !keysLeft.value) {
        isOut.value = true
        if (!done.value.includes(level.value))
            done.value.push(level.value)
    }

    if (!frame)
        frame = requestAnimationFrame(glide)
    return true
}

// Keeps going until there is a choice to make, so nobody has to press 40 times
let runTimer: ReturnType<typeof setTimeout> | undefined
const run = (step: MazeStep) => {
    clearTimeout(runTimer)
    if (!move(step))
        return

    const isChoice = maze.value.open[player.value]!.size !== 2
    const isSomething = player.value === maze.value.exit || maze.value.keys.includes(player.value)
    if (!isChoice && !isSomething && !isOut.value)
        runTimer = setTimeout(run, 45, step)
}

let from: { x: number, y: number } | undefined
const startSwipe = (event: PointerEvent) => {
    from = { x: event.clientX, y: event.clientY }
    canvas.value?.setPointerCapture(event.pointerId)
}
const swipe = (event: PointerEvent) => {
    if (!from)
        return
    const across = event.clientX - from.x
    const along = event.clientY - from.y
    if (Math.max(Math.abs(across), Math.abs(along)) < 24)
        return
    run(Math.abs(across) > Math.abs(along) ? (across > 0 ? 'right' : 'left') : (along > 0 ? 'down' : 'up'))
    from = { x: event.clientX, y: event.clientY }
}
const endSwipe = () => {
    from = undefined
}

useGameKeys((key) => {
    const moves: Record<string, MazeStep> = {
        ArrowUp: 'up', ArrowRight: 'right', ArrowDown: 'down', ArrowLeft: 'left', w: 'up', d: 'right', s: 'down', a: 'left'
    }
    const step = moves[key] ?? moves[key.toLowerCase()]
    if (!step)
        return false
    clearTimeout(runTimer)
    move(step)
    return true
})

const restart = () => {
    clearTimeout(runTimer)
    player.value = maze.value.start
    found.value = []
    trail.value = new Set([maze.value.start])
    steps.value = 0
    seconds.value = 0
    isOut.value = false
    shownX = 0
    shownY = 0
    draw()
}

const build = () => {
    maze.value = makeMaze(level.value)
    restart()
}

watch(level, build)
watch(() => colorMode.value, () => nextTick(draw))

let observer: ResizeObserver | undefined
onMounted(() => {
    observer = new ResizeObserver(draw)
    observer.observe(canvas.value!)
})
onBeforeUnmount(() => {
    observer?.disconnect()
    cancelAnimationFrame(frame)
    clearTimeout(runTimer)
})
</script>
