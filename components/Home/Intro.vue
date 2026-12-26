<template>
    <div class="space-y-6">
        <HoverLabel side="right" text="Myself">
            <img alt="Kamsiyonna Etiobi"
                class="ring-2 border ring-gray-200 border-gray-300 dark:ring-white/10 dark:border-gray-800 hover:ring-4 transition-all duration-300 bg-gray-200 dark:bg-gray-900 rounded-full h-24 w-24 sm:h-24 sm:w-24 object-cover"
                fetchpriority="high" height="96" src="/images/profile.webp" width="96" />
        </HoverLabel>
        <h1 class="text-xl font-bold tracking-tight text-gray-800 dark:text-gray-100">Hey there!</h1>
        <p class="text-gray-900 dark:text-gray-400 font-light">
            My name is
            <span class="text-primary animate-pulse">Kamsiyonna</span>
            , a self-motivated & curious developer based in the vibrant city of Lagos, Nigeria.
        </p>
        <p class="text-gray-900 dark:text-gray-400">
            I specialize in creating interesting interfaces and building solutions that are not only functional but also
            enhance user experiences. My goal is to contribute to projects that make a difference and collaborate with
            others to discover innovative approaches to problem-solving.
        </p>
        <p class="text-gray-900 dark:text-gray-400">
            My work is guided by a commitment to user-centered design, where the needs and experiences of users are
            always the top priority. I believe in continuous innovation to stay ahead of trends, fostering collaboration
            to create impactful solutions, and embracing agility to navigate challenges effectively.
        </p>
        <p class="text-gray-900 dark:text-gray-400">
            Besides being a software engineer, I'm also an
            <NuxtLink class="underline text-primary" to="/architecture">architect</NuxtLink>, and I run
            <a class="underline text-primary" href="https://uloobi.com/" rel="noopener" target="_blank">Ulo Obi Design Studio</a>
            here in Lagos.<br>
            I enjoy reading, swimming, playing card games, and listening to
            <NuxtLink class="underline text-primary" to="/music">music</NuxtLink>. I also have a
            penchant for learning random things, which keeps my curiosity alive and fuels my creativity.
        </p>
    </div>
</template>
