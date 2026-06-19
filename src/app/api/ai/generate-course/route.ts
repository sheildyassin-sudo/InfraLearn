import { streamText } from "ai";
import { gemini } from "@/ai/client";
import { registerAgent, getAgent, type AgentRegistryEntry, type AgentDefinition } from "@/ai/agents/agent-registry";
import { appConfig } from "@/core/config/app.config";

const COURSE_GEN_AGENT_DEF: AgentDefinition = {
  id: "course-generator",
  name: "Course Generator",
  capability: "course-generation",
  model: "gemini-2.5-flash-preview-05-20",
  systemPrompt: `You are an elite AI LMS architect. Generate structured course content including:
- course title
- modules
- lessons
- quizzes
- assignments
- learning outcomes

Output should be well-organized, pedagogically sound, and appropriate for the given topic.`,
  tools: [],
};

const courseGenEntry: AgentRegistryEntry = {
  definition: COURSE_GEN_AGENT_DEF,
  execute: async <TInput, TOutput>(input: TInput) => {
    const start = Date.now();
    const result = await streamText({
      model: gemini,
      system: COURSE_GEN_AGENT_DEF.systemPrompt,
      prompt: `Topic:\n${input}`,
    });
    return {
      agentId: COURSE_GEN_AGENT_DEF.id,
      input,
      output: result as unknown as TOutput,
      duration: Date.now() - start,
      timestamp: Date.now(),
    };
  },
};

registerAgent(courseGenEntry);

export async function POST(req: Request) {
  if (!appConfig.features.aiCourseGeneration) {
    return new Response(JSON.stringify({ error: "Feature disabled" }), {
      status: 403,
      headers: { "Content-Type": "application/json" },
    });
  }

  let body: { prompt?: string };
  try {
    body = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: "Invalid JSON" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const { prompt } = body;
  if (!prompt || typeof prompt !== "string" || prompt.trim().length === 0) {
    return new Response(JSON.stringify({ error: "Prompt is required" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  if (prompt.length > 2000) {
    return new Response(JSON.stringify({ error: "Prompt too long (max 2000 chars)" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const agent = getAgent("course-generator");
  if (!agent) {
    return new Response(JSON.stringify({ error: "Agent not available" }), {
      status: 503,
      headers: { "Content-Type": "application/json" },
    });
  }

  const result = streamText({
    model: gemini,
    system: COURSE_GEN_AGENT_DEF.systemPrompt,
    prompt: `Topic:\n${prompt}`,
  });

  return result.toTextStreamResponse();
}