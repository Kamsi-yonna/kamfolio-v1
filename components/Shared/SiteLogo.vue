<template>
    <span
        class="relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gray-100 text-base font-medium text-gray-500 dark:bg-gray-800 dark:text-gray-400">
        {{ initials }}
        <img v-if="!isBroken" ref="logo" alt="" class="absolute inset-0 size-full object-cover" height="40" loading="lazy"
            :src="src" width="40" @error="isBroken = true" />
    </span>
</template>

<script setup lang="ts">
const props = defineProps<{ name: string, src: string }>()

// The initials show when a website's logo can't be loaded
const initials = computed(() => props.name.split(' ').slice(0, 2).map(word => word[0]).join(''))
const isBroken = ref(false)
const logo = ref<HTMLImageElement | null>(null)

onMounted(() => {
    if (logo.value?.complete && !logo.value.naturalWidth)
        isBroken.value = true
})
</script>
