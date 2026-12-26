// The 3D part of one shelf: the shelf itself, the records that stick out of their sleeves, and the shadows.
// The covers are ordinary pictures on the page. They stand exactly in front of the sleeves in here, so 1 unit is 1 pixel
import {
    BoxGeometry, CanvasTexture, CircleGeometry, Group, LinearFilter, type Material, Mesh, MeshBasicMaterial,
    PerspectiveCamera, PlaneGeometry, Scene, SRGBColorSpace, type Texture, WebGLRenderer
} from 'three'
import type { MusicRecord } from '~/data/music'
import { recordKey } from './recordKey'
import { type SleeveArt, sleeveArt } from './sleeveArt'

export interface ShelfPlace {
    width: number
    height: number
    // Where the sleeves stand, and how thick the shelf is
    shelfTop: number
    shelfFront: number
    // Where the shelf starts and ends
    left: number
    right: number
    // The left side and the size of every sleeve
    sleeves: { x: number, size: number }[]
}

const WALL = -64
const FRONT = 12
const CAMERA = 1000
// The camera is a little above the shelf, so the top of it shows
const EYE = 210
// How far a record sticks out, as part of its sleeve
const REST = 0.3
const FOLLOW = 0.07
const HOVER = 0.48

const colors = {
    dark: { top: '#33332f', front: '#1f1f1d', edge: '#3d3d39', side: '#151514', sleeve: '#2b2b29', shadow: 0.95, glow: 0.24 },
    light: { top: '#e9e7e1', front: '#ffffff', edge: '#ffffff', side: '#d9d7d0', sleeve: '#cfcdc6', shadow: 0.42, glow: 0 }
}

// One renderer draws every shelf, because a browser only allows a few of them
let renderer: WebGLRenderer | undefined
let shelvesInUse = 0

const paint = (width: number, height: number, draw: (context: CanvasRenderingContext2D) => void) => {
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    draw(canvas.getContext('2d')!)
    const texture = new CanvasTexture(canvas)
    texture.colorSpace = SRGBColorSpace
    texture.anisotropy = 4
    return texture
}

const TURN = Math.PI * 2

const drawVinyl = (context: CanvasRenderingContext2D) => {
    context.translate(256, 256)
    context.fillStyle = '#141413'
    context.beginPath()
    context.arc(0, 0, 255, 0, TURN)
    context.fill()
    for (let r = 96; r < 246; r += 5) {
        context.strokeStyle = r % 35 === 1 ? '#080808' : '#2a2a28'
        context.lineWidth = r % 35 === 1 ? 4 : 1.6
        context.beginPath()
        context.arc(0, 0, r, 0, TURN)
        context.stroke()
    }
    context.strokeStyle = '#4a4a46'
    context.lineWidth = 4
    context.beginPath()
    context.arc(0, 0, 253, 0, TURN)
    context.stroke()
}

// Two soft beams of light, on opposite sides of the record
const drawShine = (context: CanvasRenderingContext2D) => {
    const light = context.createConicGradient(0, 128, 128)
    for (const start of [0, 0.5]) {
        light.addColorStop(start, 'rgb(255 255 255 / 0)')
        light.addColorStop(start + 0.1, 'rgb(255 255 255 / 0.34)')
        light.addColorStop(start + 0.2, 'rgb(255 255 255 / 0)')
        light.addColorStop(start + 0.499, 'rgb(255 255 255 / 0)')
    }
    context.fillStyle = light
    context.beginPath()
    context.arc(128, 128, 126, 0, TURN)
    context.fill()
}

// The cover, or the middle of the drawn sleeve. The same as on the turntable
const drawLabel = (context: CanvasRenderingContext2D, art: SleeveArt | undefined, image?: HTMLImageElement, isCover = false) => {
    context.save()
    context.beginPath()
    context.arc(80, 80, 79, 0, TURN)
    context.clip()
    if (image && isCover)
        context.drawImage(image, 0, 0, 160, 160)
    context.scale(160 / 547, 160 / 547)
    if (art) {
        context.translate(-127, -227)
        context.fillStyle = art.background
        context.fillRect(0, 0, 800, 800)
        for (const shape of art.shapes) {
            const path = new Path2D(shape.d)
            if (shape.fill) {
                context.fillStyle = shape.fill
                context.fill(path)
            }
            if (shape.stroke) {
                context.strokeStyle = shape.stroke
                context.lineWidth = shape.width ?? 1
                context.stroke(path)
            }
        }
    }
    else if (image && !isCover) {
        context.translate(-127, -193)
        context.drawImage(image, 0, 0, 800, 800)
    }
    context.restore()
    context.fillStyle = '#fafafa'
    context.beginPath()
    context.arc(80, 80, 8, 0, TURN)
    context.fill()
}

