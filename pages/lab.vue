<template>
    <main class="min-h-screen">
        <div class="mb-6">
            <h1 class="text-2xl font-bold tracking-tight text-zinc-800 dark:text-zinc-100">Lab</h1>
            <p class="mt-6 text-base text-gray-600 dark:text-gray-400">
                {{ description }}
            </p>

            <div class="mt-14 flex items-center justify-between">
                <h2 class="uppercase text-xs font-semibold text-gray-900 dark:text-gray-400">Games</h2>
                <ViewSwitch v-model="layout" :options="['grid', 'list']" />
            </div>
            <div class="mt-6 lg:-mx-44" :class="layoutClass">
                <LabTile v-for="game in games" :key="game.to" :item="game" :layout="layout" />
            </div>

            <h2 class="mt-20 uppercase text-xs font-semibold text-gray-900 dark:text-gray-400">Experiments</h2>
            <div class="mt-6 lg:-mx-44" :class="layoutClass">
                <LabTile v-for="experiment in experiments" :key="experiment.to" :item="experiment" :layout="layout" />
            </div>

            <div
                class="flex justify-center items-center my-24 max-sm:grid grid-cols-1 gap-3 text-gray-900 dark:text-gray-400">
                <NuxtLink class="flex items-end gap-8 p-4 border border-gray-800 rounded-xl hover:border-primary"
                    to="/articles">
                    <span class="text-sm">
                        That's all for now, go and read my articles 
                    </span>
                    <Icon class="size-6" name="solar:document-add-outline"></Icon>
                </NuxtLink>
            </div>
        </div>
    </main>
</template>

<script setup lang="ts">
import type { View } from '~/components/Shared/ViewSwitch.vue'
import { labGames } from '~/data/games'

const description =
    'Explore my Lab – a creative space for experimental UI integrations, playful API exploration, and various raw projects. These works showcase my personal exploration and passion for innovation in a casual, unpolished form.'

usePageSeo({
    title: 'Lab | Kamsiyonna',
    description
})

// Stays the same when you come back from a game
const layout = useState<View>('lab-layout', () => 'grid')
const layoutClass = computed(() => layout.value === 'grid' ? 'grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 sm:gap-x-7' : 'grid gap-x-7 gap-y-10 lg:grid-cols-2')

const games = labGames.map(({ slug, name, description }) => ({
    name,
    description,
    to: `/lab/${slug}`,
    cover: `/previews/${slug}.webp`,
    preview: `/previews/${slug}.mp4`
}))

const experiments = [
    {
        name: 'Utility Package',
        description: 'A comprehensive TypeScript utility library designed to streamline the development workflow.',
        to: 'https://check-eng.gitbook.io/ts-utils',
        cover: '/previews/utility-package.webp',
        preview: '/previews/utility-package-site.webp'
    },
    {
        name: 'Gitfinder',
        description: "Leveraging github's API, search a username and see their first commit.",
        to: 'https://git-reveal.netlify.app/',
        cover: '/previews/gitfinder.webp',
        preview: '/previews/gitfinder-site.webp'
    },
    {
        name: 'Reciply',
        description: 'A recipe app developed showcasing advanced fetching methods. (inspired by Daniel Roe)',
        to: 'https://kam-recipe.netlify.app/',
        cover: '/previews/reciply.webp',
        preview: '/previews/reciply-site.webp'
    }
]
</script>
