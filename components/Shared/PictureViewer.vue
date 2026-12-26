<template>
    <dialog ref="dialog" aria-label="Pictures" class="picture-viewer" @click.self="close" @close="index = undefined" @keydown="useArrows" @touchend="endSwipe" @touchstart.passive="startSwipe">
        <template v-if="item">
            <div class="flex items-center justify-between gap-4 p-4 sm:px-6">
                <p class="text-sm text-gray-400 tabular-nums">{{ index! + 1 }} / {{ items.length }}</p>
                <button aria-label="Close" autofocus class="rounded-full p-2 transition hover:text-primary" type="button" @click="close">
                    <Icon aria-hidden="true" class="block size-6" name="tabler:x" />
                </button>
            </div>

            <div class="relative min-h-0 flex-1 sm:px-20" @click.self="close">
                <img :key="item.image.src" :alt="item.image.alt" class="picture-viewer-image pointer-events-none size-full object-contain" :height="item.image.height" :src="item.image.src" :width="item.image.width" />
                <button aria-label="Previous picture" class="absolute top-1/2 left-4 hidden -translate-y-1/2 rounded-full p-2 transition hover:text-primary sm:block" type="button" @click="move(-1)">
                    <Icon aria-hidden="true" class="block size-8" name="tabler:chevron-left" />
                </button>
                <button aria-label="Next picture" class="absolute top-1/2 right-4 hidden -translate-y-1/2 rounded-full p-2 transition hover:text-primary sm:block" type="button" @click="move(1)">
                    <Icon aria-hidden="true" class="block size-8" name="tabler:chevron-right" />
                </button>
            </div>

            <div class="flex items-end justify-between gap-4 p-4 sm:px-6">
                <p aria-live="polite">
                    <b class="block font-medium">{{ item.name }}</b>
                    <span class="text-sm text-gray-400">{{ item.note }}</span>
                </p>
                <NuxtLink v-if="item.story" class="shrink-0 text-sm font-medium hover:text-primary" :to="item.story">Read the story →</NuxtLink>
            </div>
        </template>
    </dialog>
</template>

<script setup lang="ts">
import type { WorkItem } from './WorkGallery.vue'

const props = defineProps<{ items: WorkItem[] }>()

// The picture that is open, or nothing
const index = defineModel<number>()
const item = computed(() => index.value === undefined ? undefined : props.items[index.value])
const dialog = ref<HTMLDialogElement>()

watch(index, async (now, before) => {
    if (now !== undefined && before === undefined) {
        await nextTick()
        dialog.value?.showModal()
    }
    // Gets the next picture ready
    if (now !== undefined)
        new Image().src = props.items[(now + 1) % props.items.length]!.image.src
})

const close = () => dialog.value?.close()
const move = (step: number) => {
    index.value = (index.value! + step + props.items.length) % props.items.length
}

const useArrows = (event: KeyboardEvent) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key]
    if (step)
        move(step)
}

let swipeStart: number | undefined
const startSwipe = (event: TouchEvent) => {
    swipeStart = event.touches.length === 1 ? event.touches[0]!.clientX : undefined
}
const endSwipe = (event: TouchEvent) => {
    if (swipeStart === undefined)
        return
    const distance = event.changedTouches[0]!.clientX - swipeStart
    swipeStart = undefined
    if (Math.abs(distance) > 50)
        move(distance > 0 ? -1 : 1)
}
</script>
