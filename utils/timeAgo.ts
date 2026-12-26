// 12 minutes ago, 3 hours ago, yesterday
const words = new Intl.RelativeTimeFormat('en', { numeric: 'auto' })

export const timeAgo = (from: number, now: number) => {
    const minutes = Math.round((now - from) / 60000)
    if (minutes < 2)
        return 'just now'
    if (minutes < 60)
        return words.format(-minutes, 'minute')
    if (minutes < 60 * 24)
        return words.format(-Math.round(minutes / 60), 'hour')
    return words.format(-Math.round(minutes / 60 / 24), 'day')
}
