<template>
    <div class="mx-auto max-w-lg space-y-6">
        <!-- Before the first roll -->
        <form v-if="!isPlaying" class="mx-auto max-w-sm space-y-5" novalidate @submit.prevent="start">
            <div aria-label="Who are you playing?" class="flex justify-center gap-2" role="group">
                <button v-for="option in modes" :key="option" :aria-pressed="option === mode" class="game-btn" :class="{ 'border-primary! text-primary': option === mode }" type="button" @click="mode = option">
                    {{ option }}
                </button>
            </div>
            <div>
                <label class="label-input" for="numbre-first">{{ isFriend ? 'First player' : 'Your name' }}</label>
                <input id="numbre-first" v-model="names[0]" autocomplete="off" class="form-input text-base" maxlength="14" type="text" />
            </div>
            <div v-if="isFriend">
                <label class="label-input" for="numbre-second">Second player</label>
                <input id="numbre-second" v-model="names[1]" autocomplete="off" class="form-input text-base" maxlength="14" type="text" />
            </div>
            <div>
                <label class="label-input" for="numbre-target">Your numbre, from 20 to 150</label>
                <input id="numbre-target" v-model="target" class="form-input text-base" inputmode="numeric" max="150" min="20" type="number" />
            </div>
            <p aria-live="polite" class="min-h-5 text-center text-sm">{{ problem }}</p>
            <div class="flex justify-center">
                <button class="game-btn-main" type="submit">Start</button>
            </div>
        </form>

        <template v-else>
            <p class="text-center text-sm">First to <b>{{ target }}</b></p>

            <div class="grid grid-cols-2 gap-3">
                <div v-for="player in 2" :key="player" class="rounded-xl border p-4 text-center transition-colors duration-300"
                    :class="active === player - 1 ? 'border-primary bg-primary/10' : 'border-gray-300 dark:border-gray-800'">
                    <p class="truncate text-sm">{{ nameOf(player - 1) }}</p>
                    <p class="my-2 text-5xl font-bold tabular-nums sm:text-6xl">{{ totals[player - 1] }}</p>
                    <div aria-hidden="true" class="h-1 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-800">
                        <div class="h-full bg-primary transition-[width] duration-500" :style="{ width: `${Math.min(totals[player - 1]! / Number(target) * 100, 100)}%` }"></div>
                    </div>
                    <p class="mt-3 text-sm text-gray-600 tabular-nums dark:text-gray-400">This turn: {{ active === player - 1 ? turnScore : 0 }}</p>
                </div>
            </div>

            <div class="flex justify-center py-2">
                <DieFace class="size-24" :class="{ 'numbre-roll': isRolling, 'numbre-lost': hasLost }" :value="die" />
            </div>
            <p aria-live="polite" class="min-h-5 text-center text-sm">{{ status }}</p>

            <div v-if="winner < 0" class="flex justify-center gap-2">
                <button class="game-btn-main disabled:pointer-events-none disabled:opacity-40" :disabled="!canPlay" type="button" @click="roll">Roll</button>
                <button class="game-btn" :disabled="!canPlay || !turnScore" type="button" @click="hold">Hold</button>
            </div>
            <GameResult v-else :text="`${totals[winner]} to ${totals[1 - winner]}. That's ${wins[0]} to ${wins[1]} in games.`" :title="`${nameOf(winner)} wins the game`">
                <button class="game-btn-main" type="button" @click="deal(1 - winner)">Play again</button>
                <button class="game-btn" type="button" @click="change">Change the numbre</button>
            </GameResult>
        </template>
    </div>
</template>

<script setup lang="ts">
const modes = ['Computer', 'A friend'] as const

const mode = useSaved<typeof modes[number]>('numbre-mode', 'Computer')
const names = useSaved('numbre-names', ['', ''])
const target = useSaved<number | string>('numbre-target', 50)
const problem = ref('')

const isPlaying = ref(false)
const totals = ref([0, 0])
const wins = ref([0, 0])
const turnScore = ref(0)
const active = ref(0)
const die = ref(6)
const winner = ref(-1)
const isRolling = ref(false)
const hasLost = ref(false)
let timer: ReturnType<typeof setTimeout> | undefined

