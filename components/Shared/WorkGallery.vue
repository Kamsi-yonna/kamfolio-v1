<template>
    <ul :class="listClass">
        <li v-for="(item, index) in items" :key="item.image.src" :class="itemClass(index)" :style="{ viewTransitionName: `work-${index}` }">
            <!-- With an address it's a link, without one it opens the picture -->
            <component :is="item.to ? NuxtLink : 'button'" v-bind="linkTo(item)" class="group block w-full text-left" :class="{ 'project-card': view === 'list' }" @click="item.to || emit('open', index)">
                <span class="block overflow-hidden" :class="view === 'list' ? 'absolute inset-0 -z-10' : 'rounded-xl border border-gray-300 dark:border-gray-800'">
                    <img :alt="item.image.alt" class="block w-full transition duration-700" :class="imageClass(index)" :height="item.image.height" :loading="index < 3 ? 'eager' : 'lazy'" :sizes="sizes(index)" :src="item.image.src"
                        :srcset="item.to ? undefined : `${item.image.src.replace('.webp', '-small.webp')} 720w, ${item.image.src} ${item.image.width}w`" :width="item.image.width" />
                    <span v-if="view === 'list'" class="absolute inset-0 bg-linear-to-t/srgb from-gray-900 via-gray-900/40"></span>
                </span>
                <span class="block" :class="view === 'list' ? 'text-2xl font-bold text-white' : 'mt-3 text-sm font-medium group-hover:text-primary sm:text-base'">{{ item.name }}</span>
                <span class="block" :class="view === 'list' ? 'text-[12px] leading-6 text-gray-300' : 'text-xs text-gray-500 sm:text-sm dark:text-gray-400'">{{ item.note }}</span>
                <span v-if="item.label" class="mt-2 block text-sm font-medium" :class="view === 'list' ? 'text-white' : 'group-hover:text-primary'">{{ item.label }}</span>
            </component>
        </li>
    </ul>
</template>

<script setup lang="ts">
import type { StoryImage } from '~/data/stories'
import type { View } from './ViewSwitch.vue'
import { NuxtLink } from '#components'

export interface WorkItem {
    name: string
    note: string
    image: StoryImage
    to?: string
    label?: string
    story?: string
    // Where to look when the picture is cropped. The middle, unless it says otherwise
    focus?: 'object-top' | 'object-top-left'
}

const props = defineProps<{
    items: WorkItem[]
    view: View
    // For pictures that are all the same shape, so the mixed view still looks mixed
    crop?: boolean
}>()
const emit = defineEmits<{ open: [index: number] }>()

const linkTo = ({ to }: WorkItem) => {
    if (!to)
        return { type: 'button' }
    return to.startsWith('http') ? { to, external: true, target: '_blank' } : { to }
}

const listClass = computed(() => ({
    grid: 'grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:-mx-44 lg:grid-cols-3',
    mixed: 'gap-6 sm:columns-2 lg:-mx-44',
    list: 'grid grid-cols-1 gap-8'
}[props.view]))

// The first one goes across both columns
const itemClass = (index: number) => props.view === 'mixed' ? ['mb-8 break-inside-avoid', { '[column-span:all]': index === 0 }] : ''

const shapes = ['aspect-3/2', 'aspect-16/9', 'aspect-4/3', 'aspect-16/10', 'aspect-5/4']
const imageClass = (index: number) => {
    const place = props.items[index]!.focus ?? 'object-center'
    if (props.view === 'list')
        return ['h-full object-cover', place]
    if (props.view === 'grid')
        return ['aspect-4/3 object-cover group-hover:scale-103', place]
    if (props.crop && index)
        return ['object-cover group-hover:scale-103', place, shapes[index % shapes.length]]
    return 'h-auto group-hover:scale-103'
}

const sizes = (index: number) => ({
    grid: '(min-width: 1024px) 330px, 50vw',
    mixed: index ? '(min-width: 1024px) 500px, (min-width: 640px) 50vw, 100vw' : '(min-width: 1024px) 1000px, 100vw',
    list: '(min-width: 672px) 640px, 100vw'
}[props.view])
</script>
