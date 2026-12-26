<template>
    <div class="mx-auto max-w-2xl space-y-6">
        <div class="flex items-center justify-between gap-4 text-sm">
            <p><b>{{ index === todayIndex ? 'Today’s tickler' : `Tickler ${index + 1}` }}</b></p>
            <p class="text-gray-500 dark:text-gray-400">{{ solved.length }} of {{ brainTicklers.length }} solved</p>
        </div>

        <div class="space-y-4 border-y-4 border-double border-gray-900 py-8 dark:border-gray-400">
            <p v-if="tickler.type !== 'anagram'" class="text-xl font-medium sm:text-2xl">{{ tickler.puzzle }}</p>
            <p :class="tickler.type === 'anagram' ? 'text-xl font-medium sm:text-2xl' : 'text-gray-600 dark:text-gray-400'">{{ tickler.question }}</p>
        </div>

        <div v-if="tickler.type === 'anagram' && !isDone" class="flex flex-wrap justify-center gap-2">
            <button v-for="tile in tiles" :key="tile.id" class="size-11 rounded-lg border border-gray-800 text-lg font-bold transition disabled:opacity-20 dark:border-gray-500 enabled:hover:border-primary enabled:hover:text-primary"
                :disabled="usedTiles.has(tile.id)" type="button" @click="typed += tile.letter">
                {{ tile.letter }}
            </button>
        </div>

        <GameResult v-if="isDone" :text="isShown ? 'Now you will never forget it.' : `Solved${hints ? ` with ${hints} ${hints === 1 ? 'hint' : 'hints'}` : ' without a hint'}.`" :title="tickler.answer">
            <button class="game-btn-main" type="button" @click="next">Next tickler</button>
        </GameResult>

        <form v-else class="space-y-4" @submit.prevent="check">
            <div aria-hidden="true" class="flex flex-wrap justify-center gap-x-4 gap-y-2">
                <span v-for="(part, partIndex) in answerParts" :key="partIndex" class="flex gap-1">
                    <span v-for="slot in part" :key="slot.place" class="flex h-9 w-6 items-end justify-center border-b-2 pb-1 text-lg font-bold"
                        :class="slot.isHint ? 'border-primary text-primary' : 'border-gray-400 dark:border-gray-600'">
                        {{ slot.letter }}
                    </span>
                </span>
            </div>
            <div class="flex gap-2">
                <label class="sr-only" for="tickler-answer">Your answer</label>
                <input id="tickler-answer" v-model="typed" autocapitalize="characters" autocomplete="off" class="form-input text-base uppercase"
                    placeholder="Your answer" spellcheck="false" type="text" />
                <button class="game-btn-main" type="submit">Check</button>
            </div>
            <div class="flex flex-wrap gap-2">
                <button class="game-btn" :disabled="hints >= letters.length - 1" type="button" @click="hints++">Hint</button>
                <button class="game-btn" type="button" @click="typed = ''">Clear</button>
                <button class="game-btn" type="button" @click="isShown = true">Show the answer</button>
                <button class="game-btn" type="button" @click="next">Skip</button>
            </div>
            <p aria-live="polite" class="min-h-5 text-sm text-gray-600 dark:text-gray-400">{{ message }}</p>
        </form>
    </div>
</template>

<script setup lang="ts">
import { brainTicklers } from '~/data/brainTicklers'

const onlyLetters = (text: string) => text.toUpperCase().replace(/[^A-Z]/g, '')

const todayIndex = dayNumber() % brainTicklers.length
const solved = useSaved<string[]>('brain-tickler-solved', [])
const index = ref(todayIndex)
const typed = ref('')
const hints = ref(0)
const isShown = ref(false)
const isRight = ref(false)
const message = ref('')

const tickler = computed(() => brainTicklers[index.value]!)
const letters = computed(() => onlyLetters(tickler.value.answer))
const isDone = computed(() => isRight.value || isShown.value)

const tiles = computed(() => shuffle([...onlyLetters(tickler.value.puzzle)].map((letter, id) => ({ letter, id }))))

// Each typed letter uses up one tile
const usedTiles = computed(() => {
    const used = new Set<number>()
    for (const letter of onlyLetters(typed.value)) {
        const tile = tiles.value.find(item => item.letter === letter && !used.has(item.id))
        if (tile)
            used.add(tile.id)
    }
    return used
})

// The lines to fill, split where the answer has a space
const answerParts = computed(() => {
    let place = 0
    return tickler.value.answer.split(' ').map(part => [...part].map((letter) => {
        const isHint = place < hints.value
        const shown = isHint ? letter : onlyLetters(typed.value)[place] ?? ''
        return { place: place++, isHint, letter: shown }
    }))
})

const check = () => {
    const guess = onlyLetters(typed.value)
    if (!guess)
        return

    isRight.value = guess === letters.value || !!tickler.value.also?.includes(guess)
    message.value = isRight.value ? '' : guess.length === letters.value.length ? 'Not that one. Try again.' : `The answer has ${letters.value.length} ${letters.value.length === 1 ? 'letter' : 'letters'}.`

    if (isRight.value && !solved.value.includes(tickler.value.answer))
        solved.value.push(tickler.value.answer)
}

const next = () => {
    index.value = (index.value + 1) % brainTicklers.length
}

watch(index, () => {
    typed.value = ''
    hints.value = 0
    isShown.value = false
    isRight.value = false
    message.value = ''
})
</script>
