# Deploying to Cloudflare Pages

A ~10-minute deploy. You'll need:

- An Anthropic API key (you already have one in `run/.env.local`)
- A Cloudflare account (free tier is fine — sign up at https://dash.cloudflare.com if you don't have one)

## 1. Rebuild the tutor (only if you've edited source since last build)

```bash
cd /Users/vandanpokal/claude/Axler-AI/run
npm run build:deploy
```

This writes the built React app to `../deploy/tutor/`.

## 2. Install wrangler (one-time)

```bash
npm install -g wrangler
```

## 3. First-time login (one-time, opens your browser)

```bash
wrangler login
```

## 4. Deploy

**Important:** `cd` into `deploy/` first. Cloudflare Pages looks for
`functions/` relative to your current directory, not relative to the
upload target. If you run `wrangler pages deploy ./deploy` from the repo
root, the static files upload but the Functions are silently skipped
(no `Compiled Worker` line in the output) and the proxy 404s.

```bash
cd /Users/vandanpokal/claude/Axler-AI/deploy
wrangler pages deploy . --project-name=axler-ai --branch=main
```

You should see `✨ Compiled Worker successfully` and
`✨ Uploading Functions bundle` in the output — that confirms the
proxy is live.

First run: wrangler creates the project. It will print a URL like
`https://axler-ai.pages.dev` and a per-deploy alias like
`https://<hash>.axler-ai.pages.dev`. The first one is your stable URL — use
that in the email.

## 5. Set the API key as a server-side secret

```bash
wrangler pages secret put ANTHROPIC_API_KEY --project-name=axler-ai
```

Paste your key when prompted. The key is server-side only — it never reaches
the browser. The Pages Function at `functions/api/anthropic/[[path]].js`
injects it into requests to Anthropic.

> A note on cost: anyone with the URL can use the tutor, which means anyone
> can rack up API charges on your key. For a single professor demo this is
> usually fine (a long session is on the order of $0.50 – $2). If you want
> to gate access, the simplest option is Cloudflare Access (Zero Trust) —
> a one-click per-route password gate. Set it up at
> dash.cloudflare.com → your project → Settings → Access policies.

## 6. Verify

Open the URL Cloudflare gave you. You should see the landing page.
Click "Try the live tutor →". The lesson map should load and you should
be able to walk through a lesson.

If the AI tutor returns a 500, the API key probably isn't set — re-run
step 5 and re-try.

## Re-deploying after a content change

```bash
cd /Users/vandanpokal/claude/Axler-AI/run
npm run build:deploy
cd ../deploy
wrangler pages deploy . --project-name=axler-ai --branch=main
```

The secret survives across deploys — you only set it once.

## Local preview of the exact deploy bundle

If you want to sanity-check what Cloudflare will serve:

```bash
cd /Users/vandanpokal/claude/Axler-AI/deploy
python3 -m http.server 8765
# then open http://localhost:8765
```

(This doesn't run the Pages Function, so the tutor's AI calls will 404
when you hit them — but you can verify the landing page and that the
tutor's static assets load.)
