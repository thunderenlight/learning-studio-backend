var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// .wrangler/tmp/bundle-7jMm99/checked-fetch.js
var urls = /* @__PURE__ */ new Set();
function checkURL(request, init) {
  const url = request instanceof URL ? request : new URL(
    (typeof request === "string" ? new Request(request, init) : request).url
  );
  if (url.port && url.port !== "443" && url.protocol === "https:") {
    if (!urls.has(url.toString())) {
      urls.add(url.toString());
      console.warn(
        `WARNING: known issue with \`fetch()\` requests to custom HTTPS ports in published Workers:
 - ${url.toString()} - the custom port will be ignored when the Worker is published using the \`wrangler deploy\` command.
`
      );
    }
  }
}
__name(checkURL, "checkURL");
globalThis.fetch = new Proxy(globalThis.fetch, {
  apply(target, thisArg, argArray) {
    const [request, init] = argArray;
    checkURL(request, init);
    return Reflect.apply(target, thisArg, argArray);
  }
});

// src/agents/plannerMock.ts
function mockPlannerAgent() {
  return [
    {
      moduleId: "mod_001",
      order: 1,
      title: "Set Up Your Node + TypeScript Project",
      summary: "Get your development environment ready and create the project scaffold that all future modules will build on.",
      objectives: [
        "Initialise a Node project with TypeScript",
        "Understand the role of tsconfig.json",
        "Run your first TypeScript file with ts-node",
        "Set up ESLint for code quality"
      ],
      deliverable: "A running Node + TypeScript project that prints Hello World to the terminal without errors.",
      estimated_hours: 1,
      status: "not_started",
      gitRepoUrl: null
    },
    {
      moduleId: "mod_002",
      order: 2,
      title: "Design and Connect to Your Database",
      summary: "Create a Postgres database schema for bouquets and connect to it from your Node application using a simple query library.",
      objectives: [
        "Understand relational database basics",
        "Create a bouquets table with SQL",
        "Connect Node to Postgres using pg or postgres.js",
        "Run a test query from your application"
      ],
      deliverable: "A Node script that connects to Postgres, creates the bouquets table if it does not exist, and inserts one test row.",
      estimated_hours: 2,
      status: "not_started",
      gitRepoUrl: null
    },
    {
      moduleId: "mod_003",
      order: 3,
      title: "Build Your First CRUD Endpoints",
      summary: "Add HTTP routes to your Node application so other programs can create, read, update, and delete bouquets over the web.",
      objectives: [
        "Understand HTTP verbs: GET, POST, PUT, DELETE",
        "Add Express or Hono as your HTTP framework",
        "Implement GET /bouquets and POST /bouquets",
        "Implement PUT /bouquets/:id and DELETE /bouquets/:id",
        "Test all routes with curl or Postman"
      ],
      deliverable: "A running API server with four working CRUD endpoints for bouquets, each connected to your Postgres database.",
      estimated_hours: 3,
      status: "not_started",
      gitRepoUrl: null
    },
    {
      moduleId: "mod_004",
      order: 4,
      title: "Add Error Handling and Validation",
      summary: "Make your API reliable by checking incoming data and returning helpful error messages when something goes wrong.",
      objectives: [
        "Understand why validation matters",
        "Validate request bodies with zod or a similar library",
        "Return correct HTTP status codes (400, 404, 500)",
        "Write tests for at least two error cases"
      ],
      deliverable: "Updated API endpoints that reject bad input with clear error messages and pass a basic test suite.",
      estimated_hours: 2,
      status: "not_started",
      gitRepoUrl: null
    },
    {
      moduleId: "mod_005",
      order: 5,
      title: "Build a Simple React Dashboard",
      summary: "Create a small web page that connects to your API and lets a user view and add bouquets through a browser.",
      objectives: [
        "Set up a React + TypeScript project with Vite",
        "Fetch and display bouquets from your API",
        "Build a simple form to add a new bouquet",
        "Handle loading and error states"
      ],
      deliverable: "A React app running on localhost that reads from and writes to your bouquet API.",
      estimated_hours: 3,
      status: "not_started",
      gitRepoUrl: null
    }
  ];
}
__name(mockPlannerAgent, "mockPlannerAgent");

