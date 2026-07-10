import { Waves, Github, BookOpen, Mail } from "lucide-react";

export function Footer() {
  return (
    <footer className="relative z-10 border-t border-border/60 bg-[color:var(--ocean-deep)]/60 backdrop-blur">
      <div className="mx-auto grid max-w-7xl gap-8 px-6 py-12 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2">
            <div className="grid size-9 place-items-center rounded-xl" style={{ background: "var(--gradient-primary)" }}>
              <Waves className="size-5 text-white" />
            </div>
            <span className="font-display text-lg font-semibold">DeepSight</span>
          </div>
          <p className="mt-3 max-w-md text-sm text-muted-foreground">
            A research-grade visualization platform for benchmarking YOLO-based methods on underwater imagery. Built for reviewers, conferences and marine AI labs.
          </p>
        </div>
        <div>
          <div className="mb-3 text-xs uppercase tracking-widest text-muted-foreground">Platform</div>
          <ul className="space-y-2 text-sm">
            <li><a href="#modules" className="hover:text-foreground">Modules</a></li>
            <li><a href="#features" className="hover:text-foreground">Features</a></li>
            <li><a href="/analyze" className="hover:text-foreground">Analysis</a></li>
          </ul>
        </div>
        <div>
          <div className="mb-3 text-xs uppercase tracking-widest text-muted-foreground">Resources</div>
          <ul className="space-y-2 text-sm">
            <li className="flex items-center gap-2"><BookOpen className="size-4" /> Documentation</li>
            <li className="flex items-center gap-2"><Github className="size-4" /> Source code</li>
            <li className="flex items-center gap-2"><Mail className="size-4" /> research@deepsight.ai</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border/60 py-4 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} DeepSight Research — Underwater Vision AI
      </div>
    </footer>
  );
}