import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import { Waves, Mail, Lock, Loader2, AlertTriangle } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { OceanBackground } from "@/components/site/OceanBackground";
import { toast } from "sonner";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in — DeepSight Underwater AI" },
      { name: "description", content: "Sign in to DeepSight to run underwater YOLO analyses and view your history." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const { signInEmail, signUpEmail, signInGoogle, resetPassword, configured } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!configured) { toast.error("Firebase is not configured on this build."); return; }
    setBusy(true);
    try {
      if (mode === "signin") await signInEmail(email, password);
      else await signUpEmail(email, password);
      toast.success(mode === "signin" ? "Welcome back" : "Account created");
      navigate({ to: "/analyze" });
    } catch (e) {
      toast.error("Authentication failed", { description: (e as Error).message });
    } finally { setBusy(false); }
  };

  const onGoogle = async () => {
    if (!configured) { toast.error("Firebase is not configured on this build."); return; }
    setBusy(true);
    try { await signInGoogle(); navigate({ to: "/analyze" }); }
    catch (e) { toast.error("Google sign-in failed", { description: (e as Error).message }); }
    finally { setBusy(false); }
  };

  const onReset = async () => {
    if (!email) { toast.error("Enter your email first."); return; }
    try { await resetPassword(email); toast.success("Password reset email sent"); }
    catch (e) { toast.error("Reset failed", { description: (e as Error).message }); }
  };

  return (
    <div className="relative min-h-screen" style={{ background: "var(--gradient-ocean)" }}>
      <OceanBackground />
      <main className="relative mx-auto grid min-h-screen max-w-md place-items-center px-4">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="w-full rounded-2xl glass p-7">
          <Link to="/" className="mb-6 flex items-center gap-2">
            <div className="grid size-9 place-items-center rounded-xl" style={{ background: "var(--gradient-primary)", boxShadow: "var(--glow-primary)" }}>
              <Waves className="size-5 text-white" strokeWidth={2.4} />
            </div>
            <div className="font-display font-semibold">DeepSight</div>
          </Link>
          <h1 className="font-display text-2xl font-semibold">{mode === "signin" ? "Welcome back" : "Create your account"}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{mode === "signin" ? "Sign in to run analyses and access your history." : "Sign up to save analyses to your workspace."}</p>

          {!configured && (
            <div className="mt-4 flex items-start gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-200">
              <AlertTriangle className="mt-0.5 size-4 shrink-0" />
              <span>Firebase Web SDK config is missing. Set <code className="font-mono">VITE_FIREBASE_*</code> variables to enable sign-in.</span>
            </div>
          )}

          <form onSubmit={onSubmit} className="mt-6 space-y-3">
            <label className="block">
              <span className="mb-1 block text-xs uppercase tracking-widest text-muted-foreground">Email</span>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-xl border border-border/60 bg-input/60 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-cyan-glow/60" placeholder="you@example.com" />
              </div>
            </label>
            <label className="block">
              <span className="mb-1 block text-xs uppercase tracking-widest text-muted-foreground">Password</span>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <input type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} className="w-full rounded-xl border border-border/60 bg-input/60 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-cyan-glow/60" placeholder="••••••••" />
              </div>
            </label>
            <button type="submit" disabled={busy} className="inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold btn-ocean disabled:opacity-60">
              {busy ? <Loader2 className="size-4 animate-spin" /> : null}
              {mode === "signin" ? "Sign in" : "Create account"}
            </button>
          </form>

          <div className="my-4 flex items-center gap-3 text-[10px] uppercase tracking-widest text-muted-foreground">
            <div className="h-px flex-1 bg-border/60" /> or <div className="h-px flex-1 bg-border/60" />
          </div>
          <button onClick={onGoogle} disabled={busy} className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-border/60 bg-black/20 px-4 py-2.5 text-sm font-medium hover:border-cyan-glow/60 disabled:opacity-60">
            <svg className="size-4" viewBox="0 0 24 24" aria-hidden><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.9 32.6 29.4 36 24 36c-6.6 0-12-5.4-12-12S17.4 12 24 12c3 0 5.8 1.1 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 16 19 12 24 12c3 0 5.8 1.1 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4c-7.6 0-14.2 4.3-17.7 10.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.5-5.2l-6.2-5.2C29.3 34.9 26.8 36 24 36c-5.3 0-9.8-3.3-11.4-8L6 33.1C9.5 39.7 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.7 2-2 3.8-3.8 5.2l6.2 5.2C41 34.3 44 29.6 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>
            Continue with Google
          </button>

          <div className="mt-5 flex items-center justify-between text-xs">
            <button type="button" onClick={() => setMode(mode === "signin" ? "signup" : "signin")} className="text-cyan-glow hover:underline">
              {mode === "signin" ? "Create an account" : "I already have an account"}
            </button>
            {mode === "signin" && (
              <button type="button" onClick={onReset} className="text-muted-foreground hover:text-foreground">Forgot password?</button>
            )}
          </div>
        </motion.div>
      </main>
    </div>
  );
}