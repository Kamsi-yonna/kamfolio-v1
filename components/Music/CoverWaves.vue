<template>
    <canvas ref="canvas" aria-hidden="true" class="transition-opacity duration-1000" :class="{ 'opacity-0': !isReady }"></canvas>
</template>

<script setup lang="ts">
// Slow waves in the colours of a cover. They flow while the music plays, and nearly stand still when it stops
const props = defineProps<{ cover?: string, isMoving: boolean }>()

const canvas = ref<HTMLCanvasElement>()
const isReady = ref(false)

const vertexCode = 'attribute vec2 place; void main() { gl_Position = vec4(place, 0., 1.); }'
const fragmentCode = `
precision highp float;
uniform vec2 size;
uniform float time;
uniform vec3 colors[4];

void main() {
    vec2 at = gl_FragCoord.xy / size.y * 1.7;
    // Every round bends the picture a bit more, and that makes the waves
    for (float i = 1.; i < 5.; i++) {
        at.x += .42 / i * sin(i * 1.6 * at.y + time * .7 + i * 1.3);
        at.y += .36 / i * cos(i * 1.4 * at.x + time * .55 + i * 2.1);
    }
    float one = smoothstep(.2, .8, .5 + .5 * sin(at.x * 2.2 + time * .2));
    float two = smoothstep(.2, .8, .5 + .5 * sin(at.y * 2.4 - time * .25 + 1.));
    float three = smoothstep(.2, .8, .5 + .5 * sin((at.x - at.y) * 1.5 + 2.));
    vec3 color = mix(mix(colors[0], colors[2], one), mix(colors[1], colors[3], two), three);
    // Light on top of every wave, and shade behind it
    float fold = sin((at.x + at.y) * 3.2 - time * .3);
    color *= 1. + .3 * fold * abs(fold);
    // A little noise, so no stripes show between two dark colours
    float noise = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
    gl_FragColor = vec4(sqrt(color) + (noise - .5) / 90., 1.);
}`

let gl: WebGLRenderingContext | null = null
let observer: IntersectionObserver | undefined
let frame = 0
let last = 0
let time = 20
let speed = 0
let isSeen = false
let isStill = false
let places: { size: WebGLUniformLocation | null, time: WebGLUniformLocation | null, colors: WebGLUniformLocation | null }

// The colours on the screen, and the ones they are on their way to
let shown: number[] = []
let wanted: number[] = []

const start = () => {
    gl = canvas.value!.getContext('webgl', { antialias: false, alpha: false })
    if (!gl)
        return
    const program = gl.createProgram()!
    for (const [type, code] of [[gl.VERTEX_SHADER, vertexCode], [gl.FRAGMENT_SHADER, fragmentCode]] as const) {
        const shader = gl.createShader(type)!
        gl.shaderSource(shader, code)
        gl.compileShader(shader)
        gl.attachShader(program, shader)
    }
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        gl = null
        return
    }
    gl.useProgram(program)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const place = gl.getAttribLocation(program, 'place')
    gl.enableVertexAttribArray(place)
    gl.vertexAttribPointer(place, 2, gl.FLOAT, false, 0, 0)
    places = {
        size: gl.getUniformLocation(program, 'size'),
        time: gl.getUniformLocation(program, 'time'),
        colors: gl.getUniformLocation(program, 'colors')
    }
}

const draw = (now: number) => {
    frame = 0
    if (!gl || !canvas.value || !wanted.length)
        return
    const seconds = Math.min((now - last) / 1000, 0.05)
    last = now

    // Speeds up and slows down gently, like the record does
    speed += ((props.isMoving ? 1 : 0.12) - speed) * Math.min(seconds * 1.5, 1)
    time += seconds * speed
    const ease = isStill ? 1 : Math.min(seconds * 1.8, 1)
    shown = shown.length ? shown.map((value, index) => value + (wanted[index]! - value) * ease) : [...wanted]

    // Half the size is enough, because everything in it is soft
    const width = Math.round(canvas.value.clientWidth / 2)
    const height = Math.round(canvas.value.clientHeight / 2)
    if (canvas.value.width !== width || canvas.value.height !== height) {
        canvas.value.width = width
        canvas.value.height = height
        gl.viewport(0, 0, width, height)
    }
    gl.uniform2f(places.size, width, height)
    gl.uniform1f(places.time, time)
    gl.uniform3fv(places.colors, shown)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    isReady.value = true

    if (!isStill)
        wake()
}

const wake = () => {
    if (frame || !isSeen || !gl)
        return
    if (performance.now() - last > 200)
        last = performance.now()
    frame = requestAnimationFrame(draw)
}

const takeColors = async () => {
    const cover = props.cover
    if (!cover || !gl)
        return
    try {
        const colors = await coverColors(cover)
        // Another song came on in the meantime
        if (cover !== props.cover)
            return
        // Squared, because mixed colours look better that way. The shader undoes it
        wanted = colors.flat().map(value => value * value)
        wake()
    }
    catch {
        // The cover can't be read, so the player keeps the colours it has
    }
}

onMounted(() => {
    isStill = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    start()
    observer = new IntersectionObserver(([entry]) => {
        isSeen = !!entry?.isIntersecting
        wake()
    })
    observer.observe(canvas.value!)
    takeColors()
})
onBeforeUnmount(() => {
    observer?.disconnect()
    cancelAnimationFrame(frame)
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
    gl = null
})

watch(() => props.cover, takeColors)
</script>
