// src/index.ts

import { createClient } from "@supabase/supabase-js";
import { Env, ProjectRequest, LearningProject, ApiError } from "./types";
import { saveProject, getProject, listUserProjects } from "./storage/projects";
import { plannerAgent } from "./agents/planner";
// import { mockPlannerAgent } from "./agents/plannerMock";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const path = url.pathname;
    const method = request.method;

    if (method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    if (path === "/api/health" && method === "GET") {
      return jsonResponse({
        status: "ok",
        service: "learning-studio-backend",
        version: "1.0.0",
        timestamp: new Date().toISOString()
      }, 200);
    }

    if (path === "/api/projects" && method === "POST") {
      return handleCreateProject(request, env);
    }

    if (path === "/api/projects" && method === "GET") {
      return handleListProjects(url, env);
    }

    if (path === "/api/chat" && method === "POST") {
      return handleChat(request, env);
    }

    const projectIdMatch = path.match(/^\/api\/projects\/([^\/]+)$/);
    if (projectIdMatch && method === "GET") {
      return handleGetProject(projectIdMatch[1], env);
    }

    return jsonResponse(
      { error: "not_found", message: "Route not found" } as ApiError,
      404
    );
  }
};

// ── HANDLERS ──────────────────────────────────────────────────

async function handleCreateProject(request: Request, env: Env): Promise<Response> {
  try {
    const body = await request.json() as ProjectRequest;
    const validation = validateProjectRequest(body);

    if (!validation.valid) {
      return jsonResponse(
        { error: "validation_error", message: validation.message!, field: validation.field } as ApiError,
        400
      );
    }

    let modules;
    try {
      modules = await plannerAgent(body, env.AI);
      // modules = mockPlannerAgent();

      if (!Array.isArray(modules) || modules.length === 0) {
        throw new Error("Planner returned no modules");
      }
    } catch (plannerError) {
      console.error("Planner error detail:", String(plannerError));
      return jsonResponse(
        { error: "planner_error", message: String(plannerError) } as ApiError,
        500
      );
    }

    const project: LearningProject = {
      projectId: crypto.randomUUID(),
      userId: body.userId,
      title: body.title,
      description: body.description,
      targetStack: body.targetStack,
      difficulty: body.difficulty,
      status: "planning",
      createdAt: new Date().toISOString(),
      modules
    };

    await saveProject(env, project);
    return jsonResponse(project, 201);

  } catch (error) {
    console.error("Error creating project:", error);
    return jsonResponse(
      { error: "internal_error", message: "Failed to create project. Please try again." } as ApiError,
      500
    );
  }
}

async function handleChat(request: Request, env: Env): Promise<Response> {
  try {
    const body = await request.json() as any;

    const moduleId      = body.moduleId ?? body.module_id;
    const message       = body.message  ?? body.content;
    const moduleContext = body.moduleSummary ?? body.moduleContext ?? body.module_context;

    // Extract userId from Supabase JWT instead of requiring it in the body
    const authHeader = request.headers.get("Authorization") ?? "";
    const token = authHeader.replace("Bearer ", "").trim();
    let userId: string | null = null;

    if (token) {
      try {
        // Decode JWT payload (middle segment) without verifying — Worker trusts Supabase tokens
        const payload = JSON.parse(atob(token.split(".")[1]));
        userId = payload.sub ?? null;
      } catch {
        userId = null;
      }
    }

    // Fallback: accept userId from body if frontend sends it
    userId = userId ?? body.userId ?? body.user_id ?? null;

    if (!moduleId || !userId || !message) {
      return jsonResponse(
        { error: "validation_error", message: `Missing fields — moduleId:${!!moduleId} userId:${!!userId} message:${!!message}` } as ApiError,
        400
      );
    }

    // ... rest of handleChat unchanged



    const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);

    // Save user message
    await supabase.from("chat_messages").insert({
      id: crypto.randomUUID(),
      module_id: moduleId,
      user_id: userId,
      role: "user",
      content: message,
    });

    // Call Workers AI
    const aiResponse = await env.AI.run("@cf/meta/llama-3.1-8b-instruct" as any, {
      messages: [
        {
          role: "system",
          content: `You are a concise coding tutor. Help the learner work through their module step by step.${moduleContext ? ` Module context: ${moduleContext}` : ""}`,
        },
        { role: "user", content: message },
      ],
    });

    const reply = (aiResponse as any).response ?? "Sorry, I could not generate a response.";

    // Save assistant reply
    await supabase.from("chat_messages").insert({
      id: crypto.randomUUID(),
      module_id: moduleId,
      user_id: userId,
      role: "assistant",
      content: reply,
    });

    return jsonResponse({ reply }, 200);

  } catch (error) {
    console.error("Error in chat handler:", error);
    return jsonResponse(
      { error: "internal_error", message: "Chat request failed. Please try again." } as ApiError,
      500
    );
  }
}

async function handleListProjects(url: URL, env: Env): Promise<Response> {
  const userId = url.searchParams.get("userId");

  if (!userId) {
    return jsonResponse(
      { error: "validation_error", message: "userId query parameter is required" } as ApiError,
      400
    );
  }

  try {
    const projects = await listUserProjects(env, userId);
    return jsonResponse({ userId, projects }, 200);
  } catch (error) {
    console.error("Error listing projects:", error);
    return jsonResponse(
      { error: "internal_error", message: "Failed to list projects." } as ApiError,
      500
    );
  }
}

async function handleGetProject(projectId: string, env: Env): Promise<Response> {
  try {
    const project = await getProject(env, projectId);

    if (!project) {
      return jsonResponse(
        { error: "not_found", message: `No project found with id ${projectId}` } as ApiError,
        404
      );
    }

    return jsonResponse(project, 200);
  } catch (error) {
    console.error("Error getting project:", error);
    return jsonResponse(
      { error: "internal_error", message: "Failed to retrieve project." } as ApiError,
      500
    );
  }
}

// ── HELPERS ───────────────────────────────────────────────────

function validateProjectRequest(body: any): { valid: boolean; message?: string; field?: string } {
  if (!body.userId) return { valid: false, message: "userId is required", field: "userId" };
  if (!body.title || body.title.length > 100) return { valid: false, message: "title is required and must be max 100 characters", field: "title" };
  if (!body.description || body.description.length > 500) return { valid: false, message: "description is required and must be max 500 characters", field: "description" };
  if (!body.targetStack) return { valid: false, message: "targetStack is required", field: "targetStack" };

  const validDifficulties = ["Beginner", "Intermediate", "Advanced"];
  if (!body.difficulty || !validDifficulties.includes(body.difficulty)) {
    return { valid: false, message: "difficulty must be one of: Beginner, Intermediate, Advanced", field: "difficulty" };
  }

  return { valid: true };
}

function jsonResponse(data: any, status: number): Response {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: { "Content-Type": "application/json", ...corsHeaders }
  });
}
