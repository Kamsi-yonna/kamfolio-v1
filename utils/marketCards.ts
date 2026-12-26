export type CardShape = 'circle' | 'triangle' | 'cross' | 'square' | 'star'
export type MarketPlayer = 'you' | 'computer'

export interface MarketCard {
    id: number
    // The wild cards are number 20 and have no shape
    shape?: CardShape
    number: number
}

export interface MarketGame {
    hands: Record<MarketPlayer, MarketCard[]>
    market: MarketCard[]
    pile: MarketCard[]
    turn: MarketPlayer
    // The shape someone asked for with a 20
    asked?: CardShape
    // Cards waiting to be picked after a 2 or a 5
    penalty?: { number: 2 | 5, count: number }
    winner?: MarketPlayer
    // The market ran out, so the cards were counted
    isCounted?: boolean
}

export const cardShapes: CardShape[] = ['circle', 'triangle', 'cross', 'square', 'star']

const numbersOf: Record<CardShape, number[]> = {
    circle: [1, 2, 3, 4, 5, 7, 8, 10, 11, 12, 13, 14],
    triangle: [1, 2, 3, 4, 5, 7, 8, 10, 11, 12, 13, 14],
    cross: [1, 2, 3, 5, 7, 10, 11, 13, 14],
    square: [1, 2, 3, 5, 7, 10, 11, 13, 14],
    star: [1, 2, 3, 4, 5, 7, 8]
}

export const other = (player: MarketPlayer): MarketPlayer => player === 'you' ? 'computer' : 'you'

export const startMarketGame = (): MarketGame => {
    const cards = [
        ...cardShapes.flatMap(shape => numbersOf[shape].map(number => ({ shape, number }))),
        ...Array.from({ length: 5 }, () => ({ number: 20 }))
    ]
    const market: MarketCard[] = shuffle(cards.map((card, id) => ({ ...card, id })))
    const hands = { you: market.splice(0, 6), computer: market.splice(0, 6) }

    // The first card on the pile never has a special power
    const first = market.findIndex(({ number }) => ![1, 2, 5, 8, 14, 20].includes(number))
    return { hands, pile: market.splice(first, 1), market, turn: 'you' }
}

export const canPlay = ({ pile, asked, penalty }: MarketGame, card: MarketCard) => {
    const top = pile.at(-1)!
    if (penalty)
        return card.number === penalty.number
    if (card.number === 20)
        return true
    return top.number === 20 ? card.shape === asked : card.shape === top.shape || card.number === top.number
}

export const countCards = (cards: MarketCard[]) => cards.reduce((sum, { number }) => sum + number, 0)

const pickCards = (game: MarketGame, player: MarketPlayer, count: number) => {
    game.hands[player].push(...game.market.splice(0, count))

    // The market is finished, so the lowest total wins
    if (!game.market.length) {
        game.isCounted = true
        game.winner = countCards(game.hands.you) <= countCards(game.hands.computer) ? 'you' : 'computer'
    }
}

// Goes to market, and says how many cards were picked
export const goToMarket = (game: MarketGame): number => {
    const count = game.penalty?.count ?? 1
    pickCards(game, game.turn, count)
    game.penalty = undefined
    game.turn = other(game.turn)
    return count
}

export const playCard = (game: MarketGame, card: MarketCard, asked?: CardShape) => {
    const player = game.turn
    game.hands[player] = game.hands[player].filter(({ id }) => id !== card.id)
    game.pile.push(card)
    game.asked = card.number === 20 ? asked : undefined

    if (!game.hands[player].length) {
        game.winner = player
        game.penalty = undefined
        return
    }

    if (card.number === 2 || card.number === 5)
        game.penalty = { number: card.number, count: (game.penalty?.count ?? 0) + (card.number === 2 ? 2 : 3) }
    if (card.number === 14)
        pickCards(game, other(player), 1)
    // After 1, 8 and 14 the same player goes again
    if (![1, 8, 14].includes(card.number))
        game.turn = other(player)
}

const favouriteShape = (cards: MarketCard[]) => [...cardShapes].sort((a, b) => cards.filter(({ shape }) => shape === b).length - cards.filter(({ shape }) => shape === a).length)[0]!

// The computer keeps its 20s for later, and attacks when you are nearly done
export const computerChoice = (game: MarketGame): { card: MarketCard, asked?: CardShape } | undefined => {
    const hand = game.hands.computer
    const isYouClose = game.hands.you.length <= 2

    const worth = (card: MarketCard) => {
        const rest = hand.filter(({ id }) => id !== card.id)
        const sameShape = rest.filter(({ shape }) => shape && shape === card.shape).length
        const power = [1, 2, 5, 8, 14].includes(card.number) ? (isYouClose ? 6 : 1.5) : 0
        return card.number === 20 ? (isYouClose ? 1 : -5) : sameShape + power
    }

    const card = hand.filter(option => canPlay(game, option)).sort((a, b) => worth(b) - worth(a))[0]
    return card && { card, asked: card.number === 20 ? favouriteShape(hand) : undefined }
}
