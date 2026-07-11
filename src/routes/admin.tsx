import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Shield, Users, Activity, Loader2, AlertTriangle } from "lucide-react";
import { OceanBackground } from "@/components/site/OceanBackground";
import { Nav } from "@/components/site/Nav";
import { Footer } from "@/components/site/Footer";
import { useAuth } from "@/lib/auth-context";
import { listAllAnalyses, listUsers, getHealth, apiConfigured, type AnalysisSummary, type AdminUser } from "@/services/api";
import { toast } from "sonner";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin dashboard — DeepSight" },
      { name: "description", content: "Administrative view of DeepSight users, analyses and system health." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminPage,
});

function AdminPage() {
  const { user, loading, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [analyses, setAnalyses] = useState<AnalysisSummary[]>([]);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [health, setHealth] = useState<{ status: string; inferenceUrl?: string } | null>(null);
  const [busy, setBusy] = useState(true);

  useEffect(() => {
    if (loading) return;
    if (!user) { navigate({ to: "/auth" }); return; }
    if (!isAdmin) { setBusy(false); return; }
    let cancelled = false;
    (async () => {
      try {
        const [a, u, h] = await Promise.all([listAllAnalyses(), listUsers(), getHealth()]);
        if (cancelled) return;
        setAnalyses(a); setUsers(u); setHealth(h);
      } catch (e) { toast.error("Failed to load admin data", { description: (e as Error).message }); }
      finally { if (!cancelled) setBusy(false); }
    })();
    return () => { cancelled = true; };
  }, [user, loading, isAdmin, navigate]);

  return (
    <div className="relative min-h-screen" style={{ background: "var(--gradient-ocean)" }}>
      <OceanBackground />
      <Nav />
      <main className="relative mx-auto max-w-7xl px-4 pt-28 pb-16 sm:px-6 lg:pt-32">
        <div className="mb-8">
          <div className="text-xs uppercase tracking-[0.22em] text-cyan-glow">Admin</div>
          <h1 className="mt-2 flex items-center gap-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            <Shield className="size-8 text-cyan-glow" /> Dashboard
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">Overview of platform activity, user accounts and inference service health. Requires the <code className="font-mono">admin</code> custom claim on your Firebase user.</p>
        </div>

        {!isAdmin && !loading ? (
          <div className="flex items-start gap-3 rounded-2xl glass p-6 text-sm text-amber-200">
            <AlertTriangle className="mt-0.5 size-5 shrink-0 text-amber-300" />
            <div>
              <div className="font-semibold text-amber-100">Access denied</div>
              <div className="mt-1 text-amber-200/80">Your account does not have the <code className="font-mono">admin</code> custom claim. Set it from the FastAPI admin tool or with <code className="font-mono">firebase-admin</code>.</div>
            </div>
          </div>
        ) : busy ? (
          <div className="grid place-items-center rounded-2xl glass p-14 text-muted-foreground"><Loader2 className="mr-2 inline size-5 animate-spin" /> Loading admin data…</div>
        ) : (
          <div className="space-y-6">
            {!apiConfigured && (
              <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-amber-200">
                <strong>Backend not connected.</strong> Set <code className="font-mono">VITE_API_BASE_URL</code> for live data.
              </div>
            )}

            <div className="grid gap-4 md:grid-cols-3">
              <StatCard icon={Users} label="Total users" value={users.length} />
              <StatCard icon={Activity} label="Total analyses" value={analyses.length} />
              <StatCard icon={Shield} label="Admins" value={users.filter((u) => u.role === "admin").length} />
            </div>

            <div className="rounded-2xl glass p-5">
              <div className="mb-3 flex items-center justify-between">
                <div className="font-display font-semibold">Inference service</div>
                <span className={`rounded-md px-2 py-0.5 text-[11px] uppercase tracking-widest ${health?.status === "ok" ? "bg-accent/20 text-accent" : "bg-amber-500/20 text-amber-200"}`}>{health?.status ?? "unknown"}</span>
              </div>
              <div className="grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
                <div><span className="text-foreground">Inference URL:</span> <code className="font-mono text-xs">{health?.inferenceUrl ?? "(not exposed)"}</code></div>
                <div><span className="text-foreground">API base:</span> <code className="font-mono text-xs">{import.meta.env.VITE_API_BASE_URL || "(mock mode)"}</code></div>
              </div>
            </div>

            <div className="rounded-2xl glass p-5">
              <div className="mb-3 font-display font-semibold">Recent analyses</div>
              <Table
                headers={["When", "Module", "Best method", "F1", "User"]}
                rows={analyses.slice(0, 25).map((a) => [
                  new Date(a.createdAt).toLocaleString(),
                  a.module,
                  a.bestMethod,
                  a.bestF1.toFixed(3),
                  a.userEmail ?? a.userId ?? "—",
                ])}
                empty="No analyses recorded yet."
              />
            </div>

            <div className="rounded-2xl glass p-5">
              <div className="mb-3 font-display font-semibold">Users</div>
              <Table
                headers={["Email", "Role", "Analyses", "Created", "Last login"]}
                rows={users.map((u) => [
                  u.email,
                  u.role,
                  String(u.analysisCount),
                  new Date(u.createdAt).toLocaleDateString(),
                  u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleDateString() : "—",
                ])}
                empty="No users found."
              />
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}

function StatCard({ icon: Icon, label, value }: { icon: React.ComponentType<{ className?: string }>; label: string; value: number }) {
  return (
    <div className="rounded-2xl glass p-5">
      <div className="flex items-center gap-3">
        <div className="grid size-10 place-items-center rounded-xl" style={{ background: "var(--gradient-primary)" }}><Icon className="size-5 text-white" /></div>
        <div>
          <div className="text-[11px] uppercase tracking-widest text-muted-foreground">{label}</div>
          <div className="font-display text-2xl font-semibold">{value}</div>
        </div>
      </div>
    </div>
  );
}

function Table({ headers, rows, empty }: { headers: string[]; rows: (string | number)[][]; empty: string }) {
  if (rows.length === 0) return <div className="rounded-lg border border-dashed border-border/60 p-6 text-center text-sm text-muted-foreground">{empty}</div>;
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-border/60 text-[11px] uppercase tracking-widest text-muted-foreground">
            {headers.map((h) => <th key={h} className="px-2 py-2 font-medium">{h}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-b border-border/30 last:border-none">
              {r.map((cell, j) => <td key={j} className="px-2 py-2">{cell}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}