<template>
    <div class="space-y-6 sm:space-y-8">
        <div class="flex items-center justify-between text-sm">
            <p><b>You {{ score.you }}</b> · Computer {{ score.computer }}</p>
            <button class="game-btn" type="button" @click="deal">New game</button>
        </div>

        <div class="flex h-20 items-start justify-center sm:h-24">
            <span v-for="(card, index) in game.hands.computer" :key="card.id" class="w-12 shrink-0 sm:w-14"
                :style="{ marginLeft: index ? `${overlap(game.hands.computer.length)}rem` : 0 }">
                <MarketCardFace />
            </span>
        </div>

        <div class="flex items-center justify-center gap-6 sm:gap-10">
            <button :aria-label="`Go to market, ${game.market.length} cards left`" class="group w-24 text-center sm:w-28" :disabled="!isYourTurn" type="button" @click="market">
                <span class="block transition group-enabled:group-hover:-translate-y-1" :class="{ 'rounded-lg ring-2 ring-primary ring-offset-4 ring-offset-gray-50 dark:ring-offset-black': isYourTurn && !hasMove }">
                    <MarketCardFace />
                </span>
                <span class="mt-3 block text-xs">{{ game.penalty && isYourTurn ? `Pick ${game.penalty.count}` : `Market (${game.market.length})` }}</span>
            </button>
            <div class="w-24 text-center sm:w-28">
                <Transition mode="out-in" name="market-card">
                    <MarketCardFace :key="topCard.id" :card="topCard" />
                </Transition>
                <span class="mt-3 flex h-4 items-center justify-center gap-1 text-xs">
                    <template v-if="game.asked">Asked for <MarketShape class="w-4 text-primary" :shape="game.asked" /><span class="sr-only">{{ game.asked }}</span></template>
                    <template v-else>Pile</template>
                </span>
            </div>
        </div>

        <GameResult v-if="game.winner" :text="resultText" :title="game.winner === 'you' ? 'Check up! You win.' : 'Computer wins.'">
            <button class="game-btn-main" type="button" @click="deal">Play again</button>
        </GameResult>
        <div v-else-if="wildCard" class="text-center">
            <p class="mb-3 text-sm">What are you asking for?</p>
            <div class="flex justify-center gap-2">
                <button v-for="shape in cardShapes" :key="shape" :aria-label="shape" class="size-12 rounded-lg border border-gray-400 p-2.5 transition hover:border-primary hover:text-primary" type="button" @click="ask(shape)">
                    <MarketShape :shape="shape" />
                </button>
            </div>
        </div>
        <p v-else aria-live="polite" class="min-h-12 text-center text-sm">{{ message }}<br /><b>{{ turnText }}</b></p>

        <div class="market-hand mx-auto grid max-w-2xl justify-center gap-2 sm:gap-3">
            <button v-for="card in game.hands.you" :key="card.id" :aria-label="`${card.shape ?? 'wild'} ${card.number}`" class="block transition duration-200" :class="isYourTurn && canPlay(game, card) ? 'hover:-translate-y-2 cursor-pointer' : 'opacity-45'"
                :disabled="!isYourTurn || !canPlay(game, card)" type="button" @click="choose(card)">
                <MarketCardFace :card="card" />
            </button>
        </div>
    </div>
</template>

<script setup lang="ts">
import type { CardShape, MarketCard, MarketPlayer } from '~/utils/marketCards'

const score = useSaved('market-score', { you: 0, computer: 0 })
const game = ref(startMarketGame())
const message = ref('')
const wildCard = ref<MarketCard>()
let timer: ReturnType<typeof setTimeout> | undefined

const topCard = computed(() => game.value.pile.at(-1)!)
const isYourTurn = computed(() => game.value.turn === 'you' && !game.value.winner && !wildCard.value)
const hasMove = computed(() => game.value.hands.you.some(card => canPlay(game.value, card)))
const turnText = computed(() => {
    if (game.value.turn === 'computer')
        return 'Computer is thinking…'
    if (game.value.penalty)
        return hasMove.value ? `Answer with a ${game.value.penalty.number}, or pick ${game.value.penalty.count}.` : `Pick ${game.value.penalty.count} from the market.`
    return hasMove.value ? 'Your turn.' : 'Nothing to play. Go to market.'
})

const resultText = computed(() => game.value.isCounted
    ? `The market is finished, so we count. You have ${countCards(game.value.hands.you)}, the computer has ${countCards(game.value.hands.computer)}.`
    : game.value.winner === 'you' ? 'You finished your cards first.' : 'The computer finished first. Run it back?')

// The computer's cards sit closer together as its hand grows
const overlap = (count: number) => Math.min(0.25, (21 - 3 * count) / (count - 1))

const describe = (player: MarketPlayer, card: MarketCard) => {
    const isYou = player === 'you'
    const name = isYou ? 'You' : 'Computer'
    const power: Record<number, string> = {
        1: `Hold on! ${name} ${isYou ? 'play' : 'plays'} again.`,
        2: 'Pick two!',
        5: 'Pick three!',
        8: `Suspension! ${name} ${isYou ? 'play' : 'plays'} again.`,
        14: `General market! ${isYou ? 'Computer picks' : 'You pick'} one.`,
        20: `${name} asked for ${game.value.asked}.`
    }
    const isLast = game.value.hands[player].length === 1
    return `${name} played ${card.shape ? `${card.shape} ${card.number}` : 'a 20'}. ${power[card.number] ?? ''}${isLast ? ' Last card!' : ''}`
}

const play = (card: MarketCard, asked?: CardShape) => {
    const player = game.value.turn
    playCard(game.value, card, asked)
    message.value = describe(player, card)
}

const choose = (card: MarketCard) => {
    // Your last card wins, so there is no need to ask for anything
    if (card.number === 20 && game.value.hands.you.length > 1)
        wildCard.value = card
    else
        play(card)
}

const ask = (shape: CardShape) => {
    play(wildCard.value!, shape)
    wildCard.value = undefined
}

const market = () => {
    const count = goToMarket(game.value)
    message.value = `You picked ${count}.`
}

const computerTurn = () => {
    const choice = computerChoice(game.value)
    if (choice) {
        play(choice.card, choice.asked)
        return
    }
    const count = goToMarket(game.value)
    message.value = `Computer went to market and picked ${count}.`
}

// Someone won, by finishing or by counting
watch(() => game.value.winner, (winner) => {
    if (winner)
        score.value[winner]++
})

// Runs again after every move, because some cards let the computer play twice
watch(game, ({ turn, winner }) => {
    clearTimeout(timer)
    if (turn === 'computer' && !winner)
        timer = setTimeout(computerTurn, 1300)
}, { deep: true })

const deal = () => {
    game.value = startMarketGame()
    wildCard.value = undefined
    message.value = 'Six cards each.'
}

message.value = 'Six cards each.'
onBeforeUnmount(() => clearTimeout(timer))
</script>

<style scoped>
.market-hand {
    grid-template-columns: repeat(auto-fit, minmax(3.75rem, 4.75rem));
}

.market-card-enter-active,
.market-card-leave-active {
    transition: transform .18s, opacity .18s;
}

.market-card-enter-from {
    opacity: 0;
    transform: translateY(-1rem) rotate(-6deg);
}

.market-card-leave-to {
    opacity: 0;
}
</style>
