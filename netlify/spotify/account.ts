// Signs in to Spotify for the music page.
// SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET are kept in Netlify, never in the code
import { getStore } from '@netlify/blobs'

// Everything the music page may read. It can't change anything in the account
export const permissions = 'user-read-currently-playing user-read-recently-played user-top-read'

interface Connection {
    userId: string
    refreshToken: string
    accessToken: string
    expiresAt: number
    connectedAt: string
}

interface TokenAnswer {
    access_token: string
    expires_in: number
    refresh_token?: string
}

// Spotify has to be connected (again). Opening /api/spotify/connect does that
export class NotConnected extends Error {}

const connectionStore = () => getStore({ name: 'spotify', consistency: 'strong' })
export const readConnection = async () => await connectionStore().get('connection', { type: 'json' }) as Connection | null
const saveConnection = (connection: Connection) => connectionStore().setJSON('connection', connection)

// Netlify gives this to every function
declare const Netlify: { env: { get: (name: string) => string | undefined } }
export const clientId = () => Netlify.env.get('SPOTIFY_CLIENT_ID')?.trim()
const clientSecret = () => Netlify.env.get('SPOTIFY_CLIENT_SECRET')?.trim()
export const hasKeys = () => !!clientId() && !!clientSecret()

const askForToken = async (details: Record<string, string>) => {
    const keys = btoa(`${clientId()}:${clientSecret()}`)
    const response = await fetch('https://accounts.spotify.com/api/token', {
        method: 'POST',
        headers: { Authorization: `Basic ${keys}` },
        body: new URLSearchParams(details),
        signal: AbortSignal.timeout(6000)
    })
    if (!response.ok) {
        const { error } = await response.json().catch(() => ({})) as { error?: string }
        // The sign-in ran out, which happens every 6 months
        if (error === 'invalid_grant')
            throw new NotConnected('Spotify has to be connected again')
        throw new Error(`Spotify sign-in answered ${response.status} ${error ?? ''}`)
    }
    return await response.json() as TokenAnswer
}

const expiryOf = (answer: TokenAnswer) => Date.now() + answer.expires_in * 1000

// Runs once, after the owner says yes on Spotify's own page
export const connect = async (code: string, returnAddress: string) => {
    const answer = await askForToken({ grant_type: 'authorization_code', code, redirect_uri: returnAddress })
    const user = await askSpotify<{ id: string }>('/me', answer.access_token)
    if (!user || !answer.refresh_token)
        throw new Error('Spotify did not send the account')

    // Once it is connected, nobody else can put their own account here
    const connected = await readConnection()
    if (connected && connected.userId !== user.id)
        throw new Error('A different Spotify account is already connected')

    await saveConnection({
        userId: user.id,
        refreshToken: answer.refresh_token,
        accessToken: answer.access_token,
        expiresAt: expiryOf(answer),
        connectedAt: new Date().toISOString()
    })
}

// The pass for reading from Spotify. It lasts an hour, so it is renewed when it is about to run out
export const getAccessToken = async (): Promise<string> => {
    const connection = await readConnection()
    if (!connection)
        throw new NotConnected('Spotify is not connected yet')
    if (connection.expiresAt > Date.now() + 60000)
        return connection.accessToken

    try {
        const answer = await askForToken({ grant_type: 'refresh_token', refresh_token: connection.refreshToken })
        await saveConnection({
            ...connection,
            // Spotify sometimes sends a new one, and then the old one stops working
            refreshToken: answer.refresh_token ?? connection.refreshToken,
            accessToken: answer.access_token,
            expiresAt: expiryOf(answer)
        })
        return answer.access_token
    }
    catch (error) {
        // Another visitor may be renewing it at the same moment, so this waits and looks again
        await new Promise(resolve => setTimeout(resolve, 1500))
        const latest = await readConnection()
        if (latest && latest.expiresAt > Date.now() + 60000)
            return latest.accessToken
        throw error
    }
}

// Answers undefined when Spotify has nothing to say, for example when no song is playing
export const askSpotify = async <Answer>(path: string, accessToken: string) => {
    const response = await fetch(`https://api.spotify.com/v1${path}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
        signal: AbortSignal.timeout(6000)
    })
    if (response.status === 204)
        return undefined
    if (!response.ok)
        throw new Error(`Spotify answered ${response.status} for ${path}`)
    return await response.json() as Answer
}
