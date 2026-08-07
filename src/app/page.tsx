"use client";

import { useState, useCallback } from "react";
import { UploadArea } from "@/components/UploadArea";
import ResultCard from "@/components/ResultCard";
import { detectDeepfake, type DeepfakeResult } from "@/lib/api";
import { ShieldCheck, Files, AlertTriangle, CheckCircle, RefreshCw } from "lucide-react";

export type BatchItem = {
  id: string;
  file: File;
  result?: DeepfakeResult;
  error?: string;
  loading: boolean;
};

export default function Home() {
  const [batchItems, setBatchItems] = useState<BatchItem[]>([]);
  const [activeItemIndex, setActiveItemIndex] = useState<number>(0);
  const [uploadKey, setUploadKey] = useState(0);

  const handleFiles = useCallback(async (files: File[]) => {
    if (files.length === 0) return;

    const initialItems: BatchItem[] = files.map((file, idx) => ({
      id: `${Date.now()}_${idx}_${file.name}`,
      file,
      loading: true,
    }));

    setBatchItems(initialItems);
    setActiveItemIndex(0);

    // Process files sequentially or in parallel
    for (let i = 0; i < initialItems.length; i++) {
      const item = initialItems[i];
      try {
        const result = await detectDeepfake(item.file);
        setBatchItems((prev) =>
          prev.map((it) => (it.id === item.id ? { ...it, result, loading: false } : it))
        );
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : "Analysis failed";
        setBatchItems((prev) =>
          prev.map((it) => (it.id === item.id ? { ...it, error: errorMsg, loading: false } : it))
        );
      }
    }
  }, []);

  const reset = () => {
    setBatchItems([]);
    setActiveItemIndex(0);
    setUploadKey((k) => k + 1);
  };

  const isBatchActive = batchItems.length > 0;
  const isAnyLoading = batchItems.some((it) => it.loading);
  const completedCount = batchItems.filter((it) => !it.loading).length;
  const fakeCount = batchItems.filter((it) => it.result?.isDeepfake).length;
  const realCount = batchItems.filter((it) => it.result && !it.result.isDeepfake).length;

  const activeItem = batchItems[activeItemIndex];

  return (
    <div className="bg-grid" style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center" }}>

      {/* ── Header ── */}
      <header style={{
        width: "100%",
        borderBottom: "1px solid rgba(255,255,255,0.06)",
        background: "rgba(0,0,0,0.4)",
        backdropFilter: "blur(16px)",
        position: "sticky", top: 0, zIndex: 20,
      }}>
        <div style={{
          maxWidth: 1080, margin: "0 auto", padding: "0 1.5rem",
          height: 64, display: "flex", alignItems: "center", gap: "0.75rem",
        }}>
          <div style={{
            width: 38, height: 38, borderRadius: 12,
            background: "rgba(99,102,241,0.15)",
            border: "1px solid rgba(99,102,241,0.3)",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <ShieldCheck style={{ width: 20, height: 20, color: "#818cf8" }} />
          </div>
          <span style={{ fontWeight: 800, fontSize: "1.2rem", letterSpacing: "-0.01em", color: "#f8fafc" }}>
            FraudShield
          </span>
          <span className="badge-info" style={{ fontSize: "0.62rem", marginLeft: 4 }}>V2.0 FORNSIC</span>

          <nav style={{ marginLeft: "auto", display: "flex", gap: "1.5rem", fontSize: "0.875rem" }}>
            {["Docs", "Batch Matrix", "SRM Heatmaps", "API"].map(link => (
              <a key={link} href="#"
                style={{ color: "#94a3b8", textDecoration: "none", transition: "color 0.2s" }}
                onMouseEnter={e => (e.currentTarget.style.color = "#f8fafc")}
                onMouseLeave={e => (e.currentTarget.style.color = "#94a3b8")}
              >{link}</a>
            ))}
          </nav>
        </div>
      </header>

      {/* ── Hero ── */}
      <section style={{ maxWidth: 1080, width: "100%", padding: "3.5rem 1.5rem 2rem", textAlign: "center" }}>
        <div style={{
          display: "inline-flex", alignItems: "center", gap: "0.5rem",
          padding: "0.3rem 0.9rem", borderRadius: 9999,
          background: "rgba(99,102,241,0.12)", border: "1px solid rgba(99,102,241,0.25)",
          color: "#a5b4fc", fontSize: "0.75rem", fontWeight: 500, marginBottom: "1.25rem",
        }}>
          <span className="glow-pulse" style={{
            width: 7, height: 7, borderRadius: "50%",
            background: "#818cf8", display: "inline-block",
          }} />
          Multi-Factor Forensic Media Verification Platform
        </div>

        <h1 style={{
          fontSize: "clamp(2.25rem, 5vw, 3.5rem)",
          fontWeight: 800, lineHeight: 1.15,
          background: "linear-gradient(135deg, #ffffff 0%, #c7d2fe 50%, #818cf8 100%)",
          WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
          backgroundClip: "text", marginBottom: "1rem",
        }}>
          Multi-File Deepfake & Forensic Analysis
        </h1>

        <p style={{ color: "#94a3b8", fontSize: "1rem", maxWidth: 560, margin: "0 auto 1.5rem" }}>
          Upload single or batch media files to run SRM noise residual heatmaps, spatial artifact analysis, and video frame timelines.
        </p>

        {/* Dataset Stats Bar */}
        <div style={{
          display: "inline-flex", flexWrap: "wrap", justifyContent: "center", gap: "1.25rem",
          padding: "0.6rem 1.25rem", borderRadius: "14px",
          background: "rgba(15,20,32,0.6)", border: "1px solid rgba(255,255,255,0.06)",
          backdropFilter: "blur(12px)", fontSize: "0.78rem", color: "#94a3b8",
        }}>
          <div><strong style={{ color: "#f8fafc" }}>10,000+</strong> Benchmark Videos</div>
          <div style={{ color: "rgba(255,255,255,0.15)" }}>|</div>
          <div><strong style={{ color: "#f8fafc" }}>7,000+</strong> Individuals</div>
          <div style={{ color: "rgba(255,255,255,0.15)" }}>|</div>
          <div><strong style={{ color: "#818cf8" }}>SRM Noise & Liveness</strong> Engine</div>
        </div>
      </section>

      {/* ── Main Area ── */}
      <main style={{
        maxWidth: 1080, width: "100%", padding: "0 1.5rem 6rem",
        display: "flex", flexDirection: "column", alignItems: "center", gap: "1.5rem",
      }}>
        {/* Upload Area when no batch is active */}
        {!isBatchActive && (
          <UploadArea key={uploadKey} onFilesSelect={handleFiles} />
        )}

        {/* Batch Progress & File Switcher Bar */}
        {isBatchActive && (
          <div style={{
            width: "100%", maxWidth: 680,
            background: "rgba(15,20,32,0.85)",
            backdropFilter: "blur(20px)",
            border: "1px solid rgba(255,255,255,0.08)",
            borderRadius: "20px", padding: "1.25rem",
            display: "flex", flexDirection: "column", gap: "1rem",
          }}>
            {/* Header Summary */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.5rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <Files style={{ width: 18, height: 18, color: "#818cf8" }} />
                <span style={{ fontWeight: 700, fontSize: "0.95rem", color: "#f8fafc" }}>
                  Batch Queue ({completedCount}/{batchItems.length} Processed)
                </span>
                {isAnyLoading && <RefreshCw style={{ width: 14, height: 14, color: "#818cf8", animation: "spin 1.2s linear infinite" }} />}
              </div>

              <div style={{ display: "flex", gap: "0.5rem", fontSize: "0.75rem" }}>
                <span style={{ padding: "0.2rem 0.6rem", borderRadius: "9999px", background: "rgba(244,63,94,0.15)", color: "#f87171", border: "1px solid rgba(244,63,94,0.3)" }}>
                  {fakeCount} Deepfakes
                </span>
                <span style={{ padding: "0.2rem 0.6rem", borderRadius: "9999px", background: "rgba(16,185,129,0.15)", color: "#34d399", border: "1px solid rgba(16,185,129,0.3)" }}>
                  {realCount} Authentic
                </span>
              </div>
            </div>

            {/* File Switcher Tabs */}
            <div style={{
              display: "flex", gap: "0.5rem", overflowX: "auto", paddingBottom: "0.25rem",
            }}>
              {batchItems.map((item, idx) => {
                const isActive = idx === activeItemIndex;
                const statusColor = item.loading
                  ? "#818cf8"
                  : item.result?.isDeepfake
                  ? "#f87171"
                  : "#34d399";

                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveItemIndex(idx)}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "0.4rem",
                      padding: "0.4rem 0.85rem",
                      borderRadius: "12px",
                      background: isActive ? "rgba(99,102,241,0.2)" : "rgba(255,255,255,0.04)",
                      border: `1px solid ${isActive ? "rgba(99,102,241,0.5)" : "rgba(255,255,255,0.08)"}`,
                      color: isActive ? "#ffffff" : "#94a3b8",
                      fontSize: "0.78rem",
                      cursor: "pointer",
                      whiteSpace: "nowrap",
                      transition: "all 0.2s ease",
                    }}
                  >
                    {item.loading ? (
                      <RefreshCw style={{ width: 12, height: 12, color: statusColor, animation: "spin 1s linear infinite" }} />
                    ) : item.result?.isDeepfake ? (
                      <AlertTriangle style={{ width: 12, height: 12, color: statusColor }} />
                    ) : (
                      <CheckCircle style={{ width: 12, height: 12, color: statusColor }} />
                    )}
                    <span style={{ maxWidth: 120, overflow: "hidden", textOverflow: "ellipsis" }}>
                      {item.file.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Selected Batch Item Result View */}
        {isBatchActive && activeItem && (
          <ResultCard
            result={activeItem.result || null}
            loading={activeItem.loading}
            error={activeItem.error}
            onReset={reset}
          />
        )}

        {/* Feature Pills */}
        {!isBatchActive && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.625rem", justifyContent: "center", marginTop: "1.5rem" }}>
            {[
              "Spatial Rich Model (SRM) Noise",
              "Multi-File Batch Matrix",
              "Video Frame Anomaly Timeline",
              "Cryptographic PDF Certificates",
            ].map((f) => (
              <span key={f} style={{
                padding: "0.375rem 0.875rem", borderRadius: 9999, fontSize: "0.72rem",
                background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)",
                color: "#64748b",
              }}>{f}</span>
            ))}
          </div>
        )}
      </main>

      {/* ── Footer ── */}
      <footer style={{
        width: "100%", borderTop: "1px solid rgba(255,255,255,0.06)",
        padding: "1.5rem", textAlign: "center", fontSize: "0.75rem", color: "#475569",
        marginTop: "auto",
      }}>
        &copy; {new Date().getFullYear()} FraudShield &mdash; AI Media Forensics & Liveness Verification Platform
      </footer>
    </div>
  );
}
