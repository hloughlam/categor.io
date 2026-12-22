# categor.io

A party word game for iOS, Android, and web. Everyone gets the same letter and a set of categories, then races to write answers nobody else will think of.

**Status:** in development. Players on different devices can share a lobby, but rounds are not synced between devices yet. For now, rounds are playable against computer players.

## How it works

- Create a room or join one with a four-letter code
- Choose the number of rounds, round length, player limit, and category packs
- Score 2 points for a unique answer, 1 for a shared answer, and 0 for a blank or wrong-letter answer
- On the reveal, some answers are looked up on Wikipedia to show whether they're real. This doesn't affect the score.

## Tech stack

- TypeScript, React Native, Expo, and Expo Router
- A small Node.js HTTP server that keeps lobbies in memory
- Node's built-in test runner, ESLint, and GitHub Actions

## How I build it

This project is built entirely with Cursor. I use it to practice prompt engineering: I direct the work, then review and verify the code before merging each pull request.

## Run it locally

You need Node.js 22.

```bash
git clone https://github.com/hloughlam/categor.io.git
cd categor.io
npm install
npm run server   # lobby server on port 8787
```

In a second terminal:

```bash
npm start
```

To use the app on a phone, set `EXPO_PUBLIC_API_URL` to your computer's address on the local network, such as `http://192.168.1.20:8787`.

## Checks

```bash
npm test
npm run lint
npm run typecheck
```

GitHub Actions runs all three on every pull request.

## Project layout

| Path | Contents |
|---|---|
| `src/app` | Screens |
| `src/components` | Shared interface components |
| `src/game` | Rooms, scoring, answer checks, and their tests |
| `server` | Lobby server |

## Known limitations

- Rounds are not synced between devices
- Lobbies are lost when the server restarts
