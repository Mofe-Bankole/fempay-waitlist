# Fempay landing page

The Fempay waitlist landing page: a light, playful Next.js page with custom three.js scenes and a Supabase-backed waitlist. Launching first at LASU.

## Run it

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000.

Production:

```bash
npm run build
npm start
```

## Environment

The API route reads these at runtime (server only):

| Variable | Fallback name also accepted |
| --- | --- |
| `SUPABASE_URL` | `NEXT_PUBLIC_SUPABASE_URL` |
| `SUPABASE_PUBLISHABLE_KEY` (or `SUPABASE_ANON_KEY`) | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` |

Changing these only needs a restart, not a rebuild.

## Database

`supabase/waitlist.sql` creates the `waitlist` table (`email`, `role`, `created_at`), a case-insensitive unique index on email, and a row-level-security policy that lets the publishable key insert but not read.

## Waitlist API

`POST /api/waitlist` with `{ "email": string, "role": "student" | "merchant" }`.

| Status | `code` | Meaning |
| --- | --- | --- |
| 201 | `joined` | Saved |
| 200 | `duplicate` | Email already on the list (case-insensitive) |
| 400 | `invalid_email`, `invalid_role`, `invalid_request` | Bad input |
| 503 | `unavailable` | Supabase unreachable, timed out (8s) or not configured |
| 500 | `error` | Supabase rejected the insert (check RLS policy / table) |

## How the 3D works

- One fixed, transparent, click-through canvas renders every scene through drei `View`s, so there is a single WebGL context for the whole page.
- three.js loads after the page is idle; each section shows a static illustration until its scene is ready, and keeps it if WebGL is unavailable.
- Rendering stops when no 3D section is on screen or the tab is hidden. Pixel ratio is capped (1.5, or 1.25 on low-end devices, which also get fewer objects).
- With `prefers-reduced-motion`, scenes render a single still pose and only redraw on scroll.
- All geometry and textures are procedural: no model or image downloads.
