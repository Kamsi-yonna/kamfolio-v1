<template>
    <div class="space-y-6">
        <div class="flex flex-wrap items-center justify-between gap-4">
            <GameLevels v-model="level" :done="done" />
            <div class="text-sm tabular-nums text-gray-500 dark:text-gray-400">{{ time }}</div>
        </div>

        <div class="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-10">
            <div class="space-y-4 lg:sticky lg:top-24">
                <div class="crossword-grid grid gap-px border border-gray-900 bg-gray-900 dark:border-gray-600 dark:bg-gray-600"
                    :style="{ gridTemplateColumns: `repeat(${puzzle.size}, 1fr)`, '--cells': puzzle.size }">
                    <template v-for="(letter, cell) in puzzle.letters" :key="`${level}-${cell}`">
                        <div v-if="letter === '#'" class="aspect-square dark:bg-black"></div>
                        <button v-else :aria-label="labelOf(cell)" class="crossword-cell relative aspect-square min-w-0 select-none" :class="{
                            'bg-primary! text-black': cell === selected,
                            'bg-cyan-100 dark:bg-cyan-900': cell !== selected && word?.cells.includes(cell),
                            'bg-white dark:bg-gray-800': cell !== selected && !word?.cells.includes(cell),
                            'text-red-600 dark:text-red-400 line-through': wrong.includes(cell)
                        }" tabindex="-1" type="button" @click="pick(cell)">
                            <span v-if="puzzle.numbers[cell]" class="crossword-number absolute left-[6%] top-[4%] leading-none">{{ puzzle.numbers[cell] }}</span>
                            <span class="crossword-letter font-medium uppercase">{{ entry[cell] }}</span>
                        </button>
                    </template>
                </div>

                <div v-if="word" class="flex items-center gap-2 rounded-xl border border-gray-300 p-1 dark:border-gray-700">
                    <button aria-label="Previous clue" class="p-3 hover:text-primary" type="button" @click="step(-1)">←</button>
                    <button aria-live="polite" class="min-h-11 flex-1 text-left text-sm" type="button" @click="isDown = !isDown">
                        <b>{{ word.number }} {{ word.isDown ? 'down' : 'across' }}</b> {{ word.clue }}
                        <span class="text-gray-500 dark:text-gray-400">({{ word.answer.length }})</span>
                    </button>
                    <button aria-label="Next clue" class="p-3 hover:text-primary" type="button" @click="step(1)">→</button>
                </div>

                <LetterKeyboard class="lg:hidden" @press="press" />

                <GameResult v-if="isSolved" :text="`You finished level ${level} in ${time}.`" title="Solved!">
                    <button v-if="level < crosswordLevels.length" class="game-btn-main" type="button" @click="level++">Next level</button>
                    <button class="game-btn" type="button" @click="clear">Play it again</button>
                </GameResult>
                <template v-else>
                    <div class="flex flex-wrap gap-2">
                        <button class="game-btn" type="button" @click="check">Check</button>
                        <button class="game-btn" type="button" @click="reveal">Reveal a letter</button>
                        <button class="game-btn" type="button" @click="clear">Clear</button>
                    </div>
                    <p aria-live="polite" class="min-h-5 text-sm text-gray-600 dark:text-gray-400">{{ message }}</p>
                </template>
            </div>

            <div class="grid gap-6 sm:grid-cols-2">
                <div v-for="list in clueLists" :key="list.name">
                    <h2 class="mb-3 text-sm font-bold uppercase">{{ list.name }}</h2>
                    <ol class="space-y-0.5 text-sm">
                        <li v-for="item in list.words" :key="item.id">
                            <button class="flex w-full gap-2 rounded-md px-2 py-1 text-left hover:bg-gray-200/70 dark:hover:bg-gray-800" :class="{
                                'bg-cyan-100 dark:bg-cyan-950': item === word,
                                'text-gray-400 dark:text-gray-500': isFilled(item) && item !== word
                            }" type="button" @click="open(item)">
                                <b class="w-5 shrink-0 text-right tabular-nums">{{ item.number }}</b>
                                <span>{{ item.clue }}</span>
                            </button>
                        </li>
                    </ol>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import type { CrosswordWord } from '~/utils/crossword'
import { crosswordLevels } from '~/data/crosswords'

interface SavedLevel { entry: string[], seconds: number }

const level = useSaved('crossword-level', 1)
const done = useSaved<number[]>('crossword-done', [])
const saved = useSaved<Record<number, SavedLevel>>('crossword-entries', {})

const puzzle = computed(() => readCrossword(crosswordLevels[level.value - 1] ?? crosswordLevels[0]!))
const entry = ref<string[]>([])
const seconds = ref(0)
const selected = ref(0)
const isDown = ref(false)
const wrong = ref<number[]>([])
const message = ref('')

