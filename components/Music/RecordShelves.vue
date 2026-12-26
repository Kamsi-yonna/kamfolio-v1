<template>
    <div ref="wall" class="mt-2 lg:-mx-44 xl:-mx-64">
        <RecordShelf v-for="(shelf, index) in shelves" :key="`${perShelf}-${index}`" :current="current" :detail-of="detailOf" :per-shelf="perShelf" :records="shelf" :shaking="shaking" @pick="(record, cover) => emit('pick', record, cover)" />
    </div>
</template>

<script setup lang="ts">
import type { MusicRecord } from '~/data/music'

const props = defineProps<{
    records: MusicRecord[]
    current: string
    shaking: string
    detailOf: (record: MusicRecord) => string
}>()
const emit = defineEmits<{ pick: [record: MusicRecord, cover: HTMLElement] }>()

// Five on a shelf, and fewer on small screens
const wall = ref<HTMLElement>()
const perShelf = ref(5)
const measure = () => {
    const width = wall.value?.clientWidth ?? 0
    perShelf.value = width >= 800 ? 5 : width >= 520 ? 3 : 2
}
onMounted(() => {
    measure()
    window.addEventListener('resize', measure)
})
onBeforeUnmount(() => window.removeEventListener('resize', measure))

const shelves = computed(() => {
    const size = perShelf.value
    // A long list only gets full shelves, and no more than three
    const count = props.records.length > 5 ? Math.min(Math.floor(props.records.length / size), 3) : Math.ceil(props.records.length / size)
    return Array.from({ length: count }, (_, index) => props.records.slice(index * size, (index + 1) * size))
})
</script>