const drawSoftBox = (context: CanvasRenderingContext2D) => {
    context.filter = 'blur(14px)'
    context.fillRect(32, 32, 64, 64)
}

const drawSoftCircle = (context: CanvasRenderingContext2D) => {
    const dark = context.createRadialGradient(64, 64, 26, 64, 64, 64)
    dark.addColorStop(0, 'rgb(0 0 0 / 1)')
    dark.addColorStop(0.55, 'rgb(0 0 0 / 0.42)')
    dark.addColorStop(1, 'rgb(0 0 0 / 0)')
    context.fillStyle = dark
    context.fillRect(0, 0, 128, 128)
}

// Dark right under the shelf, and gone further down
const drawUnderShelf = (context: CanvasRenderingContext2D) => {
    context.filter = 'blur(12px)'
    context.fillRect(44, -20, 424, 50)
    context.globalAlpha = 0.6
    context.filter = 'blur(18px)'
    context.fillRect(60, -20, 392, 80)
}

const drawGlow = (context: CanvasRenderingContext2D) => {
    context.scale(1, 0.5)
    const light = context.createRadialGradient(128, 128, 0, 128, 128, 128)
    light.addColorStop(0, 'rgb(255 255 255 / 1)')
    light.addColorStop(0.3, 'rgb(255 255 255 / 0.72)')
    light.addColorStop(0.65, 'rgb(255 255 255 / 0.2)')
    light.addColorStop(0.85, 'rgb(255 255 255 / 0.04)')
    light.addColorStop(1, 'rgb(255 255 255 / 0)')
    context.fillStyle = light
    context.fillRect(0, 0, 256, 256)
}

interface ShelfRecord {
    // The record with its label, which turns together
    disc: Group
    spin: Group
    shine: Mesh
    shadow: Mesh
    contact: Mesh
    x: number
    size: number
    radius: number
    // How far it is out now, and how much it has turned by itself
    out: number
    turned: number
    startsAt: number
}

