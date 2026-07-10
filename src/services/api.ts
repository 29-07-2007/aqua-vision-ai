// REST-style service layer. Currently mocked; swap fetch calls in for FastAPI later.
// Endpoints mirror: POST /upload, /annotation, /segmentation, /classification, /enhancement
//                   GET  /metrics, /report

export type ModuleKey = "annotation" | "segmentation" | "classification" | "enhancement";

export interface MethodOutput {
  id: string;
  name: string;
  version: string;
  framework: string;
  description: string;
  advantages: string[];
  limitations: string[];
  status: "ready" | "beta";
  imageUrl: string; // visualized output (mocked with filters for now)
  processingTimeMs: number;
}

export interface AnalysisMetrics {
  method: string;
  accuracy: number;
  precision: number;
  recall: number;
  f1: number;
  confidence: number;
  processingTimeMs: number;
  inferenceMs: number;
  gpuUsage: number;
  memoryMb: number;
}

export interface AnalysisResponse {
  module: ModuleKey;
  originalImage: string;
  methods: MethodOutput[];
  metrics: AnalysisMetrics[];
  perClass: { name: string; method1: number; method2: number; method3: number }[];
  convergence: { epoch: number; method1: number; method2: number; method3: number }[];
}

const METHOD_CATALOG: Record<ModuleKey, { id: string; name: string; version: string; description: string; advantages: string[]; limitations: string[] }[]> = {
  annotation: [
    { id: "yolov8n", name: "YOLOv8-nano", version: "v8.0", description: "Lightweight detector optimized for real-time underwater deployment.", advantages: ["Very fast inference", "Small model footprint", "Runs on edge devices"], limitations: ["Lower recall on tiny fish", "Weaker in turbid water"] },
    { id: "yolov8m", name: "YOLOv8-medium", version: "v8.0", description: "Balanced detector for broad marine species coverage.", advantages: ["Balanced speed/accuracy", "Strong generalization", "Great with occlusion"], limitations: ["Higher GPU memory", "Slower than nano variants"] },
    { id: "yolov9c", name: "YOLOv9-c", version: "v9.0", description: "Programmable gradient information for cluttered reef scenes.", advantages: ["Best accuracy in class", "Robust to noise", "Strong tiny-object recall"], limitations: ["Heavier compute", "Longer training cycles"] },
  ],
  segmentation: [
    { id: "yolov8n-seg", name: "YOLOv8-seg (n)", version: "v8.1", description: "Instance segmentation on marine species with fast masks.", advantages: ["Real-time masks", "Low memory", "Edge-ready"], limitations: ["Coarse mask edges", "Struggles with fine tails"] },
    { id: "yolov8m-seg", name: "YOLOv8-seg (m)", version: "v8.1", description: "Higher-resolution masks for reef and habitat mapping.", advantages: ["Cleaner mask boundaries", "Strong species separation"], limitations: ["Slower per-frame", "GPU required"] },
    { id: "sam-yolo", name: "SAM + YOLO Hybrid", version: "hybrid", description: "YOLO proposals refined by Segment Anything mask decoder.", advantages: ["State-of-the-art masks", "Zero-shot generalization"], limitations: ["Highest latency", "Large VRAM footprint"] },
  ],
  classification: [
    { id: "yolov8-cls-n", name: "YOLOv8-cls (n)", version: "v8.0", description: "Fast species classification on cropped detections.", advantages: ["Millisecond inference", "Tiny checkpoint"], limitations: ["Limited fine-grained separation"] },
    { id: "yolov8-cls-m", name: "YOLOv8-cls (m)", version: "v8.0", description: "Deeper backbone for fine-grained species ID.", advantages: ["Strong top-5 accuracy", "Robust to lighting"], limitations: ["Larger model"] },
    { id: "convnext-yolo", name: "ConvNeXt + YOLO", version: "hybrid", description: "ConvNeXt features fused with YOLO head for rare species.", advantages: ["Best on long-tail classes", "Great feature separability"], limitations: ["Slower inference", "More training data needed"] },
  ],
  enhancement: [
    { id: "ucolor", name: "UColor + YOLOv8", version: "hybrid", description: "Learned color correction pipeline feeding YOLO detector.", advantages: ["Recovers red channel", "Reduces bluish cast"], limitations: ["Extra preprocessing time"] },
    { id: "funiegan", name: "FUnIE-GAN + YOLOv8", version: "hybrid", description: "GAN-based restoration for turbid and low-light frames.", advantages: ["Strong dehaze", "Preserves texture"], limitations: ["Can hallucinate detail"] },
    { id: "waternet", name: "Water-Net + YOLOv9", version: "hybrid", description: "Physics-inspired restoration combined with YOLOv9 detection.", advantages: ["Physically consistent", "Great in green water"], limitations: ["Higher compute cost"] },
  ],
};

function jitter(base: number, range: number) {
  return +(base + (Math.random() - 0.5) * range).toFixed(3);
}

function sleep(ms: number) { return new Promise((r) => setTimeout(r, ms)); }

/** POST /upload — returns a data URL for the uploaded image */
export async function uploadImage(file: File): Promise<string> {
  await sleep(200);
  return await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

/** POST /{module} — runs analysis with three method variants */
export async function runAnalysis(
  module: ModuleKey,
  originalImage: string,
  methodIds: [string, string, string],
  onProgress?: (step: number) => void,
): Promise<AnalysisResponse> {
  const steps = 5;
  for (let i = 1; i <= steps; i++) {
    await sleep(600);
    onProgress?.(i);
  }
  const catalog = METHOD_CATALOG[module];
  const methods: MethodOutput[] = methodIds.map((id, idx) => {
    const meta = catalog.find((m) => m.id === id) ?? catalog[idx];
    return {
      ...meta,
      framework: "Ultralytics / PyTorch",
      status: "ready",
      imageUrl: originalImage, // Real backend replaces with visualized output
      processingTimeMs: Math.round(jitter(120 + idx * 60, 40)),
    };
  });
  const metrics: AnalysisMetrics[] = methods.map((m, idx) => ({
    method: m.name,
    accuracy: jitter(0.86 + idx * 0.03, 0.04),
    precision: jitter(0.84 + idx * 0.03, 0.05),
    recall: jitter(0.82 + idx * 0.04, 0.05),
    f1: jitter(0.83 + idx * 0.035, 0.04),
    confidence: jitter(0.79 + idx * 0.04, 0.06),
    processingTimeMs: m.processingTimeMs,
    inferenceMs: Math.round(jitter(28 + idx * 12, 6)),
    gpuUsage: Math.round(jitter(38 + idx * 15, 8)),
    memoryMb: Math.round(jitter(820 + idx * 260, 60)),
  }));
  const classes = ["Fish", "Coral", "Diver", "Debris", "Turtle"];
  const perClass = classes.map((name) => ({
    name,
    method1: +jitter(0.75, 0.2).toFixed(2),
    method2: +jitter(0.82, 0.15).toFixed(2),
    method3: +jitter(0.88, 0.1).toFixed(2),
  }));
  const convergence = Array.from({ length: 12 }, (_, i) => ({
    epoch: i + 1,
    method1: +Math.min(0.94, 0.55 + i * 0.03 + Math.random() * 0.02).toFixed(3),
    method2: +Math.min(0.95, 0.6 + i * 0.028 + Math.random() * 0.02).toFixed(3),
    method3: +Math.min(0.97, 0.65 + i * 0.026 + Math.random() * 0.02).toFixed(3),
  }));
  return { module, originalImage, methods, metrics, perClass, convergence };
}

export function listMethods(module: ModuleKey) {
  return METHOD_CATALOG[module];
}