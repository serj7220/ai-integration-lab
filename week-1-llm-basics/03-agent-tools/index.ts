import { generateText, tool, isStepCount } from 'ai';
import { z } from 'zod';

import { loadEnv } from '../../lib/env';

loadEnv();

const getCurrentTime = tool({
  description: 'Return the current date and time in ISO format',
  inputSchema: z.object({
    timezone: z.string().optional().describe('Optional IANA timezone, e.g. "Europe/London"'),
  }),
  execute: async ({ timezone }) => {
    const now = new Date();
    return {
      iso: now.toISOString(),
      timezone: timezone ?? 'UTC',
    };
  },
});

async function main() {
  const result = await generateText({
    model: 'openai/gpt-4o-mini',
    tools: {
      getCurrentTime,
    },
    stopWhen: isStepCount(2),
    prompt: 'What time is it right now?',
  });

  console.log('Final text: ', result.text);
  console.log('Steps: ', result.steps);
}

main().catch(console.error);
