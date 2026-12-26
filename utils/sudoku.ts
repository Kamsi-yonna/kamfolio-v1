// The squares are numbered 0 to 80, row by row. 0 means empty
const allNumbers = 0b1111111110
const boxOf = (cell: number) => Math.floor(cell / 27) * 3 + Math.floor(cell % 9 / 3)
const countBits = (bits: number) => {
    let count = 0
    for (; bits; bits &= bits - 1)
        count++
    return count
}

// Finds up to `limit` answers. It always fills the square with the fewest choices first
const solve = (grid: number[], limit: number, order: number[]): { count: number, answer?: number[] } => {
    const rows = Array.from({ length: 9 }, () => 0)
    const columns = [...rows]
    const boxes = [...rows]
    const board = [...grid]
    let count = 0
    let answer: number[] | undefined

    const toggle = (cell: number, number: number) => {
        const bit = 1 << number
        rows[Math.floor(cell / 9)]! ^= bit
        columns[cell % 9]! ^= bit
        boxes[boxOf(cell)]! ^= bit
    }
    board.forEach((number, cell) => number && toggle(cell, number))

    const fill = () => {
        let best = -1
        let bestChoices = 0
        let fewest = 10

        for (let cell = 0; cell < 81 && fewest > 1; cell++) {
            if (board[cell])
                continue
            const choices = allNumbers & ~(rows[Math.floor(cell / 9)]! | columns[cell % 9]! | boxes[boxOf(cell)]!)
            const total = countBits(choices)
            if (total < fewest) {
                best = cell
                bestChoices = choices
                fewest = total
            }
        }

        if (best < 0) {
            count++
            answer ??= [...board]
            return
        }

        for (const number of order) {
            if (bestChoices & 1 << number) {
                board[best] = number
                toggle(best, number)
                fill()
                toggle(best, number)
                board[best] = 0
                if (count >= limit)
                    return
            }
        }
    }

    fill()
    return { count, answer }
}

export interface Sudoku {
    puzzle: number[]
    answer: number[]
}

// Starts from a full grid and takes numbers away for as long as there is still only one answer
export const makeSudoku = (level: number): Sudoku => {
    const numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9]
    const wanted = 46 - level * 2
    let best: Sudoku | undefined
    let fewest = 82

    for (let attempt = 0; attempt < 6 && fewest > wanted; attempt++) {
        // A shuffled first row makes every grid different
        const first = [...shuffle(numbers), ...Array.from({ length: 72 }, () => 0)]
        const answer = solve(first, 1, shuffle(numbers)).answer!
        const puzzle = [...answer]
        let left = 81

        for (const cell of shuffle(answer.map((_, index) => index))) {
            if (left <= wanted)
                break
            puzzle[cell] = 0
            if (solve(puzzle, 2, numbers).count === 1)
                left--
            else
                puzzle[cell] = answer[cell]!
        }

        if (left < fewest) {
            best = { puzzle, answer }
            fewest = left
        }
    }

    return best!
}

// The other squares in the same row, column and box
export const sudokuNeighbours = (cell: number) => Array.from({ length: 81 }, (_, other) => other).filter(other => other !== cell && (
    Math.floor(other / 9) === Math.floor(cell / 9) || other % 9 === cell % 9 || boxOf(other) === boxOf(cell)
))
