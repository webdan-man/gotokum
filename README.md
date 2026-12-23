# GO TO KUM

Corporate website for GO TO KUM, a service for technical support and further development of existing websites.

## Stack

- Next.js 16.5.3 with App Router and Turbopack
- React 19.3.1
- TypeScript 5.9.3
- Tailwind CSS 4.3.3
- ESLint 10.17.0

Source code lives in `src/`. The import alias `@/*` maps to `./src/*`.

## Project structure

- `src/app/` — App Router layout, page, global styles, and favicon
- `public/` — static assets
- `next.config.ts` — Next.js configuration
- `tsconfig.json` — TypeScript configuration
- `eslint.config.mjs` — ESLint configuration

## Commands

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Run checks:

```bash
npm run lint
npx tsc --noEmit
npm run build
```

Start the production server after a build:

```bash
npm start
```
