import type { MusicRecord } from '~/data/music'

// What makes a record different from the others
export const recordKey = (record: MusicRecord) => record.spotify ?? record.sleeve ?? record.title
