// A shuffled copy of a list
export const shuffle = <T>(list: readonly T[]): T[] => {
    const copy = [...list]
    for (let i = copy.length - 1; i > 0; i--) {
        const other = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[other]] = [copy[other]!, copy[i]!]
    }
    return copy
}

// Counts the days, so daily puzzles change at midnight where the visitor is
export const dayNumber = () => {
    const now = new Date()
    return Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000)
}
