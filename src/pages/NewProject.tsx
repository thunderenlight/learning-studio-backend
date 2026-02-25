// src/pages/NewProject.tsx
import React, { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createProject } from "../api/client";
import { useNavigate } from "react-router-dom";
import { Difficulty } from "../types";

export const NewProject: React.FC = () => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [targetStack, setTargetStack] = useState("Node + TS + Postgres + React");
  const [difficulty, setDifficulty] = useState<Difficulty>("Beginner");

  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: () =>
      createProject({ title, description, targetStack, difficulty }),
    onSuccess: (project) => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      navigate(`/projects/${project.projectId}`);
    },
  });

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;
    mutation.mutate();
  };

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

      <h1
        className="text-earth-800"
        style={{ fontSize: "1.75rem", fontWeight: 700, marginBottom: "0.5rem" }}
      >
        New Learning Project
      </h1>
      <p className="text-earth-600" style={{ marginBottom: "1.5rem" }}>
        Describe what you want to learn. The Studio will plan a short sequence
        of hands-on modules for you.
      </p>

      <form
        onSubmit={onSubmit}
        className="card"
        style={{ maxWidth: 640, margin: "0 auto" }}
      >
        <div style={{ marginBottom: "1rem" }}>
          <label
            className="text-earth-600"
            style={{
              display: "block",
              fontSize: "0.85rem",
              fontWeight: 600,
              marginBottom: 4,
              letterSpacing: "0.03em",
              textTransform: "uppercase",
            }}
          >
            Project title
          </label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="form-input"
            style={{
              width: "100%",
              padding: "0.75rem 1rem",
              borderRadius: "var(--radius-md)",
              border: "1px solid var(--sand)",
              backgroundColor: "var(--beige)",
            }}
            placeholder="Build a Bouquet REST API"
          />
        </div>

        <div style={{ marginBottom: "1rem" }}>
          <label
            className="text-earth-600"
            style={{
              display: "block",
              fontSize: "0.85rem",
              fontWeight: 600,
              marginBottom: 4,
              letterSpacing: "0.03em",
              textTransform: "uppercase",
            }}
          >
            Description
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            style={{
              width: "100%",
              padding: "0.75rem 1rem",
              borderRadius: "var(--radius-md)",
              border: "1px solid var(--sand)",
              backgroundColor: "var(--beige)",
              resize: "vertical",
            }}
            placeholder="I want to learn Node + TypeScript with CRUD endpoints backed by a Postgres database."
          />
        </div>

        <div style={{ marginBottom: "1rem" }}>
          <label
            className="text-earth-600"
            style={{
              display: "block",
              fontSize: "0.85rem",
              fontWeight: 600,
              marginBottom: 4,
              letterSpacing: "0.03em",
              textTransform: "uppercase",
            }}
          >
            Target stack
          </label>
          <select
            value={targetStack}
            onChange={(e) => setTargetStack(e.target.value)}
            style={{
              width: "100%",
              padding: "0.75rem 1rem",
              borderRadius: "var(--radius-md)",
              border: "1px solid var(--sand)",
              backgroundColor: "var(--beige)",
            }}
          >
            <option>Node + TS + Postgres + React</option>
            <option>Python + FastAPI + React</option>
            <option>Node + TS + MongoDB + React</option>
          </select>
        </div>

        <div style={{ marginBottom: "1.5rem" }}>
          <label
            className="text-earth-600"
            style={{
              display: "block",
              fontSize: "0.85rem",
              fontWeight: 600,
              marginBottom: 4,
              letterSpacing: "0.03em",
              textTransform: "uppercase",
            }}
          >
            Difficulty
          </label>
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value as Difficulty)}
            style={{
              width: "100%",
              padding: "0.75rem 1rem",
              borderRadius: "var(--radius-md)",
              border: "1px solid var(--sand)",
              backgroundColor: "var(--beige)",
            }}
          >
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            gap: "0.75rem",
            alignItems: "center",
          }}
        >
          {mutation.isError && (
            <span
              className="text-earth-600"
              style={{ fontSize: "0.85rem", marginRight: "auto" }}
            >
              Something went wrong. Please try again.
            </span>
          )}
          <button
            type="submit"
            className="btn-primary"
            disabled={mutation.isPending}
          >
            {mutation.isPending ? "Creating…" : "Create Project"}
          </button>
        </div>
      </form>
    </div>
  );
};
