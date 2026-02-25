// src/pages/ProjectDetail.tsx
import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { getProject } from "../api/client";
import { LoadingSpinner } from "../components/LoadingSpinner";
import { ModuleCard } from "../components/ModuleCard";

export const ProjectDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data: project, isLoading, error } = useQuery({
    queryKey: ["project", id],
    queryFn: () => getProject(id!),
    enabled: !!id,
  });

  if (isLoading) return <LoadingSpinner />;

  if (error || !project) {
    return (
      <div>
        <button
          onClick={() => navigate(-1)}
          className="text-earth-600"
          style={{
            border: "none",
            background: "none",
            padding: 0,
            marginBottom: "1rem",
            cursor: "pointer",
          }}
        >
          ← Back to Dashboard
        </button>
        <p className="text-earth-600">Could not load project.</p>
      </div>
    );
  }

  const created = new Date(project.createdAt).toLocaleDateString();

  return (
    <div>
      <button
        onClick={() => navigate(-1)}
        className="text-earth-600"
        style={{
          border: "none",
          background: "none",
          padding: 0,
          marginBottom: "1rem",
          cursor: "pointer",
        }}
      >
        ← Back to Dashboard
      </button>

      <div
        style={{
          background:
            "linear-gradient(135deg, var(--cream), var(--beige))",
          borderRadius: "var(--radius-lg)",
          border: "1px solid var(--sand)",
          padding: "1.5rem",
          marginBottom: "1.5rem",
          boxShadow: "var(--shadow-md)",
        }}
      >
        <h1
          className="text-earth-800"
          style={{ fontSize: "2rem", fontWeight: 700, marginBottom: "0.5rem" }}
        >
          {project.title}
        </h1>
        <p className="text-earth-600" style={{ marginBottom: "0.75rem" }}>
          {project.description}
        </p>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "0.5rem",
            alignItems: "center",
          }}
        >
          <span
            className="bg-olive-500 text-cream rounded-full"
            style={{
              padding: "0.25rem 0.75rem",
              fontSize: "0.8rem",
              fontWeight: 600,
            }}
          >
            {project.difficulty}
          </span>
          <span
            className="bg-earth-100 text-earth-800 rounded-full"
            style={{
              padding: "0.25rem 0.75rem",
              fontSize: "0.8rem",
              fontWeight: 500,
            }}
          >
            {project.targetStack}
          </span>
          <span
            className="text-earth-500"
            style={{ fontSize: "0.8rem", marginLeft: "0.25rem" }}
          >
            Created: {created}
          </span>
        </div>
      </div>

      <h2
        className="text-earth-800"
        style={{ fontSize: "1.4rem", fontWeight: 700, marginBottom: "1rem" }}
      >
        Your Learning Modules
      </h2>

      <div
        style={{
          display: "grid",
          gap: "1rem",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
        }}
      >
        {project.modules.map((m) => (
          <ModuleCard key={m.moduleId} module={m} />
        ))}
      </div>
    </div>
  );
};
