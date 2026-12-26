<template>
    <main class="min-h-screen">
        <div class="mb-6">
            <h1 class="text-2xl font-bold tracking-tight text-zinc-800 dark:text-zinc-100">Projects</h1>
            <p class="mt-6 text-base text-gray-600 dark:text-gray-400">
                {{ description }}
            </p>

            <div class="grid grid-cols-1 gap-8 mt-14">
                <div v-for="(project, index) in projects" :key="index" class="project-card">
                    <!-- Projects with a story open it. The rest open the live site -->
                    <NuxtLink class="absolute inset-0" :aria-label="project.story ? `Read the ${project.name} story` : `Visit ${project.name}`" v-bind="project.story ? { to: project.story } : { to: project.liveSite, external: true, target: '_blank' }">
                        <img :alt="`${project.name} home page`" class="absolute inset-0 size-full object-cover object-top-left"
                            height="600" :loading="index < 2 ? 'eager' : 'lazy'" :src="project.imageUrl" width="1280" />
                        <div
                            class="absolute inset-0 bg-linear-to-t/srgb from-gray-900 via-gray-900/40">
                        </div>
                    </NuxtLink>
                    <h3 class="pointer-events-none z-10 mt-3 text-2xl font-bold text-white transition-colors duration-300 ease-in-out">
                        {{ project.name }}</h3>
                    <div class="pointer-events-none z-10 gap-y-1 overflow-hidden text-[12px] leading-6 text-gray-300">
                        <span v-for="(category, catIndex) in project.categories" :key="catIndex">
                            {{ category }}<span v-if="catIndex < project.categories.length - 1"> &#x2022; </span>
                        </span>
                    </div>
                    <span v-if="project.story" class="pointer-events-none z-10 mt-2 text-sm font-medium text-white">Read the story →</span>
                </div>
            </div>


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
const description =
    'Discover my projects – a showcase of realistic and accomplished endeavors. Explore a curated collection of projects that I have been involved in which reflect my expertise and pride in various tech projects developed over the years.'

usePageSeo({
    title: 'Projects | Kamsiyonna',
    description
})

interface Project {
    imageUrl: string
    name: string
    categories: string[]
    liveSite: string
    story?: string
}

const projects: Project[] = [
    {
        imageUrl: '/projects/fold_preview.webp',
        name: 'FOLD',
        categories: ['Webflow', 'Nuxt', 'UI Development', 'Frontend Development'],
        liveSite: 'https://fold-store.netlify.app/',
        story: '/projects/fold'
    },
    {
        imageUrl: '/projects/ulo-obi_preview.webp',
        name: 'Ulo Obi',
        categories: ['My architecture studio', 'Webflow', 'Nuxt', 'UI Development', 'Frontend Development'],
        liveSite: 'https://uloobi.com/',
        story: '/projects/ulo-obi'
    },
    {
        imageUrl: '/projects/city-distro_preview.webp',
        name: 'City Distro',
        categories: ['webflow', 'UI Development', 'Frontend Development'],
        liveSite: 'https://citydistro.africa/'
    },
    {
        imageUrl: '/projects/carouselling_preview.webp',
        name: 'Carouselling',
        categories: ['webflow', 'UI Development', 'Frontend Development'],
        liveSite: 'https://kam-caroselling.netlify.app/'
    },
    {
        imageUrl: '/projects/quicklaw_preview.webp',
        name: 'Quicklaw',
        categories: ['Webflow', 'UI Development'],
        liveSite: 'https://quicklaw.webflow.io/'
    },
    {
        imageUrl: '/projects/retna_preview.webp',
        name: 'Retna',
        categories: ['Webflow', 'UI Development'],
        liveSite: 'https://retna.io/'
    },
    {
        imageUrl: '/projects/nigerian-mockups_preview.webp',
        name: 'Nigerian Mockups',
        categories: ['Webflow', 'UI Development', 'Frontend Development'],
        liveSite: 'https://nigerianmockups.com/'
    },
    {
        imageUrl: '/projects/lytup_preview.webp',
        name: 'Lytup',
        categories: ['Webflow', 'UI Development', 'Frontend Development'],
        liveSite: 'https://www.lytup.co/'
    },
    {
        imageUrl: '/projects/fyree-mag_preview.webp',
        name: 'Fyree Mag',
        categories: ['Webflow', 'UI Development'],
        liveSite: 'https://fyrre-mag.webflow.io/'
    },
    {
        imageUrl: '/projects/hayes-valley_preview.webp',
        name: 'Hayes Valley',
        categories: ['Webflow', 'UI Development'],
        liveSite: 'https://hayes-kamsiyonna.webflow.io/'
    },
    {
        imageUrl: '/projects/horizon-academy_preview.webp',
        name: 'Horizon Academy',
        categories: ['HTML/CSS', 'UI Development'],
        liveSite: 'https://kamsi-yonna.github.io/Horizon-Academy/'
    },
];
</script>
