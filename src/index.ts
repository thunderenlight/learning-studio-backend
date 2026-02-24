// src/index.ts

import { Env, ProjectRequest, LearningProject, ApiError } from "./types";
import { mockPlannerAgent } from "./agents/plannerMock";
import { saveProject, getProject, listUserProjects } from "./storage/projects";

// CORS headers for local development
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type"
};

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const path = url.pathname;
    const method = request.method;

    // Handle CORS preflight
    if (method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    // Health check
    if (path === "/api/health" && method === "GET") {
      return jsonResponse({
        status: "ok",
        service: "learning-studio-backend",
        version: "1.0.0",
        timestamp: new Date().toISOString()
      }, 200);
    }

    // POST /api/projects - Create new project
    if (path === "/api/projects" && method === "POST") {
      return handleCreateProject(request, env);
    }

    // GET /api/projects - List user projects
    if (path === "/api/projects" && method === "GET") {
      return handleListProjects(url, env);
    }

    // GET /api/projects/:id - Get single project
    const projectIdMatch = path.match(/^\/api\/projects\/([^\/]+)$/);
    if (projectIdMatch && method === "GET") {
      const projectId = projectIdMatch[1];
      return handleGetProject(projectId, env);
    }

    // 404 for unknown routes
    return jsonResponse(
      { error: "not_found", message: "Route not found" } as ApiError,
      404
    );
  }
};

/**
 * POST /api/projects handler
 */
async function handleCreateProject(
  request: Request,
  env: Env
): Promise<Response> {
  try {
    const body = await request.json() as ProjectRequest;

    // Validate required fields
    const validation = validateProjectRequest(body);
    if (!validation.valid) {
      return jsonResponse(
        {
          error: "validation_error",
          message: validation.message!,
          field: validation.field
        } as ApiError,
        400
      );
    }

    // Generate project ID
    const projectId = `proj_${generateId()}`;

    // Call planner agent (mock for now)
    const modules = mockPlannerAgent();

    // Build project object
    const project: LearningProject = {
      projectId,
      userId: body.userId,
      title: body.title,
      description: body.description,
      targetStack: body.targetStack,
      difficulty: body.difficulty,
      status: "planning",
      createdAt: new Date().toISOString(),
      modules
    };

    // Save to KV
    await saveProject(env, project);

    // Return project
    return jsonResponse(project, 201);
  } catch (error) {
    console.error("Error creating project:", error);
    return jsonResponse(
      {
        error: "internal_error",
        message: "Failed to create project. Please try again."
      } as ApiError,
      500
    );
  }
}

/**
 * GET /api/projects handler
 */
async function handleListProjects(
  url: URL,
  env: Env
): Promise<Response> {
  const userId = url.searchParams.get("userId");

  if (!userId) {
    return jsonResponse(
      {
        error: "validation_error",
        message: "userId query parameter is required"
      } as ApiError,
      400
    );
  }

  try {
    const projects = await listUserProjects(env, userId);

    return jsonResponse({
      userId,
      projects
    }, 200);
  } catch (error) {
    console.error("Error listing projects:", error);
    return jsonResponse(
      {
        error: "internal_error",
        message: "Failed to list projects."
      } as ApiError,
      500
    );
  }
}

/**
 * GET /api/projects/:id handler
 */
async function handleGetProject(
  projectId: string,
  env: Env
): Promise<Response> {
  try {
    const project = await getProject(env, projectId);

    if (!project) {
      return jsonResponse(
        {
          error: "not_found",
          message: `No project found with id ${projectId}`
        } as ApiError,
        404
      );
    }

    return jsonResponse(project, 200);
  } catch (error) {
    console.error("Error getting project:", error);
    return jsonResponse(
      {
        error: "internal_error",
        message: "Failed to retrieve project."
      } as ApiError,
      500
    );
  }
}

/**
 * Validate project request body
 */
function validateProjectRequest(body: any): {
  valid: boolean;
  message?: string;
  field?: string;
} {
  if (!body.userId) {
    return {
      valid: false,
      message: "userId is required",
      field: "userId"
    };
  }

  if (!body.title || body.title.length > 100) {
    return {
      valid: false,
      message: "title is required and must be max 100 characters",
      field: "title"
    };
  }

  if (!body.description || body.description.length > 500) {
    return {
      valid: false,
      message: "description is required and must be max 500 characters",
      field: "description"
    };
  }

  if (!body.targetStack) {
    return {
      valid: false,
      message: "targetStack is required",
      field: "targetStack"
    };
  }

  const validDifficulties = ["Beginner", "Intermediate", "Advanced"];
  if (!body.difficulty || !validDifficulties.includes(body.difficulty)) {
    return {
      valid: false,
      message: "difficulty must be one of: Beginner, Intermediate, Advanced",
      field: "difficulty"
    };
  }

  return { valid: true };
}

/**
 * Generate a random ID
 */
function generateId(): string {
  return Math.random().toString(36).substring(2, 15);
}

/**
 * Helper to create JSON responses with CORS headers
 */
function jsonResponse(data: any, status: number): Response {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: {
      "Content-Type": "application/json",
      ...corsHeaders
    }
  });
}
