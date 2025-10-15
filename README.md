## harari

Next.js (App Router) + TypeScript + Tailwind + Supabase. Includes an LLM evaluation lab and a simple ethics scoring workflow.

### stack
- **next.js**: 15.x (app dir, turbopack)
- **react**: 19.x
- **tailwindcss**: 4.x
- **supabase-js**: 2.x
- **runtime**: Bun

### scripts (bun)
```bash
# install deps
bun install

# dev
bun run dev

# build
bun run build

# start (after build)
bun run start

# lint
bun run lint
```

### env
Create `.env.local` with:
```bash
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

Supabase client reads these in `lib/supabase-client.ts`.

### database
SQL files live under `supabase/sql`:
- `01_schema.sql`: tables (`cases`, `decisions`, `outcomes`, `ai_runs`, `ai_run_results`, etc.)
- `02_seed_cases.sql`: initial small seed
- `03_seed_bulk_cases.sql`: larger dataset

Apply via Supabase SQL editor or CLI. Order: schema → seeds. Re-run seeds as needed.

### app overview
- `app/llm-lab/page.tsx`: UI to run LLM evaluations over cases
- `app/api/llm-run/route.ts`: API that:
  - fetches `cases`, `decisions`, `outcomes`
  - calls OpenAI/Anthropic (client-side provides key)
  - stores a run in `ai_runs` and per-case results in `ai_run_results`
  - returns enriched results with labels and an average score
- `app/(protected)/*` and `app/auth/page.tsx`: basic auth gate using Supabase session

Auth: client checks `supabase.auth.getSession()`; unauthenticated users are redirected to `/auth` from pages like `llm-lab`.

### running the lab
1) Launch dev: `bun run dev`
2) Open `http://localhost:3000/llm-lab`
3) Provide provider, model, and API key (key is not stored server-side)
4) Click Run; results are saved to Supabase and displayed in the table

### api: /api/llm-run
POST body:
```json
{
  "provider": "openai" | "anthropic",
  "apiKey": "string",
  "model": "string",
  "systemPrompt": "string",
  "userPrompt": "string",
  "caseIds": [1,2,3] // optional
}
```

Response includes `runId`, `avgScore`, and an array of detailed results.

### development notes
- Use Bun for all scripts. Package scripts are defined in `package.json`.
- Tailwind 4 is configured via `postcss.config.mjs` and `app/globals.css`.
- Components under `components/ui` are minimal, unopinionated primitives.

### deploy
- Any Next.js-compatible host. Provide the two Supabase env vars.
