# Express Route: Email Classifier

## Goal

Move from standalone scripts to a real backend service. Practice building an Express route that mimics the "Webhook ->
AI Classifier" flow in n8n. The goal is to accept incoming HTTP requests, process the text using an LLM, and return a
strict JSON classification.

## What it does

Starts a Node.js Express server on port `3000` and exposes a `POST /classify` endpoint.
It accepts a JSON payload with an email text, classifies it using OpenAI, and returns:

- `category`: `spam`, `important`, or `inquiry`
- `reason`: A brief explanation for the classification
- `urgency`: `low`, `medium`, or `high`

The route uses Zod for strict Structured Output and includes robust error handling for invalid inputs and API failures.

## How to run

1. Install the necessary dependencies from the project root (`openai` and `zod` are already installed):

```bash
npm install express
npm install -D @types/express
```

2. Make sure your `OPENAI_API_KEY` is set in the root `.env` file:

```env
OPENAI_API_KEY=your_key_here
```

3. Run the server using `tsx` from the project root:

```bash
npx tsx week-1-llm-basics/02-express-classifier/index.ts
```

## How to test

Use the built-in WebStorm HTTP Client (create a `test.http` file) or `curl`.

**Using WebStorm HTTP Client (`test.http`):**

```http
POST http://localhost:3000/classify
Content-Type: application/json

{
  "text": "CONGRATULATIONS! You won a $1000 Amazon gift card. Click here to claim your prize now!"
}
```

**Using cURL:**

```bash
curl -X POST http://localhost:3000/classify \
  -H "Content-Type: application/json" \
  -d '{"text": "Hi team, I need the Q3 financial report by tomorrow morning."}'
```

Expected behavior: returns JSON with `category` (`spam`, `important`, or `inquiry`), a brief `reason`, and `urgency` (
`low`, `medium`, or `high`).

## Key Learnings

- How to translate an n8n Webhook flow into a standard Express.js backend.
- How to parse JSON request bodies (`app.use(express.json())`) and validate input before calling the LLM.
- How to return proper HTTP status codes: `200` (OK), `400` (Bad Request for missing text), `422` (model refusal), and
  `500` (server error).
- How to combine Express with Zod and OpenAI Structured Outputs for reliable classification.