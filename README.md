# AI Integration Lab

A personal lab for building and testing AI integration patterns, LLM agents, and production-ready workflows.

## Purpose

This repository tracks my hands-on practice with:

- Connecting LLMs (OpenAI, Claude, Gemini) via APIs.
- Building AI agents with tool calling and memory.
- Implementing RAG (Retrieval-Augmented Generation) with vector databases.
- Securing AI workflows (webhooks, HMAC, rate limiting).
- Multi-agent orchestration and human-in-the-loop patterns.

## Roadmap & Progress

### Week 1: LLM Basics & Agents

- [x] Structured output (Zod + OpenAI API)
- [x] Express email classifier route (spam/important/inquiry)
- [x] Tool calling (Vercel AI SDK)
- [ ] Agent memory (conversation history)
- [ ] AI Email Intelligence (n8n project converted to Node.js)

### Week 2: Webhooks, APIs & Security

- [ ] Express webhook receiver with error handling
- [ ] HMAC signature verification (webhook security)
- [ ] Rate limiting (express-rate-limit)
- [ ] JWT-protected endpoint

### Week 3: RAG & Vector Databases

- [ ] Docker setup with PostgreSQL + pgvector
- [ ] Embeddings and document chunking
- [ ] Vector search (retrieval logic)
- [ ] End-to-end RAG pipeline

### Week 4: Multi-Agent & Production

- [ ] Multi-agent orchestration
- [ ] Human-in-the-Loop (HITL) approval flow
- [ ] Docker deployment & logging
- [ ] Final capstone project (separate repository)

## Tech Stack

- **Languages:** TypeScript, Node.js, JavaScript
- **AI/LLM:** OpenAI API, Anthropic API, LangChain.js, Vercel AI SDK
- **Data:** PostgreSQL, pgvector, Supabase
- **Infrastructure:** Docker, Express.js
- **Tools:** n8n, MCP (Model Context Protocol)
