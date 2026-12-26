<template>
    <div aria-label="Level" class="flex flex-wrap gap-1 sm:gap-1.5" role="group">
        <button v-for="number in total" :key="number" :aria-label="`Level ${number}${done.includes(number) ? ', done' : ''}`"
            :aria-pressed="number === level" class="size-8 sm:size-9 rounded-lg border text-sm transition" :class="[
                number === level ? 'border-primary bg-primary text-black font-medium' : 'border-gray-300 dark:border-gray-700 hover:border-primary',
                { 'text-primary': done.includes(number) && number !== level }
            ]" type="button" @click="level = number">
            {{ number }}
        </button>
    </div>
</template>

<script setup lang="ts">
withDefaults(defineProps<{ total?: number, done?: number[] }>(), { total: 10, done: () => [] })

const level = defineModel<number>({ required: true })
</script>
