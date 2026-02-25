// src/components/LoadingSpinner.tsx
import React from "react";

export const LoadingSpinner: React.FC = () => {
  return (
    <div style={{ textAlign: "center", padding: "2rem 0" }}>
      <div className="spinner" />
      <p className="text-earth-600" style={{ marginTop: "0.75rem" }}>
        Loading your learning projects…
      </p>
    </div>
  );
};