// src/storage/projects.ts
async function saveProject(env, project) {
  const projectKey = `project:${project.projectId}`;
  await env.PROJECTS_KV.put(projectKey, JSON.stringify(project));
  await addProjectToUserIndex(env, project.userId, projectToSummary(project));
}
__name(saveProject, "saveProject");
async function getProject(env, projectId) {
  const projectKey = `project:${projectId}`;
  const data = await env.PROJECTS_KV.get(projectKey);
  if (!data) {
    return null;
  }
  return JSON.parse(data);
}
__name(getProject, "getProject");
async function listUserProjects(env, userId) {
  const indexKey = `user:${userId}:projects`;
  const data = await env.PROJECTS_KV.get(indexKey);
  if (!data) {
    return [];
  }
  return JSON.parse(data);
}
__name(listUserProjects, "listUserProjects");
async function addProjectToUserIndex(env, userId, summary) {
  const indexKey = `user:${userId}:projects`;
  const existing = await listUserProjects(env, userId);
  const updated = [summary, ...existing];
  await env.PROJECTS_KV.put(indexKey, JSON.stringify(updated));
}
__name(addProjectToUserIndex, "addProjectToUserIndex");
function projectToSummary(project) {
  const completedModules = project.modules.filter(
    (m) => m.status === "completed"
  ).length;
  return {
    projectId: project.projectId,
    title: project.title,
    targetStack: project.targetStack,
    difficulty: project.difficulty,
    status: project.status,
    moduleCount: project.modules.length,
    completedModules,
    createdAt: project.createdAt
  };
}
__name(projectToSummary, "projectToSummary");

// src/index.ts
var corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type"
};
var src_default = {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;
    const method = request.method;
    if (method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }
    if (path === "/api/health" && method === "GET") {
      return jsonResponse({
        status: "ok",
        service: "learning-studio-backend",
        version: "1.0.0",
        timestamp: (/* @__PURE__ */ new Date()).toISOString()
      }, 200);
    }
    if (path === "/api/projects" && method === "POST") {
      return handleCreateProject(request, env);
    }
    if (path === "/api/projects" && method === "GET") {
      return handleListProjects(url, env);
    }
    const projectIdMatch = path.match(/^\/api\/projects\/([^\/]+)$/);
    if (projectIdMatch && method === "GET") {
      const projectId = projectIdMatch[1];
      return handleGetProject(projectId, env);
    }
    return jsonResponse(
      { error: "not_found", message: "Route not found" },
      404
    );
  }
};
async function handleCreateProject(request, env) {
  try {
    const body = await request.json();
    const validation = validateProjectRequest(body);
    if (!validation.valid) {
      return jsonResponse(
        {
          error: "validation_error",
          message: validation.message,
          field: validation.field
        },
        400
      );
    }
    const projectId = `proj_${generateId()}`;
    const modules = mockPlannerAgent();
    const project = {
      projectId,
      userId: body.userId,
      title: body.title,
      description: body.description,
      targetStack: body.targetStack,
      difficulty: body.difficulty,
      status: "planning",
      createdAt: (/* @__PURE__ */ new Date()).toISOString(),
      modules
    };
    await saveProject(env, project);
    return jsonResponse(project, 201);
  } catch (error) {
    console.error("Error creating project:", error);
    return jsonResponse(
      {
        error: "internal_error",
        message: "Failed to create project. Please try again."
      },
      500
    );
  }
}
__name(handleCreateProject, "handleCreateProject");
async function handleListProjects(url, env) {
  const userId = url.searchParams.get("userId");
  if (!userId) {
    return jsonResponse(
      {
        error: "validation_error",
        message: "userId query parameter is required"
      },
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
      },
      500
    );
  }
}
__name(handleListProjects, "handleListProjects");
async function handleGetProject(projectId, env) {
  try {
    const project = await getProject(env, projectId);
    if (!project) {
      return jsonResponse(
        {
          error: "not_found",
          message: `No project found with id ${projectId}`
        },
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
      },
      500
    );
  }
}
__name(handleGetProject, "handleGetProject");
function validateProjectRequest(body) {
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
__name(validateProjectRequest, "validateProjectRequest");
function generateId() {
  return Math.random().toString(36).substring(2, 15);
}
__name(generateId, "generateId");
function jsonResponse(data, status) {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: {
      "Content-Type": "application/json",
      ...corsHeaders
    }
  });
}
__name(jsonResponse, "jsonResponse");

// node_modules/wrangler/templates/middleware/middleware-ensure-req-body-drained.ts
var drainBody = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } finally {
    try {
      if (request.body !== null && !request.bodyUsed) {
        const reader = request.body.getReader();
        while (!(await reader.read()).done) {
        }
      }
    } catch (e) {
      console.error("Failed to drain the unused request body.", e);
    }
  }
}, "drainBody");
var middleware_ensure_req_body_drained_default = drainBody;

