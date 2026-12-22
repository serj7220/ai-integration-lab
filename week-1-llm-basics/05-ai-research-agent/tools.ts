import { tool } from 'ai';
import { z } from 'zod';

export const webSearchTool = tool({
  description:
    'Search the web for information on any topic. Use this FIRST to discover URLs and get snippets. Returns a list of results with title, URL, and content.',
  inputSchema: z.object({
    query: z.string().describe('The search query string to look up on the web'),
  }),
  execute: async ({ query }) => {
    console.log('[web_search] query:', query);

    const response = await fetch('https://api.tavily.com/search', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.TAVILY_API_KEY}`,
      },
      body: JSON.stringify({
        query,
        max_results: 5,
        search_depth: 'basic',
      }),
      signal: AbortSignal.timeout(10_000),
    });

    console.log('[web_search] status:', response.status);

    if (!response.ok) {
      const body = await response.text();
      console.log('[web_search] error body:', body.slice(0, 500));
      return { error: `Tavily search failed: ${response.status}` };
    }

    const data = (await response.json()) as {
      results?: Array<{ title?: string; url?: string; content?: string; score?: number }>;
    };

    const results = (data.results ?? []).map((r) => ({
      title: r.title ?? '',
      url: r.url ?? '',
      snippet: r.content ?? '',
      score: r.score ?? 0,
    }));

    console.log('[web_search] results count:', results.length);

    return { results };
  },
});

export const webScrapeTool = tool({
  description:
    'Scrape the full text content of a specific webpage URL. Use this AFTER web_search on article or blog URLs. Never guess URLs.',
  inputSchema: z.object({
    url: z.string().url().describe('The complete URL to scrape. Must start with https://'),
  }),
  execute: async ({ url }) => {
    const response = await fetch(`https://r.jina.ai/${url}`, {
      signal: AbortSignal.timeout(10_000),
    });

    if (!response.ok) {
      return { error: `Scrape request failed: ${response.status}` };
    }

    const text = await response.text();
    return { url, content: text.slice(0, 8000) };
  },
});
