import type { Ref } from 'vue'

// Remembers a value in this browser. Only for parts of the page that don't run on the server
export const useSaved = <T>(name: string, initial: T): Ref<T> => {
    const key = `kamfolio-${name}`
    const value = ref(initial) as Ref<T>

    try {
        const saved = localStorage.getItem(key)
        if (saved)
            value.value = JSON.parse(saved)
    }
    catch {
        // Storage is blocked or damaged, so start fresh
    }

    watch(value, (latest) => {
        try {
            localStorage.setItem(key, JSON.stringify(latest))
        }
        catch {
            // The game still works, it just won't be remembered
        }
    }, { deep: true })

    return value
}
