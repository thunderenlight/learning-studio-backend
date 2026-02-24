// src/agents/plannerMock.ts

import { PlannedModule } from "../types";

export function mockPlannerAgent(): PlannedModule[] {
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
