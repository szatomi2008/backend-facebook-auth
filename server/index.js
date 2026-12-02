import 'dotenv/config'
import express from 'express'
import session from 'express-session'

const PORT = process.env.API_PORT || 3000
const APP_ID = process.env.VITE_FACEBOOK_APP_ID

const app = express()
app.use(express.json())
app.use(session({
    secret: process.env.SESSION_SECRET || 'dev-secret',
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, sameSite: 'lax', maxAge: 24 * 60 * 60 * 1000 },
}))

async function graph(path, accessToken) {
    const url = new URL(path, 'https://graph.facebook.com/')
    url.searchParams.set('access_token', accessToken)
    const response = await fetch(url)
    return response.json()
}

app.post('/api/auth/facebook', async (req, res) => {
    const { accessToken = '' } = req.body ?? {}
    const tokenApp = await graph('app', accessToken)

    if (!tokenApp.id || tokenApp.id !== APP_ID) {
        return res.status(401).json({ error: 'Invalid access token.' })
    }

    const profile = await graph('me?fields=name,email,picture', accessToken)

    if (!profile.id) {
        return res.status(401).json({ error: 'Invalid access token.' })
    }

    req.session.user = {
        name: profile.name,
        email: profile.email,
        picture: profile.picture.data.url,
    }
    res.json(req.session.user)
})

app.get('/api/me', (req, res) => {
    if (!req.session.user) {
        return res.status(401).json({ error: 'Not logged in.' })
    }

    res.json(req.session.user)
})

app.post('/api/logout', (req, res) => {
    req.session.destroy(() => {
        res.clearCookie('connect.sid')
        res.json({ message: 'Logged out.' })
    })
})

app.use((error, req, res, next) => {
    console.error(error)
    res.status(500).json({ error: 'Internal Server Error' })
})

app.listen(PORT, () => {
    console.log(`Express backend server is running on port ${PORT}`)
})
