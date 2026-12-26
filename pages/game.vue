<template>
    <main class="min-h-screen">
        <NuxtLink class="text-sm text-gray-500 hover:text-primary dark:text-gray-400" to="/lab">← Back to the Lab</NuxtLink>
        <h1 class="mt-4 text-2xl font-bold tracking-tight text-zinc-800 dark:text-zinc-100">{{ game.name }}</h1>
        <p class="mt-2 text-gray-600 dark:text-gray-400">{{ game.description }}</p>
        <details class="mt-3 text-sm">
            <summary class="w-fit cursor-pointer hover:text-primary">How to play</summary>
            <ul class="mt-2 max-w-2xl list-disc space-y-1 pl-5 text-gray-600 dark:text-gray-400">
                <li v-for="rule in game.rules" :key="rule">{{ rule }}</li>
            </ul>
        </details>

        <div class="mt-8">
            <!-- The games deal and shuffle at random, so they only run in the browser -->
            <ClientOnly>
                <component :is="gameComponents[game.slug]" />
                <template #fallback>
                    <p class="py-32 text-center text-sm text-gray-500">Setting up the board…</p>
                </template>
            </ClientOnly>
        </div>
    </main>
</template>

<script setup lang="ts">
import type { Component } from 'vue'
import { labGames } from '~/data/games'

// Opens at /lab/crossword, /lab/maze and so on
definePageMeta({ path: '/lab/:game' })

// Each game is only downloaded when someone opens it
const gameComponents: Record<string, Component> = {
    'crossword': defineAsyncComponent(() => import('~/components/Games/CrosswordGame.vue')),
    'brain-tickler': defineAsyncComponent(() => import('~/components/Games/BrainTicklerGame.vue')),
    'five-letters': defineAsyncComponent(() => import('~/components/Games/FiveLettersGame.vue')),
    'sudoku': defineAsyncComponent(() => import('~/components/Games/SudokuGame.vue')),
    'go-to-market': defineAsyncComponent(() => import('~/components/Games/MarketGame.vue')),
    'x-and-o': defineAsyncComponent(() => import('~/components/Games/TicTacToeGame.vue')),
    'maze': defineAsyncComponent(() => import('~/components/Games/MazeGame.vue')),
    'numbre': defineAsyncComponent(() => import('~/components/Games/NumbreGame.vue')),
    'guess-king': defineAsyncComponent(() => import('~/components/Games/GuessKingGame.vue'))
}

const route = useRoute()
const found = labGames.find(({ slug }) => slug === route.params.game)

if (!found)
    throw createError({ statusCode: 404, statusMessage: 'Game not found', fatal: true })

const game = found

usePageSeo({
    title: `${game.name} | Kamsiyonna`,
    description: game.description
})
</script>
