// Listens to the keyboard while a game is open. Return true from the handler when the key was used
export const useGameKeys = (handle: (key: string) => boolean | void) => {
    const listen = (event: KeyboardEvent) => {
        if (event.ctrlKey || event.metaKey || event.altKey)
            return

        const target = event.target as HTMLElement
        const isTyping = target.matches('input, textarea')
        // Enter and Space should still press the button that is focused
        const isPressing = target.matches('button, a, summary') && [' ', 'Enter'].includes(event.key)

        if (!isTyping && !isPressing && handle(event.key))
            event.preventDefault()
    }

    onMounted(() => window.addEventListener('keydown', listen))
    onBeforeUnmount(() => window.removeEventListener('keydown', listen))
}
