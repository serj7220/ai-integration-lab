# Structured Output with Zod and OpenAI

## Goal

Practice forcing an LLM to return a strict JSON schema instead of free text. This is critical for reliable AI workflows where the output goes into a database or triggers another action.

## What it does

Takes a raw text string (for example, an email or a support ticket) and extracts specific fields (sender, category, urgency, summary) into a typed JSON object using Zod validation.

## How to run

1. Add your OpenAI API key to the root `.env` file: `OPENAI_API_KEY=your_key_here`
2. Install dependencies (if you are running this standalone): `npm install openai zod`
3. Run the script: `npx tsx index.ts`

## Key Learnings

- How to define a Zod schema and convert it to a JSON schema for the OpenAI API.
- How to handle validation errors if the model returns data that does not match the schema.
- Why `temperature: 0` is important for structured extraction tasks.
