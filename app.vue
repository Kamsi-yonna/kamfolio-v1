<template>
  <NuxtLayout>
    <NuxtLoadingIndicator color="#60a5fa" />
    <div class="mx-auto px-4 sm:px-6 lg:px-8" :class="isGame ? 'max-w-5xl' : 'max-w-2xl'">
      <!-- The page needs its own wrapper, because the contact part next to it comes and goes -->
      <div>
        <NuxtPage />
      </div>
      <ContactModal v-if="!isGame" />
    </div>
  </NuxtLayout>
</template>

<script setup lang="ts">
const metaDef = useDefault('meta')
useSeoMeta({ ...metaDef })

// The games get more room
const route = useRoute()
const isGame = computed(() => !!route.params.game)
</script>

<style>
.page-enter-active,
.page-leave-active {
  transition: all 0.4s;
}

.page-enter-from,
.page-leave-to {
  opacity: 0;
  filter: blur(1rem);
  transform: translateY(-5px);
}

.page-enter-from {
  opacity: 0;
  transform: translateY(5px);
}
</style>
