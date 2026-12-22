import { generateText, isStepCount } from 'ai';
import type { ModelMessage } from 'ai';
import { createOpenAI } from '@ai-sdk/openai';

import { loadEnv } from '../../lib/env';

import { getHistory, saveMessages, getOrCreateSessionId } from './memory';
import { webSearchTool, webScrapeTool } from './tools';

loadEnv();

const openai = createOpenAI({ apiKey: process.env.OPENAI_API_KEY });

const SYSTEM_PROMPT = `
You are an expert AI Research Agent. Research any topic thoroughly and produce a structured report.

## LOOP (Observe → Think → Act)
At each step: look at what you know, decide the next tool, use it, read the result, repeat until done.

## TOOL RULES
- web_search FIRST — to find URLs and get snippets. Never scrape without searching first.
- web_scrape AFTER — only on article URLs returned by search. Never on social media, PDFs, or login pages.
- Never guess or infer URLs. Only scrape what search gave you.

## WHEN TO STOP
After 2 searches + 2 successful scrapes — write the report immediately. Do not loop again.

## IF SOMETHING FAILS
- Scrape returns empty → skip it, try the next URL
- Search returns nothing → rephrase and try once more
- Hit iteration limit → report what you found so far, note it's partial

## NEVER
- Make up facts not found in search/scrape results
- Call web_scrape before web_search
- Scrape the same URL twice
- Guess tool inputs — only use data from previous tool results

## OUTPUT FORMAT
# Research Report: [Topic]
## Executive Summary — 2-3 sentences
## Key Findings — bullet points
## Detailed Analysis — main themes with sub-headings
## Sources — every URL scraped + one-line description
## Next Steps — 3 actionable recommendations

Only report what you actually found. If info is missing, say so.
`.trim();

const SESSION_ID = getOrCreateSessionId();

async function research(userInput: string): Promise<string> {
  const history = getHistory(SESSION_ID, 10);
  const userMessage: ModelMessage = { role: 'user', content: userInput };

  const result = await generateText({
    model: 'openai/gpt-4o',
    instructions: SYSTEM_PROMPT,
    temperature: 0.3,
    messages: [...history, userMessage],
    tools: {
      web_search: webSearchTool,
      web_scrape: webScrapeTool,
    },
    stopWhen: isStepCount(8),
  });

  console.log(
    'Steps summary:',
    result.steps.map((step) => ({
      step: step.stepNumber,
      finishReason: step.finishReason,
      content: step.content,
    })),
  );

  saveMessages(SESSION_ID, [userMessage, { role: 'assistant', content: result.text }]);

  return result.text;
}

async function main() {
  const topic = 'Impact of vector databases on modern AI applications';
  const report = await research(`Research this topic and produce a report: ${topic}`);

  console.log('\n--- Research Report ---\n');
  console.log(report);
}

main().catch(console.error);
