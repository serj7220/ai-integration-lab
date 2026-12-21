# Agent Memory with SQLite

## Goal

Give the agent persistent conversation memory using a simple SQLite database, so it remembers previous turns across multiple calls and script runs.

## What it does

- Stores conversation messages in a local SQLite database (`data/agent-memory.sqlite`) using Node.js built-in `node:sqlite`.
- Persists a stable `session_id` in an `app_state` table (generated with `uuid` once and reused on later runs).
- Loads the last N messages for the session (`getHistory`) and appends the new user message before calling the model.
- Saves both the user message and the model's response messages back to SQLite.

## How to run

1. Install dependencies from the project root:

```bash
npm install uuid
```

2. Ensure `OPENAI_API_KEY` is set in the root `.env` file.

3. Run the script:

```bash
npx tsx week-1-llm-basics/04-agent-memory/index.ts
```

## Expected output

- The script logs the active session ID.
- The first assistant response answers the initial message.
- The second response recalls the user's name and topic from the previous message (stored in SQLite).

## Key Learnings

- How to use Node.js built-in `node:sqlite` (`DatabaseSync`) without native dependencies.
- How to persist a stable `sessionId` across runs instead of using an in-memory counter or per-execution ID.
- Why both user and assistant messages must be saved for reliable follow-up answers.
- How context window limiting (`LIMIT 10` / `contextWindowLength`) bounds prompt size.