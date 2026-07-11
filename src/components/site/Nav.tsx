import { Link, useRouterState } from "@tanstack/react-router";
import { Waves, LogOut, User as UserIcon, Shield, History as HistoryIcon } from "lucide-react";
import { useAuth } from "@/lib/auth-context";

export function Nav() {
  const { user, isAdmin, signOut } = useAuth();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const linkCls = (path: string) => `transition-colors ${pathname === path ? "text-foreground" : "hover:text-foreground"}`;

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div className="mx-auto mt-4 flex max-w-7xl items-center justify-between rounded-2xl glass px-4 py-3 sm:px-6">
        <Link to="/" className="flex items-center gap-2">
          <div className="grid size-9 place-items-center rounded-xl" style={{ background: "var(--gradient-primary)", boxShadow: "var(--glow-primary)" }}>
            <Waves className="size-5 text-white" strokeWidth={2.4} />
          </div>
          <div className="leading-tight">
            <div className="font-display text-base font-semibold tracking-tight text-foreground">DeepSight</div>
            <div className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Underwater AI Lab</div>
          </div>
        </Link>
        <nav className="hidden items-center gap-7 text-sm text-muted-foreground md:flex">
          <Link to="/analyze" className={linkCls("/analyze")}>Workbench</Link>
          {user && <Link to="/history" className={linkCls("/history")}><span className="inline-flex items-center gap-1.5"><HistoryIcon className="size-3.5" /> History</span></Link>}
          {isAdmin && <Link to="/admin" className={linkCls("/admin")}><span className="inline-flex items-center gap-1.5"><Shield className="size-3.5" /> Admin</span></Link>}
        </nav>
        <div className="flex items-center gap-2">
          {user ? (
            <>
              <div className="hidden items-center gap-1.5 rounded-xl border border-border/60 bg-black/20 px-2.5 py-1.5 text-xs text-muted-foreground sm:inline-flex" title={user.email ?? undefined}>
                <UserIcon className="size-3.5" />
                <span className="max-w-[140px] truncate">{user.displayName || user.email}</span>
              </div>
              <button onClick={() => void signOut()} className="inline-flex items-center gap-1.5 rounded-xl border border-border/60 px-3 py-1.5 text-xs hover:border-destructive hover:text-destructive">
                <LogOut className="size-3.5" /> Sign out
              </button>
            </>
          ) : (
            <Link to="/auth" className="rounded-xl px-4 py-2 text-sm font-semibold btn-ocean">Sign in</Link>
          )}
        </div>
      </div>
    </header>
  );
}