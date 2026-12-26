<template>
    <div aria-label="Keyboard" class="mx-auto w-full max-w-lg space-y-1.5 select-none" role="group">
        <div v-for="row in rows" :key="row[0]" class="flex justify-center gap-1 sm:gap-1.5">
            <button v-for="key in row" :key="key" :aria-label="names[key] ?? key"
                class="h-12 min-w-0 rounded-md text-sm font-medium uppercase transition active:scale-95"
                :class="[key.length > 1 ? 'flex-[1.5] text-xs' : 'flex-1', states[key] ?? 'bg-gray-200 dark:bg-gray-800']"
                type="button" @click="$emit('press', key)">
                {{ key === 'Backspace' ? '⌫' : key }}
            </button>
        </div>
    </div>
</template>

<script setup lang="ts">
const props = withDefaults(defineProps<{ states?: Record<string, string>, hasEnter?: boolean }>(), { states: () => ({}) })
defineEmits<{ press: [key: string] }>()

const names: Record<string, string> = { Backspace: 'Delete' }
const rows = [
    [...'QWERTYUIOP'],
    [...'ASDFGHJKL'],
    [...(props.hasEnter ? ['Enter'] : []), ...'ZXCVBNM', 'Backspace']
]
</script>
