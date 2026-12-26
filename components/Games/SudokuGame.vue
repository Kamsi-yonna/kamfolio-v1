<template>
    <div class="space-y-6">
        <div class="flex flex-wrap items-center justify-between gap-4">
            <GameLevels v-model="level" :done="done" />
            <div class="text-sm tabular-nums text-gray-500 dark:text-gray-400">{{ time }}</div>
        </div>

        <div class="grid items-start gap-6 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] md:gap-10">
            <div class="sudoku-grid grid grid-cols-9 overflow-hidden rounded-lg border-2 border-gray-900 bg-white dark:border-gray-400 dark:bg-gray-900">
                <button v-for="(number, cell) in game.entry" :key="cell" :aria-label="labelOf(cell)" class="relative aspect-square min-w-0 border-gray-300 dark:border-gray-700" :class="[
                    cellBorder(cell),
                    cell === selected ? 'bg-primary text-black' : isSame(cell) ? 'bg-cyan-200 dark:bg-cyan-900' : neighbours.includes(cell) ? 'bg-cyan-50 dark:bg-cyan-950/60' : '',
                    game.puzzle[cell] ? 'font-bold' : 'text-cyan-700 dark:text-cyan-300',
                    { 'text-red-600! dark:text-red-400!': clashes.has(cell) }
                ]" tabindex="-1" type="button" @click="selected = cell">
                    <span v-if="number" class="sudoku-number">{{ number }}</span>
                    <span v-else class="sudoku-notes grid size-full grid-cols-3 place-items-center p-[4%] font-normal leading-none text-gray-600 dark:text-gray-400">
                        <span v-for="note in 9" :key="note">{{ game.notes[cell]?.includes(note) ? note : '' }}</span>
                    </span>
                </button>
            </div>

            <div class="space-y-4">
                <div class="grid grid-cols-9 gap-1.5 md:grid-cols-3 md:gap-2">
                    <button v-for="number in 9" :key="number" class="h-12 rounded-lg border border-gray-300 text-xl transition hover:border-primary disabled:opacity-25 md:h-14 dark:border-gray-700"
                        :disabled="countOf(number) === 9" type="button" @click="write(number)">
                        {{ number }}
                    </button>
                </div>
                <div class="flex flex-wrap gap-2">
                    <button :aria-pressed="isNoting" class="game-btn" :class="{ 'border-primary! text-primary': isNoting }" type="button" @click="isNoting = !isNoting">Notes {{ isNoting ? 'on' : 'off' }}</button>
                    <button class="game-btn" type="button" @click="write(0)">Erase</button>
                    <button class="game-btn" type="button" @click="giveHint">Hint</button>
                    <button class="game-btn" type="button" @click="deal">New puzzle</button>
                </div>
                <GameResult v-if="isSolved" :text="`Level ${level} in ${time}.`" title="Solved!">
                    <button v-if="level < 10" class="game-btn-main" type="button" @click="level++">Next level</button>
                    <button class="game-btn" type="button" @click="deal">Another one</button>
                </GameResult>
                <p v-else class="text-sm text-gray-600 dark:text-gray-400">
                    {{ isFull ? 'Full, but not right yet. Look at the numbers in red.' : `${game.entry.filter(number => !number).length} squares left.` }}
                </p>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
const level = useSaved('sudoku-level', 1)
const done = useSaved<number[]>('sudoku-done', [])

const newGame = () => {
    const { puzzle, answer } = makeSudoku(level.value)
    return { level: level.value, puzzle, answer, entry: [...puzzle], notes: puzzle.map(() => [] as number[]), seconds: 0 }
}

const saved = useSaved<ReturnType<typeof newGame> | null>('sudoku-game', null)
if (saved.value?.level !== level.value)
    saved.value = newGame()

const game = computed(() => saved.value!)
const selected = ref(40)
const isNoting = ref(false)

