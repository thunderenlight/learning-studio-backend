// src/storage/projects.ts

import { LearningProject, ProjectSummary, Env } from "../types";

/**
 * Save a complete project to KV storage
 */
export async function saveProject(
  env: Env,
  project: LearningProject
): Promise<void> {
  const projectKey = `project:${project.projectId}`;
  await env.PROJECTS_KV.put(projectKey, JSON.stringify(project));

  // Update user's project index
  await addProjectToUserIndex(env, project.userId, projectToSummary(project));
}

/**
 * Retrieve a project by ID
 */
export async function getProject(
  env: Env,
  projectId: string
): Promise<LearningProject | null> {
  const projectKey = `project:${projectId}`;
  const data = await env.PROJECTS_KV.get(projectKey);
  
  if (!data) {
    return null;
  }
  
  return JSON.parse(data) as LearningProject;
}

/**
 * List all projects for a user
 */
export async function listUserProjects(
  env: Env,
  userId: string
): Promise<ProjectSummary[]> {
  const indexKey = `user:${userId}:projects`;
  const data = await env.PROJECTS_KV.get(indexKey);
  
  if (!data) {
    return [];
  }
  
  return JSON.parse(data) as ProjectSummary[];
}

/**
 * Add a project summary to a user's index
 */
async function addProjectToUserIndex(
  env: Env,
  userId: string,
  summary: ProjectSummary
): Promise<void> {
  const indexKey = `user:${userId}:projects`;
  const existing = await listUserProjects(env, userId);
  
  // Add new project to beginning of list
  const updated = [summary, ...existing];
  
  await env.PROJECTS_KV.put(indexKey, JSON.stringify(updated));
}

/**
 * Convert a full project to a summary
 */
function projectToSummary(project: LearningProject): ProjectSummary {
  const completedModules = project.modules.filter(
    m => m.status === "completed"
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
