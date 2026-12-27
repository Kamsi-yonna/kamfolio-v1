<template>
    <main class="min-h-screen">
        <NuxtLink class="text-sm text-gray-500 hover:text-primary dark:text-gray-400" to="/projects">← All projects</NuxtLink>

        <p class="mt-8 text-sm text-primary">{{ story.name }}</p>
        <h1 class="mt-2 text-3xl font-bold tracking-tight text-balance text-zinc-800 sm:text-4xl dark:text-zinc-100">{{ story.headline }}</h1>
        <p class="mt-6 text-gray-600 dark:text-gray-400">{{ story.intro }}</p>

        <dl class="mt-8 grid grid-cols-2 gap-x-6 gap-y-4 border-y border-gray-300 py-6 text-sm sm:grid-cols-4 dark:border-gray-800">
            <div v-for="fact in story.facts" :key="fact.label">
                <dt class="text-gray-500 dark:text-gray-400">{{ fact.label }}</dt>
                <dd class="mt-1">{{ fact.value }}</dd>
            </div>
        </dl>

        <div class="mt-6 flex flex-wrap gap-3">
            <a class="btn-black px-4 py-2" :href="story.liveSite" rel="noopener" target="_blank">Visit the site &#8599;</a>
            <a v-if="story.code" class="game-btn" :href="story.code" rel="noopener" target="_blank">See the code &#8599;</a>
        </div>

        <StoryPicture :image="story.cover" is-first />

        <section class="mt-16">
            <h2 class="story-heading">The brief</h2>
            <p v-for="text in story.brief.text" :key="text" class="story-text">{{ text }}</p>
            <blockquote v-if="story.brief.quote" class="mt-8 border-l-2 border-primary pl-5 text-xl font-medium text-balance">
                “{{ story.brief.quote }}”
            </blockquote>
        </section>

        <section class="mt-16">
            <h2 class="story-heading">What I decided</h2>
            <div v-for="(decision, index) in story.decisions" :key="decision.heading" class="mt-10">
                <h3 class="flex gap-3 font-medium"><span class="text-primary tabular-nums">{{ index + 1 }}</span>{{ decision.heading }}</h3>
                <p v-for="text in decision.text" :key="text" class="story-text">{{ text }}</p>
                <StoryPicture v-if="decision.image" :image="decision.image" />
            </div>
        </section>

        <section class="mt-16">
            <h2 class="story-heading">{{ story.finished.heading }}</h2>
            <p v-for="text in story.finished.text" :key="text" class="story-text">{{ text }}</p>
            <StoryPicture v-if="story.finished.image" :image="story.finished.image" />
            <a class="btn-black px-4 py-2" :href="story.liveSite" rel="noopener" target="_blank">Visit {{ story.name }} &#8599;</a>
        </section>

        <NuxtLink class="group mt-20 flex items-end gap-4" :to="`/projects/${next.slug}`">
            <span>
                <span class="block text-sm text-gray-500 dark:text-gray-400">Next story</span>
                <span class="group-hover:text-primary">{{ next.name }}: {{ next.headline }}</span>
            </span>
            <span class="flex-1 border-b border-dashed border-gray-300 dark:border-gray-800"></span>
            <span aria-hidden="true" class="group-hover:text-primary">→</span>
        </NuxtLink>
    </main>
</template>

<script setup lang="ts">
import { stories } from '~/data/stories'

// Opens at /projects/koru, /projects/fold and so on
definePageMeta({ path: '/projects/:story' })

const route = useRoute()
const place = stories.findIndex(({ slug }) => slug === route.params.story)

if (place < 0)
    throw createError({ statusCode: 404, statusMessage: 'Project not found', fatal: true })

const story = stories[place]!
const next = stories[(place + 1) % stories.length]!

usePageSeo({
    title: `${story.name} | Kamsiyonna`,
    description: story.description,
    image: story.share
})
</script>
