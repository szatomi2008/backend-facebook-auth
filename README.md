# Facebook auth flow

React frontend with `react-facebook-login` and an Express backend that verifies the access token and opens a session.

## Facebook App

1. Create an app at https://developers.facebook.com/apps/ with the **Facebook Login** use case.
2. Add the permissions `email`, `public_profile` and `user_link`.
3. Copy `.env.example` to `.env` and write the App ID into `VITE_FACEBOOK_APP_ID`.

## Running

```bash
pnpm install
pnpm api
pnpm dev
```

With npm: `npm install --legacy-peer-deps`.

## Endpoints

| Method | URL | Description |
|---|---|---|
| POST | `/api/auth/facebook` | `{ accessToken }`, verifies the token and starts a session |
| GET | `/api/me` | the logged in user |
| POST | `/api/logout` | ends the session |
