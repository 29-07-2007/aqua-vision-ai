import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Upload,
  Image as ImageIcon,
  Scan,
  Layers,
  Tags,
  Wand2,
  Play,
  Loader2,
  CheckCircle2,
  Download,
  Maximize2,
  ZoomIn,
  ChevronDown,
  FileDown,
  Trash2,
  Cpu,
  Timer,
  MemoryStick,
  Activity,
  Target,
  Percent,
  Gauge,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  Radar,
  RadarChart,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  ResponsiveContainer,
  Tooltip as RTooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Nav } from "@/components/site/Nav";
import { Footer } from "@/components/site/Footer";
import { OceanBackground } from "@/components/site/OceanBackground";
import { ImageCompareSlider } from "@/components/analyze/ImageCompareSlider";
import {
  listMethods,
  runAnalysis,
  uploadImage,
  getAnalysis,
  type AnalysisResponse,
  type ModuleKey,
} from "@/services/api";
import { generateReport } from "@/lib/report";
import { toast } from "sonner";

export const Route = createFileRoute("/analyze")({
  validateSearch: (s: Record<string, unknown>) => ({ id: typeof s.id === "string" ? s.id : undefined }),
  head: () => ({
    meta: [
      { title: "Workbench — DeepSight Underwater AI" },
      { name: "description", content: "Upload an underwater image, pick a module and compare three YOLO-based methods with metrics, charts, and a downloadable PDF report." },
      { property: "og:title", content: "DeepSight Workbench" },
      { property: "og:description", content: "Interactive underwater YOLO comparison workbench." },
    ],
  }),
  component: AnalyzePage,
});

const MODULES: { key: ModuleKey; title: string; desc: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { key: "annotation", title: "Annotation", desc: "YOLO Object Detection", icon: Scan },
  { key: "segmentation", title: "Segmentation", desc: "YOLO Segmentation", icon: Layers },
  { key: "classification", title: "Classification", desc: "YOLO Classification", icon: Tags },
  { key: "enhancement", title: "Enhancement", desc: "Image Enhancement + YOLO", icon: Wand2 },
];

const LOADING_STEPS = [
  "Uploading Image",
  "Running YOLO",
  "Generating Outputs",
  "Calculating Metrics",
  "Preparing Dashboard",
];

