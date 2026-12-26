<template>
    <main class="min-h-screen">
        <NuxtLink class="text-sm text-gray-500 hover:text-primary dark:text-gray-400" to="/architecture">← Architecture</NuxtLink>

        <p class="mt-8 text-sm text-primary">The Wine Catcher</p>
        <h1 class="mt-2 text-3xl font-bold tracking-tight text-balance text-zinc-800 sm:text-4xl dark:text-zinc-100">The shopfront is a bottle.</h1>
        <p class="mt-6 text-gray-600 dark:text-gray-400">
            The Wine Catcher is a wine shop in China. My client wanted the space redesigned as their flagship, the shop the next ones would be based on.
        </p>

        <dl class="mt-8 grid grid-cols-2 gap-x-6 gap-y-4 border-y border-gray-300 py-6 text-sm sm:grid-cols-4 dark:border-gray-800">
            <div v-for="fact in facts" :key="fact.label">
                <dt class="text-gray-500 dark:text-gray-400">{{ fact.label }}</dt>
                <dd class="mt-1">{{ fact.value }}</dd>
            </div>
        </dl>

        <StoryPicture :image="{ src: '/architecture/wine-catcher-front.webp', alt: 'The front of the Wine Catcher, with a lit window in the shape of a bottle lying on its side', width: 1600, height: 900 }" is-first />

        <section class="mt-16">
            <h2 class="story-heading">The brief</h2>
            <p class="story-text">
                A flagship has a second job besides selling. People should remember it and tell someone about it, and it has to be clear enough for the next shop to copy.
            </p>
            <p class="story-text">
                We talked it through and looked at several options before we settled on this one.
            </p>
        </section>

        <section class="mt-16">
            <h2 class="story-heading">The idea</h2>
            <p class="story-text">
                I laid a bottle on its side and made it the front of the shop. The glass is the bottle. The body wraps around the corner, the neck runs along the front, and a line of warm light draws the outline.
            </p>
            <StoryPicture :image="{ src: '/architecture/wine-catcher-corner.webp', alt: 'The shop from the corner. The bottle starts on the side wall and carries on along the front', width: 1600, height: 900 }" />
        </section>

        <section class="mt-16">
            <h2 class="story-heading">What I handed over</h2>
            <p class="story-text">
                The design, the renders, a few working drawings and notes on the materials. What makes it recognisable is a short list: the green, the hexagon tiles, the light and the bottle.
            </p>
            <StoryPicture :image="{ src: '/architecture/wine-catcher-inside.webp', alt: 'The shop with its roof off, showing the shelves, the counter and the cold wines at the back', width: 1600, height: 978 }" />
            <a class="btn-black px-4 py-2" href="https://uloobi.com/projects/the-wine-catcher" rel="noopener" target="_blank">See it at Ulo Obi &#8599;</a>
        </section>
    </main>
</template>

<script setup lang="ts">
definePageMeta({ path: '/architecture/wine-catcher' })

const facts = [
    { label: 'Type', value: 'Flagship shop' },
    { label: 'Place', value: 'China' },
    { label: 'Year', value: '2022' },
    { label: 'My part', value: 'Design, renders and working drawings' }
]

usePageSeo({
    title: 'The Wine Catcher | Kamsiyonna',
    description: 'A flagship wine shop in China, with a bottle for a front.',
    image: '/architecture/share.jpg'
})
</script>
