// Connects the music page to my Spotify. Open /api/spotify/connect once, and again every 6 months
import { clientId, connect, hasKeys, permissions } from '../spotify/account'

export const config = { path: ['/api/spotify/connect', '/api/spotify/callback'] }

const say = (message: string, status: number) => new Response(message, {
    status,
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' }
})

// Remembers who started, so nobody can finish the sign-in with a link of their own
const stateCookie = (state: string, seconds: number) => `spotify_state=${state}; Path=/api/spotify; Max-Age=${seconds}; HttpOnly; Secure; SameSite=Lax`

export default async (request: Request) => {
    if (!hasKeys())
        return say('Add SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET in Netlify first, then deploy the site again.', 503)

    const { origin, pathname, searchParams } = new URL(request.url)
    const returnAddress = `${origin}/api/spotify/callback`

    if (pathname.endsWith('/connect')) {
        const state = crypto.randomUUID()
        const signIn = new URL('https://accounts.spotify.com/authorize')
        signIn.search = new URLSearchParams({
            client_id: clientId()!,
            response_type: 'code',
            redirect_uri: returnAddress,
            scope: permissions,
            state
        }).toString()
        return new Response(null, {
            status: 302,
            headers: { 'Location': signIn.href, 'Set-Cookie': stateCookie(state, 600), 'Cache-Control': 'no-store' }
        })
    }

    const state = searchParams.get('state')
    const isSamePerson = !!state && request.headers.get('cookie')?.split('; ').includes(`spotify_state=${state}`)
    if (!isSamePerson)
        return say('That took too long. Open /api/spotify/connect and try again.', 400)

    const code = searchParams.get('code')
    if (!code)
        return say('Spotify was not connected, because the request was turned down.', 400)

    try {
        await connect(code, returnAddress)
    }
    catch (error) {
        console.error(error)
        return say('Spotify was not connected. Only the owner of this site can do that. The reason is in the function log on Netlify.', 403)
    }
    return new Response(null, {
        status: 302,
        headers: { 'Location': '/music', 'Set-Cookie': stateCookie('', 0), 'Cache-Control': 'no-store' }
    })
}
