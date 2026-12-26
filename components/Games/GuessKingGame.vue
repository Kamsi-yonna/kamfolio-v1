<template>
    <div class="mx-auto max-w-md space-y-6 text-center">
        <!-- One jewel for every round won -->
        <svg :aria-label="`${round} of ${ranges.length} jewels in the crown`" class="mx-auto w-44" fill="none" role="img" viewBox="0 0 200 120">
            <path class="fill-primary/10 stroke-primary" d="M20 100L10 34L50 62L74 20L100 54L126 20L150 62L190 34L180 100Z" stroke-linejoin="round" stroke-width="4" />
            <path class="stroke-primary" d="M22 112H178" stroke-linecap="round" stroke-width="4" />
            <circle v-for="(jewel, index) in ranges" :key="jewel" class="stroke-primary transition-colors duration-500" :class="index < round ? 'fill-primary' : 'fill-gray-50 dark:fill-black'" :cx="40 + index * 24" cy="84" r="7" stroke-width="3" />
        </svg>

        <p>I'm thinking of a number between <b>1</b> and <b>{{ top }}</b>. <span class="whitespace-nowrap">Can you guess it?</span></p>

        <!-- What is left after every guess -->
        <div>
            <div aria-hidden="true" class="relative h-3 rounded-full bg-gray-200 dark:bg-gray-800">
                <div class="absolute inset-y-0 rounded-full bg-primary transition-all duration-500" :style="{ left: `${placeOf(low - 1)}%`, right: `${100 - placeOf(high)}%` }"></div>
            </div>
            <p class="mt-2 flex justify-between text-sm text-gray-600 tabular-nums dark:text-gray-400"><span>{{ low }}</span><span>{{ high }}</span></p>
        </div>

        <template v-if="state === 'guessing'">
            <form class="mx-auto flex max-w-xs gap-2" @submit.prevent="check">
                <label class="sr-only" for="guess-king-number">Your guess</label>
                <input id="guess-king-number" ref="numberInput" v-model="typed" autocomplete="off" class="form-input text-center text-lg [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none" inputmode="numeric" placeholder="Your guess" type="number" />
                <button class="game-btn-main" type="submit">Check</button>
            </form>
            <p aria-live="polite" class="min-h-6 font-medium">{{ message }}</p>
        </template>
        <GameResult v-else :text="resultText" :title="resultTitle">
            <button ref="nextButton" class="game-btn-main" type="button" @click="next">{{ state === 'round-won' ? `Next: 1 to ${ranges[round]}` : 'Play again' }}</button>
        </GameResult>

        <div aria-hidden="true" class="flex justify-center gap-1.5">
            <span v-for="dot in tries" :key="dot" class="size-2.5 rounded-full transition-colors" :class="dot <= triesLeft ? 'bg-primary' : 'bg-gray-300 dark:bg-gray-800'"></span>
        </div>
        <p class="text-sm">{{ triesLeft }} {{ triesLeft === 1 ? 'try' : 'tries' }} left · Score <b>{{ score }}</b> · High score <b>{{ highScore }}</b></p>
    </div>
</template>

<script setup lang="ts">
const tries = 10
// Ten tries are always enough, even for the last one, if you keep cutting it in half
const ranges = [20, 50, 100, 200, 500, 1000]

const highScore = useSaved('guess-king-high-score', 0)
const round = ref(0)
const score = ref(0)
const state = ref<'guessing' | 'round-won' | 'crowned' | 'lost'>('guessing')
const top = ref(ranges[0]!)
const secret = ref(0)
const low = ref(1)
const high = ref(top.value)
const triesLeft = ref(tries)
const typed = ref<number | string>('')
const message = ref('Start guessing…')
const numberInput = ref<HTMLInputElement>()
const nextButton = ref<HTMLButtonElement>()

const placeOf = (number: number) => number / top.value * 100

const startRound = () => {
    top.value = ranges[round.value]!
    secret.value = Math.floor(Math.random() * top.value) + 1
    low.value = 1
    high.value = top.value
    triesLeft.value = tries
    typed.value = ''
    message.value = 'Start guessing…'
    state.value = 'guessing'
}
startRound()

const finish = (result: typeof state.value) => {
    state.value = result
    highScore.value = Math.max(highScore.value, score.value)
    nextTick(() => nextButton.value?.focus({ preventScroll: true }))
}

const check = () => {
    const guess = Number(typed.value)
    if (typed.value === '' || !Number.isInteger(guess)) {
        message.value = 'Type a whole number first.'
        return
    }
    typed.value = ''

    // A guess that can't be right doesn't cost a try
    if (guess < low.value || guess > high.value) {
        message.value = `It's between ${low.value} and ${high.value}. That one was free.`
        return
    }

    if (guess === secret.value) {
        low.value = high.value = guess
        score.value += triesLeft.value
        round.value++
        finish(round.value === ranges.length ? 'crowned' : 'round-won')
        return
    }

    triesLeft.value--
    if (guess > secret.value)
        high.value = guess - 1
    else
        low.value = guess + 1

    if (!triesLeft.value) {
        finish('lost')
        return
    }
    message.value = `${guess} is too ${guess > secret.value ? 'high 📈' : 'low 📉'}`
}

const resultTitle = computed(() => ({
    'guessing': '',
    'round-won': `Correct! It was ${secret.value}.`,
    'crowned': 'All hail the Guess King 👑',
    'lost': `It was ${secret.value}. You lost your crown.`
}[state.value]))

const resultText = computed(() => state.value === 'round-won'
    ? 'One more jewel for the crown. The next one is harder.'
    : `Your score is ${score.value}.${score.value && score.value === highScore.value ? ' That is your best so far.' : ''}`)

const next = () => {
    if (state.value !== 'round-won') {
        round.value = 0
        score.value = 0
    }
    startRound()
    nextTick(() => numberInput.value?.focus({ preventScroll: true }))
}
</script>