const isFriend = computed(() => mode.value === 'A friend')
const isComputerTurn = computed(() => !isFriend.value && active.value === 1)
const canPlay = computed(() => winner.value < 0 && !isRolling.value && !hasLost.value && !isComputerTurn.value)
const nameOf = (player: number) => player === 1 && !isFriend.value ? 'Computer' : names.value[player]!

const status = computed(() => {
    if (winner.value >= 0)
        return ''
    if (hasLost.value)
        return `A 1! ${nameOf(active.value)} loses the points from this turn.`
    if (isRolling.value)
        return 'Rolling…'
    if (isComputerTurn.value)
        return 'Computer is thinking…'
    return turnScore.value ? 'Roll again, or hold to keep your points?' : `${nameOf(active.value)}, roll the dice.`
})

const start = () => {
    names.value = names.value.map(name => name.trim())
    const goal = Number(target.value)
    if (!names.value[0] || (isFriend.value && !names.value[1])) {
        problem.value = 'Everyone should have a name 😅'
        return
    }
    if (!Number.isInteger(goal) || goal < 20 || goal > 150) {
        problem.value = 'Set a numbre between 20 and 150 😼'
        return
    }
    problem.value = ''
    wins.value = [0, 0]
    isPlaying.value = true
    deal(0)
}

const deal = (starter: number) => {
    clearTimeout(timer)
    totals.value = [0, 0]
    winner.value = -1
    startTurn(starter)
}

const change = () => {
    clearTimeout(timer)
    isPlaying.value = false
}

const startTurn = (player: number) => {
    active.value = player
    turnScore.value = 0
    hasLost.value = false
    isRolling.value = false
    if (isComputerTurn.value)
        timer = setTimeout(computerMove, 900)
}

const throwDie = () => Math.floor(Math.random() * 6) + 1

const roll = () => {
    isRolling.value = true
    let turnsLeft = 8
    const tumble = () => {
        die.value = throwDie()
        if (--turnsLeft) {
            timer = setTimeout(tumble, 70)
            return
        }
        isRolling.value = false
        if (die.value === 1) {
            turnScore.value = 0
            hasLost.value = true
            timer = setTimeout(() => startTurn(1 - active.value), 1500)
            return
        }
        turnScore.value += die.value
        if (isComputerTurn.value)
            timer = setTimeout(computerMove, 900)
    }
    tumble()
}

const hold = () => {
    const player = active.value
    totals.value[player]! += turnScore.value
    turnScore.value = 0
    if (totals.value[player]! >= Number(target.value)) {
        winner.value = player
        wins.value[player]!++
        return
    }
    startTurn(1 - player)
}

// Stops at about 20 points, the safest place to stop. It takes more risks when you are close to winning
const computerMove = () => {
    const goal = Number(target.value)
    const isWinning = totals.value[1]! + turnScore.value >= goal
    const stopAt = goal - totals.value[0]! <= 12 ? 28 : Math.min(20, Math.ceil(goal / 3))
    if (isWinning || turnScore.value >= stopAt)
        hold()
    else
        roll()
}

useGameKeys((key) => {
    if (!isPlaying.value || !canPlay.value)
        return
    if (key === ' ' || key.toLowerCase() === 'r') {
        roll()
        return true
    }
    if (key.toLowerCase() === 'h' && turnScore.value) {
        hold()
        return true
    }
})

onBeforeUnmount(() => clearTimeout(timer))
</script>

<style scoped>
.numbre-roll {
    animation: numbre-tumble .56s ease-in-out;
}

.numbre-lost {
    animation: numbre-shake .4s;
}

@keyframes numbre-tumble {
    50% {
        transform: translateY(-1.5rem) rotate(200deg);
    }

    to {
        transform: rotate(360deg);
    }
}

@keyframes numbre-shake {
    25% {
        transform: translateX(-6px);
    }

    75% {
        transform: translateX(6px);
    }
}
</style>
