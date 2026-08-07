"use client";

import React, { useState } from "react";
import { Eye, Layers, Activity } from "lucide-react";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip } from "recharts";
import type { FrameScore } from "@/lib/api";

interface HeatmapViewerProps {
  heatmapBase64?: string;
  frameScores?: FrameScore[];
  isDeepfake: boolean;
}

export const HeatmapViewer: React.FC<HeatmapViewerProps> = ({
  heatmapBase64,
  frameScores,
  isDeepfake,
}) => {
  const [showHeatmap, setShowHeatmap] = useState(true);

  if (!heatmapBase64 && (!frameScores || frameScores.length === 0)) {
    return null;
  }

  return (
    <div style={{
      width: "100%",
      marginTop: "1.25rem",
      display: "flex",
      flexDirection: "column",
      gap: "1rem",
      background: "rgba(0,0,0,0.3)",
      borderRadius: "16px",
      padding: "1.25rem",
      border: "1px solid rgba(255,255,255,0.06)",
    }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <Layers style={{ width: 16, height: 16, color: "#818cf8" }} />
          <span style={{ fontSize: "0.85rem", fontWeight: 600, color: "#f8fafc" }}>
            Forensic Noise & Frame Anomaly
          </span>
        </div>

        {heatmapBase64 && (
          <button
            onClick={() => setShowHeatmap(!showHeatmap)}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.4rem",
              padding: "0.25rem 0.75rem",
              borderRadius: "9999px",
              background: showHeatmap ? "rgba(99,102,241,0.2)" : "rgba(255,255,255,0.06)",
              border: `1px solid ${showHeatmap ? "rgba(99,102,241,0.4)" : "rgba(255,255,255,0.1)"}`,
              color: showHeatmap ? "#a5b4fc" : "#94a3b8",
              fontSize: "0.75rem",
              cursor: "pointer",
              transition: "all 0.2s ease",
            }}
          >
            <Eye style={{ width: 13, height: 13 }} />
            {showHeatmap ? "Noise Residual Heatmap" : "Original View"}
          </button>
        )}
      </div>

      {/* Heatmap Preview Image */}
      {heatmapBase64 && showHeatmap && (
        <div style={{
          width: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "0.5rem",
        }}>
          <div style={{
            position: "relative",
            width: "100%",
            maxWidth: "380px",
            borderRadius: "12px",
            overflow: "hidden",
            border: "1px solid rgba(99,102,241,0.3)",
            boxShadow: "0 8px 24px rgba(0,0,0,0.5)",
          }}>
            <img
              src={heatmapBase64}
              alt="SRM Noise Residual Forensic Heatmap"
              style={{ width: "100%", height: "auto", display: "block" }}
            />
            <div style={{
              position: "absolute",
              bottom: 8, right: 8,
              background: "rgba(0,0,0,0.75)",
              backdropFilter: "blur(6px)",
              padding: "0.2rem 0.6rem",
              borderRadius: "6px",
              fontSize: "0.65rem",
              color: "#c7d2fe",
              border: "1px solid rgba(255,255,255,0.1)",
            }}>
              Spatial Rich Model (SRM) JET Map
            </div>
          </div>
          <p style={{ fontSize: "0.7rem", color: "#64748b", textAlign: "center" }}>
            High frequency noise residuals highlighted in red/yellow indicate potential generative artifacts or pixel splicing.
          </p>
        </div>
      )}

      {/* Frame Risk Timeline Chart (for Videos) */}
      {frameScores && frameScores.length > 1 && (
        <div style={{ marginTop: "0.5rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", marginBottom: "0.75rem" }}>
            <Activity style={{ width: 14, height: 14, color: "#f43f5e" }} />
            <span style={{ fontSize: "0.78rem", fontWeight: 600, color: "#cbd5e1" }}>
              Temporal Video Risk Timeline (% Fake Score)
            </span>
          </div>

          <div style={{ width: "100%", height: 140 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={frameScores} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="riskGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={isDeepfake ? "#f43f5e" : "#10b981"} stopOpacity={0.5} />
                    <stop offset="95%" stopColor={isDeepfake ? "#f43f5e" : "#10b981"} stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="timestamp" stroke="#475569" fontSize={10} tickLine={false} />
                <YAxis domain={[0, 100]} stroke="#475569" fontSize={10} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    background: "rgba(15,20,32,0.95)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: "8px",
                    color: "#f8fafc",
                    fontSize: "0.75rem",
                  }}
                  formatter={(val: any) => [`${val}% Risk`, "Manipulation"]}
                />
                <Area
                  type="monotone"
                  dataKey="score"
                  stroke={isDeepfake ? "#f43f5e" : "#10b981"}
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#riskGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
};
