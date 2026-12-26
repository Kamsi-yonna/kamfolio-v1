import type { CrosswordLevel } from '~/data/crosswords'

export interface CrosswordWord {
    id: string
    number: number
    isDown: boolean
    answer: string
    clue: string
    cells: number[]
}

export interface Crossword {
    size: number
    letters: string[]
    numbers: Record<number, number>
    words: CrosswordWord[]
    // The words that go through each square
    across: Record<number, CrosswordWord>
    down: Record<number, CrosswordWord>
}

// Works out the numbers and the words from the rows of letters
export const readCrossword = ({ rows, clues }: CrosswordLevel): Crossword => {
    const size = rows.length
    const letters = [...rows.join('')]
    const isOpen = (row: number, column: number) => row >= 0 && column >= 0 && row < size && column < size && letters[row * size + column] !== '#'
    const puzzle: Crossword = { size, letters, numbers: {}, words: [], across: {}, down: {} }
    let number = 0

    letters.forEach((letter, cell) => {
        if (letter === '#')
            return

        const row = Math.floor(cell / size)
        const column = cell % size
        const starts = [false, true].filter(isDown => isDown
            ? !isOpen(row - 1, column) && isOpen(row + 1, column)
            : !isOpen(row, column - 1) && isOpen(row, column + 1))

        if (!starts.length)
            return

        puzzle.numbers[cell] = ++number

        starts.forEach((isDown) => {
            const cells: number[] = []
            for (let r = row, c = column; isOpen(r, c); isDown ? r++ : c++)
                cells.push(r * size + c)

            const answer = cells.map(index => letters[index]).join('')
            const word = { id: `${number}${isDown ? 'D' : 'A'}`, number, isDown, answer, clue: clues[answer] ?? '', cells }
            puzzle.words.push(word)
            cells.forEach((index) => {
                puzzle[isDown ? 'down' : 'across'][index] = word
            })
        })
    })

    return puzzle
}
