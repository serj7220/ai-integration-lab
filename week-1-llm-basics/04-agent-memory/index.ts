import { generateText } from 'ai';
import { openai } from '@ai-sdk/openai';
import type { ModelMessage } from 'ai';

import { loadEnv } from '../../lib/env';

import { getHistory, saveMessages } from './memory';

loadEnv();

const SYSTEM_PROMPT = `You are a helpful AI assistant with memory of the conversation.
Use previous messages to answer follow-up questions consistently.
`.trim();

const SESSION_ID = 'demo-session-1';

async function chat(userInput: string): Promise<string> {
  const history = getHistory(SESSION_ID, 10);

  const userMessage: ModelMessage = { role: 'user', content: userInput };

  const result = await generateText({
    model: 'openai/gpt-4o-mini', // или 'openai/gpt-4o-mini', если используешь AI Gateway
    instructions: SYSTEM_PROMPT,
    temperature: 0.3,
    messages: [...history, userMessage],
  });

  // Сохраняем сообщение пользователя + все сообщения, сгенерированные моделью
  // (включая промежуточные шаги и вызовы инструментов, если они появятся)
  const assistantMessages = result.steps.flatMap(
    (step) => step.response.messages as ModelMessage[],
  );

  saveMessages(SESSION_ID, [userMessage, ...assistantMessages]);

  return result.text;
}

async function main() {
  const first = await chat('Hi! My name is Alex, and I am researching vector databases.');
  console.log('Assistant 1:', first);

  const second = await chat('What is my name and what topic am I researching?');
  console.log('Assistant 2:', second);
}

main().catch(console.error);
