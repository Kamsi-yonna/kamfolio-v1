// The games in the Lab. Each one lives at /lab/slug, see pages/game.vue
export interface LabGame {
    slug: string
    name: string
    description: string
    rules: string[]
}

export const labGames: LabGame[] = [
    {
        slug: 'crossword',
        name: 'Crossword',
        description: 'Ten levels, from a coffee break to a whole evening.',
        rules: [
            'Pick a square and type. Pick it again to switch between across and down.',
            'Every letter belongs to two words, so a clue you know helps with one you don’t.',
            'Check marks the wrong letters. Reveal gives you one letter.'
        ]
    },
    {
        slug: 'brain-tickler',
        name: 'Brain Tickler',
        description: 'Jumbled letters, hidden words and a few small riddles.',
        rules: [
            'There is a new tickler every day, and you can keep going after that.',
            'For jumbled letters, use every letter once. Type, or press the letters.',
            'Each hint gives you one more letter.'
        ]
    },
    {
        slug: 'five-letters',
        name: 'Five Letters, Naija edition',
        description: 'Guess the Nigerian word in six tries. A new one every day.',
        rules: [
            'Type any five letters and press Enter.',
            'Filled: right letter, right place. Outlined: right letter, wrong place. Faded: not in the word.',
            'The hint tells you what kind of word it is.'
        ]
    },
    {
        slug: 'sudoku',
        name: 'Sudoku',
        description: 'Ten levels, and a fresh puzzle every time.',
        rules: [
            'Every row, column and box holds the numbers 1 to 9 once.',
            'Turn on Notes to pencil in small numbers.',
            'Every puzzle has exactly one answer, so you never have to guess.'
        ]
    },
    {
        slug: 'go-to-market',
        name: 'Go to Market',
        description: 'The Naija card game, you against the computer. Last card!',
        rules: [
            'Match the shape or the number of the card on the pile. Can’t play? Go to market. First to finish wins.',
            '1 Hold on: play again. 8 Suspension: they miss a turn, so you play again. 14 General market: they pick one and you play again.',
            '2 Pick two and 5 Pick three: they must pick, or answer with the same number and send it back.',
            '20 is wild: play it on anything and ask for a shape.',
            'If the market finishes first, everyone counts their cards and the lowest total wins.'
        ]
    },
    {
        slug: 'x-and-o',
        name: 'X and O',
        description: 'Easy, hard, or impossible to beat. Or play a friend.',
        rules: [
            'Get three in a row before the other side does.',
            'On Impossible the computer never loses. A draw counts as bragging rights.'
        ]
    },
    {
        slug: 'maze',
        name: 'Maze',
        description: 'Find the way out. Then find the keys. Then do it in the dark.',
        rules: [
            'Use the arrow keys, swipe on the maze, or press the arrows under it.',
            'From level 3 the door is locked, so pick up the keys first.',
            'From level 5 the light is gone and you only have a torch.'
        ]
    },
    {
        slug: 'numbre',
        name: 'Numbre',
        description: 'Roll the dice, keep your nerve, and get to the winning number first.',
        rules: [
            'Pick the winning number, from 20 to 150. Play the computer or a friend.',
            'Every roll adds to your turn, until you roll a 1. Then the turn is over and its points are gone.',
            'Hold to keep the points and pass the dice. You have to hold to win.',
            'On a keyboard, press R to roll and H to hold.'
        ]
    },
    {
        slug: 'guess-king',
        name: 'Guess King',
        description: 'I’m thinking of a number. Guess six of them and the crown is yours.',
        rules: [
            'You get ten tries for each number, and I’ll tell you if you’re too high or too low.',
            'It starts at 1 to 20 and ends at 1 to 1000. Every number you find puts a jewel in the crown.',
            'The tries you have left are added to your score.'
        ]
    }
]
