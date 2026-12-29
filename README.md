# Tekky

A small social app where people post short updates, share project ideas and find others to build them with. The app is written in Flutter, with a Node.js and PostgreSQL server.

| Feed | Ideas | Idea | Profile |
| --- | --- | --- | --- |
| ![Feed](docs/feed.png) | ![Ideas](docs/explore.png) | ![One idea](docs/idea.png) | ![Profile](docs/profile.png) |

## What it does

- Create an account and sign in with an email address or username
- Post to a shared feed, like and comment, and delete your own posts
- Share a project idea with its tech stack, and tell an owner you are interested
- Edit your profile
- Earn 5 XP a day; every 100 XP is a new level

## How it works

| Part | Built with |
| --- | --- |
| App (`lib/`) | Flutter, Riverpod for state, go_router for navigation |
| API (`tekky-backend/`) | Express 5, Prisma |
| Database | PostgreSQL 16 |

The app gets an access token that lasts 15 minutes and a refresh token that lasts 30 days. When the first one expires, the app swaps the refresh token for a new pair and repeats the request, so people stay signed in.

## Run it

You need Flutter, Node.js 20 or newer, and Docker (or your own PostgreSQL).

```bash
git clone https://github.com/Hafiz-shamnad/Tekky.git
cd Tekky/tekky-backend
cp .env.example .env        # then set the password and JWT_SECRET
docker compose up -d
npm install
npx prisma generate
npx prisma migrate deploy
npm run dev                 # http://localhost:5000
```

In a second terminal, from the `Tekky` folder:

```bash
flutter pub get
flutter run -d chrome
```

To use a server at another address, add `--dart-define=API_URL=https://your-server`. The Android emulator reaches your computer at `http://10.0.2.2:5000`.

## Security

- Passwords are stored as bcrypt hashes
- Refresh tokens are stored as SHA-256 hashes, work once and are cancelled at sign-out
- Public answers hold only a person's name, username, picture and public profile, never their email or password hash
- Only the author can delete a post or comment

## Tests

```bash
flutter test                       # app
cd tekky-backend && npm test       # API, against an empty test database in DATABASE_URL
```

## Limits

- An idea's owner can't see in the app who is interested yet; the API has the list
- Following people works in the API but has no button in the app
- The API has no rate limiting, so add it before putting this online
- Tested in Chrome. The Android, iOS and desktop builds are Flutter's defaults
