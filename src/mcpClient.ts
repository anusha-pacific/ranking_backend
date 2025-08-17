// agent/src/mcpClient.ts
import path from "path";
import { fileURLToPath } from "url";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

let singletonPromise: Promise<{ mcp: Client }> | null = null;

export async function ensureMcp(): Promise<{ mcp: Client }> {
  if (singletonPromise) return singletonPromise;

  singletonPromise = (async () => {
    const __filename = fileURLToPath(import.meta.url);
    const __dirname = path.dirname(__filename);
    const safetyDir = path.resolve(__dirname, "..", "..", "mcp-servers", "safety");

    const command = process.platform === "win32" ? "npm.cmd" : "npm";

    // sanitize env -> Record<string,string>
    const env: Record<string, string> = {};
    for (const [k, v] of Object.entries(process.env)) if (typeof v === "string") env[k] = v;

    console.log("[MCP] Spawning safety server via", command, "--prefix", safetyDir, "run mcp");

    const transport = new StdioClientTransport({
      command,
      args: ["--prefix", safetyDir, "run", "mcp"],
      env,
    });

    const mcp = new Client({ name: "agent-client", version: "1.0.0" });
    await mcp.connect(transport);

    console.log("[MCP] Connected");
    return { mcp };
  })();

  return singletonPromise;
}
