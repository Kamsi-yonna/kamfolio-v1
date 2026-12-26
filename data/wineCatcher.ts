// The walk through the Wine Catcher, see components/Shared/WineCatcherPlan.vue
export interface WalkStop {
    place: string
    heading: string
    text: string
    image: string
    alt: string
    // Where the number sits on the plan
    x: number
    y: number
    // How you get here from the stop before, as an SVG path
    path: string
}

export const wineCatcherWalk: WalkStop[] = [
    {
        place: 'Outside',
        heading: 'You see the bottle first',
        text: 'The outline is lit and it goes around the corner, so you meet it from the side as well as the front. You know what the shop sells before you read the name.',
        image: '/architecture/walk-1.webp',
        alt: 'The shop from the corner, with the lit bottle wrapping around it',
        x: 330,
        y: 680,
        path: ''
    },
    {
        place: 'The way in',
        heading: 'You walk in through the bottle',
        text: 'The opening is the widest part of it. The front is open, and the counter curves back to give you room.',
        image: '/architecture/walk-2.webp',
        alt: 'The open front, between the green column and the counter',
        x: 330,
        y: 562,
        path: 'L330,562'
    },
    {
        place: 'The shelves',
        heading: 'The wine is on your left',
        text: 'The shelves start beside the entrance, run along the wall and finish in a curve. Nobody has to tell you where to go. You follow the bottles.',
        image: '/architecture/walk-3.webp',
        alt: 'Four rows of wine bottles that curve around the corner',
        x: 228,
        y: 430,
        path: 'C330,500 228,500 228,430'
    },
    {
        place: 'The cold wines',
        heading: 'The cold ones are at the back',
        text: 'The sign above them says they’re as cold as your ex’s heart. To get there you pass everything else in the shop, which is the point.',
        image: '/architecture/walk-4.webp',
        alt: 'The dark fridge at the back, with the green sign above it',
        x: 540,
        y: 222,
        path: 'C228,384 290,388 370,388 C450,388 505,350 520,290 C528,262 540,250 540,222'
    },
    {
        place: 'The counter',
        heading: 'You pay on the way out',
        text: 'It sits between the shelves and the street, so whoever is behind it can see both. The end is rounded, because this is where people coming in meet people leaving.',
        image: '/architecture/walk-5.webp',
        alt: 'The curved counter, covered in green hexagon tiles',
        x: 440,
        y: 492,
        path: 'C540,300 490,372 460,412 C444,434 440,456 440,492'
    }
]