const isSolved = computed(() => puzzle.value.letters.every((letter, cell) => letter === '#' || entry.value[cell] === letter))
const time = useGameTimer(seconds, computed(() => !isSolved.value && entry.value.some(Boolean)))
const word = computed(() => puzzle.value[isDown.value ? 'down' : 'across'][selected.value])
const clueLists = computed(() => [
    { name: 'Across', words: puzzle.value.words.filter(item => !item.isDown) },
    { name: 'Down', words: puzzle.value.words.filter(item => item.isDown) }
])
const clueOrder = computed(() => clueLists.value.flatMap(({ words }) => words))

const labelOf = (cell: number) => `Row ${Math.floor(cell / puzzle.value.size) + 1}, column ${cell % puzzle.value.size + 1}: ${entry.value[cell] || 'empty'}`
const isFilled = (item: CrosswordWord) => item.cells.every(cell => entry.value[cell])

const open = (item: CrosswordWord) => {
    isDown.value = item.isDown
    selected.value = item.cells.find(cell => !entry.value[cell]) ?? item.cells[0]!
}

const start = () => {
    const before = saved.value[level.value]
    entry.value = before?.entry.length === puzzle.value.letters.length ? [...before.entry] : puzzle.value.letters.map(() => '')
    seconds.value = before?.seconds ?? 0
    wrong.value = []
    message.value = ''
    open(clueOrder.value.find(item => !isFilled(item)) ?? clueOrder.value[0]!)
}

watch(level, start, { immediate: true })
watch([entry, seconds], () => {
    saved.value[level.value] = { entry: [...entry.value], seconds: seconds.value }
}, { deep: true })
watch(isSolved, (solved) => {
    if (solved && !done.value.includes(level.value))
        done.value.push(level.value)
})

const pick = (cell: number) => {
    if (cell === selected.value)
        isDown.value = !isDown.value
    selected.value = cell
}

const step = (by: number) => {
    const list = clueOrder.value
    open(list[(list.indexOf(word.value!) + by + list.length) % list.length]!)
}

const write = (letter: string) => {
    entry.value[selected.value] = letter
    wrong.value = wrong.value.filter(cell => cell !== selected.value)
    message.value = ''

    if (!isSolved.value && puzzle.value.letters.every((open, cell) => open === '#' || entry.value[cell]))
        message.value = 'So close. Something is off, press Check to see where.'
}

const move = (rowStep: number, columnStep: number) => {
    const { size, letters } = puzzle.value
    let row = Math.floor(selected.value / size) + rowStep
    let column = selected.value % size + columnStep

    while (row >= 0 && column >= 0 && row < size && column < size) {
        if (letters[row * size + column] !== '#') {
            isDown.value = rowStep !== 0
            selected.value = row * size + column
            return
        }
        row += rowStep
        column += columnStep
    }
}

const press = (key: string) => {
    const arrows: Record<string, [number, number]> = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }

    if (arrows[key]) {
        move(...arrows[key])
        return true
    }
    if (key === ' ') {
        isDown.value = !isDown.value
        return true
    }
    if (isSolved.value || !word.value)
        return false

    const { cells } = word.value
    const place = cells.indexOf(selected.value)

    if (/^[a-z]$/i.test(key)) {
        write(key.toUpperCase())
        selected.value = cells[place + 1] ?? selected.value
        return true
    }
    if (key === 'Backspace') {
        if (!entry.value[selected.value])
            selected.value = cells[place - 1] ?? selected.value
        write('')
        return true
    }
    if (key === 'Enter') {
        step(1)
        return true
    }
    return false
}

useGameKeys(press)

const check = () => {
    wrong.value = puzzle.value.letters.flatMap((letter, cell) => entry.value[cell] && entry.value[cell] !== letter ? [cell] : [])
    message.value = wrong.value.length ? `${wrong.value.length} to fix.` : 'No mistakes so far.'
}

const reveal = () => {
    write(puzzle.value.letters[selected.value]!)
    const next = word.value?.cells.find(cell => !entry.value[cell])
    selected.value = next ?? selected.value
}

const clear = () => {
    entry.value = puzzle.value.letters.map(() => '')
    seconds.value = 0
    wrong.value = []
    message.value = ''
}
</script>

<style scoped>
.crossword-grid {
    container-type: inline-size;
}

/* The letters follow the size of the squares */
.crossword-letter {
    font-size: calc(58cqw / var(--cells));
}

.crossword-number {
    font-size: max(calc(26cqw / var(--cells)), 7px);
}
</style>
