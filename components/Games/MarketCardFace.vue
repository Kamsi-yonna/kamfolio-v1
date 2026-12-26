<template>
    <span class="relative flex aspect-[5/7] w-full items-center justify-center rounded-lg border"
        :class="card ? 'border-gray-800 bg-white text-cyan-800 dark:border-gray-300' : 'market-card-back border-cyan-300 bg-cyan-800 text-cyan-600'">
        <template v-if="card">
            <span class="absolute left-[9%] top-[4%] text-sm font-bold leading-tight sm:text-base">{{ card.number }}</span>
            <span class="absolute bottom-[4%] right-[9%] rotate-180 text-sm font-bold leading-tight sm:text-base">{{ card.number }}</span>
            <MarketShape v-if="card.shape" class="w-3/5" :shape="card.shape" />
            <span v-else class="grid w-3/5 grid-cols-2 gap-1">
                <MarketShape v-for="shape in ['circle', 'square', 'cross', 'star'] as const" :key="shape" :shape="shape" />
            </span>
        </template>
    </span>
</template>

<script setup lang="ts">
import type { MarketCard } from '~/utils/marketCards'

// Without a card it shows the back
defineProps<{ card?: MarketCard }>()
</script>

<style scoped>
/* A small woven pattern, like a raffia mat */
.market-card-back {
    background-image:
        repeating-linear-gradient(45deg, currentcolor 0 2px, transparent 2px 9px),
        repeating-linear-gradient(-45deg, currentcolor 0 2px, transparent 2px 9px);
}
</style>
