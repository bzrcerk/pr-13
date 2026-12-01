# Smart Campus — Practice Work #13

React, TypeScript and Vite demo for checking campus room availability using fictional booking data. No backend or environment variables are required by the current app.

## Setup and run

Install Node.js (22 or newer) and npm, then run from the project directory:

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite (normally http://localhost:5173).

## Tests and checks

```sh
npm test           # Run all Vitest tests once
npm test -- src/lib/booking.test.ts       # Booking engine tests
npm test -- src/lib/availability.test.ts  # Input validation and availability tests
npm run typecheck  # TypeScript checks
npm run lint       # ESLint checks
npm run build      # Create production files in dist/
npm run preview    # Serve the build locally after npm run build
```

## Structure

- `src/App.tsx`: booking interface and fictional demo data.
- `src/lib/booking.ts`: booking availability rules.
- `src/lib/availability.ts`: input validation and result mapping.
- `src/lib/*.test.ts`: automated tests.
- `src/main.tsx`, `src/index.css`: entry point and styles.
- `vite.config.ts`, `tsconfig*.json`: build and TypeScript configuration.

Keep environment files, credentials and private keys out of Git. Review `git status` and diffs before staging; ignore rules do not protect files already tracked by Git. Never put secrets in `VITE_*` variables, which are exposed to the browser.
