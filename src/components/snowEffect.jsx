import { useMemo } from "react";

export default function SnowEffect() {
  const flakes = useMemo(
    () =>
      Array.from({ length: 35 }, (_, i) => ({
        id: i,
        left: `${(i * 19) % 100}%`,
        size: (i % 3) + 2,
        duration: 8 + (i % 7),
        delay: -(i % 10),
        opacity: 0.25 + (i % 4) * 0.15,
      })),
    [],
  );

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {flakes.map((flake) => (
        <span
          key={flake.id}
          style={{
            left: flake.left,
            width: `${flake.size}px`,
            height: `${flake.size}px`,
            opacity: flake.opacity,
            animation: `fall ${flake.duration}s linear ${flake.delay}s infinite`,
          }}
          className="absolute -top-4 rounded-full bg-white"
        />
      ))}
      <style>{`
        @keyframes fall {
          0% { transform: translateY(-10px) translateX(0px); }
          50% { transform: translateY(50vh) translateX(12px); }
          100% { transform: translateY(105vh) translateX(-8px); }
        }
      `}</style>
    </div>
  );
}
