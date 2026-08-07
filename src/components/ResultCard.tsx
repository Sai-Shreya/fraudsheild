"use client";

import { useEffect, useState } from "react";
import { XCircle, CheckCircle2, RefreshCw, FileText, Download, ShieldAlert, ShieldCheck } from "lucide-react";
import confetti from "canvas-confetti";
import type { DeepfakeResult } from "@/lib/api";
import { HeatmapViewer } from "./HeatmapViewer";
import { generatePdfReport } from "@/lib/pdfGenerator";
import { ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from "recharts";

interface ResultCardProps {
  result: DeepfakeResult | null;
  loading: boolean;
  error?: string;
  onReset: () => void;
}

export default function ResultCard({ result, loading, error, onReset }: ResultCardProps) {
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  useEffect(() => {
    if (result && !result.isDeepfake) {
      confetti({
        particleCount: 75,
        spread: 65,
        origin: { y: 0.6 },
        colors: ["#34d399", "#10b981", "#6366f1", "#818cf8"],
      });
    }
  }, [result]);

  if (!loading && !error && !result) return null;

  const cardStyle: React.CSSProperties = {
    background: "rgba(15,20,32,0.9)",
    backdropFilter: "blur(24px)",
    border: `1px solid ${result?.isDeepfake ? "rgba(244,63,94,0.3)" : "rgba(99,102,241,0.3)"}`,
    borderRadius: "24px",
    boxShadow: result?.isDeepfake
      ? "0 0 50px rgba(244,63,94,0.15)"
      : "0 0 50px rgba(99,102,241,0.15)",
    padding: "2.5rem",
    width: "100%",
    maxWidth: "560px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "1.25rem",
    textAlign: "center",
    marginTop: "1rem",
    animation: "fadeIn 0.4s ease both",
  };

  const handlePdfDownload = async () => {
    if (!result) return;
    setDownloadingPdf(true);
    try {
      await generatePdfReport(result, "result-card-report");
    } catch (e) {
      console.error("PDF export error:", e);
      alert("Could not generate PDF report.");
    } finally {
      setDownloadingPdf(false);
    }
  };

  const radarData = result?.metrics.map((m) => ({
    metric: m.name.split(" ")[0],
    score: m.score,
  })) || [];

  return (
    <div id="result-card-report" style={cardStyle}>
      {/* LOADING */}
      {loading && (
        <>
          <div style={{
            width: 64, height: 64, borderRadius: "50%",
            border: "2px solid rgba(99,102,241,0.3)",
            display: "flex", alignItems: "center", justifyContent: "center",
            animation: "spin 1.2s linear infinite",
          }}>
            <RefreshCw style={{ width: 28, height: 28, color: "#818cf8" }} />
          </div>
          <p style={{ color: "#94a3b8", fontSize: "0.95rem" }}>Running deepfake forensic analysis…</p>
        </>
      )}

      {/* ERROR */}
      {!loading && error && (
        <>
          <XCircle style={{ width: 52, height: 52, color: "#f87171" }} />
          <h2 style={{ fontSize: "1.25rem", fontWeight: 700, color: "#fca5a5" }}>Analysis failed</h2>
          <p style={{ fontSize: "0.875rem", color: "#94a3b8" }}>{error}</p>
          <button
            onClick={onReset}
            style={{
              padding: "0.5rem 1.5rem",
              borderRadius: "9999px",
              background: "rgba(244,63,94,0.1)",
              border: "1px solid rgba(244,63,94,0.3)",
              color: "#fca5a5",
              fontSize: "0.875rem",
              cursor: "pointer",
            }}
          >
            Try again
          </button>
        </>
      )}

      {/* RESULT */}
      {!loading && result && (
        <>
          {/* Verdict Icon */}
          <div style={{
            width: 76, height: 76, borderRadius: "50%",
            background: result.isDeepfake ? "rgba(244,63,94,0.15)" : "rgba(16,185,129,0.15)",
            border: `2px solid ${result.isDeepfake ? "rgba(244,63,94,0.5)" : "rgba(16,185,129,0.5)"}`,
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: result.isDeepfake
              ? "0 0 30px rgba(244,63,94,0.25)"
              : "0 0 30px rgba(16,185,129,0.25)",
          }}>
            {result.isDeepfake ? (
              <ShieldAlert style={{ width: 40, height: 40, color: "#f87171" }} />
            ) : (
              <ShieldCheck style={{ width: 40, height: 40, color: "#34d399" }} />
            )}
          </div>

          {/* Verdict Title */}
          <div>
            <h2 style={{ fontSize: "1.6rem", fontWeight: 800, color: "#f8fafc", marginBottom: "0.4rem" }}>
              {result.isDeepfake ? "Deepfake Detected 🚨" : "Authentic Media ✅"}
            </h2>
            <p style={{ fontSize: "0.875rem", color: "#94a3b8", maxWidth: 360, margin: "0 auto 0.75rem" }}>
              {result.isDeepfake
                ? "High probability of generative pixel artifacts or face-swap manipulation."
                : "No significant artificial manipulation or face tampering detected."}
            </p>

            {/* File & SHA-256 info badge */}
            <div style={{
              fontSize: "0.72rem",
              color: "#94a3b8",
              background: "rgba(255,255,255,0.03)",
              padding: "0.4rem 0.85rem",
              borderRadius: "10px",
              border: "1px solid rgba(255,255,255,0.08)",
              display: "inline-flex",
              flexDirection: "column",
              gap: 2,
              maxWidth: "340px",
            }}>
              <span>📄 <strong>{result.fileInfo.name}</strong> ({(result.fileInfo.size / (1024 * 1024)).toFixed(2)} MB)</span>
              {result.sha256 && (
                <span style={{ fontSize: "0.65rem", color: "#64748b", fontFamily: "monospace", overflow: "hidden", textOverflow: "ellipsis" }}>
                  SHA-256: {result.sha256}
                </span>
              )}
            </div>
          </div>

          {/* Confidence Bar */}
          <div style={{ width: "100%", maxWidth: 340 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, fontSize: "0.75rem", color: "#94a3b8" }}>
              <span>Risk Score / Confidence</span>
              <span style={{ color: result.isDeepfake ? "#f87171" : "#34d399", fontWeight: 700 }}>
                {(result.confidence * 100).toFixed(1)}%
              </span>
            </div>
            <div style={{ height: 10, borderRadius: 9999, background: "rgba(255,255,255,0.08)", overflow: "hidden" }}>
              <div style={{
                height: "100%",
                width: `${(result.confidence * 100).toFixed(1)}%`,
                borderRadius: 9999,
                transition: "width 0.8s ease",
                background: result.isDeepfake
                  ? "linear-gradient(90deg, #f43f5e, #fb923c)"
                  : "linear-gradient(90deg, #10b981, #06b6d4)",
              }} />
            </div>
          </div>

          {/* Radar Chart Visualizer */}
          {radarData.length > 0 && (
            <div style={{
              width: "100%", height: 160, marginTop: "0.25rem",
              background: "rgba(0,0,0,0.2)", borderRadius: "14px",
              padding: "0.5rem 0", border: "1px solid rgba(255,255,255,0.04)",
            }}>
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData}>
                  <PolarGrid stroke="rgba(255,255,255,0.1)" />
                  <PolarAngleAxis dataKey="metric" stroke="#94a3b8" fontSize={10} />
                  <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                  <Radar
                    name="Authenticity Score"
                    dataKey="score"
                    stroke={result.isDeepfake ? "#f43f5e" : "#818cf8"}
                    fill={result.isDeepfake ? "#f43f5e" : "#818cf8"}
                    fillOpacity={0.35}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Metric List */}
          {result.metrics && result.metrics.length > 0 && (
            <div style={{
              width: "100%",
              display: "flex",
              flexDirection: "column",
              gap: "0.6rem",
              background: "rgba(0,0,0,0.25)",
              padding: "1rem",
              borderRadius: "14px",
              border: "1px solid rgba(255,255,255,0.06)",
              textAlign: "left",
            }}>
              <p style={{ fontSize: "0.7rem", fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                Forensic Factor Breakdown
              </p>
              {result.metrics.map((m) => (
                <div key={m.name} style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.78rem" }}>
                    <span style={{ color: "#cbd5e1", fontWeight: 500 }}>{m.name}</span>
                    <span style={{
                      color: m.status === "pass" ? "#34d399" : m.status === "warn" ? "#fbbf24" : "#f87171",
                      fontWeight: 700,
                    }}>
                      {m.score}%
                    </span>
                  </div>
                  <span style={{ fontSize: "0.68rem", color: "#64748b" }}>{m.detail}</span>
                </div>
              ))}
            </div>
          )}

          {/* SRM Heatmap & Video Timeline */}
          <HeatmapViewer
            heatmapBase64={result.heatmapBase64}
            frameScores={result.frameScores}
            isDeepfake={result.isDeepfake}
          />

          {/* Actions & Export PDF */}
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", justifyContent: "center", width: "100%", marginTop: "0.5rem" }}>
            <button
              onClick={handlePdfDownload}
              disabled={downloadingPdf}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.5rem",
                padding: "0.6rem 1.25rem",
                borderRadius: "9999px",
                background: "linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)",
                color: "#ffffff",
                fontSize: "0.85rem",
                fontWeight: 600,
                border: "none",
                cursor: downloadingPdf ? "wait" : "pointer",
                boxShadow: "0 4px 14px rgba(99,102,241,0.35)",
                transition: "all 0.2s ease",
              }}
            >
              {downloadingPdf ? <RefreshCw style={{ width: 14, height: 14, animation: "spin 1s linear infinite" }} /> : <Download style={{ width: 14, height: 14 }} />}
              {downloadingPdf ? "Generating PDF…" : "Export Forensic PDF Report"}
            </button>

            <button
              onClick={onReset}
              style={{
                padding: "0.6rem 1.25rem",
                borderRadius: "9999px",
                background: "rgba(255,255,255,0.06)",
                border: "1px solid rgba(255,255,255,0.12)",
                color: "#94a3b8",
                fontSize: "0.85rem",
                cursor: "pointer",
                transition: "all 0.2s ease",
              }}
              onMouseEnter={e => (e.currentTarget.style.color = "#f8fafc")}
              onMouseLeave={e => (e.currentTarget.style.color = "#94a3b8")}
            >
              Analyze new batch / file
            </button>
          </div>
        </>
      )}
    </div>
  );
}
