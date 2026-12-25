# BuildFrom

People post problems they have and vote for the ones they share. Builders pick a problem with proven demand, propose an idea and build it in public.

**Live site:** https://buildfrom.netlify.app

![The BuildFrom homepage](docs/screenshots/home.jpg)

## What it does

- **Problems.** Post one, vote "I have this too", save it, discuss it in threads. While you type a new problem, similar ones appear so you can vote instead of posting twice.
- **Ideas.** Anyone can propose a fix. The person with the problem marks the best one, and a builder can claim it and start a project.
- **Projects.** A page with updates, a waitlist, followers and people who say what they would pay. The demand score out of 100 is worked out from those numbers and shows its parts.
- **Builders.** Profiles with skills and availability, and requests to join a project.
- **For each person.** Topics to see first, saved problems, an activity feed, notifications, project analytics with CSV export, and a setting for who can open their profile.

| | |
| --- | --- |
| ![Problem list with topics and votes](docs/screenshots/problems.jpg) | ![One problem with a dot for every vote](docs/screenshots/problem.jpg) |
| ![Projects ordered by demand score](docs/screenshots/projects.jpg) | ![A project page with its score and waitlist](docs/screenshots/project.jpg) |
| ![Builder profiles](docs/screenshots/builders.jpg) | ![Search results across problems and projects](docs/screenshots/search.jpg) |

<p>
  <img src="docs/screenshots/phone-home.jpg" width="260" alt="Homepage on a phone">
  <img src="docs/screenshots/phone-problem.jpg" width="260" alt="A problem on a phone">
</p>

The people, problems and numbers on the live site and in these screenshots are sample data from `npm run seed`.

## How it is built

| Part | Tools |
| --- | --- |
| Frontend | React 19, TypeScript, Vite, Apollo Client, React Router 7 |
| Backend | GraphQL (`graphql-http`) on Express locally and on a Netlify Function in production |
| Data and sign in | Firestore and Firebase Authentication |
| Design | Own design system in plain CSS, Mona Sans, a WebGL ribbon. See [DESIGN.md](DESIGN.md) |

Some decisions worth a look:

- The server checks who may open a profile on every path that returns a person: [`privacy.ts`](apps/backend/src/lib/privacy.ts).
- Page sizes, text lengths, query depth and daily message counts are capped: [`limits.ts`](apps/backend/src/lib/limits.ts).
- The same GraphQL setup runs on Express and in the function: [`http.ts`](apps/backend/src/graphql/http.ts), [`graphql.mts`](netlify/functions/graphql.mts).
- The ribbon is one small WebGL shader without a 3D library: [`silk.ts`](apps/frontend/src/lib/silk.ts).

```text
apps/
  backend/    GraphQL schema, one resolver file per topic, Firestore access
  frontend/   Pages, components and styles
netlify/
  functions/  The backend as a function
```

## Run it

You need Node 22 or newer. On Windows PowerShell, use `npm.cmd` if `npm` is blocked.

```bash
npm install
cp apps/backend/.env.example apps/backend/.env
cp apps/frontend/.env.example apps/frontend/.env
npm run dev
```

The site opens on http://localhost:5173 and the API on http://localhost:4000/graphql.

Fill in both `.env` files with a Firebase project that has Firestore (database id `default`) and email or Google sign in. Then add the sample data:

```bash
npm run seed --workspace @startupideas/backend
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts frontend and backend |
| `npm run build` | Builds both |
| `npm run typecheck` | Checks types in both |

## Deploy to Netlify

`netlify.toml` has the build settings, so connecting the repository is enough. Add these environment variables in the site settings:

| Name | Where it comes from |
| --- | --- |
| `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY` | Firebase service account. Keep them secret |
| `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID` | Firebase web app settings. These are public by design |
| `RESEND_API_KEY` | Optional, for sending emails |

Then add the site's address under Firebase Authentication, Settings, Authorized domains.
