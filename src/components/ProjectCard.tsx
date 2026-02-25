// src/components/ProjectCard.tsx
import React from "react";
import { ProjectSummary } from "../types";
import { Link } from "react-router-dom";

interface Props {
  project: ProjectSummary;
}

const difficultyColor: Record<ProjectSummary["difficulty"], string> = {
  Beginner: "bg-olive-300",
  Intermediate: "bg-olive-500",
  Advanced: "bg-olive-700",
};

export const ProjectCard: React.FC<Props> = ({ project }) => {
  const created = new Date(project.createdAt).toLocaleDateString();

  return (
    <div className="card">
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          gap: "1rem",
          alignItems: "flex-start",
        }}
      >
        <div>
          <h3
            className="text-earth-800"
            style={{ fontSize: "1.25rem", fontWeight: 700, marginBottom: 6 }}
          >
            {project.title}
          </h3>
          <p className="text-earth-500" style={{ marginBottom: 8 }}>
            {project.targetStack}
          </p>
          <p
            className="text-earth-500"
            style={{ fontSize: "0.85rem", marginBottom: 4 }}
          >
            Created: {created}
          </p>
          <p className="text-earth-500" style={{ fontSize: "0.85rem" }}>
            {project.moduleCount} modules • {project.completedModules} completed
          </p>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
          <span
            className={`${difficultyColor[project.difficulty]} text-cream rounded-full`}
            style={{
              padding: "0.25rem 0.75rem",
              fontSize: "0.8rem",
              fontWeight: 600,
              textAlign: "center",
            }}
          >
            {project.difficulty}
          </span>
          <span
            className="bg-earth-100 text-earth-600 rounded-full"
            style={{
              padding: "0.2rem 0.6rem",
              fontSize: "0.75rem",
              display: "inline-flex",
              alignItems: "center",
              gap: "0.35rem",
            }}
          >
            <span
              style={{
                width: 6,
                height: 6,
                borderRadius: "999px",
                backgroundColor: "#6B7B5C",
              }}
            />
            {project.status}
          </span>
          <Link to={`/projects/${project.projectId}`}>
            <button className="btn-outline" style={{ marginTop: "0.25rem" }}>
              View →
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
};