// node_modules/wrangler/templates/middleware/middleware-miniflare3-json-error.ts
function reduceError(e) {
  return {
    name: e?.name,
    message: e?.message ?? String(e),
    stack: e?.stack,
    cause: e?.cause === void 0 ? void 0 : reduceError(e.cause)
  };
}
__name(reduceError, "reduceError");
var jsonError = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } catch (e) {
    const error = reduceError(e);
    return Response.json(error, {
      status: 500,
      headers: { "MF-Experimental-Error-Stack": "true" }
    });
  }
}, "jsonError");
var middleware_miniflare3_json_error_default = jsonError;

// .wrangler/tmp/bundle-7jMm99/middleware-insertion-facade.js
var __INTERNAL_WRANGLER_MIDDLEWARE__ = [
  middleware_ensure_req_body_drained_default,
  middleware_miniflare3_json_error_default
];
var middleware_insertion_facade_default = src_default;

// node_modules/wrangler/templates/middleware/common.ts
var __facade_middleware__ = [];
function __facade_register__(...args) {
  __facade_middleware__.push(...args.flat());
}
__name(__facade_register__, "__facade_register__");
function __facade_invokeChain__(request, env, ctx, dispatch, middlewareChain) {
  const [head, ...tail] = middlewareChain;
  const middlewareCtx = {
    dispatch,
    next(newRequest, newEnv) {
      return __facade_invokeChain__(newRequest, newEnv, ctx, dispatch, tail);
    }
  };
  return head(request, env, ctx, middlewareCtx);
}
__name(__facade_invokeChain__, "__facade_invokeChain__");
function __facade_invoke__(request, env, ctx, dispatch, finalMiddleware) {
  return __facade_invokeChain__(request, env, ctx, dispatch, [
    ...__facade_middleware__,
    finalMiddleware
  ]);
}
__name(__facade_invoke__, "__facade_invoke__");

// .wrangler/tmp/bundle-7jMm99/middleware-loader.entry.ts
var __Facade_ScheduledController__ = class ___Facade_ScheduledController__ {
  constructor(scheduledTime, cron, noRetry) {
    this.scheduledTime = scheduledTime;
    this.cron = cron;
    this.#noRetry = noRetry;
  }
  static {
    __name(this, "__Facade_ScheduledController__");
  }
  #noRetry;
  noRetry() {
    if (!(this instanceof ___Facade_ScheduledController__)) {
      throw new TypeError("Illegal invocation");
    }
    this.#noRetry();
  }
};
function wrapExportedHandler(worker) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return worker;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  const fetchDispatcher = /* @__PURE__ */ __name(function(request, env, ctx) {
    if (worker.fetch === void 0) {
      throw new Error("Handler does not export a fetch() function.");
    }
    return worker.fetch(request, env, ctx);
  }, "fetchDispatcher");
  return {
    ...worker,
    fetch(request, env, ctx) {
      const dispatcher = /* @__PURE__ */ __name(function(type, init) {
        if (type === "scheduled" && worker.scheduled !== void 0) {
          const controller = new __Facade_ScheduledController__(
            Date.now(),
            init.cron ?? "",
            () => {
            }
          );
          return worker.scheduled(controller, env, ctx);
        }
      }, "dispatcher");
      return __facade_invoke__(request, env, ctx, dispatcher, fetchDispatcher);
    }
  };
}
__name(wrapExportedHandler, "wrapExportedHandler");
function wrapWorkerEntrypoint(klass) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return klass;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  return class extends klass {
    #fetchDispatcher = /* @__PURE__ */ __name((request, env, ctx) => {
      this.env = env;
      this.ctx = ctx;
      if (super.fetch === void 0) {
        throw new Error("Entrypoint class does not define a fetch() function.");
      }
      return super.fetch(request);
    }, "#fetchDispatcher");
    #dispatcher = /* @__PURE__ */ __name((type, init) => {
      if (type === "scheduled" && super.scheduled !== void 0) {
        const controller = new __Facade_ScheduledController__(
          Date.now(),
          init.cron ?? "",
          () => {
          }
        );
        return super.scheduled(controller);
      }
    }, "#dispatcher");
    fetch(request) {
      return __facade_invoke__(
        request,
        this.env,
        this.ctx,
        this.#dispatcher,
        this.#fetchDispatcher
      );
    }
  };
}
__name(wrapWorkerEntrypoint, "wrapWorkerEntrypoint");
var WRAPPED_ENTRY;
if (typeof middleware_insertion_facade_default === "object") {
  WRAPPED_ENTRY = wrapExportedHandler(middleware_insertion_facade_default);
} else if (typeof middleware_insertion_facade_default === "function") {
  WRAPPED_ENTRY = wrapWorkerEntrypoint(middleware_insertion_facade_default);
}
var middleware_loader_entry_default = WRAPPED_ENTRY;
export {
  __INTERNAL_WRANGLER_MIDDLEWARE__,
  middleware_loader_entry_default as default
};
//# sourceMappingURL=index.js.map
