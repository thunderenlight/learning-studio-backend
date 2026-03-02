// src/types/index.ts

export interface Env {
  PROJECTS_KV: KVNamespace;
  AI: Ai;
  SUPABASE_URL: string;
  SUPABASE_SERVICE_ROLE_KEY: string;
  SUPABASE_ANON_KEY: string;  
  
}

export interface ProjectRequest {
  userId: string;
  title: string;
  description: string;
  targetStack: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
}

export interface PlannedModule {
  moduleId: string;
  order: number;
  title: string;
  summary: string;
  objectives: string[];
  deliverable: string;
  estimated_hours: number;
  status: "not_started" | "in_progress" | "completed";
  gitRepoUrl: string | null;
}

export interface LearningProject {
  projectId: string;
  userId: string;
  title: string;
  description: string;
  targetStack: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  status: "planning" | "in_progress" | "completed";
  createdAt: string;
  modules: PlannedModule[];
}

export interface ProjectSummary {
  projectId: string;
  title: string;
  targetStack: string;
  difficulty: string;
  status: string;
  moduleCount: number;
  completedModules: number;
  createdAt: string;
}

export interface ApiError {
  error: string;
  message: string;
  field?: string;
}

export interface Env {
  PROJECTS_KV: KVNamespace;
}
