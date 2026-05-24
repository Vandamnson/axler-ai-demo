# axler-ai — public demo bundle

Live: **https://axler-ai.pages.dev**

An interactive React tutor that walks a student through Sheldon Axler's
*Algebra and Trigonometry* end to end — 48 lessons across chapters 1–11,
with a deterministic in-browser math checker (SymPy via Pyodide) and a
Claude-powered Socratic tutor that responds to typed or handwritten work.

This repo holds the **deployable bundle only** — the built tutor, the
landing page, and the Cloudflare Pages Function that proxies Anthropic
calls server-side. The full source (React app, lesson curriculum, ~125
hand-built figure components, Storybook + Vitest + Playwright test
suites) lives in a separate private repo; access on request:
`vandanpokal@gmail.com`.

## What's in here

```
.
├── index.html                            Landing page (how it works, screenshots, click-through)
├── tutor/                                Built React app — the tutor itself
│   ├── index.html
│   └── assets/
│       ├── index-*.js                    App bundle
│       └── pyodide-*.js                  Pyodide loader (SymPy verifier runs in-browser)
├── functions/
│   └── api/anthropic/[[path]].js         Cloudflare Pages Function — server-side Anthropic proxy
├── screenshots/
│   └── 01-lesson-map.png                 Lesson map screenshot
└── DEPLOY.md                             Step-by-step Cloudflare Pages deploy guide
```

## How the proxy works

The browser app talks to `/api/anthropic/v1/messages` rather than
`api.anthropic.com` directly. The Pages Function in
[`functions/api/anthropic/[[path]].js`](functions/api/anthropic/%5B%5Bpath%5D%5D.js)
attaches `x-api-key` from the `ANTHROPIC_API_KEY` env binding and forwards
the request. **The key lives only in the Pages environment — it never
reaches the browser bundle.**

## Quick stats (from the full source repo, for context)

- 48 lessons, 11 chapters, 5 phases per lesson (Read → Watch → Play → Practice → Extend)
- ~441 tiered "Extend" problems on top of the standard practice set
- ~128 lesson-specific interactive figure components on a shared 2D/3D plotting primitive layer
- SymPy-via-Pyodide answer verifier with a numeric/algebraic fallback engine
- 327/327 Storybook tests, 6/6 Vitest verifier-contract specs, Playwright E2E

## Reproducing the deploy

See [`DEPLOY.md`](DEPLOY.md) for the full Cloudflare Pages deploy steps.

## License

Curriculum prose paraphrases Sheldon Axler's *Algebra and Trigonometry*
(Wiley, 2012) — this is a personal pedagogical project for individual
study and demonstration, not a commercial product. Code in this repo:
all rights reserved by the author for now; ask before reusing.
