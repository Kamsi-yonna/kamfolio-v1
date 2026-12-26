<template>
    <div class="relative">
        <!-- On phones the crate slides sideways -->
        <TransitionGroup ref="list" class="record-crate-list flex overflow-x-auto px-5 pt-14 pb-3 lg:overflow-visible" name="record-crate" tag="ul">
            <li v-for="(record, index) in records" :key="recordKey(record)" class="record-crate-item shrink-0" :data-record="recordKey(record)" :style="{ translate: lifted >= 0 && index > lifted ? 'var(--make-room)' : '0', transitionDelay: isRising ? `${index * 50}ms` : undefined }">
                <button :aria-label="record.spotify ? `Put on ${record.title}, ${record.artist}` : `Number 1. ${record.title}`" :aria-pressed="recordKey(record) === current" :title="`${record.title}, ${record.artist}`" class="record-crate-sleeve relative block aspect-square w-full overflow-hidden rounded-sm shadow-lg ring-1 ring-black/40 transition-transform duration-300 dark:ring-white/15"
                    :class="{ 'record-crate-current': recordKey(record) === current, 'record-crate-shake': recordKey(record) === shaking}" type="button"
                    @blur="lifted = -1" @click="emit('pick', record, $event.currentTarget as HTMLElement)" @focus="lifted = index" @mouseenter="lifted = index" @mouseleave="lifted = -1">
                    <RecordSleeve :record="record" />
                </button>
            </li>
        </TransitionGroup>
        <!-- The front of the crate -->
        <div aria-hidden="true" class="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex h-20 items-center justify-between rounded-xl bg-[#1a1a18] px-5 text-xs font-medium text-[#ebe9e2] shadow-xl ring-1 ring-gray-900/10 lg:h-24 dark:ring-white/10">
            <span>Kamsi’s crate</span>
            <span class="h-4 w-20 rounded-full bg-black/70 shadow-inner"></span>
            <span>{{ label }}</span>
        </div>
    </div>
</template>

<script setup lang="ts">
import type { MusicRecord } from '~/data/music'

const props = defineProps<{
    records: MusicRecord[]
    label: string
    // The keys of the record on the turntable, and of the one that shakes
    current: string
    shaking: string
}>()
const emit = defineEmits<{ pick: [record: MusicRecord, sleeve: HTMLElement] }>()

const lifted = ref(-1)
const list = ref<ComponentPublicInstance>()

// The first ones come up one after the other
const isRising = ref(true)
let timer: ReturnType<typeof setTimeout> | undefined
watch(() => props.records.length, () => timer = setTimeout(() => isRising.value = false, 1000), { once: true })
onBeforeUnmount(() => clearTimeout(timer))

// For records that are picked somewhere else on the page
defineExpose({
    sleeveOf: (key: string) => (list.value?.$el as HTMLElement | undefined)?.querySelector<HTMLElement>(`[data-record="${key}"] button`) ?? undefined
})
</script>

<style scoped>
.record-crate-list {
    --make-room: 0;
    min-height: 13.75rem;
    /* Nothing sticks out under the crate while a record comes up */
    clip-path: inset(-100vh -100vw 0.5rem);
    scrollbar-width: none;
}

.record-crate-item {
    width: 9.5rem;
    transition: translate 0.3s;
}

/* A new song comes up out of the crate, and the others move over */
.record-crate-move {
    transition: transform 0.6s ease, translate 0.3s;
}

.record-crate-enter-active {
    transition: transform 0.6s ease;
}

.record-crate-enter-from {
    transform: translateY(100%);
}

.record-crate-leave-active {
    display: none;
    transition: none;
}

.record-crate-item + .record-crate-item {
    margin-left: -3.75rem;
}

.record-crate-current {
    transform: translateY(-1rem);
}

.record-crate-sleeve:hover,
.record-crate-sleeve:focus-visible {
    transform: translateY(-2.5rem) rotate(-1.5deg);
}

.record-crate-shake {
    animation: record-shake 0.5s;
}

@media (min-width: 64rem) {
    .record-crate-list {
        --make-room: 2.5rem;
        min-height: 16.75rem;
    }

    .record-crate-item {
        width: 12.5rem;
    }

    .record-crate-item + .record-crate-item {
        margin-left: -6.5rem;
    }
}

@keyframes record-shake {
    20%, 60% {
        transform: translateY(-2.5rem) rotate(-5deg);
    }

    40%, 80% {
        transform: translateY(-2.5rem) rotate(4deg);
    }
}
</style>
