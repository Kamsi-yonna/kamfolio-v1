// Draws a sleeve for any song. The same song always gets the same drawing
interface SleeveShape {
    d: string
    fill?: string
    stroke?: string
    width?: number
}

export interface SleeveArt {
    background: string
    title: string
    artist: string
    shapes: SleeveShape[]
}

const BLACK = '#0e0e0d'
const WHITE = '#ebe9e2'
const CYAN = '#22d3ee'

const looks = {
    dark: { background: BLACK, ink: WHITE, accent: CYAN, title: WHITE, artist: '#8a887f' },
    light: { background: WHITE, ink: BLACK, accent: '#0891b2', title: BLACK, artist: '#6b6a66' },
    cyan: { background: CYAN, ink: BLACK, accent: WHITE, title: BLACK, artist: '#134e5a' }
}

// Numbers between 0 and 1 that always come out the same for the same name
const numbersFrom = (name: string) => {
    let seed = 2166136261
    for (const letter of name)
        seed = Math.imul(seed ^ letter.charCodeAt(0), 16777619)
    return () => {
        seed = (seed + 0x6d2b79f5) | 0
        let mixed = Math.imul(seed ^ (seed >>> 15), 1 | seed)
        mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed
        return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296
    }
}

const circle = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0Z`
const box = (x: number, y: number, width: number, height: number) => `M${x} ${y}h${width}v${height}h${-width}Z`
const count = (length: number) => Array.from({ length }, (_, index) => index)

type Draw = (random: () => number, ink: string, accent: string) => SleeveShape[]

// All of them are drawn on 800 by 800, with the middle at 400, 500 so it lands on the label of the record
const drawings: Draw[] = [
    function waves(random, ink, accent) {
        const speed = 2 + random() * 3
        const shift = 0.3 + random() * 0.5
        const special = 3 + Math.floor(random() * 5)
        return count(11).map((line) => {
            const y = 280 + line * 46
            const points = count(41).map(step => `${step * 20} ${(y + Math.sin(step / 40 * Math.PI * speed + line * shift) * (10 + line * 4)).toFixed(1)}`)
            return { d: `M${points.join('L')}`, stroke: line === special ? accent : ink, width: line === special ? 10 : 4 }
        })
    },
    function rings(random, ink, accent) {
        const special = Math.floor(random() * 5)
        const step = 50 + random() * 22
        return [
            ...count(6).map(ring => ({ d: circle(400, 500, 70 + ring * step), stroke: ring === special ? accent : ink, width: ring === special ? 18 : 6 })),
            { d: circle(400, 500, 30), fill: ink }
        ]
    },
    function sunset(random, ink, accent) {
        const size = 200 + random() * 50
        return [
            { d: circle(400, 510, size), fill: accent },
            ...count(6).map(stripe => ({ d: box(100, 500 + stripe * 46, 600, 8 + stripe * 7), fill: ink }))
        ]
    },
    function sound(random, ink, accent) {
        const special = 2 + Math.floor(random() * 8)
        return count(12).map((bar) => {
            const height = 60 + random() * 400 * Math.sin((bar + 1) / 13 * Math.PI)
            return { d: box(62 + bar * 57, 500 - height / 2, 40, height), fill: bar === special ? accent : ink }
        })
    },
    function dots(random, ink, accent) {
        const special = Math.floor(random() * 40)
        const turn = random() * 6
        return count(48).map((dot) => {
            const column = dot % 8
            const row = Math.floor(dot / 8)
            const size = 14 + 24 * Math.abs(Math.sin(column * 0.55 + row * 0.7 + turn))
            return { d: circle(100 + column * 86, 285 + row * 86, dot === special ? 38 : size), fill: dot === special ? accent : ink }
        })
    },
    function arches(random, ink, accent) {
        const special = Math.floor(random() * 4)
        return count(5).map((arch) => {
            const r = 60 + arch * 62
            return { d: `M${400 - r} 800V570A${r} ${r} 0 0 1 ${400 + r} 570V800`, stroke: arch === special ? accent : ink, width: 34 }
        })
    },
    function petals(random, ink, accent) {
        const petalCount = 6 + Math.floor(random() * 5)
        const long = 200 + random() * 50
        return [
            ...count(petalCount).map((petal) => {
                const angle = petal / petalCount * Math.PI * 2
                const wide = 1.5 / petalCount * Math.PI
                const at = (turn: number, far: number) => `${(400 + Math.cos(angle + turn) * far).toFixed(1)} ${(500 + Math.sin(angle + turn) * far).toFixed(1)}`
                return { d: `M400 500Q${at(-wide, long * 0.7)} ${at(0, long)}Q${at(wide, long * 0.7)} 400 500Z`, fill: ink }
            }),
            { d: circle(400, 500, 46), fill: accent }
        ]
    },
    function tiles(random, ink, accent) {
        const special = 5 + Math.floor(random() * 2)
        return count(12).map((tile) => {
            const x = tile % 4 * 200
            const y = 240 + Math.floor(tile / 4) * 187
            const corners = [
                `M${x} ${y}h187a187 187 0 0 1 -187 187Z`,
                `M${x + 187} ${y}v187a187 187 0 0 1 -187 -187Z`,
                `M${x + 187} ${y + 187}h-187a187 187 0 0 1 187 -187Z`,
                `M${x} ${y + 187}v-187a187 187 0 0 1 187 187Z`
            ]
            return { d: corners[Math.floor(random() * 4)]!, fill: tile === special ? accent : ink }
        })
    }
]

export const sleeveArt = (name: string): SleeveArt => {
    const random = numbersFrom(name)
    const chance = random()
    const look = chance < 0.5 ? looks.dark : chance < 0.82 ? looks.light : looks.cyan
    const draw = drawings[Math.floor(random() * drawings.length)]!
    return { background: look.background, title: look.title, artist: look.artist, shapes: draw(random, look.ink, look.accent) }
}
