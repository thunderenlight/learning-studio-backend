// src/components/ModuleCard.tsx
import React from "react";
import { PlannedModule } from "../types";

interface Props {
  module: PlannedModule;
}

const statusLabel: Record<PlannedModule["status"], string> = {
  not_started: "Not started",
  in_progress: "In progress",
  completed: "Completed",
};

const statusStyle: Record<PlannedModule["status"], React.CSSProperties> = {
  not_started: {
    backgroundColor: "var(--earth-100)",
    color: "var(--earth-800)",
  },
  in_progress: {
    backgroundColor: "var(--olive-200)",
    color: "var(--olive-700)",
  },
  completed: {
    backgroundColor: "var(--olive-300)",
    color: "var(--olive-700)",
  },
};

export const ModuleCard: React.FC<Props> = ({ module }) => {
  return (
    <div className="card module-card">
      <div
        style={{
          display: "flex",
          alignItems: "center",
          marginBottom: "0.5rem",
          gap: "0.75rem",
        }}
      >
        <div
          className="bg-olive-500 text-cream rounded-full"
          style={{
            width: 32,
            height: 32,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontWeight: 700,
            fontSize: "0.9rem",
          }}
        >
          {module.order}
        </div>
        <h3
          className="text-earth-800"
          style={{ fontSize: "1.1rem", fontWeight: 700 }}
        >
          {module.title}
        </h3>
        <span
          style={{
            marginLeft: "auto",
            padding: "0.15rem 0.6rem",
            borderRadius: 999,
            fontSize: "0.75rem",
            fontWeight: 600,
            ...statusStyle[module.status],
          }}
        >
          {statusLabel[module.status]}
        </span>
      </div>

      <p className="text-earth-600" style={{ marginBottom: "0.75rem" }}>
        {module.summary}
      </p>

      <div style={{ marginBottom: "0.75rem" }}>
        <p
          className="text-earth-500"
          style={{ fontSize: "0.85rem", fontWeight: 600, marginBottom: 4 }}
        >
          What you will learn
        </p>
        <ul style={{ margin: 0, paddingLeft: "1.1rem" }}>
          {module.objectives.map((obj) => (
            <li
              key={obj}
              className="text-earth-800"
              style={{ fontSize: "0.9rem", marginBottom: 2 }}
            >
              {obj}
            </li>
          ))}
        </ul>
      </div>

      <div
        style={{
          backgroundColor: "var(--olive-100)",
          borderRadius: "var(--radius-md)",
          padding: "0.6rem 0.8rem",
          marginBottom: "0.6rem",
        }}
      >
        <p
          style={{
            fontSize: "0.8rem",
            fontWeight: 600,
            color: "var(--olive-700)",
            marginBottom: 2,
          }}
        >
          What you will build
        </p>
        <p
          style={{
            fontSize: "0.9rem",
            color: "var(--earth-800)",
          }}
        >
          {module.deliverable}
        </p>
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          fontSize: "0.85rem",
          color: "var(--earth-600)",
          justifyContent: "space-between",
        }}
      >
        <span>🕐 {module.estimated_hours} hour(s)</span>
        {module.gitRepoUrl && (
          <a
            href={module.gitRepoUrl}
            target="_blank"
            rel="noreferrer"
            style={{
              fontSize: "0.85rem",
              color: "var(--olive-700)",
              textDecoration: "underline",
            }}
          >
            Open repo
          </a>
        )}
      </div>
    </div>
  );
};
