import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import type { DeepfakeResult } from "./api";

export async function generatePdfReport(result: DeepfakeResult, elementId: string = "result-card-report") {
  const targetEl = document.getElementById(elementId);
  if (!targetEl) {
    throw new Error("Report element not found");
  }

  // Use html2canvas to capture element with high scale
  const canvas = await html2canvas(targetEl, {
    scale: 2,
    useCORS: true,
    backgroundColor: "#0b0f19",
    logging: false,
  });

  const imgData = canvas.toDataURL("image/png");

  // Create A4 PDF
  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pdfWidth = pdf.internal.pageSize.getWidth();
  const pdfHeight = pdf.internal.pageSize.getHeight();

  // Header Banner
  pdf.setFillColor(15, 20, 32);
  pdf.rect(0, 0, pdfWidth, 25, "F");

  pdf.setTextColor(248, 250, 252);
  pdf.setFontSize(16);
  pdf.setFont("helvetica", "bold");
  pdf.text("FraudShield — Official Forensic Media Certificate", 14, 15);

  pdf.setFontSize(9);
  pdf.setFont("helvetica", "normal");
  pdf.setTextColor(148, 163, 184);
  pdf.text(`Generated: ${new Date().toISOString()}`, pdfWidth - 14, 15, { align: "right" });

  // Add captured canvas image
  const imgWidth = pdfWidth - 28;
  const imgHeight = (canvas.height * imgWidth) / canvas.width;

  pdf.addImage(imgData, "PNG", 14, 30, imgWidth, Math.min(imgHeight, pdfHeight - 55));

  // Footer Integrity Section
  const footerY = pdfHeight - 20;
  pdf.setDrawColor(255, 255, 255, 0.1);
  pdf.line(14, footerY, pdfWidth - 14, footerY);

  pdf.setFontSize(8);
  pdf.setTextColor(100, 116, 139);
  pdf.text(`SHA-256 Fingerprint: ${result.sha256 || "N/A"}`, 14, footerY + 6);
  pdf.text(`Verdict: ${result.isDeepfake ? "MANIPULATED / FAKE" : "AUTHENTIC"} (${(result.confidence * 100).toFixed(1)}% Confidence)`, 14, footerY + 11);

  pdf.text("FraudShield Cryptographic Forensic Engine", pdfWidth - 14, footerY + 6, { align: "right" });

  // Save File
  const safeFilename = result.fileInfo.name.replace(/[^a-z0-9]/gi, "_").toLowerCase();
  pdf.save(`FraudShield_Forensic_Report_${safeFilename}.pdf`);
}
