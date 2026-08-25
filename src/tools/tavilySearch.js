import { tavily } from "@tavily/core";
import { tool } from "@openai/agents";
import { z } from "zod";

// Track search count to enforce the 3–5 searches per run limit
let searchCount = 0;
const MAX_SEARCHES = 5;

/**
 * Reset search counter at the start of each run.
 */
export function resetSearchCount() {
  searchCount = 0;
}

/**
 * Tavily search tool — only available to the Research Agent.
 * Returns structured findings + source URLs.
 * Raw Tavily output is never forwarded to the user.
 */
export const tavilySearchTool = tool({
  name: "tavily_search",
  description:
    "Search the web for factual, up-to-date information on a topic. " +
    "Returns key findings and source URLs. " +
    "Use specific, focused queries for best results. " +
    "Maximum 5 searches allowed per run.",
  parameters: z.object({
    query: z.string().describe("The specific search query to look up on the web."),
    searchDepth: z
      .enum(["basic", "advanced"])
      .default("basic")
      .describe("Search depth: 'basic' is faster, 'advanced' is more thorough."),
  }),
  async execute({ query, searchDepth }) {
    if (searchCount >= MAX_SEARCHES) {
      return JSON.stringify({
        error: `Search limit reached. Maximum ${MAX_SEARCHES} searches allowed per run.`,
        searchesUsed: searchCount,
      });
    }

    searchCount++;
    console.log(`\n[Tavily Search #${searchCount}/${MAX_SEARCHES}] Query: "${query}"`);

    try {
      const client = tavily({ apiKey: process.env.TAVILY_API_KEY });

      const response = await client.search(query, {
        searchDepth: searchDepth || "basic",
        maxResults: 5,
        includeAnswer: true,
      });

      const findings = {
        query,
        answer: response.answer || null,
        keyFindings: (response.results || []).map((r) => ({
          title: r.title,
          summary: r.content
            ? r.content.slice(0, 400) + (r.content.length > 400 ? "..." : "")
            : "",
          url: r.url,
          publishedDate: r.published_date || null,
        })),
        sources: (response.results || []).map((r) => r.url).filter(Boolean),
        searchesRemaining: MAX_SEARCHES - searchCount,
      };

      console.log(
        `[Tavily] Found ${findings.keyFindings.length} results. Searches remaining: ${findings.searchesRemaining}`
      );

      return JSON.stringify(findings);
    } catch (err) {
      console.error(`[Tavily Error] ${err.message}`);
      return JSON.stringify({
        error: `Search failed: ${err.message}`,
        query,
        keyFindings: [],
        sources: [],
      });
    }
  },
});
