# Multi-Agent Research & Report System

A production-style multi-agent AI system built with the **OpenAI Agents SDK** that researches real-world topics and produces structured reports.

## Architecture

```
User Query
    ↓
Manager Agent (Orchestrator)
    ↓ handoff
Research Agent ──► Tavily Search (3–5 queries)
    ↓ handoff
Writer Agent
    ↓
Final Structured Report
```

### Agent Responsibilities

| Agent | Role | Tools | Can Respond to User |
|-------|------|-------|-------------------|
| **Manager Agent** | Orchestrates the workflow, breaks query into subtasks, delegates | None | No |
| **Research Agent** | Web research, returns structured findings + sources | Tavily Search only | No |
| **Writer Agent** | Synthesizes research into final report | None | Yes |

---

## Setup

### 1. Clone / Navigate to Project

```bash
cd agent
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure API Keys

Copy the example env file and fill in your keys:

```bash
cp .env.example .env
```

Edit `.env`:

```env
OPENAI_API_KEY=sk-...          # https://platform.openai.com/api-keys
TAVILY_API_KEY=tvly-...        # https://app.tavily.com
OPENAI_MODEL=gpt-4o-mini       # optional, defaults to gpt-4o-mini
```

**Get your API keys:**
- OpenAI: [platform.openai.com/api-keys](https://platform.openai.com/api-keys)
- Tavily: [app.tavily.com](https://app.tavily.com) — 1,000 free searches/month, no credit card needed

---

## How to Run

### Default query (Stripe vs Razorpay):

```bash
npm start
```

### Custom query via CLI argument:

```bash
node src/index.js "Compare AWS vs GCP for a machine learning startup"
node src/index.js "What are the best payment gateways for e-commerce in India"
node src/index.js "Pros and cons of Next.js vs Remix for a B2B SaaS"
```

---

## Project Structure

```
agent/
├── src/
│   ├── index.js                  # Entry point — validates env, runs the pipeline
│   ├── agents/
│   │   ├── managerAgent.js       # Orchestrator — breaks tasks, delegates
│   │   ├── researchAgent.js      # Research — Tavily search, returns findings
│   │   └── writerAgent.js        # Writer — synthesizes final report
│   └── tools/
│       └── tavilySearch.js       # Tavily search tool (Research Agent only)
├── .env.example                  # API key template
├── package.json
└── README.md
```

---

## Output Format

Every report includes:

```
# [Report Title]

## Overview
## Key Differences
## Pros & Cons
## Analysis
## Recommendation
## Sources
```

---

## Example Queries & Outputs

### Query: "Compare Stripe vs Razorpay for a SaaS in Pakistan"

**Output includes:**
- Overview of both payment gateways
- Feature comparison table (currencies, fees, APIs)
- Pakistan-specific availability analysis
- Pros & cons for each
- Recommendation based on SaaS context
- Source links from research

---

### Query: "Compare Next.js vs Remix for a B2B SaaS product"

**Output includes:**
- Framework overview and positioning
- Performance, DX, and ecosystem comparison
- Pros & cons
- Recommendation for B2B use cases
- Sources

---

## Architecture Decisions

### Why agents-as-handoffs (not tools)?
The Manager delegates by handing off control — the Research Agent owns its turn completely, runs multiple Tavily searches, then hands off to the Writer. This mirrors real-world delegation: one specialist at a time, not a manager calling tools in parallel.

### Tavily usage rules enforced in code:
- Only `researchAgent` has `tavilySearchTool` in its `tools` array
- `writerAgent` has `tools: []` — enforced at the SDK level
- `managerAgent` has no tools — enforced at the SDK level
- Max 5 searches per run via `searchCount` counter in `tavilySearch.js`
- Raw Tavily output is never forwarded to the user — only structured summaries

---

## Tech Stack

| Technology | Version | Purpose |
|-----------|---------|---------|
| `@openai/agents` | ^0.17.0 | Multi-agent orchestration |
| `@tavily/core` | ^0.7.8 | Real-time web search |
| `zod` | ^4.0.0 | Tool parameter schemas |
| `dotenv` | ^16.4.5 | Environment variable loading |
