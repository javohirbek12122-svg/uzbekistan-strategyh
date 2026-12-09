# TALQERIN personal conversation workspace

## Current status

The homepage includes a private conversation workspace with Supabase email/password registration, login, password reset, per-user cloud conversation history, message saving, conversation reopening, and deletion.

**Model-generated AI replies are currently paused.** A provider will not be connected until its current terms explicitly allow both the developer's use and an application that may be accessed by TALQERIN's audience. The Gemini Developer API was deliberately not activated: the current Additional Terms require users to be at least 18 and prohibit using the API in a site or app directed toward, or likely to be accessed by, people under 18. TALQERIN includes education and youth-facing content, so this is not an appropriate provider for the public homepage. See https://ai.google.dev/gemini-api/terms#age-requirements .

The Gemini key used during initial setup was removed from Supabase Vault. The hosted \`talqerin-home-ai\` Edge Function is a disabled endpoint that returns \`AI_PROVIDER_PAUSED\`; the browser does not call it. Because the key was pasted into a chat, its authorized account owner should revoke it at the provider. Do not reuse it.

## Architecture

- Frontend: \`src/HomepageAssistant.jsx\` and \`src/home-ai.css\`.
- Auth/session: \`src/lib/supabase.js\`, using the public Supabase publishable key and persistent browser sessions.
- Conversation data: \`public.talqerin_ai_conversations\` and \`public.talqerin_ai_messages\`.
- Access control: RLS limits each authenticated user to rows with their own \`auth.uid()\`. Users can only insert \`role='user'\` messages. Assistant messages cannot be inserted from the browser.
- Edge endpoint: \`supabase/functions/talqerin-home-ai/index.ts\`; disabled until an approved provider implementation is added.

## User flows

- Sign up: email, display name, and password (minimum eight characters). Supabase email confirmation may be required by project Auth settings.
- Sign in: Supabase Auth session is persisted.
- Password reset: a recovery email is sent to the configured site base URL.
- Password reset completion: the client listens for Supabase `PASSWORD_RECOVERY`, opens a locked new-password form, verifies the confirmation locally, then calls `auth.updateUser({ password })`. A cancel action signs out of the temporary recovery session.
- Profile settings: authenticated users can update only their display name/nickname through `auth.updateUser({ data: { display_name } })`; the email is read-only. No extra personal fields or profile table are created.
- New conversation: first message creates a private conversation row.
- Save message: the user's message is stored in their own conversation; the UI clearly says no AI response is generated while the provider is paused.
- Reopen: select a prior conversation to load its message history.
- Export: the currently open conversation can be downloaded as a local Markdown file; export happens in the browser and does not create a new server record.
- History window: the chat UI loads the latest 120 messages for responsiveness; opening a conversation does not silently stop at the oldest 120.
- Complete export: the Markdown export fetches the selected conversation in 500-message pages, ordered by timestamp and ID. It exports up to 10,000 messages and explicitly refuses to create a partial file above that limit.
- Every history query also filters by the signed-in owner and conversation ID; Supabase RLS remains the authoritative access boundary.
- Delete: deleting a conversation cascades to its messages.

## Security notes

- Never place provider keys in browser code, Vite environment variables, GitHub files, or public logs.
- Before selecting any future provider, review its current age, audience, data retention, and application-use terms. A chat feature on a youth-facing site must be supported by those terms; do not treat an adult account or an age gate as an automatic exception.
- RLS is enabled on both conversation tables. The quota table is inaccessible to anon and authenticated users.
- Chat history is stored in TALQERIN's Supabase project and is scoped by Auth user ID. Users should avoid placing passwords, API keys, financial details, or other highly sensitive information in messages.

## Database migrations

The corresponding migration files are stored in \`supabase/migrations/\`:
- \`20261205130051_talqerin_home_ai_chat.sql\`
- \`20261205132004_talqerin_home_ai_user_messages.sql\`
- \`20261205132506_talqerin_home_ai_gemini_vault_cleanup.sql\`
- \`20261205132510_talqerin_home_ai_conversation_activity_timestamp.sql\`


## Generative visual layer

- \`src/LivingTreeSection.jsx\` builds a deterministic fractal-inspired tree using Three.js instanced branch and leaf meshes. A new seed creates a different branching structure.
- Interaction: drag to rotate, wheel to zoom, select a branch, change growth percentage, switch wind presets, and regenerate the tree.
- Rendering is viewport-aware and pauses when the section is offscreen or the browser tab is hidden. Device pixel ratio is capped. Reduced-motion preferences disable continuous motion.
- If WebGL is unavailable, a vector fallback remains visible.
- The lower \`LivingAtlas\` section presents four original inline SVG illustrations. Selecting a tab updates the detailed explanation: discovery/signal, system/roots, prototype/engineering, and evidence/impact.
