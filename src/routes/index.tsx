import { createFileRoute } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Sparkles,
  Fish,
  Scan,
  Layers,
  Tags,
  Wand2,
  BarChart3,
  Gauge,
  ShieldCheck,
  Zap,
  FileDown,
} from "lucide-react";
import { Nav } from "@/components/site/Nav";
import { Footer } from "@/components/site/Footer";
import { OceanBackground } from "@/components/site/OceanBackground";
import heroImg from "@/assets/hero-underwater.jpg";

export const Route = createFileRoute("/")({
  component: Index,
});

const MODULES = [
  { icon: Scan, title: "Annotation", desc: "YOLO Object Detection on marine species and debris." },
  { icon: Layers, title: "Segmentation", desc: "Pixel-precise instance masks for reefs and fish." },
  { icon: Tags, title: "Classification", desc: "Fine-grained species identification with YOLO-cls." },
  { icon: Wand2, title: "Enhancement", desc: "Color restoration & dehazing paired with YOLO." },
];

const FEATURES = [
  { icon: BarChart3, title: "Side-by-side comparison", desc: "Run three methods on the same frame and compare every metric visually." },
  { icon: Gauge, title: "Research-grade metrics", desc: "Accuracy, precision, recall, F1, confidence, latency and memory footprint." },
  { icon: ShieldCheck, title: "Reproducible reports", desc: "Export a polished PDF report with inputs, outputs, charts and conclusions." },
  { icon: Zap, title: "Interactive visualizations", desc: "Zoom, fullscreen and image-comparison sliders for deep visual inspection." },
  { icon: Fish, title: "Marine-native models", desc: "Curated catalog of YOLO variants tuned for underwater conditions." },
  { icon: FileDown, title: "REST-ready backend", desc: "Frontend speaks REST — plug in FastAPI + Ultralytics when you're ready." },
];

function Index() {
  return (
    <div className="relative min-h-screen overflow-hidden" style={{ background: "var(--gradient-ocean)" }}>
      <Nav />

      {/* Hero */}
      <section className="relative isolate pt-40 pb-24 sm:pt-48 sm:pb-32">
        <div className="absolute inset-0 -z-10">
          <img
            src={heroImg}
            alt=""
            width={1920}
            height={1080}
            className="h-full w-full object-cover opacity-45"
          />
          <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, transparent 0%, oklch(0.12 0.05 255 / 0.85) 70%, oklch(0.12 0.05 255) 100%)" }} />
        </div>
        <OceanBackground dense />

        <div className="relative mx-auto max-w-6xl px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mx-auto inline-flex items-center gap-2 rounded-full glass px-4 py-1.5 text-xs font-medium text-cyan-glow"
          >
            <Sparkles className="size-3.5" />
            Research preview · YOLOv8 · YOLOv9 · SAM hybrid
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="mt-6 font-display text-4xl font-semibold leading-[1.05] tracking-tight sm:text-6xl md:text-7xl"
          >
            AI Underwater Image
            <br />
            <span className="text-gradient">Analysis & Visualization</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg"
          >
            Compare multiple YOLO-based methods through interactive visualization and performance analysis. Built for marine researchers, conferences and reviewers.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="mt-10 flex flex-wrap items-center justify-center gap-3"
          >
            <Link
              to="/analyze"
              className="group inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold btn-ocean"
            >
              Start Analysis
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <a
              href="#features"
              className="inline-flex items-center gap-2 rounded-xl border border-border/70 glass px-6 py-3 text-sm font-medium text-foreground hover:border-cyan-glow/60"
            >
              Learn more
            </a>
          </motion.div>

          {/* stat strip */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="mx-auto mt-16 grid max-w-4xl grid-cols-2 gap-3 sm:grid-cols-4"
          >
            {[
              { k: "12+", v: "YOLO variants" },
              { k: "4", v: "Analysis modules" },
              { k: "9", v: "Metrics tracked" },
              { k: "PDF", v: "Auto reports" },
            ].map((s) => (
              <div key={s.v} className="rounded-2xl glass px-4 py-4">
                <div className="font-display text-2xl font-semibold text-foreground">{s.k}</div>
                <div className="text-xs uppercase tracking-widest text-muted-foreground">{s.v}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* About */}
      <section id="about" className="relative mx-auto max-w-6xl px-6 py-24">
        <div className="grid gap-10 md:grid-cols-2 md:items-center">
          <div>
            <div className="text-xs uppercase tracking-[0.22em] text-cyan-glow">About the platform</div>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
              A visual lab bench for underwater vision research
            </h2>
            <p className="mt-5 text-muted-foreground">
              DeepSight isn't a training tool — it's a demonstration and comparison layer. Upload an underwater image, pick a module, and evaluate three YOLO-based methods side-by-side with rigorous metrics and shareable reports.
            </p>
            <ul className="mt-6 space-y-3 text-sm text-muted-foreground">
              {["No code ever exposed to reviewers", "Interactive sliders, zoom & fullscreen", "REST API — model-agnostic backend"].map((t) => (
                <li key={t} className="flex gap-3">
                  <span className="mt-1 size-1.5 rounded-full bg-accent" />
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <div className="relative">
            <div className="absolute -inset-4 rounded-3xl opacity-60 blur-3xl" style={{ background: "var(--gradient-accent)" }} />
            <div className="relative overflow-hidden rounded-3xl glass-strong p-2">
              <img src={heroImg} alt="Underwater scene" width={1920} height={1080} loading="lazy" className="h-72 w-full rounded-2xl object-cover sm:h-96" />
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="relative mx-auto max-w-7xl px-6 py-20">
        <div className="text-center">
          <div className="text-xs uppercase tracking-[0.22em] text-cyan-glow">Features</div>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">Everything a reviewer expects</h2>
        </div>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.5, delay: i * 0.05 }}
              className="group rounded-2xl glass p-6 transition-all hover:-translate-y-1 hover:border-cyan-glow/50"
            >
              <div className="grid size-11 place-items-center rounded-xl" style={{ background: "var(--gradient-primary)" }}>
                <f.icon className="size-5 text-white" />
              </div>
              <div className="mt-4 font-display text-lg font-semibold">{f.title}</div>
              <div className="mt-1.5 text-sm text-muted-foreground">{f.desc}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Modules */}
      <section id="modules" className="relative mx-auto max-w-7xl px-6 py-20">
        <div className="text-center">
          <div className="text-xs uppercase tracking-[0.22em] text-cyan-glow">Supported modules</div>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">Four ways to look at the ocean</h2>
        </div>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {MODULES.map((m, i) => (
            <motion.div
              key={m.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.5, delay: i * 0.06 }}
              className="relative overflow-hidden rounded-2xl glass p-6 transition-all hover:-translate-y-1"
            >
              <div className="absolute -right-8 -top-8 size-32 rounded-full opacity-20 blur-2xl" style={{ background: "var(--gradient-accent)" }} />
              <m.icon className="size-8 text-cyan-glow" />
              <div className="mt-4 font-display text-xl font-semibold">{m.title}</div>
              <div className="mt-1 text-sm text-muted-foreground">{m.desc}</div>
            </motion.div>
          ))}
        </div>

        <div className="mt-14 flex justify-center">
          <Link to="/analyze" className="inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold btn-ocean">
            Launch the workbench <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}
