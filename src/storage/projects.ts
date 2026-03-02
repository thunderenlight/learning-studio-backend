// src/storage/projects.ts

import { createClient } from "@supabase/supabase-js";
import { LearningProject, ProjectSummary, Env } from "../types";

function getSupabase(env: Env) {
  return createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);
}

/**
 * Save a complete project to Supabase
 */
export async function saveProject(
  env: Env,
  project: LearningProject
): Promise<void> {
  const supabase = getSupabase(env);

  const { error: projectError } = await supabase
    .from("projects")
    .insert({
      id: project.projectId,
      user_id: project.userId,
      title: project.title,
      description: project.description,
      target_stack: project.targetStack,
      difficulty: project.difficulty,
      status: project.status,
      created_at: project.createdAt,
    });

  if (projectError) throw new Error(`saveProject: ${projectError.message}`);

  const modules = project.modules.map((m, i) => ({
    id: crypto.randomUUID(),
    project_id: project.projectId,
    title: m.title,
    summary: m.summary,
    objectives: m.objectives,
    deliverable: m.deliverable,
    estimated_hours: m.estimated_hours,
    order_index: i,
    status: m.status ?? "not_started",
  }));

  const { error: modulesError } = await supabase
    .from("modules")
    .insert(modules);

  if (modulesError) throw new Error(`saveModules: ${modulesError.message}`);
}

/**
 * Retrieve a project by ID
 */
export async function getProject(
  env: Env,
  projectId: string
): Promise<LearningProject | null> {
  const supabase = getSupabase(env);

  const { data, error } = await supabase
    .from("projects")
    .select("*, modules(*)")
    .eq("id", projectId)
    .single();

  if (error || !data) return null;

  return {
    projectId: data.id,
    userId: data.user_id,
    title: data.title,
    description: data.description,
    targetStack: data.target_stack,
    difficulty: data.difficulty,
    status: data.status,
    createdAt: data.created_at,
    modules: (data.modules ?? [])
      .sort((a: any, b: any) => a.order_index - b.order_index)
      .map((m: any) => ({
        title: m.title,
        summary: m.summary,
        objectives: m.objectives,
        deliverable: m.deliverable,
        estimated_hours: m.estimated_hours,
        status: m.status,
      })),
  };
}

/**
 * List all projects for a user
 */
export async function listUserProjects(
  env: Env,
  userId: string
): Promise<ProjectSummary[]> {
  const supabase = getSupabase(env);

  const { data, error } = await supabase
    .from("projects")
    .select("*, modules(id, status)")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error || !data) return [];

  return data.map((p: any) => ({
    projectId: p.id,
    title: p.title,
    targetStack: p.target_stack,
    difficulty: p.difficulty,
    status: p.status,
    moduleCount: p.modules?.length ?? 0,
    completedModules: p.modules?.filter((m: any) => m.status === "completed").length ?? 0,
    createdAt: p.created_at,
  }));
}
