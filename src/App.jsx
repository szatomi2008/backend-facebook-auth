import { useEffect, useState } from 'react'
import FacebookLogin from 'react-facebook-login'

const facebookAppId = import.meta.env.VITE_FACEBOOK_APP_ID

export default function App() {
    const [user, setUser] = useState(null)
    const [error, setError] = useState('')

    useEffect(() => {
        fetch('/api/me')
            .then((response) => (response.ok ? response.json() : null))
            .then(setUser)
    }, [])

    const responseFacebook = async (response) => {
        console.log('responseFacebook response', response)
        setError('')

        if (!response.accessToken) {
            setUser(null)
            return
        }

        const result = await fetch('/api/auth/facebook', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ accessToken: response.accessToken }),
        })

        if (!result.ok) {
            setError('The server could not verify the Facebook login.')
            setUser(null)
            return
        }

        setUser({
            name: response.name,
            email: response.email,
            picture: response.picture.data.url,
            accessToken: response.accessToken,
        })
    }

    const logout = async () => {
        await fetch('/api/logout', { method: 'POST' })
        setUser(null)
    }

    return (
        <main>
            <h1>Facebook auth flow</h1>
            {user ? (
                <>
                    <img src={user.picture} alt={user.name} />
                    <h2>{user.name}</h2>
                    <p>{user.email}</p>
                    <button onClick={logout}>Logout</button>
                </>
            ) : (
                <FacebookLogin
                    appId={facebookAppId}
                    fields="name,email,picture"
                    scope="public_profile,email,user_link"
                    callback={responseFacebook}
                    icon="fa-facebook"
                />
            )}
            {error && <p className="error">{error}</p>}
        </main>
    )
}
