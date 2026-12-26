<template>
    <main class="min-h-screen">
        <div class="mb-6">
            <h1 class="text-2xl font-bold tracking-tight text-zinc-800 dark:text-zinc-100">Lab</h1>
            <p class="mt-6 text-base text-gray-600 dark:text-gray-400">
                {{ description }}
            </p>

            <h2 class="mt-14 uppercase text-xs font-semibold text-gray-900 dark:text-gray-400">Games</h2>
            <NuxtLink v-for="game in labGames" :key="game.slug" class="flex items-end gap-4 group p-2 -mx-2 mt-6 rounded-lg"
                :to="`/lab/${game.slug}`">
                <div class="max-w-sm">
                    <h3 class="text-sm group-hover:text-primary">{{ game.name }}</h3>
                    <p class="text-gray-500 dark:text-gray-400 text-sm">{{ game.description }}</p>
                </div>
                <div
                    class="flex-1 border-b border-dashed border-gray-300 dark:border-gray-800 group-hover:border-gray-700">
                </div>
                <span class="flex size-10 shrink-0 items-center justify-center rounded-sm border border-gray-300 dark:border-gray-700 group-hover:border-primary group-hover:text-primary">
                    <Icon aria-hidden="true" class="size-6" :name="game.icon" />
                </span>
            </NuxtLink>

            <h2 class="mt-14 uppercase text-xs font-semibold text-gray-900 dark:text-gray-400">Experiments</h2>
            <div v-for="(project, id) in displayedProjects" :key="id">
                <NuxtLink class="flex items-end gap-4 group p-2 -m-2 mt-8 rounded-lg" external target="_blank"
                    :to="project.url">
                    <div class="max-w-sm">
                        <h3 class="text-sm">{{ project.name }}</h3>
                        <p class="text-gray-400 text-sm">{{ project.description }}</p>
                    </div>

                    <div
                        class="flex-1 border-b border-dashed border-gray-300 dark:border-gray-800 group-hover:border-gray-700">
                    </div>
                    <img alt="" class="size-10 rounded-sm object-cover" height="40" :src="project.thumbnail" width="40" />
                </NuxtLink>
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
import { labGames } from '~/data/games'

const description =
    'Explore my Lab – a creative space for experimental UI integrations, playful API exploration, and various raw projects. These works showcase my personal exploration and passion for innovation in a casual, unpolished form.'

usePageSeo({
    title: 'Lab | Kamsiyonna',
    description
})

interface Projects {
    name: string
    description: string
    thumbnail: string
    status: string
    url: string
}

const displayedProjects = computed(() => {
    return projects.value.slice(0)
})

const projects = ref<Projects[]>([
    {
        name: 'Utility Package',
        url: 'https://check-eng.gitbook.io/ts-utils',
        description: "A comprehensive TypeScript utility library designed to streamline the development workflow.",
        thumbnail: '/projects/check-utils.png',
        status: 'Active'
    },
    {
        name: 'Guess King',
        url: 'https://guessking.netlify.app/',
        description: "I'm thinking of a number between 1 and 20.Can you guess the number?",
        thumbnail: '/projects/pig.png',
        status: 'Active'
    },
    {
        name: 'Numbre',
        url: 'https://kamsi-yonna.github.io/Numbre/',
        description: 'The goal is to reach a winning score by rolling the dice.',
        thumbnail: '/projects/game_die.png',
        status: 'Active'
    },
    {
        name: 'Gitfinder',
        url: 'https://git-reveal.netlify.app/',
        description: "Leveraging github's API, search a username and see their first commit.",
        thumbnail: '/projects/gitfinder.png',
        status: 'Active'
    },
    {
        name: 'Reciply',
        url: 'https://kam-recipe.netlify.app/',
        description: 'A recipe app developed showcasing advanced fetching methods. (inspired by Daniel Roe)',
        thumbnail: '/projects/recipe.png',
        status: 'Active'
    }
])
</script>