function AnalyzePage() {
  const { id } = Route.useSearch();
  const [image, setImage] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [module, setModule] = useState<ModuleKey>("annotation");
  const availableMethods = useMemo(() => listMethods(module), [module]);
  const [methodIds, setMethodIds] = useState<[string, string, string]>([
    availableMethods[0].id,
    availableMethods[1].id,
    availableMethods[2].id,
  ]);
  const [running, setRunning] = useState(false);
  const [progressStep, setProgressStep] = useState(0);
  const [result, setResult] = useState<AnalysisResponse | null>(null);
  const [zoom, setZoom] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Load a past analysis when navigated from /history with ?id=...
  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await getAnalysis(id);
        if (cancelled) return;
        setResult(res);
        setImage(res.originalImage);
        setModule(res.module);
      } catch (e) {
        toast.error("Could not load analysis", { description: (e as Error).message });
      }
    })();
    return () => { cancelled = true; };
  }, [id]);

  // Re-seed method selections when module changes
  const onModuleChange = (k: ModuleKey) => {
    setModule(k);
    const list = listMethods(k);
    setMethodIds([list[0].id, list[1].id, list[2].id]);
    setResult(null);
  };

  const handleFiles = useCallback(async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    if (!/\.(png|jpe?g|tiff?|bmp)$/i.test(file.name)) {
      toast.error("Unsupported format", { description: "Use PNG, JPG, JPEG, TIFF, or BMP." });
      return;
    }
    const dataUrl = await uploadImage(file);
    setImage(dataUrl);
    setFileName(file.name);
    setResult(null);
  }, []);

  const run = async () => {
    if (!image) { toast.error("Please upload an image first."); return; }
    setRunning(true);
    setProgressStep(0);
    setResult(null);
    try {
      const res = await runAnalysis(module, image, methodIds, setProgressStep);
      setResult(res);
      toast.success("Analysis complete", { description: `${module} — ${res.methods.length} methods evaluated.` });
    } catch (e) {
      toast.error("Analysis failed", { description: String(e) });
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="relative min-h-screen" style={{ background: "var(--gradient-ocean)" }}>
      <OceanBackground />
      <Nav />

      <main className="relative mx-auto max-w-7xl px-4 pt-28 pb-16 sm:px-6 lg:pt-32">
        <div className="mb-8">
          <div className="text-xs uppercase tracking-[0.22em] text-cyan-glow">Workbench</div>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl">Underwater analysis workbench</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">Upload an image, pick a module, choose three methods and compare their outputs, metrics and charts side-by-side.</p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
          {/* LEFT SIDEBAR */}
          <aside className="space-y-5">
            {/* Upload card */}
            <div className="rounded-2xl glass p-5">
              <div className="mb-3 flex items-center justify-between">
                <div className="font-display font-semibold">1. Upload image</div>
                {image && (
                  <button onClick={() => { setImage(null); setFileName(null); setResult(null); }} className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-destructive">
                    <Trash2 className="size-3.5" /> clear
                  </button>
                )}
              </div>
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => { e.preventDefault(); void handleFiles(e.dataTransfer.files); }}
                className="relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-border/70 bg-black/20 p-6 text-center transition-colors hover:border-cyan-glow/60"
              >
                {image ? (
                  <div className="w-full">
                    <img src={image} alt="preview" className="mx-auto max-h-52 w-auto rounded-lg" />
                    <div className="mt-2 truncate text-xs text-muted-foreground">{fileName}</div>
                  </div>
                ) : (
                  <>
                    <div className="grid size-12 place-items-center rounded-full" style={{ background: "var(--gradient-primary)" }}>
                      <Upload className="size-5 text-white" />
                    </div>
                    <div className="mt-3 text-sm font-medium">Drag &amp; drop an image</div>
                    <div className="text-xs text-muted-foreground">or browse below</div>
                  </>
                )}
                <input ref={inputRef} type="file" hidden accept=".png,.jpg,.jpeg,.tiff,.tif,.bmp" onChange={(e) => void handleFiles(e.target.files)} />
                <button type="button" onClick={() => inputRef.current?.click()} className="mt-4 inline-flex items-center gap-2 rounded-lg glass-strong px-3 py-1.5 text-xs font-medium hover:border-cyan-glow/60">
                  <ImageIcon className="size-3.5" /> Browse image
                </button>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {["PNG", "JPG", "JPEG", "TIFF", "BMP"].map((f) => (
                  <span key={f} className="rounded-md border border-border/60 px-1.5 py-0.5 text-[10px] uppercase tracking-widest text-muted-foreground">{f}</span>
                ))}
              </div>
            </div>

            {/* Module select */}
            <div className="rounded-2xl glass p-5">
              <div className="mb-3 font-display font-semibold">2. Select module</div>
              <div className="grid grid-cols-2 gap-2">
                {MODULES.map((m) => {
                  const active = module === m.key;
                  return (
                    <button
                      key={m.key}
                      onClick={() => onModuleChange(m.key)}
                      className={`group relative overflow-hidden rounded-xl border p-3 text-left transition-all hover:-translate-y-0.5 ${active ? "border-transparent" : "border-border/60"}`}
                      style={active ? { background: "var(--gradient-primary)", boxShadow: "var(--glow-primary)" } : {}}
                    >
                      <m.icon className={`size-5 ${active ? "text-white" : "text-cyan-glow"}`} />
                      <div className={`mt-2 text-sm font-semibold ${active ? "text-white" : ""}`}>{m.title}</div>
                      <div className={`text-[11px] leading-tight ${active ? "text-white/80" : "text-muted-foreground"}`}>{m.desc}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Method select */}
            <div className="rounded-2xl glass p-5">
              <div className="mb-3 font-display font-semibold">3. Choose methods</div>
              <div className="space-y-3">
                {[0, 1, 2].map((i) => (
                  <div key={i}>
                    <div className="mb-1 text-[11px] uppercase tracking-widest text-muted-foreground">Method {i + 1}</div>
                    <div className="relative">
                      <select
                        value={methodIds[i]}
                        onChange={(e) => {
                          const next = [...methodIds] as [string, string, string];
                          next[i] = e.target.value;
                          setMethodIds(next);
                        }}
                        className="w-full appearance-none rounded-xl border border-border/60 bg-input/60 px-3 py-2.5 text-sm text-foreground focus:border-cyan-glow/60 focus:outline-none"
                      >
                        {availableMethods.map((m) => (
                          <option key={m.id} value={m.id} className="bg-[color:var(--ocean-mid)]">{m.name} — {m.version}</option>
                        ))}
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={run}
              disabled={running || !image}
              className="group relative inline-flex w-full items-center justify-center gap-2 rounded-xl px-6 py-4 text-sm font-semibold btn-ocean disabled:cursor-not-allowed disabled:opacity-60"
            >
              {running ? <><Loader2 className="size-4 animate-spin" /> Analyzing…</> : <><Play className="size-4" /> Run Analysis</>}
            </button>
          </aside>

          {/* RIGHT PANEL */}
          <section className="min-h-[60vh]">
            <AnimatePresence mode="wait">
              {running ? (
                <LoadingScreen key="loading" step={progressStep} />
              ) : result ? (
                <ResultsPanel key="results" data={result} onZoom={setZoom} />
              ) : (
                <IdlePanel key="idle" hasImage={!!image} />
              )}
            </AnimatePresence>
          </section>
        </div>
      </main>

      {/* Fullscreen zoom modal */}
      <AnimatePresence>
        {zoom && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] grid place-items-center bg-black/85 p-6"
            onClick={() => setZoom(null)}
          >
            <motion.img
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              src={zoom}
              alt="Zoomed output"
              className="max-h-full max-w-full rounded-lg"
            />
          </motion.div>
        )}
      </AnimatePresence>

      <Footer />
    </div>
  );
}

function IdlePanel({ hasImage }: { hasImage: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="grid h-full min-h-[60vh] place-items-center rounded-2xl glass p-10 text-center"
    >
      <div>
        <div className="mx-auto grid size-16 place-items-center rounded-2xl animate-pulse-glow" style={{ background: "var(--gradient-primary)" }}>
          <Activity className="size-7 text-white" />
        </div>
        <h3 className="mt-5 font-display text-xl font-semibold">Ready to analyze</h3>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
          {hasImage ? "Pick a module, confirm the three methods, then hit Run Analysis." : "Start by uploading an underwater image on the left."}
        </p>
      </div>
    </motion.div>
  );
}

function LoadingScreen({ step }: { step: number }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="grid h-full min-h-[60vh] place-items-center rounded-2xl glass p-10"
    >
      <div className="w-full max-w-md">
        <div className="mx-auto grid size-14 place-items-center rounded-2xl" style={{ background: "var(--gradient-primary)", boxShadow: "var(--glow-primary)" }}>
          <Loader2 className="size-6 animate-spin text-white" />
        </div>
        <h3 className="mt-5 text-center font-display text-xl font-semibold">Processing your image</h3>
        <p className="mt-1 text-center text-sm text-muted-foreground">Running YOLO methods and computing metrics…</p>
        <div className="mt-8 space-y-2.5">
          {LOADING_STEPS.map((label, i) => {
            const done = step > i;
            const active = step === i + 1 || (step === 0 && i === 0);
            return (
              <div key={label} className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 ${done ? "border-accent/50 bg-accent/10" : active ? "border-cyan-glow/50 bg-cyan-glow/10" : "border-border/60"}`}>
                <div className="grid size-7 place-items-center rounded-lg" style={{ background: done ? "var(--gradient-accent)" : active ? "var(--gradient-primary)" : "transparent", border: done || active ? "none" : "1px solid var(--border)" }}>
                  {done ? <CheckCircle2 className="size-4 text-white" /> : active ? <Loader2 className="size-4 animate-spin text-white" /> : <span className="text-xs text-muted-foreground">{i + 1}</span>}
                </div>
                <div className="flex-1 text-sm">{label}</div>
                <div className="h-1.5 w-20 overflow-hidden rounded-full bg-black/40">
                  <motion.div className="h-full" style={{ background: "var(--gradient-primary)" }} initial={{ width: 0 }} animate={{ width: done ? "100%" : active ? "70%" : "0%" }} transition={{ duration: 0.5 }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}

function ResultsPanel({ data, onZoom }: { data: AnalysisResponse; onZoom: (src: string) => void }) {
  const [expanded, setExpanded] = useState<string | null>(null);
  const downloadImage = (src: string, name: string) => {
    const a = document.createElement("a");
    a.href = src; a.download = name; a.click();
  };

  const filterFor = (idx: number) => {
    // Visual differentiation between mocked method outputs
    switch (idx) {
      case 0: return "saturate(1.15) contrast(1.05)";
      case 1: return "hue-rotate(-15deg) saturate(1.2) contrast(1.1)";
      case 2: return "hue-rotate(20deg) saturate(1.35) contrast(1.15) brightness(1.05)";
      default: return "none";
    }
  };
  const overlayFor = (idx: number) => {
    switch (idx) {
      case 0: return "linear-gradient(135deg, oklch(0.62 0.18 235 / 0.15), transparent 60%)";
      case 1: return "linear-gradient(135deg, oklch(0.74 0.17 165 / 0.18), transparent 60%)";
      case 2: return "linear-gradient(135deg, oklch(0.78 0.14 210 / 0.2), transparent 60%)";
      default: return "";
    }
  };

  const bestF1 = Math.max(...data.metrics.map((m) => m.f1));

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
      {/* Header + report button */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl glass px-5 py-4">
        <div>
          <div className="text-xs uppercase tracking-widest text-cyan-glow">{data.module} results</div>
          <div className="mt-0.5 font-display text-lg font-semibold">Comparison of {data.methods.length} methods</div>
        </div>
        <button
          onClick={() => generateReport(data)}
          className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold btn-ocean"
        >
          <FileDown className="size-4" /> Download Report
        </button>
      </div>

      {/* Visual grid: original + 3 methods */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <OutputCard title="Original" subtitle="Input frame" src={data.originalImage} onZoom={onZoom} onDownload={() => downloadImage(data.originalImage, "original.png")} />
        {data.methods.map((m, idx) => (
          <OutputCard
            key={m.id}
            title={`Method ${idx + 1}`}
            subtitle={m.name}
            src={m.imageUrl}
            filter={filterFor(idx)}
            overlay={overlayFor(idx)}
            highlight={data.metrics[idx].f1 === bestF1}
            onZoom={onZoom}
            onDownload={() => downloadImage(m.imageUrl, `${m.id}.png`)}
          />
        ))}
      </div>

      {/* Compare slider */}
      <div className="rounded-2xl glass p-5">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <div className="font-display font-semibold">Image comparison slider</div>
            <div className="text-xs text-muted-foreground">Drag to compare Method 1 vs Method 3</div>
          </div>
        </div>
        <ImageCompareSlider
          left={data.originalImage}
          right={data.methods[2]?.imageUrl ?? data.originalImage}
          leftLabel="Original"
          rightLabel={data.methods[2]?.name}
        />
      </div>

      {/* Metric cards */}
      <div>
        <div className="mb-3 font-display font-semibold">Performance dashboard</div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          <MetricCard icon={Target} label="Accuracy" values={data.metrics.map((m) => m.accuracy)} format="pct" />
          <MetricCard icon={Percent} label="Precision" values={data.metrics.map((m) => m.precision)} format="pct" />
          <MetricCard icon={Activity} label="Recall" values={data.metrics.map((m) => m.recall)} format="pct" />
          <MetricCard icon={Gauge} label="F1 Score" values={data.metrics.map((m) => m.f1)} format="pct" />
          <MetricCard icon={Gauge} label="Confidence" values={data.metrics.map((m) => m.confidence)} format="pct" />
          <MetricCard icon={Timer} label="Processing" values={data.metrics.map((m) => m.processingTimeMs)} format="ms" />
          <MetricCard icon={Timer} label="Inference" values={data.metrics.map((m) => m.inferenceMs)} format="ms" />
          <MetricCard icon={Cpu} label="GPU usage" values={data.metrics.map((m) => m.gpuUsage)} format="pctInt" />
          <MetricCard icon={MemoryStick} label="Memory" values={data.metrics.map((m) => m.memoryMb)} format="mb" />
        </div>
      </div>

      {/* Charts */}
      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard title="Per-class accuracy" subtitle="Bar comparison across classes">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={data.perClass}>
              <CartesianGrid stroke="oklch(0.35 0.05 245 / 0.4)" strokeDasharray="3 3" />
              <XAxis dataKey="name" stroke="oklch(0.72 0.03 230)" fontSize={12} />
              <YAxis stroke="oklch(0.72 0.03 230)" fontSize={12} />
              <RTooltip contentStyle={tooltipStyle} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="method1" name={data.methods[0].name} fill="oklch(0.62 0.18 235)" radius={[6, 6, 0, 0]} />
              <Bar dataKey="method2" name={data.methods[1].name} fill="oklch(0.78 0.14 210)" radius={[6, 6, 0, 0]} />
              <Bar dataKey="method3" name={data.methods[2].name} fill="oklch(0.74 0.17 165)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
        <ChartCard title="Convergence" subtitle="mAP over training epochs (mocked)">
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={data.convergence}>
              <CartesianGrid stroke="oklch(0.35 0.05 245 / 0.4)" strokeDasharray="3 3" />
              <XAxis dataKey="epoch" stroke="oklch(0.72 0.03 230)" fontSize={12} />
              <YAxis stroke="oklch(0.72 0.03 230)" fontSize={12} domain={[0.5, 1]} />
              <RTooltip contentStyle={tooltipStyle} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Line type="monotone" dataKey="method1" name={data.methods[0].name} stroke="oklch(0.62 0.18 235)" strokeWidth={2.5} dot={false} />
              <Line type="monotone" dataKey="method2" name={data.methods[1].name} stroke="oklch(0.78 0.14 210)" strokeWidth={2.5} dot={false} />
              <Line type="monotone" dataKey="method3" name={data.methods[2].name} stroke="oklch(0.74 0.17 165)" strokeWidth={2.5} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
        <ChartCard title="Metric radar" subtitle="Multi-dimensional profile">
          <ResponsiveContainer width="100%" height={260}>
            <RadarChart data={[
              { k: "Acc", ...axisRow(data, "accuracy") },
              { k: "Prec", ...axisRow(data, "precision") },
              { k: "Recall", ...axisRow(data, "recall") },
              { k: "F1", ...axisRow(data, "f1") },
              { k: "Conf", ...axisRow(data, "confidence") },
            ]}>
              <PolarGrid stroke="oklch(0.35 0.05 245 / 0.4)" />
              <PolarAngleAxis dataKey="k" stroke="oklch(0.72 0.03 230)" fontSize={12} />
              <PolarRadiusAxis stroke="oklch(0.72 0.03 230)" fontSize={10} domain={[0.5, 1]} />
              <Radar name={data.methods[0].name} dataKey="m1" stroke="oklch(0.62 0.18 235)" fill="oklch(0.62 0.18 235)" fillOpacity={0.25} />
              <Radar name={data.methods[1].name} dataKey="m2" stroke="oklch(0.78 0.14 210)" fill="oklch(0.78 0.14 210)" fillOpacity={0.25} />
              <Radar name={data.methods[2].name} dataKey="m3" stroke="oklch(0.74 0.17 165)" fill="oklch(0.74 0.17 165)" fillOpacity={0.25} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
            </RadarChart>
          </ResponsiveContainer>
        </ChartCard>
        <ChartCard title="Comparison table" subtitle="All metrics at a glance">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="text-xs uppercase tracking-widest text-muted-foreground">
                  <th className="py-2 pr-3">Method</th>
                  <th className="py-2 pr-3">Acc</th>
                  <th className="py-2 pr-3">Prec</th>
                  <th className="py-2 pr-3">Recall</th>
                  <th className="py-2 pr-3">F1</th>
                  <th className="py-2 pr-3">Conf</th>
                  <th className="py-2 pr-3">Time</th>
                </tr>
              </thead>
              <tbody>
                {data.metrics.map((m) => (
                  <tr key={m.method} className="border-t border-border/60">
                    <td className="py-2 pr-3 font-medium">{m.method}</td>
                    <td className="py-2 pr-3">{(m.accuracy * 100).toFixed(1)}%</td>
                    <td className="py-2 pr-3">{(m.precision * 100).toFixed(1)}%</td>
                    <td className="py-2 pr-3">{(m.recall * 100).toFixed(1)}%</td>
                    <td className="py-2 pr-3">
                      <span className={m.f1 === bestF1 ? "rounded-md px-2 py-0.5 text-white" : ""} style={m.f1 === bestF1 ? { background: "var(--gradient-primary)" } : {}}>{(m.f1 * 100).toFixed(1)}%</span>
                    </td>
                    <td className="py-2 pr-3">{(m.confidence * 100).toFixed(1)}%</td>
                    <td className="py-2 pr-3">{m.processingTimeMs}ms</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </ChartCard>
      </div>

      {/* Method detail cards */}
      <div>
        <div className="mb-3 font-display font-semibold">Method details</div>
        <div className="space-y-3">
          {data.methods.map((m, idx) => {
            const open = expanded === m.id;
            return (
              <div key={m.id} className="overflow-hidden rounded-2xl glass">
                <button onClick={() => setExpanded(open ? null : m.id)} className="flex w-full items-center gap-4 px-5 py-4 text-left">
                  <div className="grid size-10 place-items-center rounded-xl" style={{ background: "var(--gradient-primary)" }}>
                    <span className="font-mono text-sm text-white">{idx + 1}</span>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <div className="font-display font-semibold">{m.name}</div>
                      <span className="rounded-md border border-accent/40 bg-accent/10 px-1.5 py-0.5 text-[10px] uppercase tracking-widest text-accent">{m.status}</span>
                    </div>
                    <div className="text-xs text-muted-foreground">{m.version} · {m.framework} · {m.processingTimeMs}ms</div>
                  </div>
                  <ChevronDown className={`size-4 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`} />
                </button>
                <AnimatePresence initial={false}>
                  {open && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }} className="border-t border-border/60">
                      <div className="grid gap-4 p-5 md:grid-cols-3">
                        <div className="md:col-span-3">
                          <div className="text-xs uppercase tracking-widest text-muted-foreground">Description</div>
                          <p className="mt-1 text-sm">{m.description}</p>
                        </div>
                        <DetailList title="Advantages" items={m.advantages} tone="accent" />
                        <DetailList title="Limitations" items={m.limitations} tone="warn" />
                        <div>
                          <div className="text-xs uppercase tracking-widest text-muted-foreground">Runtime</div>
                          <ul className="mt-2 space-y-1 text-sm">
                            <li>YOLO version: <span className="font-mono">{m.version}</span></li>
                            <li>Framework: <span className="font-mono">{m.framework}</span></li>
                            <li>Processing time: <span className="font-mono">{m.processingTimeMs}ms</span></li>
                            <li>Status: <span className="font-mono">{m.status}</span></li>
                          </ul>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}

function axisRow(d: AnalysisResponse, k: keyof AnalysisResponse["metrics"][number]) {
  return { m1: d.metrics[0][k] as number, m2: d.metrics[1][k] as number, m3: d.metrics[2][k] as number };
}

const tooltipStyle: React.CSSProperties = {
  background: "oklch(0.19 0.05 250 / 0.95)",
  border: "1px solid oklch(0.35 0.05 245 / 0.6)",
  borderRadius: 12,
  color: "oklch(0.97 0.01 220)",
  fontSize: 12,
};

function OutputCard({ title, subtitle, src, filter, overlay, highlight, onZoom, onDownload }: { title: string; subtitle: string; src: string; filter?: string; overlay?: string; highlight?: boolean; onZoom: (s: string) => void; onDownload: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`group relative overflow-hidden rounded-2xl glass p-3 transition-all hover:-translate-y-1 ${highlight ? "ring-2 ring-accent/60" : ""}`}
    >
      {highlight && <div className="absolute right-3 top-3 z-10 rounded-md px-2 py-0.5 text-[10px] font-semibold uppercase tracking-widest text-white" style={{ background: "var(--gradient-accent)" }}>Best F1</div>}
      <div className="relative aspect-square overflow-hidden rounded-xl bg-black">
        <img src={src} alt={title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" style={{ filter }} />
        {overlay && <div className="pointer-events-none absolute inset-0" style={{ background: overlay }} />}
        <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity group-hover:opacity-100" style={{ background: "linear-gradient(180deg, transparent 60%, oklch(0 0 0 / 0.75))" }} />
        <div className="absolute inset-x-0 bottom-0 flex justify-end gap-1 p-2 opacity-0 transition-opacity group-hover:opacity-100">
          <IconBtn onClick={() => onZoom(src)} label="Zoom"><ZoomIn className="size-3.5" /></IconBtn>
          <IconBtn onClick={() => onZoom(src)} label="Fullscreen"><Maximize2 className="size-3.5" /></IconBtn>
          <IconBtn onClick={onDownload} label="Download"><Download className="size-3.5" /></IconBtn>
        </div>
      </div>
      <div className="mt-3 px-1">
        <div className="text-[11px] uppercase tracking-widest text-cyan-glow">{title}</div>
        <div className="truncate text-sm font-semibold">{subtitle}</div>
      </div>
    </motion.div>
  );
}

function IconBtn({ children, onClick, label }: { children: React.ReactNode; onClick: () => void; label: string }) {
  return (
    <button onClick={onClick} aria-label={label} className="grid size-7 place-items-center rounded-md bg-white/90 text-slate-900 shadow hover:bg-white">
      {children}
    </button>
  );
}

function MetricCard({ icon: Icon, label, values, format }: { icon: React.ComponentType<{ className?: string }>; label: string; values: number[]; format: "pct" | "pctInt" | "ms" | "mb" }) {
  const best = format === "ms" ? Math.min(...values) : Math.max(...values);
  const bestIdx = values.indexOf(best);
  const fmt = (v: number) => {
    if (format === "pct") return `${(v * 100).toFixed(1)}%`;
    if (format === "pctInt") return `${Math.round(v)}%`;
    if (format === "ms") return `${v}ms`;
    return `${v}MB`;
  };
  return (
    <div className="rounded-2xl glass p-4">
      <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-muted-foreground">
        <Icon className="size-3.5 text-cyan-glow" /> {label}
      </div>
      <div className="mt-3 space-y-1.5">
        {values.map((v, i) => (
          <div key={i} className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">M{i + 1}</span>
            <span className={`font-mono ${i === bestIdx ? "text-accent" : ""}`}>{fmt(v)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function ChartCard({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl glass p-5">
      <div className="mb-3">
        <div className="font-display font-semibold">{title}</div>
        {subtitle && <div className="text-xs text-muted-foreground">{subtitle}</div>}
      </div>
      {children}
    </div>
  );
}

function DetailList({ title, items, tone }: { title: string; items: string[]; tone: "accent" | "warn" }) {
  return (
    <div>
      <div className="text-xs uppercase tracking-widest text-muted-foreground">{title}</div>
      <ul className="mt-2 space-y-1.5 text-sm">
        {items.map((it) => (
          <li key={it} className="flex gap-2">
            <span className={`mt-1.5 size-1.5 shrink-0 rounded-full ${tone === "accent" ? "bg-accent" : "bg-destructive"}`} />
            {it}
          </li>
        ))}
      </ul>
    </div>
  );
}