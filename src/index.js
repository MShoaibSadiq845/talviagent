import "dotenv/config";

import readline from "readline";
import { run, setTracingDisabled } from "@openai/agents";
import { managerAgent } from "./agents/managerAgent.js";
import { resetSearchCount } from "./tools/tavilySearch.js";

// Disable tracing — not using an OpenAI platform key
setTracingDisabled(true);

// ─── Validate required environment variables ───────────────────────────────
function validateEnv() {
  const missing = [];
  if (!process.env.GEMINI_API_KEY) missing.push("GEMINI_API_KEY");
  if (!process.env.TAVILY_API_KEY) missing.push("TAVILY_API_KEY");

  if (missing.length > 0) {
    console.error("\n❌ Missing required environment variables:");
    missing.forEach((key) => console.error(`   - ${key}`));
    console.error("\nCheck your .env file.\n");
    process.exit(1);
  }
}

// ─── Pretty-print the final report ────────────────────────────────────────
function printReport(query, result) {
  console.log("\n" + "═".repeat(70));
  console.log("  RESEARCH REPORT");
  console.log("═".repeat(70));
  console.log(`\n📋 Query: ${query}\n`);
  console.log("─".repeat(70));
  console.log(result);
  console.log("\n" + "═".repeat(70));
}

// ─── Main research runner ──────────────────────────────────────────────────
async function runResearch(userQuery) {
  console.log("\n🚀 Starting Multi-Agent Research System...");
  console.log(`📝 Query: "${userQuery}"\n`);
  console.log("─".repeat(70));

  resetSearchCount();

  console.log("🧠 Manager Agent analyzing query and delegating tasks...");

  const result = await run(managerAgent, userQuery);

  printReport(userQuery, result.finalOutput);
  return result.finalOutput;
}

// ─── Entry point with Continuous Loop ─────────────────────────────────────
async function main() {
  validateEnv();

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  const askQuestion = () => {
    rl.question("\n💬 Aap kis topic par research karwana chahte hain? (Exit ke liye 'exit' ya 'quit' likhein): ", async (userQuery) => {
      const trimmedQuery = userQuery.trim();

      // Agar user exit karna chahe
      if (trimmedQuery.toLowerCase() === "exit" || trimmedQuery.toLowerCase() === "quit") {
        console.log("\n👋 Allah Hafiz! Program band ho raha hai.");
        rl.close();
        process.exit(0);
      }

      if (!trimmedQuery) {
        console.log("❌ Sawal khali nahi ho sakta! Dobara koshish karein.");
        askQuestion();
        return;
      }

      try {
        await runResearch(trimmedQuery);
      } catch (err) {
        console.error("\n❌ Error during research run:");
        console.error(err.message || err);
        if (err.status === 401 || err.status === 403) {
          console.error("\n💡 Check your GEMINI_API_KEY in the .env file.");
        }
      }

      // Pehli research khatam hone ke baad dubara sawal poochega
      askQuestion();
    });
  };

  askQuestion();
}

main();