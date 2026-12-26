<template>
    <div class="mx-auto max-w-sm space-y-6">
        <div aria-label="Who are you playing?" class="flex flex-wrap justify-center gap-2" role="group">
            <button v-for="option in modes" :key="option" :aria-pressed="option === mode" class="game-btn" :class="{ 'border-primary! text-primary': option === mode }" type="button" @click="mode = option">
                {{ option }}
            </button>
        </div>

        <p aria-live="polite" class="text-center text-sm">
            <b>X {{ score.X }}</b> · Draws {{ score.draw }} · <b>O {{ score.O }}</b><br />{{ status }}
        </p>

        <div class="grid grid-cols-3 gap-px bg-gray-800 dark:bg-gray-500">
            <button v-for="(mark, cell) in board" :key="cell" :aria-label="`Row ${Math.floor(cell / 3) + 1}, column ${cell % 3 + 1}: ${mark || 'empty'}`"
                class="aspect-square bg-gray-50 p-[22%] transition-colors enabled:hover:bg-gray-200 dark:bg-black dark:enabled:hover:bg-gray-900"
                :class="{ 'bg-cyan-100! dark:bg-cyan-950!': line.includes(cell) }" :disabled="!!mark || !canMove" type="button" @click="play(cell)">
                <svg v-if="mark" aria-hidden="true" class="tic-mark" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="3" viewBox="0 0 24 24">
                    <path v-if="mark === 'X'" d="M4 4L20 20M20 4L4 20" pathLength="1" />
                    <circle v-else class="text-primary" cx="12" cy="12" pathLength="1" r="9" stroke="currentColor" />
                </svg>
            </button>
        </div>

        <div class="flex justify-center">
            <button :class="isOver ? 'game-btn-main' : 'game-btn'" type="button" @click="reset">{{ isOver ? 'Play again' : 'Start over' }}</button>
        </div>
    </div>
</template>

<script setup lang="ts">
type Mark = 'X' | 'O' | ''

const modes = ['Easy', 'Hard', 'Impossible', 'Two players'] as const
const lines = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]]

const mode = useSaved<typeof modes[number]>('x-and-o-mode', 'Hard')
const board = ref<Mark[]>(Array.from({ length: 9 }, () => ''))
const starter = ref<Mark>('X')
const turn = ref<Mark>('X')
const score = ref({ X: 0, O: 0, draw: 0 })
let timer: ReturnType<typeof setTimeout> | undefined

const lineOf = (marks: Mark[]) => lines.find(([a, b, c]) => marks[a!] && marks[a!] === marks[b!] && marks[a!] === marks[c!]) ?? []
const line = computed(() => lineOf(board.value))
const winner = computed(() => board.value[line.value[0] ?? -1] ?? '')
const isOver = computed(() => !!winner.value || board.value.every(Boolean))
const isFriend = computed(() => mode.value === 'Two players')
const canMove = computed(() => !isOver.value && (isFriend.value || turn.value === 'X'))

const status = computed(() => {
    if (winner.value)
        return isFriend.value ? `${winner.value} wins!` : winner.value === 'X' ? 'You win!' : 'Computer wins.'
    if (isOver.value)
        return mode.value === 'Impossible' ? 'A draw. That is as good as it gets.' : 'A draw.'
    return isFriend.value ? `${turn.value} to play.` : turn.value === 'X' ? 'You are X. Your turn.' : 'Computer is thinking…'
})

const play = (cell: number) => {
    board.value[cell] = turn.value
    turn.value = turn.value === 'X' ? 'O' : 'X'
    if (isOver.value)
        score.value[winner.value || 'draw']++
}

const emptyCells = (marks: Mark[]) => marks.flatMap((mark, cell) => mark ? [] : [cell])

// Plays every possible game to the end. Winning sooner is worth more
const rate = (marks: Mark[], player: Mark, depth: number): number => {
    const won = marks[lineOf(marks)[0] ?? -1]
    if (won)
        return won === 'O' ? 10 - depth : depth - 10
    const cells = emptyCells(marks)
    if (!cells.length)
        return 0
    const rates = cells.map(cell => rate(marks.with(cell, player), player === 'X' ? 'O' : 'X', depth + 1))
    return player === 'O' ? Math.max(...rates) : Math.min(...rates)
}

const computerMove = () => {
    const cells = shuffle(emptyCells(board.value))
    // How often it plays without thinking
    const slip = { 'Easy': 0.65, 'Hard': 0.2, 'Impossible': 0, 'Two players': 0 }[mode.value]
    if (Math.random() < slip) {
        play(cells[0]!)
        return
    }
    const rates = cells.map(cell => rate(board.value.with(cell, 'O'), 'X', 1))
    play(cells[rates.indexOf(Math.max(...rates))]!)
}

watch([turn, isOver, mode], () => {
    clearTimeout(timer)
    if (!isFriend.value && turn.value === 'O' && !isOver.value)
        timer = setTimeout(computerMove, 550)
})

// The other side starts the next round
const reset = () => {
    if (isOver.value)
        starter.value = starter.value === 'X' ? 'O' : 'X'
    board.value = board.value.map(() => '')
    turn.value = ''
    nextTick(() => {
        turn.value = starter.value
    })
}

watch(mode, () => {
    score.value = { X: 0, O: 0, draw: 0 }
    starter.value = 'O'
    board.value = Array.from({ length: 9 }, (): Mark => 'X')
    reset()
})

onBeforeUnmount(() => clearTimeout(timer))
</script>

<style scoped>
.tic-mark > * {
    stroke-dasharray: 1;
    animation: tic-draw .35s ease-out;
}

@keyframes tic-draw {
    from {
        stroke-dashoffset: 1;
    }
}
</style>
