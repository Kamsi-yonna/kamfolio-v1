// Picks four colours out of a cover, from dark to light, for the moving colours on the turntable
type Color = [number, number, number]

const toLinear = (value: number) => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
const toScreen = (value: number) => value <= 0.0031308 ? value * 12.92 : 1.055 * value ** (1 / 2.4) - 0.055

// Oklab: how light a colour is, and two numbers for its tint. In here, colours that look alike are close together
const toLab = (red: number, green: number, blue: number): Color => {
    const [r, g, b] = [toLinear(red / 255), toLinear(green / 255), toLinear(blue / 255)]
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
    const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
    const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
    return [
        0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
        1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
        0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
    ]
}

const toRgb = ([light, a, b]: Color): Color => {
    const l = (light + 0.3963377774 * a + 0.2158037573 * b) ** 3
    const m = (light - 0.1055613458 * a - 0.0638541728 * b) ** 3
    const s = (light - 0.0894841775 * a - 1.291485548 * b) ** 3
    return [
        4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
        -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
        -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s
    ].map(value => toScreen(Math.min(Math.max(value, 0), 1))) as Color
}

const distance = (one: Color, two: Color) => (one[0] - two[0]) ** 2 + (one[1] - two[1]) ** 2 + (one[2] - two[2]) ** 2
const strength = ([, a, b]: Color) => Math.hypot(a, b)

// Puts colours that look alike together, and gives back the middle of every group
const group = (pixels: Color[], amount: number) => {
    let middles: Color[] = [pixels[0]!]
    while (middles.length < amount) {
        const far = pixels.map(pixel => Math.min(...middles.map(middle => distance(pixel, middle))))
        middles.push(pixels[far.indexOf(Math.max(...far))]!)
    }

    let sizes: number[] = []
    for (let round = 0; round < 8; round++) {
        const sums = middles.map(() => [0, 0, 0, 0])
        for (const pixel of pixels) {
            const apart = middles.map(middle => distance(pixel, middle))
            const sum = sums[apart.indexOf(Math.min(...apart))]!
            pixel.forEach((value, index) => sum[index]! += value)
            sum[3]!++
        }
        sizes = sums.map(sum => sum[3]!)
        middles = sums.map((sum, index) => sum[3] ? [sum[0]! / sum[3], sum[1]! / sum[3], sum[2]! / sum[3]] : middles[index]!)
    }
    return middles.map((color, index) => ({ color, size: sizes[index]! / pixels.length }))
}

// How light the four colours should be. Not too light, so the arm and the record stay easy to see
const LIGHTS = [0.24, 0.37, 0.48, 0.6]

export const coverColors = async (link: string): Promise<Color[]> => {
    const image = new Image()
    image.crossOrigin = 'anonymous'
    image.src = link
    await image.decode()

    const side = 32
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = side
    const context = canvas.getContext('2d', { willReadFrequently: true })!
    context.drawImage(image, 0, 0, side, side)
    const { data } = context.getImageData(0, 0, side, side)
    const pixels = Array.from({ length: side * side }, (_, index) => toLab(data[index * 4]!, data[index * 4 + 1]!, data[index * 4 + 2]!))

    // A small but bright colour matters more than a big grey one, and four different colours are better than four alike
    const left = group(pixels, 8).map(({ color, size }) => ({ color, weight: size ** 0.4 * (0.02 + strength(color)) }))
    const picked: Color[] = []
    while (picked.length < 4) {
        const score = ({ color, weight }: typeof left[number]) => weight * Math.min(0.2, ...picked.map(other => Math.sqrt(distance(color, other))))
        left.sort((one, two) => score(two) - score(one))
        picked.push(left.shift()!.color)
    }

    return picked
        .sort((one, two) => one[0] - two[0])
        .map(([light, a, b], index) => {
            const tint = Math.hypot(a, b)
            const pull = Math.min(1.5, 0.19 / Math.max(tint, 0.001))
            // Greys stay a bit darker, or they look like fog
            const dim = tint < 0.03 ? 0.8 : 1
            return toRgb([(light * 0.25 + LIGHTS[index]! * 0.75) * dim, a * pull, b * pull])
        })
}
