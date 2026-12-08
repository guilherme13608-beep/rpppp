"use client";

const FIREFLIES = [
  { left: "7%", top: "22%", size: 4, duration: "9s", delay: "0s", tone: "gold" },
  { left: "16%", top: "68%", size: 3, duration: "12s", delay: "1.5s", tone: "emerald" },
  { left: "24%", top: "34%", size: 5, duration: "11s", delay: "0.7s", tone: "gold" },
  { left: "35%", top: "80%", size: 3, duration: "13s", delay: "2.4s", tone: "gold" },
  { left: "48%", top: "18%", size: 4, duration: "10s", delay: "3.1s", tone: "emerald" },
  { left: "58%", top: "55%", size: 3, duration: "14s", delay: "0.4s", tone: "gold" },
  { left: "67%", top: "28%", size: 5, duration: "11.5s", delay: "2.1s", tone: "gold" },
  { left: "76%", top: "74%", size: 4, duration: "12.5s", delay: "1.2s", tone: "emerald" },
  { left: "86%", top: "40%", size: 3, duration: "9.5s", delay: "2.9s", tone: "gold" },
  { left: "92%", top: "64%", size: 4, duration: "13.5s", delay: "0.8s", tone: "gold" },
  { left: "41%", top: "46%", size: 3, duration: "15s", delay: "4s", tone: "emerald" },
  { left: "12%", top: "86%", size: 4, duration: "10.5s", delay: "1.9s", tone: "gold" },
] as const;

export function ForestAtmosphere() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Gradiente principal de floresta profunda -> esmeralda sombria -> terra/madeira */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 85% 60% at 50% -5%, rgba(30, 66, 46, 0.58) 0%, rgba(18, 38, 28, 0.82) 45%, rgba(10, 22, 16, 0.96) 78%, #1c1612 100%)",
        }}
      />

      {/* Base terrosa quente nas bordas inferiores */}
      <div
        className="absolute inset-x-0 bottom-0 h-1/2"
        style={{
          background:
            "radial-gradient(ellipse 90% 55% at 50% 100%, rgba(28, 22, 18, 0.9) 0%, rgba(28, 22, 18, 0.35) 55%, transparent 100%)",
        }}
      />

      {/* Feixes discretos de luz atravessando a copa das árvores */}
      <div
        className="animate-canopy-beam absolute -top-24 left-[12%] h-[78vh] w-56 blur-3xl"
        style={{
          background:
            "linear-gradient(180deg, rgba(212, 175, 55, 0.14) 0%, rgba(116, 178, 128, 0.06) 55%, transparent 100%)",
        }}
      />
      <div
        className="animate-canopy-beam absolute -top-20 right-[18%] h-[72vh] w-64 blur-3xl"
        style={{
          animationDelay: "4.5s",
          background:
            "linear-gradient(180deg, rgba(168, 214, 172, 0.11) 0%, rgba(197, 160, 89, 0.05) 50%, transparent 100%)",
        }}
      />

      {/* Textura orgânica muito sutil de pergaminho / neblina */}
      <div
        className="absolute inset-0 opacity-[0.045]"
        style={{
          backgroundImage:
            "radial-gradient(rgba(232, 226, 213, 0.8) 0.5px, transparent 0.5px)",
          backgroundSize: "24px 24px",
        }}
      />

      {/* Partículas discretas (vaga-lumes / poeira mágica) */}
      {FIREFLIES.map((dot, idx) => (
        <span
          key={idx}
          className="animate-firefly absolute rounded-full"
          style={{
            left: dot.left,
            top: dot.top,
            width: `${dot.size}px`,
            height: `${dot.size}px`,
            animationDuration: dot.duration,
            animationDelay: dot.delay,
            backgroundColor:
              dot.tone === "gold"
                ? "rgba(232, 198, 102, 0.85)"
                : "rgba(134, 217, 168, 0.72)",
            boxShadow:
              dot.tone === "gold"
                ? "0 0 10px 2px rgba(212, 175, 55, 0.55)"
                : "0 0 10px 2px rgba(94, 196, 138, 0.45)",
          }}
        />
      ))}

      {/* Vinheta suave para conforto visual */}
      <div
        className="absolute inset-0"
        style={{
          boxShadow: "inset 0 0 130px rgba(4, 10, 7, 0.82)",
        }}
      />
    </div>
  );
}
