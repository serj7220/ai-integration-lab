import express from 'express';
import { z } from 'zod';
import OpenAI from 'openai';
import { zodResponseFormat } from 'openai/helpers/zod';

import { loadEnv } from '../../lib/env';

loadEnv();
const openai = new OpenAI();

const app = express();
const PORT = 3000;
const aiModel = 'gpt-4o-mini';
const aiTemperature = 0;

const emailClassificationSchema = z.object({
  category: z
    .enum(['spam', 'important', 'inquiry'])
    .describe('Classify the email into one of: spam, important, or inquiry.'),
  urgency: z
    .enum(['low', 'medium', 'high'])
    .describe('How quickly this email needs a response: low, medium, or high.'),
  reason: z
    .string()
    .describe('A brief explanation (1-2 sentences) of why this category and urgency were chosen.'),
});

app.use(express.json());

app.post('/classify', async (req, res) => {
  try {
    const { text } = req.body ?? {};

    if (typeof text !== 'string' || !text.trim()) {
      res.status(400).json({ error: 'Field "text" is required and must be a non-empty string' });
      return;
    }

    const completion = await openai.chat.completions.parse({
      model: aiModel,
      temperature: aiTemperature,
      messages: [
        {
          role: 'system',
          content:
            'You are an email classifier. Classify the email into spam, important, or inquiry, determine urgency, and explain the reason.',
        },
        { role: 'user', content: text },
      ],
      response_format: zodResponseFormat(emailClassificationSchema, 'email_classification'),
    });

    const message = completion.choices[0]?.message;

    if (message?.refusal) {
      res.status(422).json({ error: message.refusal });
      return;
    }

    if (!message?.parsed) {
      res.status(500).json({ error: 'Failed to parse the response' });
      return;
    }

    res.json(message.parsed);
  } catch (error) {
    console.error('Error during classification:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
