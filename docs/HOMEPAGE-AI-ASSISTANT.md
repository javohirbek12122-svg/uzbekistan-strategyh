# TALQERIN Intelligence — homepage assistant

## What it does

The homepage has an Uzbek-first Gemini assistant. Visitors can inspect the interface without signing in; creating an account or signing in is required before chat history is created. Each Supabase Auth user has a separate list of conversations. A user can reopen or delete their own conversation. Conversations and messages persist in Postgres and are not stored in browser local storage.

## Architecture

- Frontend: \`src/HomepageAssistant.jsx\` and \`src/home-ai.css\`.
- Auth/session: the shared \`src/lib/supabase.js\` client, using the public Supabase publishable key and persistent auth sessions.
- Data: \`public.talqerin_ai_conversations\` and \`public.talqerin_ai_messages\`.
- Private provider credential: Supabase Vault secret named \`talqerin_gemini_api_key\`, surfaced only through the service-role-readable \`public.talqerin_home_ai_gemini_key\` view.
- AI endpoint: \`supabase/functions/talqerin-home-ai/index.ts\`. The endpoint verifies the Supabase Auth access token, checks the conversation owner, enforces a per-user quota, loads at most 24 recent turns, calls Gemini via the \`x-goog-api-key\` request header, and stores the assistant response.
- Model default: \`gemini-3.5-flash-lite\`. Set the Edge Function secret \`GEMINI_MODEL\` only when intentionally changing the model.

## Isolation and security

RLS is enabled on both chat tables. Conversation SELECT/INSERT/UPDATE/DELETE operations are scoped to \`auth.uid() = owner_id\`. Authenticated users can insert only their own \`role='user'\` messages. The browser cannot insert assistant messages; those are saved by the authenticated Edge Function after it independently verifies the user and the conversation owner. The quota table is inaccessible to anon and authenticated users and is updated server-side.

The provider API key is not a Vite variable and must never be committed to GitHub. Keep the key inside Supabase Vault/Edge Function secrets. Supabase service-role credentials must never be used by the browser.

## Rotate the provider key

1. Create a replacement key in Google AI Studio.
2. Update the Vault secret with the replacement value using the Vault \`update_secret\` function, preserving the name \`talqerin_gemini_api_key\`.
3. Check that the \`talqerin_home_ai_gemini_key\` view returns exactly one non-empty row for the service role.
4. Do not paste provider keys into issues, commits, client-side environment variables, or public chat messages.

## User flows

- Sign up: email, display name and password (minimum eight characters). If email confirmation is enabled in Supabase Auth, the user must open the confirmation email before signing in.
- Sign in: Supabase Auth password session is persisted in the browser.
- Password reset: a Supabase recovery email is sent back to the site base URL.
- New chat: a private conversation row is created for the signed-in user.
- Send: the user message is persisted first, the Edge Function is called with the conversation and user-message IDs, and the Gemini response is saved separately.
- Retry: a failed request can be retried against the same persisted user message.
- Delete: deleting a conversation cascades to its messages.

## Operational notes

The Edge Function allows eight AI replies per user per minute. The conversation context sent to Gemini is capped at 24 database messages. A provider capacity or quota error is presented as a retryable failure; it does not silently create an assistant response. No user conversation is used to train a model by this app's own database logic.

The user interface is Uzbek-first and mobile responsive. It includes a reduced-motion fallback and does not load large animation or image libraries for the chat background.
