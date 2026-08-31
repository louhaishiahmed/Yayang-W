# A Trailer for Mezyana

A single-page romantic "trailer" site with a mood picker that persists to
**Netlify Blobs** through one serverless function.

```
.
├── index.html              # the whole site (inline CSS + vanilla JS)
├── netlify/functions/mood.js   # GET/POST /api/mood  → Netlify Blobs store "moods"
├── netlify.toml            # static publish + functions config
└── package.json            # dev/deploy scripts + @netlify/blobs
```

## Run it locally

You need Node 18+.

```bash
npm install
npm run dev        # = netlify dev
```

`netlify dev` serves `index.html` and runs the function locally at
**http://localhost:8888**, including a local sandbox for Netlify Blobs — so
saving/restoring a mood works end to end without deploying.

- First run may ask you to log in (`netlify login`) and link the folder to a
  site (`netlify link`). Linking is optional for pure local testing but makes the
  local Blobs sandbox behave exactly like production.
- Test the API directly:
  ```bash
  curl http://localhost:8888/api/mood
  curl -X POST http://localhost:8888/api/mood \
       -H "content-type: application/json" \
       -d '{"mood":"Loved"}'
  ```

Opening `index.html` as a plain file (`file://`) also works, but the mood picker
can't reach `/api/mood`, so it falls back to local-only selection.

## Deploy to Netlify

### Option A — connect the GitHub repo (recommended)

1. Push this folder to a GitHub repository.
2. In the Netlify dashboard: **Add new site → Import an existing project → GitHub**,
   pick the repo.
3. Build settings (Netlify reads `netlify.toml`, so just confirm):
   - **Build command:** *(empty)*
   - **Publish directory:** `.`
   - **Functions directory:** `netlify/functions`
4. **Deploy site.** Every push to the default branch redeploys.

### Option B — deploy from the CLI

```bash
npm install
netlify login
netlify init          # create/link a site (first time only)
npm run deploy        # = netlify deploy --prod
```

## Netlify Blobs — do I need to enable anything?

**No.** Netlify Blobs is on by default for every site. When the function runs on
Netlify, `getStore("moods")` picks up the site's credentials automatically — no
API keys, tokens, or environment variables to set, and nothing to toggle in the
dashboard. Data is scoped to the site and persists across deploys.

One thing to know: `getStore("moods")` is a **site-wide** store, so it is shared
across production and any deploy previews / branch deploys. For this site that's
fine — there's only ever one "current" mood. If you later want previews isolated
from production data, switch the function to `getDeployStore("moods")`.
