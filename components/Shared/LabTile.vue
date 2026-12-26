<template>
    <NuxtLink ref="tile" class="group" :class="layout === 'grid' ? 'block' : 'grid grid-cols-2 gap-5 sm:gap-7'" :external="isLink" :target="isLink ? '_blank' : undefined" :to="item.to"
        @blur="isActive = false" @focus="isActive = true" @mouseenter="isActive = true" @mouseleave="isActive = false">
        <!-- The cover blurs away and the preview takes its place -->
        <span class="relative block aspect-square overflow-hidden rounded-md bg-[#0e0e0d] ring-1 ring-gray-900/10 dark:ring-white/10">
            <img alt="" class="size-full transition duration-500" :class="{ 'scale-105 opacity-0 blur-md': isShowing }" height="640" loading="lazy" :src="item.cover" width="640" />
            <template v-if="hasOpened">
                <video v-if="item.preview.endsWith('.mp4')" ref="video" class="absolute inset-0 size-full object-cover transition duration-500" :class="{ 'opacity-0 blur-md': !isShowing }" loop muted playsinline preload="auto" :src="item.preview" @canplay="isReady = true"></video>
                <img v-else alt="" class="absolute inset-0 size-full object-cover object-top transition duration-500" :class="{ 'opacity-0 blur-md': !isShowing }" :src="item.preview" @load="isReady = true" />
            </template>
        </span>

        <span v-if="layout === 'grid'" class="mt-3 block text-sm font-medium transition group-hover:text-primary">{{ item.name }}</span>
        <span v-else class="flex flex-col">
            <span class="font-medium">{{ item.name }}</span>
            <span class="mt-1 text-sm text-gray-500 dark:text-gray-400">{{ item.description }}</span>
            <span class="mt-auto pt-4 text-sm text-gray-500 transition group-hover:text-gray-900 dark:text-gray-400 dark:group-hover:text-white">
                {{ isLink ? 'Visit' : 'Play' }} <span aria-hidden="true" class="inline-block transition group-hover:translate-x-1">→</span>
            </span>
        </span>
    </NuxtLink>
</template>

<script setup lang="ts">
import type { View } from './ViewSwitch.vue'

export interface LabItem {
    name: string
    description: string
    to: string
    cover: string
    // A short video of the game, or a picture of the website
    preview: string
}

const props = defineProps<{ item: LabItem, layout: View }>()

const isLink = computed(() => props.item.to.startsWith('http'))
const tile = ref<{ $el: HTMLElement }>()
const video = ref<HTMLVideoElement>()
const isActive = ref(false)
const isReady = ref(false)
// The preview is only downloaded the first time it's needed
const hasOpened = ref(false)
const isShowing = computed(() => isActive.value && isReady.value)

watch(isActive, async (active) => {
    if (active && !hasOpened.value) {
        hasOpened.value = true
        await nextTick()
    }
    if (!video.value)
        return
    if (isActive.value) {
        // Browsers can refuse to play, for example to save battery. The first frame shows instead
        video.value.play().catch(() => {})
    }
    else {
        video.value.pause()
    }
})

// Phones can't hover, so the preview plays when the tile is in the middle of the screen
let observer: IntersectionObserver | undefined
onMounted(() => {
    if (!window.matchMedia('(hover: none)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches)
        return
    observer = new IntersectionObserver(([entry]) => {
        isActive.value = entry!.isIntersecting
    }, { rootMargin: '-42% 0px -42% 0px' })
    observer.observe(tile.value!.$el)
})
onBeforeUnmount(() => observer?.disconnect())
</script>
