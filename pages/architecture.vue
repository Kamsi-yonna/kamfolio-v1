<template>
    <main class="min-h-screen">
        <h1 class="text-2xl font-bold tracking-tight text-zinc-800 dark:text-zinc-100">Architecture</h1>
        <p class="mt-6 text-gray-600 dark:text-gray-400">
            I was an architect before I was an engineer, and I still am, at my studio,
            <a class="text-primary underline" href="https://uloobi.com/" rel="noopener" target="_blank">Ulo Obi</a>.
            My favourite part is how people move through a space: what they see first, where they turn, what makes them stay.
        </p>

        <div class="mt-12 mb-6 flex items-center justify-between">
            <h2 class="story-heading">Gallery</h2>
            <ViewSwitch v-model="view" />
        </div>
        <WorkGallery :items="spaces" :view="view" @open="open = $event" />
        <PictureViewer v-model="open" :items="spaces" />

        <div class="mt-14 mb-6 text-center">
            <a class="btn-black px-4 py-2" href="https://uloobi.com/portfolio" rel="noopener" target="_blank">See more at Ulo Obi &#8599;</a>
        </div>
    </main>
</template>

<script setup lang="ts">
import type { View } from '~/components/Shared/ViewSwitch.vue'
import { spaces } from '~/data/spaces'

// Stays the same when you come back to the page
const view = useState<View>('architecture-view', () => 'mixed')
const open = ref<number>()

usePageSeo({
    title: 'Architecture | Kamsiyonna',
    description: 'Homes, shops and kitchens I have designed, and how people move through them.',
    image: '/architecture/share.jpg'
})
</script>
