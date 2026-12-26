<template>
    <div class="mx-auto max-w-lg space-y-4 sm:space-y-6">
        <div class="flex items-center justify-between gap-4 text-sm">
            <p><b>{{ isDaily ? 'Today’s word' : 'Extra word' }}</b> · Hint: {{ answer.hint }}</p>
            <p class="text-gray-500 dark:text-gray-400">{{ stats.wins }} won · {{ stats.streak }} in a row</p>
        </div>

        <div aria-label="Your guesses" class="mx-auto grid w-full max-w-60 sm:max-w-72 gap-1.5" role="img">
            <div v-for="row in tries" :key="row" class="grid grid-cols-5 gap-1.5" :class="{ 'five-shake': isShaking && row - 1 === guesses.length }">
                <div v-for="column in 5" :key="column"
                    class="flex aspect-square items-center justify-center rounded-xl border-2 text-xl font-bold uppercase transition-colors duration-300"
                    :class="tileClass(row - 1, column - 1)" :style="{ transitionDelay: row - 1 === guesses.length - 1 ? `${(column - 1) * 120}ms` : '0ms' }">
                    {{ letterAt(row - 1, column - 1) }}
                </div>
            </div>
        </div>

        <GameResult v-if="isOver" :text="`${answer.word}: ${answer.meaning}.`" :title="isWon ? praise : 'So close!'">
            <button class="game-btn-main" type="button" @click="playExtra">Play another word</button>
        </GameResult>
        <p v-else aria-live="polite" class="min-h-5 text-center text-sm text-gray-600 dark:text-gray-400">{{ message }}</p>

        <LetterKeyboard has-enter :states="keyStates" @press="press" />
    </div>
</template>

<script setup lang="ts">
import { naijaWords } from '~/data/naijaWords'

type Mark = 'right' | 'near' | 'none'

const tries = 6
const today = dayNumber()
const daily = useSaved('five-letters-daily', { day: today, guesses: [] as string[] })
const stats = useSaved('five-letters-stats', { wins: 0, streak: 0 })

if (daily.value.day !== today)
    daily.value = { day: today, guesses: [] }

const isDaily = ref(true)
const wordIndex = ref(today % naijaWords.length)
const extraGuesses = ref<string[]>([])
const typed = ref('')
const message = ref('')
const isShaking = ref(false)

const answer = computed(() => naijaWords[wordIndex.value]!)
const guesses = computed(() => isDaily.value ? daily.value.guesses : extraGuesses.value)
const isWon = computed(() => guesses.value.at(-1) === answer.value.word)
const isOver = computed(() => isWon.value || guesses.value.length === tries)
const praise = computed(() => ['Ah ah, first try?', 'Sharp!', 'Correct!', 'You do well!', 'Nice one!', 'Just in time!'][guesses.value.length - 1] ?? 'Correct!')

// Marks the letters in the right place first, so a repeated letter is never counted twice
const markGuess = (guess: string): Mark[] => {
    const left = [...answer.value.word]
    const marks: Mark[] = [...guess].map((letter, index) => {
        if (letter !== answer.value.word[index])
            return 'none'
        left[index] = ''
        return 'right'
    })
    return marks.map((mark, index) => {
        const found = left.indexOf(guess[index]!)
        if (mark === 'right' || found < 0)
            return mark
        left[found] = ''
        return 'near'
    })
}
const marks = computed(() => guesses.value.map(markGuess))

const styles: Record<Mark, string> = {
    right: 'border-primary bg-primary text-black',
    near: 'border-primary text-primary',
    none: 'border-gray-200 bg-gray-200 text-gray-500 dark:border-gray-800 dark:bg-gray-800 dark:text-gray-500'
}
const letterAt = (row: number, column: number) => (row === guesses.value.length ? typed.value : guesses.value[row])?.[column]
const tileClass = (row: number, column: number) => {
    const mark = marks.value[row]?.[column]
    return mark ? styles[mark] : letterAt(row, column) ? 'border-gray-500' : 'border-gray-300 dark:border-gray-700'
}

const keyStates = computed(() => {
    const states: Record<string, string> = {}
    const order: Mark[] = ['none', 'near', 'right']
    const keyStyles: Record<Mark, string> = { right: 'bg-primary text-black', near: 'ring-2 ring-inset ring-primary text-primary', none: 'opacity-35 bg-gray-200 dark:bg-gray-800' }
    order.forEach(mark => guesses.value.forEach((guess, row) => [...guess].forEach((letter, column) => {
        if (marks.value[row]![column] === mark)
            states[letter] = keyStyles[mark]
    })))
    return states
})

const send = () => {
    if (typed.value.length < 5 || guesses.value.includes(typed.value)) {
        message.value = typed.value.length < 5 ? 'Five letters, please.' : 'You tried that one already.'
        isShaking.value = true
        setTimeout(() => {
            isShaking.value = false
        }, 400)
        return
    }

    guesses.value.push(typed.value)
    typed.value = ''
    message.value = ''

    if (isOver.value)
        stats.value = isWon.value ? { wins: stats.value.wins + 1, streak: stats.value.streak + 1 } : { ...stats.value, streak: 0 }
}

const press = (key: string) => {
    if (isOver.value)
        return false
    if (/^[a-z]$/i.test(key))
        typed.value = (typed.value + key.toUpperCase()).slice(0, 5)
    else if (key === 'Backspace')
        typed.value = typed.value.slice(0, -1)
    else if (key === 'Enter')
        send()
    else
        return false
    return true
}

useGameKeys(press)

const playExtra = () => {
    const others = naijaWords.map((_, index) => index).filter(index => index !== wordIndex.value && index !== today % naijaWords.length)
    wordIndex.value = shuffle(others)[0]!
    extraGuesses.value = []
    isDaily.value = false
    typed.value = ''
}
</script>

<style scoped>
@keyframes five-shake {
    25% {
        transform: translateX(-6px);
    }

    75% {
        transform: translateX(6px);
    }
}

.five-shake {
    animation: five-shake .2s 2;
}
</style>
