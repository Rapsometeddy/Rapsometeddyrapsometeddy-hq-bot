# Rapsometeddy HQ Bot

Telegram community bot + Content Machine for Rapsometeddy HQ.

## Features
- /start, /help, /rules, /about, /id
- Admin announcements and moderation
- Welcome messages and custom rules
- Content ideas
- Post, thread and short-video drafts
- Persistent draft storage
- Draft workflow: Draft → Approved → Queued → Published
- Direct Telegram publishing with /publish
- Vercel serverless webhook

## Vercel environment variables

Add these in Vercel **Production**:

- BOT_TOKEN — Telegram bot token from BotFather
- WEBHOOK_SECRET — private random string used to protect the webhook
- CHANNEL_ID — optional numeric Telegram channel ID. If set, publishing and /announce go there.
- SUPABASE_URL — Supabase project URL
- SUPABASE_SERVICE_ROLE_KEY — Supabase service-role key

Never put BOT_TOKEN, WEBHOOK_SECRET or SUPABASE_SERVICE_ROLE_KEY in GitHub.

## Persistent Content Machine setup

The file `supabase.sql` contains the database schema.

1. Create a Supabase project.
2. Open its SQL Editor.
3. Paste the contents of `supabase.sql`.
4. Run the SQL.
5. Copy the Supabase project URL into Vercel as `SUPABASE_URL`.
6. Copy the Supabase **service_role** key into Vercel as `SUPABASE_SERVICE_ROLE_KEY`.
7. Redeploy after adding the variables.

The service-role key must stay private and must only be stored in Vercel environment variables.

## Content Machine commands

- /content — show Content Machine help
- /ideas — get ideas
- /create <idea> — create and save a post draft
- /thread <idea> — create and save a thread draft
- /short <idea> — create and save a short-video script
- /drafts — list saved drafts
- /approve <number> — mark a draft Approved
- /queue <number> — mark a draft Queued
- /publish <number> — publish a draft to CHANNEL_ID or the current chat
- /published <number> — alias for /publish

## Telegram setup

1. Add the bot to your group as an administrator.
2. Give it permission to delete messages, restrict members, ban users and pin messages.
3. Add the bot to the channel as an administrator with permission to post.
4. Open your Vercel production domain followed by `/api/webhook` to register the webhook.
5. Test /start, /help and /id.

## Important

Without Supabase variables, the bot still runs, but drafts cannot be persisted. With Supabase connected, drafts survive normal Vercel function restarts.


## Content Machine MP4 relay

- `CONTENT_MACHINE_RENDER_SECRET` — required shared secret used by HQ Bot to authenticate render requests and by the private `/api/media-upload` endpoint to authenticate MP4 delivery.
- `POST /api/media-upload` accepts a raw MP4 body from Content Machine, then sends it to the requesting Telegram chat using the existing `BOT_TOKEN` stored only in this project.
- The relay rejects unauthenticated requests and videos larger than 4 MB.
\n\n## Staged AI DJ and video workflow\n\n- `/music <topic>` generates and sends an original AI DJ instrumental MP3 first.\n- Reply directly to that MP3 message with `/video <topic>` to generate seven scenes, retrieve the selected MP3 through the private relay, merge the soundtrack with FFmpeg, and send the final MP4.\n- If video production fails, the MP3 remains in Telegram and can be used for a retry. The legacy `/render` command remains available.\n

## Rapsometeddy AI foundation

The isolated `feature/rapsometeddy-ai-foundation` branch adds a modular, free-first AI chat layer.

Telegram commands (private chat, owner-only):
- `/ai` — check whether a model credential is configured.
- `/ask <question>` — ask the configured AI model.

Required server environment variables:
- `HQ_OWNER_TELEGRAM_ID` — your numeric Telegram user ID (use the bot's `/id` command in a private chat to view the chat ID; your user ID should be obtained from Telegram update data or bot admin tooling).
- `HF_TOKEN` — optional Hugging Face token for eligible free inference access.

Optional:
- `AI_PROVIDER=huggingface`
- `AI_MODEL=meta-llama/Llama-3.1-8B-Instruct`

Paid providers are disabled by default. Do not add `AI_ALLOW_PAID_PROVIDERS=true` under the R0 budget. Free inference has provider/model quotas and availability limits; a token does not guarantee unlimited use.

The sandbox policy permits repository inspection, patch proposals, isolated branches and tests only. It does not authorize model-generated shell execution, merging, deployment, publishing, spending, contacting people or signing agreements. No model-generated code is executed.
