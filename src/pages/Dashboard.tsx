// src/pages/Dashboard.tsx
import React from "react";
import { useQuery } from "@tanstack/react-query";
import { listProjects } from "../api/client";
import { ProjectCard } from "../components/ProjectCard";
import { LoadingSpinner } from "../components/LoadingSpinner";
import { Link } from "react-router-dom";

export const Dashboard: React.FC = () => {
  const { data, isLoading, error } = useQuery({
    queryKey: ["projects"],
    queryFn: listProjects,
  });

  return (
    <div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          gap: "1rem",
          alignItems: "center",
          marginBottom: "1.5rem",
        }}
      >
        <div>
          <h1
            className="text-earth-800"
            style={{ fontSize: "2rem", fontWeight: 700, marginBottom: 6 }}
          >
            My Learning Projects
          </h1>
          <p className="text-earth-500" style={{ fontSize: "0.95rem" }}>
            Describe what you want to learn. Get a short, hands-on plan of
            modules.
          </p>
        </div>
        <Link to="/new">
          <button className="btn-primary">+ New Project</button>
        </Link>
      </div>

      {isLoading && <LoadingSpinner />}

      {error && (
        <p className="text-earth-600" style={{ marginTop: "1rem" }}>
          Could not load projects. Please refresh.
        </p>
      )}

      {!isLoading && !error && data && data.projects.length === 0 && (
        <div className="card">
          <h3
            className="text-earth-800"
            style={{ fontSize: "1.1rem", fontWeight: 600, marginBottom: 6 }}
          >
            No projects yet
          </h3>
          <p className="text-earth-600" style={{ marginBottom: "0.75rem" }}>
            Start by creating your first learning project. The Studio will plan
            3–6 small modules for you.
          </p>
          <Link to="/new">
            <button className="btn-primary">Create your first project</button>
          </Link>
        </div>
      )}

      {!isLoading && !error && data && data.projects.length > 0 && (
        <div
          className="project-grid"
          style={{
            display: "grid",
            gap: "1rem",
            gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
          }}
        >
          {data.projects.map((p) => (
            <ProjectCard key={p.projectId} project={p} />
          ))}
        </div>
      )}
    </div>
  );
};
