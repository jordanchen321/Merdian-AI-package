import { convertToModelMessages, stepCountIs, streamText, type UIMessage } from "ai";
import { openai } from "@ai-sdk/openai";
import { existsSync, readFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import { meridianReturnTools } from "../ACTION/return_tools";
import { meridianVoidTools } from "../ACTION/void_tools";

const meridianTools = { ...meridianVoidTools, ...meridianReturnTools };
import { trimMeridianMessagesForModel } from "../lib/ai/meridianContextTrim";
import { buildMeridianToolsSystemSection } from "../lib/ai/meridianToolsPrompt";
import { ensureOpenAIKey, hasOpenAiKey } from "../lib/openaiKeyEnv";

function loadSystemPrompt(): string {
  const here = dirname(fileURLToPath(import.meta.url));
  const candidates = [
    join(here, "../ACTION/system-prompt.txt"),
    join(process.cwd(), "MeridianChatPanel/ACTION/system-prompt.txt"),
    join(process.cwd(), "node_modules/meridian-ai/MeridianChatPanel/ACTION/system-prompt.txt"),
  ];
  for (const promptPath of candidates) {
    if (existsSync(promptPath)) return readFileSync(promptPath, "utf-8");
  }
  throw new Error("Meridian system prompt not found (MeridianChatPanel/ACTION/system-prompt.txt)");
}

function buildSystemPrompt(): string {
  const base = loadSystemPrompt().trim();
  const toolsSection = buildMeridianToolsSystemSection(meridianTools);
  return `${base}${toolsSection}`;
}

export async function GET() {
  return Response.json({ meridianReady: hasOpenAiKey() });
}

export async function POST(req: Request) {
  const startTime = Date.now();
  ensureOpenAIKey();

  if (!process.env.OPENAI_API_KEY?.trim()) {
    return new Response(
      JSON.stringify({
        error:
          "OPENAI_API_KEY is not set. Add it to .env.local in your Next.js app root.",
      }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }

  try {
    const body = (await req.json()) as { messages?: UIMessage[] };
    const uiMessages = trimMeridianMessagesForModel(
      Array.isArray(body.messages) ? body.messages : []
    );
    const modelMessages = await convertToModelMessages(uiMessages);

    const result = streamText({
      model: openai("gpt-4o-mini"),
      system: buildSystemPrompt(),
      messages: modelMessages,
      tools: meridianTools,
      stopWhen: stepCountIs(8),
      temperature: 0.35,
    });

    return result.toUIMessageStreamResponse({
      messageMetadata: ({ part }) => {
        if (part.type === "finish") {
          return { latency_ms: Date.now() - startTime };
        }
        return undefined;
      },
    });
  } catch (error) {
    console.error("Error in meridian-stream route:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Internal server error" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
