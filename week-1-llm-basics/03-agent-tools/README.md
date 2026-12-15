# Tool Calling with Vercel AI SDK

## Goal

Learn how an LLM agent calls external tools (functions) instead of just generating text. Practice using Vercel AI SDK v7 to let the model decide when to invoke a tool, receive its result, and produce a final answer.

## What it does

Defines a `getCurrentTime` tool using `tool()` and Zod `inputSchema`. Calls `generateText` with `openai('gpt-4o-mini')`, passes the tool in `tools`, and uses `stopWhen: isStepCount(2)` to allow a two-step loop:

1. The model requests a call to `getCurrentTime`.
2. The SDK executes the function, sends the result back, and the model writes the final answer with the current time.

## How to run

1. Install dependencies from the project root:

```bash
npm install ai @ai-sdk/openai zod
```

2. Ensure `OPENAI_API_KEY` is set in the root `.env` file:

```env
OPENAI_API_KEY=your_key_here
```

3. Run the script from the project root:

```bash
npx tsx week-1-llm-basics/03-agent-tools/index.ts
```

## Expected output

- `Final text` containing the current UTC time.
- `Steps` array with two entries:
    - step 0: `finishReason: 'tool-calls'`, tool execution occurred;
    - step 1: `finishReason: 'stop'`, final answer generated.

## Key Learnings

- How AI SDK v7 differs from older versions: `inputSchema` instead of `parameters`, `stopWhen: isStepCount(n)` instead of `maxSteps`.
- Why a single `generateText` call without `stopWhen` stops at `'tool-calls'` and returns empty text.
- How token usage grows between steps because tool results are appended to the conversation context.
- How tool execution happens in your Node.js code, not inside the LLM.