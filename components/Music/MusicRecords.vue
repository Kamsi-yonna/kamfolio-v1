<template>
    <RecordShelves v-if="view === 'shelf'" :current="current" :detail-of="detailOf" :records="records" :shaking="shaking" @pick="(record, cover) => emit('pick', record, cover)" />
    <ul v-else class="mt-3">
        <MusicRow v-for="record in records" :key="recordKey(record)" :detail="record.artist" :is-current="recordKey(record) === current" :is-live="whenOf?.(record) === 'Listening now'" :is-shaking="recordKey(record) === shaking" :record="record" :when="whenOf?.(record)" @pick="emit('pick', record, $event)" />
    </ul>
</template>

<script setup lang="ts">
import type { MusicView } from '~/components/Shared/ViewSwitch.vue'
import type { MusicRecord } from '~/data/music'

// The same records, on shelves or in a list
withDefaults(defineProps<{
    records: MusicRecord[]
    view: MusicView
    // The keys of the record on the turntable, and of the one that shakes
    current: string
    shaking?: string
    // The small line under a title on the shelf
    detailOf?: (record: MusicRecord) => string
    // When it was played, for the list
    whenOf?: (record: MusicRecord) => string
}>(), { shaking: '', detailOf: (record: MusicRecord) => record.artist, whenOf: undefined })
const emit = defineEmits<{ pick: [record: MusicRecord, cover: HTMLElement] }>()
</script>
