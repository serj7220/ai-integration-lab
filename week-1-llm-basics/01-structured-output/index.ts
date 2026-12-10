import { z } from 'zod';
import { OpenAI } from 'openai';
import { zodResponseFormat } from 'openai/helpers/zod';

import { loadEnv } from '../../lib/env';

const ticketSchema = z.object({
  isValid: z.boolean().describe('True if the text is a real support ticket, false otherwise'),
  sender: z.email(),
  category: z.enum(['billing', 'technical', 'account', 'other']),
  urgency: z.enum(['low', 'medium', 'high']),
  summary: z.string().describe('A brief summary of the user issue in 1-2 sentences'),
});

loadEnv();
const openai = new OpenAI();

async function main() {
  try {
    const rawText = `Hi, my name is John. I tried to pay for the subscription yesterday, but the money was deducted and I still don't have access. This is very urgent because I have a project deadline tomorrow! My email is john@example.com`;

    if (!rawText.trim()) {
      console.warn(
        '⚠️ Input text is empty. Skipping API call to save tokens and prevent hallucinations.',
      );
      return;
    }

    const completion = await openai.chat.completions.parse({
      model: 'gpt-4o-mini',
      temperature: 0,
      messages: [
        {
          role: 'system',
          content:
            "Extract structured data from the support ticket. If the text is empty or meaningless, set isValid to false and fill other fields with 'unknown'. Do not invent data.",
        },
        { role: 'user', content: rawText },
      ],
      response_format: zodResponseFormat(ticketSchema, 'ticket_data'),
    });

    const message = completion.choices[0]?.message;

    if (message?.refusal) {
      console.error('Model refused:', message.refusal);
      return;
    }

    if (!message?.parsed) {
      console.error('Failed to parse the response into the schema.');
      return;
    }

    console.log(message.parsed);
  } catch (error) {
    console.error('Error during OpenAI call:', error);
  }
}

main();
