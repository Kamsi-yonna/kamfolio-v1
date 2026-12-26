<template>
    <span v-if="record.spotify" class="flex">
        <a v-for="player in players" :key="player.name" :aria-label="`Find ${record.title} on ${player.name}`" class="p-2 text-gray-500 hover:text-primary dark:text-gray-400" :href="player.link" rel="noopener" target="_blank">
            <Icon aria-hidden="true" class="block size-5" :name="player.icon" />
        </a>
    </span>
</template>

<script setup lang="ts">
import type { MusicRecord } from '~/data/music'

const props = defineProps<{ record: MusicRecord }>()

const players = computed(() => {
    const { title, artist, spotify } = props.record
    // For an artist, their name is enough
    const search = spotify?.startsWith('artist/') ? title : `${title} ${artist}`
    return [
        { name: 'Spotify', icon: 'simple-icons:spotify', link: `https://open.spotify.com/${spotify}` },
        { name: 'Apple Music', icon: 'simple-icons:applemusic', link: `https://music.apple.com/search?term=${encodeURIComponent(search)}` }
    ]
})
</script>
