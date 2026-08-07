"use client";

import React, { useRef, useState } from "react";
import { UploadCloud, FileVideo, FileImage, Files } from "lucide-react";

interface UploadAreaProps {
  onFilesSelect: (files: File[]) => void;
  disabled?: boolean;
}

export const UploadArea: React.FC<UploadAreaProps> = ({ onFilesSelect, disabled }) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);

  const handleFiles = (fileList: FileList) => {
    if (disabled || fileList.length === 0) return;
    const filesArray = Array.from(fileList);
    onFilesSelect(filesArray);
  };

  const handleDrag = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (disabled) return;
    if (e.type === "dragenter" || e.type === "dragover") setDragActive(true);
    else if (e.type === "dragleave") setDragActive(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (disabled) return;
    if (e.dataTransfer.files?.length > 0) {
      handleFiles(e.dataTransfer.files);
      e.dataTransfer.clearData();
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.length) {
      handleFiles(e.target.files);
      e.target.value = "";
    }
  };

  return (
    <div
      onDragEnter={handleDrag}
      onDragLeave={handleDrag}
      onDragOver={handleDrag}
      onDrop={handleDrop}
      onClick={() => !disabled && inputRef.current?.click()}
      style={{
        position: "relative",
        width: "100%",
        maxWidth: 620,
        borderRadius: 24,
        cursor: disabled ? "default" : "pointer",
        opacity: disabled ? 0.5 : 1,
        pointerEvents: disabled ? "none" : "auto",
        background: dragActive ? "rgba(99,102,241,0.12)" : "rgba(15,20,32,0.85)",
        backdropFilter: "blur(20px)",
        border: dragActive
          ? "2px dashed rgba(99,102,241,0.8)"
          : "2px dashed rgba(255,255,255,0.12)",
        boxShadow: dragActive
          ? "0 0 50px rgba(99,102,241,0.3), inset 0 0 25px rgba(99,102,241,0.1)"
          : "0 20px 60px -10px rgba(0,0,0,0.6)",
        transition: "all 0.25s ease",
        transform: dragActive ? "scale(1.015)" : "scale(1)",
      }}
    >
      {/* Native file input supporting multiple files */}
      <input
        ref={inputRef}
        type="file"
        multiple
        accept="image/*,video/*"
        onChange={handleChange}
        disabled={disabled}
        style={{ display: "none" }}
      />

      <div style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: "1.25rem",
        padding: "3.5rem 2rem",
        textAlign: "center",
      }}>
        {/* Upload icon */}
        <div style={{
          width: 76, height: 76, borderRadius: 20,
          display: "flex", alignItems: "center", justifyContent: "center",
          background: dragActive ? "rgba(99,102,241,0.25)" : "rgba(99,102,241,0.1)",
          border: "1px solid rgba(99,102,241,0.35)",
          transition: "all 0.25s ease",
          boxShadow: dragActive ? "0 0 25px rgba(99,102,241,0.35)" : "none",
        }}>
          <UploadCloud style={{
            width: 36, height: 36,
            color: dragActive ? "#c7d2fe" : "#818cf8",
            transform: dragActive ? "translateY(-4px)" : "translateY(0)",
            transition: "all 0.25s ease",
          }} />
        </div>

        {/* Text */}
        <div>
          <p style={{ fontSize: "1.15rem", fontWeight: 600, color: "#f8fafc", marginBottom: "0.4rem" }}>
            {dragActive ? "Drop media files to analyze" : "Drag & drop single or multiple media files"}
          </p>
          <p style={{ fontSize: "0.9rem", color: "#64748b" }}>
            or{" "}
            <span style={{ color: "#818cf8", fontWeight: 500 }}>click to browse batch</span>
          </p>
        </div>

        {/* Format & Batch pills */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", justifyContent: "center" }}>
          {[
            { icon: FileImage, label: "JPG, PNG, WEBP" },
            { icon: FileVideo, label: "MP4, MOV, AVI" },
            { icon: Files, label: "Multi-file Batch Upload" },
          ].map(({ icon: Icon, label }) => (
            <span key={label} style={{
              display: "flex", alignItems: "center", gap: "0.375rem",
              padding: "0.375rem 0.875rem", borderRadius: 9999,
              fontSize: "0.72rem", fontWeight: 500,
              background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.08)",
              color: "#94a3b8",
            }}>
              <Icon style={{ width: 13, height: 13, color: "#818cf8" }} />
              {label}
            </span>
          ))}
        </div>

        {/* Max size note */}
        <p style={{ fontSize: "0.72rem", color: "#475569" }}>
          Max file size: 100 MB per file &bull; Up to 10 files per batch
        </p>
      </div>
    </div>
  );
};
