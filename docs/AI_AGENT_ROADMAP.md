# Rapsometeddy HQ AI — staged implementation

## Current stage: AI foundation

This branch is an isolated sandbox based on the existing MP3/MP4 workflow branch. It does not replace the production `main` branch.

### Included foundation
- Modular provider adapter for Hugging Face Inference Providers, OpenAI and Anthropic.
- Telegram private-chat commands: `/ai` for configuration status and `/ask <question>` for model responses.
- Request size and timeout limits.
- A system policy that treats generated code as a proposal, not an executed change.
- An explicit sandbox policy that blocks merge, deployment, publishing, spending, contacting people, signing and model-generated shell execution.

### R0 / free-budget reality
The bot's hosting and Telegram integration do not provide an AI model by themselves. Hosted inference requires a provider credential and may have quotas or pricing. Hugging Face may offer limited free inference access depending on account, model and availability; this is not guaranteed. OpenAI and Anthropic API use should not be assumed free. They are disabled unless `AI_ALLOW_PAID_PROVIDERS=true` is deliberately added; no paid fallback is enabled by default.

Set exactly one provider credential in the server environment:
- `HF_TOKEN` (Hugging Face Inference Providers)
- `OPENAI_API_KEY`
- `ANTHROPIC_API_KEY`

Optional:
- `AI_PROVIDER=huggingface|openai|anthropic`
- `AI_MODEL=<provider model id>`
- `AI_ALLOW_PAID_PROVIDERS=true` only if you later explicitly choose paid inference
- `HQ_OWNER_TELEGRAM_ID=<your Telegram numeric user ID>`

Never put credentials in Git, Telegram messages, browser storage or Supabase rows. The `/ai` command reports whether a credential is present; it does not verify quota or guarantee a successful model call.

### Current limitations
- This is a chat-model connection, not a copy of ChatGPT or Claude.
- Web search, image understanding, file retrieval, repository edits, memory and autonomous tool execution are not enabled by this first stage.
- The sandbox policy is a guardrail module; it is not a complete GitHub self-repair runner.
- No model-generated code is executed.
- AI commands are private-chat only and require an exact match with `HQ_OWNER_TELEGRAM_ID`.

### Next stages
1. Add owner-only identity verification and durable conversation memory.
2. Add read-only GitHub inspection and diagnostic tools.
3. Add patch proposals in isolated branches with automated tests.
4. Add tool routing for web research, project files and ecosystem health.
5. Add approval-gated merge and deployment controls (never autonomous).

### Verification checklist
- `/ai` responds without a configured provider.
- `/ask` fails safely without a provider credential.
- With a valid provider credential, `/ask` calls the selected model.
- Group chats cannot invoke model inference.
- No credentials are returned in Telegram output or logs.
- Existing commands and publishing approval controls remain unchanged.
