<template>
    <div aria-label="Choose a view" class="flex gap-1" role="group">
        <HoverLabel v-for="option in choices" :key="option.value" :text="option.label">
            <button :aria-label="option.label" :aria-pressed="view === option.value" class="rounded-md p-2 transition hover:text-primary" :class="view === option.value ? 'text-primary' : 'text-gray-500'" type="button" @click="change(option.value)">
                <Icon aria-hidden="true" class="block size-5" :name="option.icon" />
            </button>
        </HoverLabel>
    </div>
</template>

<script lang="ts">
export type View = 'grid' | 'mixed' | 'list'
// The music page has shelves too
export type MusicView = 'shelf' | 'list'
</script>

<script setup generic="Option extends View | MusicView" lang="ts">

const props = withDefaults(defineProps<{ options?: Option[] }>(), { options: () => ['grid', 'mixed', 'list'] as Option[] })

const views: { value: View | MusicView, label: string, icon: string }[] = [
    { value: 'shelf', label: 'Shelf', icon: 'tabler:vinyl' },
    { value: 'grid', label: 'Grid', icon: 'tabler:layout-grid' },
    { value: 'mixed', label: 'Mixed grid', icon: 'tabler:layout-dashboard' },
    { value: 'list', label: 'List', icon: 'tabler:layout-list' }
]

const choices = computed(() => views.filter(({ value }) => props.options.includes(value as Option)) as { value: Option, label: string, icon: string }[])

const view = defineModel<Option>({ required: true })

// The pictures glide to their new places. Browsers that can't do that switch straight away
const change = (next: Option) => {
    if (next === view.value)
        return
    if (!document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        view.value = next
        return
    }
    document.startViewTransition(async () => {
        view.value = next
        await nextTick()
    })
}
</script>
