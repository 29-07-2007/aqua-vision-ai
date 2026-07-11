import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { History, Trash2, ExternalLink, Loader2, ImageOff } from "lucide-react";
import { OceanBackground } from "@/components/site/OceanBackground";
import { Nav } from "@/components/site/Nav";
import { Footer } from "@/components/site/Footer";
import { useAuth } from "@/lib/auth-context";
import { listMyAnalyses, deleteAnalysis, apiConfigured, type AnalysisSummary } from "@/services/api";
import { toast } from "sonner";

export const Route = createFileRoute("/history")({
  head: () => ({
    meta: [
      { title: "Analysis history — DeepSight" },
      { name: "description", content: "Browse and re-open your past underwater image analyses." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: HistoryPage,
});

function HistoryPage() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [items, setItems] = useState<AnalysisSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user) { navigate({ to: "/auth" }); return; }
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const data = await listMyAnalyses();
        if (!cancelled) setItems(data);
      } catch (e) {
        toast.error("Failed to load history", { description: (e as Error).message });
      } finally { if (!cancelled) setLoading(false); }
    })();
    return () => { cancelled = true; };
  }, [user, authLoading, navigate]);

  const onDelete = async (id: string) => {
    if (!confirm("Delete this analysis? This cannot be undone.")) return;
    try {
      await deleteAnalysis(id);
      setItems((prev) => prev.filter((i) => i.id !== id));
      toast.success("Analysis deleted");
    } catch (e) { toast.error("Delete failed", { description: (e as Error).message }); }
  };

  return (
    <div className="relative min-h-screen" style={{ background: "var(--gradient-ocean)" }}>
      <OceanBackground />
      <Nav />
      <main className="relative mx-auto max-w-7xl px-4 pt-28 pb-16 sm:px-6 lg:pt-32">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <div className="text-xs uppercase tracking-[0.22em] text-cyan-glow">History</div>
            <h1 className="mt-2 flex items-center gap-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
              <History className="size-8 text-cyan-glow" /> Your past analyses
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-muted-foreground">Every analysis you run is persisted in Firestore against your account. Re-open one to inspect the results dashboard again.</p>
          </div>
        </div>

        {!apiConfigured && (
          <div className="mb-6 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-amber-200">
            <strong>Backend not connected.</strong> Set <code className="font-mono">VITE_API_BASE_URL</code> to your FastAPI endpoint to load real history.
          </div>
        )}

        {loading ? (
          <div className="grid place-items-center rounded-2xl glass p-14 text-muted-foreground"><Loader2 className="mr-2 inline size-5 animate-spin" /> Loading history…</div>
        ) : items.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((it) => (
              <motion.div key={it.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="group overflow-hidden rounded-2xl glass">
                <div className="relative aspect-video bg-black/40">
                  {it.thumbnailUrl ? (
                    <img src={it.thumbnailUrl} alt="thumbnail" className="h-full w-full object-cover" />
                  ) : (
                    <div className="grid h-full w-full place-items-center text-muted-foreground"><ImageOff className="size-6" /></div>
                  )}
                  <div className="absolute left-3 top-3 rounded-md bg-black/60 px-2 py-1 text-[10px] uppercase tracking-widest text-cyan-glow">{it.module}</div>
                </div>
                <div className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="text-sm font-semibold">{it.bestMethod}</div>
                    <div className="rounded-md border border-border/60 px-2 py-0.5 text-[11px] text-muted-foreground">F1 {it.bestF1.toFixed(3)}</div>
                  </div>
                  <div className="mt-1 text-xs text-muted-foreground">{new Date(it.createdAt).toLocaleString()}</div>
                  <div className="mt-3 flex items-center gap-2">
                    <Link to="/analyze" search={{ id: it.id } as never} className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg glass-strong px-3 py-1.5 text-xs font-medium hover:border-cyan-glow/60">
                      <ExternalLink className="size-3.5" /> Open
                    </Link>
                    <button onClick={() => onDelete(it.id)} className="inline-flex items-center gap-1 rounded-lg border border-border/60 px-2.5 py-1.5 text-xs text-muted-foreground hover:border-destructive hover:text-destructive">
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}

function EmptyState() {
  return (
    <div className="grid place-items-center rounded-2xl glass p-14 text-center">
      <div>
        <History className="mx-auto size-10 text-cyan-glow" />
        <div className="mt-4 font-display text-lg font-semibold">No analyses yet</div>
        <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">Run your first analysis from the workbench and it will appear here.</p>
        <Link to="/analyze" className="mt-4 inline-flex rounded-xl px-4 py-2 text-sm font-semibold btn-ocean">Go to Workbench</Link>
      </div>
    </div>
  );
}