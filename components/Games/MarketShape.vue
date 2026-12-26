<template>
    <svg aria-hidden="true" class="aspect-square" fill="currentColor" viewBox="0 0 24 24">
        <circle v-if="shape === 'circle'" cx="12" cy="12" r="10" />
        <path v-else :d="paths[shape]" stroke="currentColor" stroke-linejoin="round" stroke-width="1.5" />
    </svg>
</template>

<script setup lang="ts">
import type { CardShape } from '~/utils/marketCards'

defineProps<{ shape: CardShape }>()

const paths: Record<CardShape, string> = {
    circle: '',
    triangle: 'M12 3L22 21H2Z',
    cross: 'M8.5 3H15.5V8.5H21V15.5H15.5V21H8.5V15.5H3V8.5H8.5Z',
    square: 'M3.5 3.5H20.5V20.5H3.5Z',
    star: 'M12 2L14.9 8.6L22 9.3L16.6 14.1L18.2 21.2L12 17.5L5.8 21.2L7.4 14.1L2 9.3L9.1 8.6Z'
}
</script>
