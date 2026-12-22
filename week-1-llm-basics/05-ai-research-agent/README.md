# AI Research Agent (n8n → Node.js)

## Goal

Recreate the "AI Research Agent" n8n workflow in Node.js using the Vercel AI SDK, tool calling, and SQLite-backed memory. The agent researches a topic through web search and scraping, then produces a structured report.

## What it does

- Defines two tools with Zod schemas:
    - `web_search` — searches the web via Tavily API (`https://api.tavily.com/search`), returns `title`, `url`, `snippet`, `score`.
    - `web_scrape` — fetches page content via Jina Reader (`https://r.jina.ai/<url>`), truncates to 8000 chars.
- Uses the n8n system prompt with the `Observe → Think → Act` loop, tool rules (search first, scrape only URLs from search), stop condition (2 searches + 2 scrapes), and report format.
- Runs `generateText` from Vercel AI SDK v7 with `stopWhen: isStepCount(8)` so the agent can perform several tool calls before writing the report.
- Stores conversation history in SQLite and persists a stable `sessionId` across runs.

## Prerequisites

Add to the root `.env`:

```env
OPENAI_API_KEY=your_openai_key
TAVILY_API_KEY=your_tavily_key
```

Jina Reader (`https://r.jina.ai`) is used without an API key in this project.

## How to run

```bash
npx tsx week-1-llm-basics/05-ai-research-agent/index.ts
```

## Expected output

- Logs the active session ID.
- `[web_search] status: 200` and results count.
- `Steps summary` with multiple `tool-calls` steps followed by `stop`.
- A structured report with `Executive Summary`, `Key Findings`, `Detailed Analysis`, `Sources`, and `Next Steps`.

## Key Learnings

- How to recreate an n8n multi-tool agent in Node.js with Vercel AI SDK v7.
- How to define tools with `inputSchema` and `execute`, and how to map external API responses (Tavily) to compact tool results.
- How `stopWhen: isStepCount(n)` controls the agent loop.
- How to persist conversation history in SQLite while keeping tool-call chains out of cross-run history.