const isFull = computed(() => game.value.entry.every(Boolean))
const isSolved = computed(() => game.value.entry.every((number, cell) => number === game.value.answer[cell]))
const seconds = computed({
    get: () => game.value.seconds,
    set: (value) => {
        game.value.seconds = value
    }
})
const time = useGameTimer(seconds, computed(() => !isSolved.value))
const neighbours = computed(() => sudokuNeighbours(selected.value))

// The same number twice in a row, column or box. Once the grid is full, anything wrong counts
const clashes = computed(() => new Set(game.value.entry.flatMap((number, cell) => {
    const isWrong = number && !game.value.puzzle[cell] && (
        sudokuNeighbours(cell).some(other => game.value.entry[other] === number)
        || (isFull.value && number !== game.value.answer[cell])
    )
    return isWrong ? [cell] : []
})))

const countOf = (number: number) => game.value.entry.filter(entry => entry === number).length
const isSame = (cell: number) => !!game.value.entry[cell] && game.value.entry[cell] === game.value.entry[selected.value]
const labelOf = (cell: number) => `Row ${Math.floor(cell / 9) + 1}, column ${cell % 9 + 1}: ${game.value.entry[cell] || 'empty'}`
const cellBorder = (cell: number) => {
    const row = Math.floor(cell / 9)
    const column = cell % 9
    return [
        column === 8 ? '' : column % 3 === 2 ? 'border-r-2 border-r-gray-900! dark:border-r-gray-400!' : 'border-r',
        row === 8 ? '' : row % 3 === 2 ? 'border-b-2 border-b-gray-900! dark:border-b-gray-400!' : 'border-b'
    ]
}

const deal = () => {
    saved.value = newGame()
}

watch(level, deal)
watch(isSolved, (solved) => {
    if (solved && !done.value.includes(level.value))
        done.value.push(level.value)
})

const write = (number: number) => {
    const cell = selected.value
    if (game.value.puzzle[cell] || isSolved.value)
        return

    if (isNoting.value && number) {
        const notes = game.value.notes[cell]!
        game.value.entry[cell] = 0
        game.value.notes[cell] = notes.includes(number) ? notes.filter(note => note !== number) : [...notes, number]
        return
    }

    game.value.entry[cell] = game.value.entry[cell] === number ? 0 : number
    game.value.notes[cell] = []

    // A number that is placed can't be a note next to it any more
    if (number)
        neighbours.value.forEach((other) => {
            game.value.notes[other] = game.value.notes[other]!.filter(note => note !== number)
        })
}

const giveHint = () => {
    const isOpen = (cell: number) => game.value.entry[cell] !== game.value.answer[cell]
    const cell = isOpen(selected.value) ? selected.value : game.value.answer.findIndex((_, index) => isOpen(index))
    if (cell < 0)
        return

    selected.value = cell
    isNoting.value = false
    game.value.entry[cell] = 0
    write(game.value.answer[cell]!)
}

useGameKeys((key) => {
    const steps: Record<string, number> = { ArrowUp: -9, ArrowDown: 9, ArrowLeft: -1, ArrowRight: 1 }
    const step = steps[key]

    if (step) {
        const next = selected.value + step
        const isSameRow = Math.floor(next / 9) === Math.floor(selected.value / 9)
        if (next >= 0 && next < 81 && (Math.abs(step) === 9 || isSameRow))
            selected.value = next
    }
    else if (/^[1-9]$/.test(key)) {
        write(Number(key))
    }
    else if (['Backspace', 'Delete', '0'].includes(key)) {
        write(0)
    }
    else if (key.toLowerCase() === 'n') {
        isNoting.value = !isNoting.value
    }
    else {
        return false
    }
    return true
})
</script>

<style scoped>
.sudoku-grid {
    container-type: inline-size;
}

.sudoku-number {
    font-size: 6cqw;
}

.sudoku-notes {
    font-size: 2.6cqw;
}
</style>
