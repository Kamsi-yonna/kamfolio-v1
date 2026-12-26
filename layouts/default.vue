<template>
    <div>
        <div ref="headerRef" class="fixed top-0 w-full z-50 [view-transition-name:site-menu]" :style="styles">
            <nav aria-label="Main" class="mx-auto px-4 sm:px-6 lg:px-8 max-w-2xl">
                <ul class="navbar">
                    <li v-for="item in items" :key="item.path">
                        <HoverLabel :text="item.name">
                            <NuxtLink class="navbar-ul" :class="{ 'text-primary': isActive(item.path) }" :to="item.path">
                                <Icon aria-hidden="true" class="size-5 z-10" :name="item.icon" />
                                <span v-if="isActive(item.path)" class="active-link"></span>
                                <span v-if="isActive(item.path)" class="active-link-circle"></span>
                                <span class="sr-only">{{ item.name }}</span>
                            </NuxtLink>
                        </HoverLabel>
                    </li>
                    <li class="flex-1"></li>
                    <li>
                        <HoverLabel text="Toggle theme">
                            <button class="navbar-ul" type="button" @click="toggleTheme">
                                <!-- Both icons are on the page and the theme shows one, so it is right from the first paint -->
                                <Icon aria-hidden="true" class="size-5 dark:hidden" name="solar:moon-outline" />
                                <Icon aria-hidden="true" class="size-5 hidden dark:block" name="solar:sun-2-outline" />
                                <span class="sr-only">Toggle theme</span>
                            </button>
                        </HoverLabel>
                    </li>
                </ul>
            </nav>
        </div>
        <div class="h-32"></div>
        <slot />
        <div class="h-12"></div>
        <footer class="text-[12px] max-w-2xl mx-auto text-gray-700 dark:text-gray-50 text-center pb-8">
            <br />
            <p>© Etiobi Kamsiyonna {{ currentYear }}. All rights reserved.</p>
        </footer>
    </div>
</template>

<script setup lang="ts">
import { useFixedHeader } from 'vue-use-fixed-header'

const headerRef = ref<HTMLElement | null>(null)
const { styles } = useFixedHeader(headerRef)

const items = [
    { name: 'Home', path: '/', icon: 'solar:home-smile-outline' },
    { name: 'Projects', path: '/projects', icon: 'solar:folder-with-files-outline' },
    { name: 'Architecture', path: '/architecture', icon: 'solar:ruler-pen-outline' },
    { name: 'Lab', path: '/lab', icon: 'heroicons:beaker' },
    { name: 'Articles', path: '/articles', icon: 'solar:document-add-outline' },
    { name: 'Music', path: '/music', icon: 'solar:music-note-outline' }
]

// Works for /projects, /projects/ and the old /Projects links
const route = useRoute()
const currentPath = computed(() => route.path.toLowerCase().replace(/\/$/, '') || '/')
const isActive = (path: string) => currentPath.value === path || (path !== '/' && currentPath.value.startsWith(`${path}/`))

const colorMode = useColorMode()
const toggleTheme = () => {
    colorMode.preference = colorMode.value === 'dark' ? 'light' : 'dark'
}

const currentYear = new Date().getFullYear()
</script>
