<template>
    <!-- Goes inside an svg of 800 by 800 -->
    <rect :fill="art.background" height="800" width="800" />
    <path v-for="(shape, index) in art.shapes" :key="index" :d="shape.d" :fill="shape.fill ?? 'none'" :stroke="shape.stroke" :stroke-width="shape.width" />
</template>

<script setup lang="ts">
defineProps<{ art: SleeveArt }>()
</script>