export const createShelfScene = (canvas: HTMLCanvasElement, records: MusicRecord[], place: ShelfPlace, isDark: boolean, isStill: boolean) => {
    // Throws when the browser has no 3D, and then the page keeps its flat shelf
    renderer ??= new WebGLRenderer({ alpha: true, antialias: true })
    shelvesInUse++

    const context = canvas.getContext('2d')!
    const density = Math.min(window.devicePixelRatio, 2)
    canvas.width = Math.round(place.width * density)
    canvas.height = Math.round(place.height * density)

    const look = isDark ? colors.dark : colors.light
    const scene = new Scene()
    const camera = new PerspectiveCamera()
    const materials: Material[] = []
    const textures: Texture[] = []
    const geometries: { dispose: () => void }[] = []

    const use = (texture: Texture) => {
        textures.push(texture)
        return texture
    }
    const material = (options: ConstructorParameters<typeof MeshBasicMaterial>[0]) => {
        const made = new MeshBasicMaterial(options)
        materials.push(made)
        return made
    }
    const add = <Shape extends PlaneGeometry | CircleGeometry | BoxGeometry>(geometry: Shape, look: Material | Material[], x: number, y: number, z: number, parent: Group | Scene = scene) => {
        geometries.push(geometry)
        const mesh = new Mesh(geometry, look)
        // On the page y goes down, and in here it goes up
        mesh.position.set(x, -y, z)
        parent.add(mesh)
        return mesh
    }

    const softBox = use(paint(128, 128, drawSoftBox))
    const softCircle = use(paint(128, 128, drawSoftCircle))
    const vinyl = use(paint(512, 512, drawVinyl))
    const shineTexture = use(paint(256, 256, drawShine))
    shineTexture.minFilter = LinearFilter
    const shadow = (map: Texture, opacity: number) => material({ map, transparent: true, opacity: opacity * look.shadow, depthWrite: false })

    const shelfWidth = place.right - place.left
    const middle = (place.left + place.right) / 2

    // The wall. On a black page it gets some light, or no shadow would show
    if (look.glow) {
        const glow = material({ map: use(paint(256, 128, drawGlow)), transparent: true, opacity: look.glow, depthWrite: false })
        add(new PlaneGeometry(shelfWidth * 1.08, place.height), glow, middle, place.height / 2 + 14, WALL - 2)
    }
    const underShelf = add(new PlaneGeometry(shelfWidth * 1.14, 96), shadow(use(paint(512, 128, drawUnderShelf)), 1), middle, place.shelfTop + place.shelfFront + 46, WALL + 1)

    // The shelf: a box, with a thin line of light on its front edge
    const side = material({ color: look.side })
    const shelfMaterials = [side, side, material({ color: look.top }), side, material({ color: look.front }), side]
    add(new BoxGeometry(shelfWidth, place.shelfFront, FRONT - WALL), shelfMaterials, middle, place.shelfTop + place.shelfFront / 2, (FRONT + WALL) / 2)
    add(new PlaneGeometry(shelfWidth, 1), material({ color: look.edge }), middle, place.shelfTop + 0.5, FRONT + 0.2)

    const sleeveSide = material({ color: look.sleeve })
    const shelfRecords: (ShelfRecord | undefined)[] = records.map((record, index) => {
        const { x, size } = place.sleeves[index]!
        const top = place.shelfTop - size / 2

        // The sleeve is a thin box, right behind its cover on the page
        add(new BoxGeometry(size, size, 6), sleeveSide, x + size / 2, top, -3.5)
        add(new PlaneGeometry(size * 1.9, size * 1.9), shadow(softBox, 0.62), x + size / 2 + 5, top + 22, WALL + 2)
        const under = add(new PlaneGeometry(size * 1.9, 74), shadow(softBox, 0.95), x + size / 2, place.shelfTop - 0.4, -10)
        under.rotation.x = -Math.PI / 2

        // The secret one stays inside
        if (!record.spotify)
            return undefined

        const radius = size * 0.475
        const disc = new Group()
        const spin = new Group()
        disc.position.set(0, -(place.shelfTop - radius - 2), -3.5)
        scene.add(disc)
        disc.add(spin)
        add(new CircleGeometry(radius, 80), material({ map: vinyl, transparent: true }), 0, 0, 0, spin)

        // Drawn once more when the picture for it has loaded
        const art = !record.cover && record.sleeve ? undefined : sleeveArt(recordKey(record))
        const label = use(paint(160, 160, context => drawLabel(context, art)))
        if (record.cover || record.sleeve) {
            const image = new Image()
            // A cover from another website has to say that it may be used in 3D. If not, the drawing stays
            image.crossOrigin = 'anonymous'
            image.onload = () => {
                drawLabel((label.image as HTMLCanvasElement).getContext('2d')!, undefined, image, !!record.cover)
                label.needsUpdate = true
                wake()
            }
            image.src = record.cover || `/records/${record.sleeve}.webp`
        }
        add(new CircleGeometry(radius * 0.345, 48), material({ map: label, transparent: true }), 0, 0, 0.4, spin)
        const shine = add(new CircleGeometry(radius * 0.97, 64), material({ map: shineTexture, transparent: true, depthWrite: false }), 0, 0, 0.8, disc)

        const wallShadow = add(new PlaneGeometry(radius * 2.7, radius * 2.7), shadow(softCircle, 0.75), 0, place.shelfTop - radius + 20, WALL + 3)
        const contact = add(new PlaneGeometry(radius * 1.5, 40), shadow(softCircle, 1), 0, place.shelfTop - 0.6, -4)
        contact.rotation.x = -Math.PI / 2

        return { disc, spin, shine, shadow: wallShadow, contact, x, size, radius, out: isStill ? REST : -0.02, turned: 0, startsAt: 0 }
    })

    // Where the cursor is on the shelf, and where everything has got to. No cursor means it all goes back
    let pointer: { x: number, y: number } | undefined
    const eye = { x: 0, y: 0 }
    let hovered = -1
    let current = -1
    let frame = 0
    let last = 0

    const draw = () => {
        // The camera moves, but the plane that the covers stand on stays where it is. So the covers never bend
        const x = place.width / 2 + eye.x * 46
        const y = -(place.shelfTop - EYE) + eye.y * 26
        const near = 100
        const scale = near / CAMERA
        camera.position.set(x, y, CAMERA)
        camera.projectionMatrix.makePerspective(-x * scale, (place.width - x) * scale, -y * scale, (-place.height - y) * scale, near, 3000)
        camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()

        renderer!.setPixelRatio(1)
        renderer!.setSize(canvas.width, canvas.height, false)
        renderer!.render(scene, camera)
        context.clearRect(0, 0, canvas.width, canvas.height)
        context.drawImage(renderer!.domElement, 0, 0)
    }

    const step = (now: number) => {
        const seconds = Math.min((now - last) / 1000, 0.05)
        last = now
        const ease = isStill ? 1 : 1 - Math.exp(-seconds * 7)
        let rest = 0
        const move = (from: number, to: number) => {
            rest = Math.max(rest, Math.abs(to - from))
            return from + (to - from) * ease
        }

        eye.x = move(eye.x, pointer ? Math.max(-1, Math.min(1, pointer.x / place.width * 2 - 1)) : 0)
        eye.y = move(eye.y, pointer ? Math.max(-1, Math.min(1, 1 - pointer.y / place.shelfTop * 2)) : 0)
        // The light is above the cursor, so the shadows go the other way
        underShelf.position.x = middle - eye.x * 12

        shelfRecords.forEach((record, index) => {
            if (!record || now < record.startsAt) {
                rest = record ? 1 : rest
                return
            }
            const { disc, spin, shine, size, radius } = record
            const center = record.x + size
            const near = pointer ? Math.exp(-(((pointer.x - center) / (size * 1.5)) ** 2)) : 0
            // The one on the turntable isn't in its sleeve
            const target = index === current ? -0.02 : index === hovered ? HOVER : REST + near * FOLLOW
            record.out = move(record.out, target)
            if (index === hovered && index !== current) {
                record.turned -= seconds * 1.6
                rest = 1
            }

            disc.position.x = record.x + size + record.out * size - radius
            // Rolls as it slides, and leans towards the cursor
            const pull = pointer ? Math.max(-1, Math.min(1, (pointer.x - center) / (size * 2))) : 0
            spin.rotation.z = -record.out * size / radius - eye.x * 0.5 + record.turned
            disc.rotation.y = move(disc.rotation.y, pull * near * 0.34)
            disc.rotation.x = move(disc.rotation.x, -eye.y * near * 0.16)
            shine.rotation.z = 0.5 + eye.x * 0.7 - eye.y * 0.35
            record.shadow.position.x = disc.position.x + 12 - eye.x * 14
            record.contact.position.x = disc.position.x
            const isIn = Math.max(0, Math.min(1, record.out / 0.1))
            ;(record.shadow.material as MeshBasicMaterial).opacity = 0.75 * look.shadow * isIn
            ;(record.contact.material as MeshBasicMaterial).opacity = look.shadow * isIn
        })

        draw()
        // Sleeps until something changes
        frame = rest > 0.0008 && !isStill ? requestAnimationFrame(step) : 0
    }

    const wake = () => {
        if (frame)
            return
        last = performance.now()
        frame = requestAnimationFrame(step)
    }

    return {
        // The records slide out one after the other
        open() {
            const now = performance.now()
            shelfRecords.forEach((record, index) => {
                if (record && !record.startsAt)
                    record.startsAt = isStill ? 1 : now + 150 + index * 110
            })
            wake()
        },
        follow(next: { x: number, y: number } | undefined) {
            if (isStill)
                return
            pointer = next
            wake()
        },
        hover(index: number) {
            if (isStill)
                return
            hovered = index
            wake()
        },
        play(index: number) {
            current = index
            wake()
        },
        rest() {
            cancelAnimationFrame(frame)
            frame = 0
        },
        remove() {
            cancelAnimationFrame(frame)
            frame = -1
            for (const item of [...geometries, ...materials, ...textures])
                item.dispose()
            if (--shelvesInUse)
                return
            renderer?.dispose()
            renderer?.forceContextLoss()
            renderer = undefined
        }
    }
}
