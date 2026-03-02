// src/agents/planner.ts

import { ProjectRequest, PlannedModule } from "../types";

const SYSTEM_PROMPT = `
You are a curriculum designer and software engineering mentor
for an AI Engineering Learning Studio.

Your job is to take a learner's project request and design a
short, structured learning plan made up of 3 to 6 focused modules.

Each module must be:
- Small enough to complete in 1–3 hours
- A real, concrete coding task (not just reading)
- Progressively more complex than the previous one
- Directly relevant to the learner's stated goal and target stack

Rules:
- Always start with a setup or scaffolding module
- Always end with an integration or testing module
- Never include more than 6 modules
- Every module MUST have at least 4 objectives — never fewer than 4
- The summary must be 3 full sentences: what the learner does, why it matters, and what they will know after
- The deliverable must be 2 sentences: the first describes the working code, the second describes how to verify it works
- Always respond with valid JSON only
- Do not include any explanation outside the JSON
- Your entire response must be parseable by JSON.parse(). No markdown code blocks.

Output format: a JSON array of module objects with exactly these fields:
moduleId, order, title, summary, objectives,
deliverable, estimated_hours, status, gitRepoUrl
`.trim();

function buildUserMessage(req: ProjectRequest): string {
  return `
Design a learning plan for the following project:

Title: ${req.title}
Description: ${req.description}
Target stack: ${req.targetStack}
Difficulty: ${req.difficulty}

Return only the JSON array of modules.
//No explanation. No markdown. No code fences. Just raw JSON.
  `.trim();
}

export async function plannerAgent(
  request: ProjectRequest,
  ai: Ai
): Promise<PlannedModule[]> {

  const response = await (ai as any).run(
    "@cf/meta/llama-3.1-8b-instruct-fp8-fast",
    {
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: buildUserMessage(request) }
      ],
      max_tokens: 2048
    }
  );

  let raw =
    typeof response === "string"
      ? response
      : (response as { response: string }).response;

  // Strip markdown fences if model wrapped output
  raw = raw.trim();
  if (raw.startsWith("```")) {
    raw = raw.replace(/^```(?:json)?\n?/, "").replace(/\n?```$/, "").trim();
  }

  // Recover from truncation — trim to last complete object
  if (!raw.endsWith("]")) {
    const lastBrace = raw.lastIndexOf("},");
    if (lastBrace !== -1) {
      raw = raw.substring(0, lastBrace + 1) + "\n]";
    }
  }

  let modules: PlannedModule[];
  try {
    modules = JSON.parse(raw);
  } catch (e) {
    throw new Error(`Planner returned invalid JSON: ${raw}`);
  }

  if (!Array.isArray(modules)) {
    throw new Error("Planner did not return an array");
  }

  // Sanitize — override fields the model consistently gets wrong
  modules = modules.map((mod, index) => ({
    ...mod,
    moduleId: `mod_${String(index + 1).padStart(3, "0")}`,
    order: index + 1,
    status: "not_started" as const,
    gitRepoUrl: null,
    estimated_hours: Math.min(3, Math.max(1, mod.estimated_hours ?? 2))
  }));

  return modules;
}
