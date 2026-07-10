import { jsPDF } from "jspdf";
import type { AnalysisResponse } from "@/services/api";

export async function generateReport(data: AnalysisResponse) {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 48;

  // Cover
  doc.setFillColor(15, 25, 55);
  doc.rect(0, 0, pageWidth, 140, "F");
  doc.setTextColor(255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.text("DeepSight Analysis Report", margin, 70);
  doc.setFontSize(12);
  doc.setFont("helvetica", "normal");
  doc.text(`Module: ${data.module}`, margin, 96);
  doc.text(new Date().toLocaleString(), margin, 114);

  let y = 170;
  doc.setTextColor(20);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("Input image", margin, y);
  y += 10;
  try {
    doc.addImage(data.originalImage, "JPEG", margin, y, 240, 160);
  } catch { /* ignore encoding issues */ }
  y += 180;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("Method summary", margin, y);
  y += 18;
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  data.methods.forEach((m) => {
    doc.setFont("helvetica", "bold");
    doc.text(`${m.name} (${m.version})`, margin, y);
    doc.setFont("helvetica", "normal");
    y += 14;
    doc.text(doc.splitTextToSize(m.description, pageWidth - margin * 2), margin, y);
    y += 26;
  });

  doc.addPage();
  y = 60;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("Performance metrics", margin, y);
  y += 20;
  doc.setFontSize(10);
  const headers = ["Method", "Acc", "Prec", "Recall", "F1", "Conf", "Time (ms)"];
  const colW = [140, 55, 55, 55, 55, 55, 70];
  let x = margin;
  headers.forEach((h, i) => { doc.setFont("helvetica", "bold"); doc.text(h, x, y); x += colW[i]; });
  y += 14;
  doc.setFont("helvetica", "normal");
  data.metrics.forEach((m) => {
    x = margin;
    const row = [m.method, m.accuracy, m.precision, m.recall, m.f1, m.confidence, m.processingTimeMs];
    row.forEach((v, i) => { doc.text(String(v), x, y); x += colW[i]; });
    y += 14;
  });

  y += 20;
  doc.setFont("helvetica", "bold");
  doc.text("Conclusion", margin, y);
  y += 16;
  doc.setFont("helvetica", "normal");
  const best = data.metrics.slice().sort((a, b) => b.f1 - a.f1)[0];
  const summary = `Across the three evaluated methods, ${best.method} achieved the strongest F1 score of ${best.f1}, with balanced precision (${best.precision}) and recall (${best.recall}). Inference latency ranged from ${Math.min(...data.metrics.map((m) => m.inferenceMs))}ms to ${Math.max(...data.metrics.map((m) => m.inferenceMs))}ms per frame. Results indicate ${best.method} is the recommended method for this underwater ${data.module} task.`;
  doc.text(doc.splitTextToSize(summary, pageWidth - margin * 2), margin, y);

  doc.save(`deepsight-${data.module}-report.pdf`);
}