// The four ways out of a square: [column step, row step]
export const mazeSteps = { up: [0, -1], right: [1, 0], down: [0, 1], left: [-1, 0] } as const
export type MazeStep = keyof typeof mazeSteps

export interface Maze {
    columns: number
    rows: number
    // For every square, the ways that are open
    open: Set<MazeStep>[]
    start: number
    exit: number
    keys: number[]
    // How far the torch reaches, or 0 when the light is on
    torch: number
    // The fewest steps that finish it
    best: number
}

const opposite: Record<MazeStep, MazeStep> = { up: 'down', down: 'up', left: 'right', right: 'left' }
const stepNames = Object.keys(mazeSteps) as MazeStep[]

export const nextSquare = (maze: Pick<Maze, 'columns' | 'rows'>, square: number, step: MazeStep) => {
    const column = square % maze.columns + mazeSteps[step][0]
    const row = Math.floor(square / maze.columns) + mazeSteps[step][1]
    return column < 0 || row < 0 || column >= maze.columns || row >= maze.rows ? -1 : row * maze.columns + column
}

// How many steps every square is from one square
const distancesFrom = (maze: Pick<Maze, 'columns' | 'rows' | 'open'>, from: number) => {
    const distances = maze.open.map(() => -1)
    const queue = [from]
    distances[from] = 0

    for (const square of queue) {
        maze.open[square]!.forEach((step) => {
            const next = nextSquare(maze, square, step)
            if (distances[next]! < 0) {
                distances[next] = distances[square]! + 1
                queue.push(next)
            }
        })
    }
    return distances
}

// The shortest way that visits every key and then the exit
const shortestRound = (maze: Pick<Maze, 'columns' | 'rows' | 'open' | 'exit'>, from: number, keys: number[]): number => {
    const distances = distancesFrom(maze, from)
    return keys.length
        ? Math.min(...keys.map(key => distances[key]! + shortestRound(maze, key, keys.filter(item => item !== key))))
        : distances[maze.exit]!
}

export const makeMaze = (level: number): Maze => {
    const columns = Math.min(6 + level * 2, 32)
    const size = { columns, rows: columns }
    const open = Array.from({ length: columns * columns }, () => new Set<MazeStep>())
    const start = 0
    const visited = new Set([start])
    const path = [start]

    // Walks around at random, and goes back when it is stuck, until every square is reached
    while (path.length) {
        const square = path.at(-1)!
        const step = shuffle(stepNames).find((name) => {
            const next = nextSquare(size, square, name)
            return next >= 0 && !visited.has(next)
        })
        if (!step) {
            path.pop()
            continue
        }
        const next = nextSquare(size, square, step)
        open[square]!.add(step)
        open[next]!.add(opposite[step])
        visited.add(next)
        path.push(next)
    }

    // The exit is as far away as possible, and the keys are at the end of dead ends
    const distances = distancesFrom({ ...size, open }, start)
    const exit = distances.indexOf(Math.max(...distances))
    const deadEnds = shuffle(open.flatMap((ways, square) => ways.size === 1 && square !== start && square !== exit ? [square] : []))
    const keys = deadEnds.slice(0, level < 3 ? 0 : level < 6 ? 1 : level < 9 ? 2 : 3)
    const maze = { ...size, open, start, exit, keys, torch: level < 5 ? 0 : Math.max(2.5, 5 - (level - 5) * 0.4) }

    return { ...maze, best: shortestRound(maze, start, keys) }
}
