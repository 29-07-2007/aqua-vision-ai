import { Link } from "@tanstack/react-router";
import { Waves } from "lucide-react";

export function Nav() {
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
          <a href="#features" className="hover:text-foreground transition-colors">Features</a>
          <a href="#modules" className="hover:text-foreground transition-colors">Modules</a>
          <a href="#about" className="hover:text-foreground transition-colors">About</a>
        </nav>
        <Link
          to="/analyze"
          className="rounded-xl px-4 py-2 text-sm font-semibold btn-ocean"
        >
          Start Analysis
        </Link>
      </div>
    </header>
  );
}