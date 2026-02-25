// src/App.tsx
import React from "react";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Dashboard } from "./pages/Dashboard";
import { NewProject } from "./pages/NewProject";
import { ProjectDetail } from "./pages/ProjectDetail";

const queryClient = new QueryClient();

export const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <div className="app-shell">
          <header className="app-header">
            <div className="app-header-inner">
              <Link
                to="/"
                style={{ textDecoration: "none", color: "inherit" }}
              >
                <span
                  style={{
                    fontWeight: 700,
                    fontSize: "1.15rem",
                    letterSpacing: "0.03em",
                  }}
                >
                  AI Engineering Learning Studio
                </span>
              </Link>
              <span
                style={{
                  fontSize: "0.85rem",
                  color: "var(--earth-100)",
                  opacity: 0.9,
                }}
              >
                Prototype · Earth & Olive theme
              </span>
            </div>
          </header>

          <main className="app-main">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/new" element={<NewProject />} />
              <Route path="/projects/:id" element={<ProjectDetail />} />
            </Routes>
          </main>
        </div>
      </BrowserRouter>
    </QueryClientProvider>
  );
};
