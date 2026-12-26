import tailwindcss from "@tailwindcss/vite";

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: "2026-12-01",

  modules: ["@nuxt/icon", "@nuxtjs/color-mode"],

  css: [
    // Poppins comes from the project itself, so nothing is fetched from Google
    "@fontsource/poppins/latin-300.css",
    "@fontsource/poppins/latin-400.css",
    "@fontsource/poppins/latin-500.css",
    "@fontsource/poppins/latin-700.css",
    "~/assets/css/tailwind/main.css",
  ],

  components: ["~/components/Modals", "~/components/Home", "~/components/Shared", "~/components/Games", "~/components/Music"],

  app: {
    pageTransition: { name: "page", mode: "out-in" },
    head: {
      link: [{ rel: "icon", type: "image/png", href: "/apple-touch-icon.png" }],
      htmlAttrs: { lang: "en", class: "h-full" },
      bodyAttrs: {
        class: "antialiased bg-gray-50 dark:bg-black min-h-screen",
      },
    },
  },

  // Adds the "dark" class to the page. It follows the visitor's device until they press the button
  colorMode: { classSuffix: "" },

  // Puts the icons used on the site into the build, so they are never fetched from another website
  icon: {
    provider: "none",
    cssLayer: "base", // lets size classes such as size-6 win
    clientBundle: {
      scan: { globInclude: ["**/*.vue", "data/**/*.ts"], globExclude: ["node_modules", ".*", "dist"] },
    },
  },

  // Every page is built ahead of time, so there is no server to wait for
  nitro: {
    prerender: { crawlLinks: true, routes: ["/"] },
    // While you work on the site, the music page asks the live site what is playing
    devProxy: { "/api": { target: "https://kamfolio.netlify.app/api", changeOrigin: true } },
  },

  vite: { plugins: [tailwindcss()] },

  devServer: { port: 3000 },
});
