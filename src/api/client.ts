// src/api/client.ts
import {
  ProjectRequest,
  LearningProject,
  ListProjectsResponse,
} from "../types";
import { API_BASE_URL, DEMO_USER_ID } from "../config";

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Request failed with ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export async function createProject(
  payload: Omit<ProjectRequest, "userId">
): Promise<LearningProject> {
  const body: ProjectRequest = {
    userId: DEMO_USER_ID,
    ...payload,
  };

  const res = await fetch(`${API_BASE_URL}/api/projects`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  return handleResponse<LearningProject>(res);
}

export async function listProjects(): Promise<ListProjectsResponse> {
  const url = new URL(`${API_BASE_URL}/api/projects`);
  url.searchParams.set("userId", DEMO_USER_ID);

  const res = await fetch(url.toString());
  return handleResponse<ListProjectsResponse>(res);
}

export async function getProject(id: string): Promise<LearningProject> {
  const res = await fetch(`${API_BASE_URL}/api/projects/${id}`);
  return handleResponse<LearningProject>(res);
}
