<template>
    <main class="min-h-screen">
        <div class="mb-6">
            <h1 class="text-2xl font-bold tracking-tight text-zinc-800 dark:text-zinc-100">Projects</h1>
            <p class="mt-6 text-base text-gray-600 dark:text-gray-400">
                {{ description }}
            </p>

            <div class="mt-10 mb-6 flex justify-end">
                <ViewSwitch v-model="view" />
            </div>
            <WorkGallery crop :items="items" :view="view" />

            <div
                class="flex justify-center items-center my-12 max-sm:grid grid-cols-1 gap-3 text-gray-900 dark:text-gray-400">
                <NuxtLink class="flex items-end gap-8 p-4 border border-gray-800 rounded-xl hover:border-primary"
                    to="/lab">
                    <span class="text-sm">
                        That's all for now, head over to my lab</span>
                        <Icon class="size-6" name="heroicons:beaker"></Icon>
                </NuxtLink>
            </div>
        </div>
    </main>
</template>

<script setup lang="ts">
import type { View } from '~/components/Shared/ViewSwitch.vue'

// Stays the same when you come back to the page
const view = useState<View>('projects-view', () => 'list')

const description =
    'Discover my projects – a showcase of realistic and accomplished endeavors. Explore a curated collection of projects that I have been involved in which reflect my expertise and pride in various tech projects developed over the years.'

usePageSeo({
    title: 'Projects | Kamsiyonna',
    description
})

interface Project {
    imageUrl: string
    size: [number, number]
    name: string
    categories: string[]
    liveSite: string
    story?: string
    // For websites with their headline in the middle
    isCentered?: boolean
}

const projects: Project[] = [
    {
        imageUrl: '/projects/koru_preview.webp',
        size: [1852, 896],
        name: 'KŌRU',
        categories: ['Webflow', 'Nuxt', 'UI Development', 'Frontend Development'],
        liveSite: 'https://koru-stoneware.netlify.app/',
        story: '/projects/koru'
    },
    {
        imageUrl: '/projects/fold_preview.webp',
        size: [1852, 897],
        name: 'FOLD',
        categories: ['Webflow', 'Nuxt', 'UI Development', 'Frontend Development'],
        liveSite: 'https://fold-store.netlify.app/',
        story: '/projects/fold'
    },
    {
        imageUrl: '/projects/ulo-obi_preview.webp',
        size: [1280, 620],
        name: 'Ulo Obi',
        categories: ['My architecture studio', 'Webflow', 'Nuxt', 'UI Development', 'Frontend Development'],
        liveSite: 'https://uloobi.com/',
        story: '/projects/ulo-obi'
    },
    {
        imageUrl: '/projects/city-distro_preview.webp',
        size: [1280, 607],
        name: 'City Distro',
        categories: ['webflow', 'UI Development', 'Frontend Development'],
        liveSite: 'https://citydistro.africa/',
        isCentered: true
    },
    {
        imageUrl: '/projects/carouselling_preview.webp',
        size: [1153, 500],
        name: 'Carouselling',
        categories: ['webflow', 'UI Development', 'Frontend Development'],
        liveSite: 'https://kam-caroselling.netlify.app/'
    },
    // {
    //     imageUrl: '/projects/quicklaw_preview.webp',
    //     size: [1280, 639],
    //     name: 'Quicklaw',
    //     categories: ['Webflow', 'UI Development'],
    //     liveSite: 'https://quicklaw.webflow.io/'
    // },
    // {
    //     imageUrl: '/projects/retna_preview.webp',
    //     size: [1280, 632],
    //     name: 'Retna',
    //     categories: ['Webflow', 'UI Development'],
    //     liveSite: 'https://retna.io/',
    //     isCentered: true
    // },
    {
        imageUrl: '/projects/nigerian-mockups_preview.webp',
        size: [1280, 624],
        name: 'Nigerian Mockups',
        categories: ['Webflow', 'UI Development', 'Frontend Development'],
        liveSite: 'https://nigerianmockups.com/',
        isCentered: true
    },
    // {
    //     imageUrl: '/projects/lytup_preview.webp',
    //     size: [1280, 637],
    //     name: 'Lytup',
    //     categories: ['Webflow', 'UI Development', 'Frontend Development'],
    //     liveSite: 'https://www.lytup.co/',
    //     isCentered: true
    // },
    {
        imageUrl: '/projects/fyree-mag_preview.webp',
        size: [1153, 500],
        name: 'Fyree Mag',
        categories: ['Webflow', 'UI Development'],
        liveSite: 'https://fyrre-mag.webflow.io/'
    },
    {
        imageUrl: '/projects/hayes-valley_preview.webp',
        size: [1153, 500],
        name: 'Hayes Valley',
        categories: ['Webflow', 'UI Development'],
        liveSite: 'https://hayes-kamsiyonna.webflow.io/'
    },
    {
        imageUrl: '/projects/horizon-academy_preview.webp',
        size: [1153, 500],
        name: 'Horizon Academy',
        categories: ['HTML/CSS', 'UI Development'],
        liveSite: 'https://kamsi-yonna.github.io/Horizon-Academy/',
        isCentered: true
    },
]

// Projects with a story open it. The rest open the live site
const items = projects.map(({ imageUrl, size: [width, height], name, categories, liveSite, story, isCentered }) => ({
    name,
    note: categories.join(' • '),
    image: { src: imageUrl, alt: `${name} home page`, width, height },
    focus: isCentered ? 'object-top' as const : 'object-top-left' as const,
    to: story ?? liveSite,
    label: story && 'Read the story →'
}))
</script>
