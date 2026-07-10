import { motion } from "framer-motion";

/** Animated caustics + floating particle background evoking underwater light. */
export function OceanBackground({ dense = false }: { dense?: boolean }) {
  const bubbles = Array.from({ length: dense ? 24 : 14 });
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <div
        className="absolute inset-0 animate-caustics"
        style={{
          background:
            "radial-gradient(60% 40% at 30% 20%, oklch(0.78 0.14 210 / 0.25), transparent 60%), radial-gradient(50% 45% at 75% 70%, oklch(0.74 0.17 165 / 0.18), transparent 65%), radial-gradient(40% 30% at 50% 100%, oklch(0.62 0.18 235 / 0.35), transparent 70%)",
        }}
      />
      <div className="absolute inset-0 opacity-40 mix-blend-screen"
        style={{
          backgroundImage:
            "repeating-linear-gradient(115deg, transparent 0 22px, oklch(0.78 0.14 210 / 0.05) 22px 24px)",
        }}
      />
      {bubbles.map((_, i) => {
        const size = 4 + Math.random() * 10;
        const left = Math.random() * 100;
        const delay = Math.random() * 8;
        const duration = 10 + Math.random() * 12;
        return (
          <motion.span
            key={i}
            initial={{ y: "110vh", opacity: 0 }}
            animate={{ y: "-10vh", opacity: [0, 0.6, 0.9, 0] }}
            transition={{ duration, delay, repeat: Infinity, ease: "linear" }}
            className="absolute rounded-full"
            style={{
              left: `${left}%`,
              width: size,
              height: size,
              background: "radial-gradient(circle, oklch(0.95 0.03 210 / 0.85), oklch(0.78 0.14 210 / 0.15))",
              boxShadow: "0 0 12px oklch(0.78 0.14 210 / 0.55)",
            }}
          />
        );
      })}
    </div>
  );
}