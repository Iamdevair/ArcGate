"use client";

import { useRef, useState, type ReactNode } from "react";

interface MirrorCardProps {
  id?: string;
  children: ReactNode;
  className?: string;
  tilt?: boolean;
  glowColor?: string;
}

/**
 * Bright frosted-glass mirror card with cursor-reactive prismatic sheen
 * and optional gentle 3D tilt.
 */
export function MirrorCard({
  id,
  children,
  className = "",
  tilt = false,
  glowColor = "rgba(37, 99, 235, 0.12)",
}: MirrorCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ x: 50, y: 0, active: false });
  const [rotate, setRotate] = useState({ rx: 0, ry: 0 });

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setPos({ x, y, active: true });

    if (tilt) {
      const ry = ((x - 50) / 50) * 3.5;
      const rx = -((y - 50) / 50) * 3.5;
      setRotate({ rx, ry });
    }
  }

  function handleMouseLeave() {
    setPos((p) => ({ ...p, active: false }));
    if (tilt) setRotate({ rx: 0, ry: 0 });
  }

  return (
    <div
      id={id}
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: tilt
          ? `perspective(1000px) rotateX(${rotate.rx}deg) rotateY(${rotate.ry}deg)`
          : undefined,
        transition: pos.active
          ? "transform 120ms ease-out"
          : "transform 420ms cubic-bezier(0.22, 1, 0.36, 1)",
      }}
      className={`mirror-glass overflow-hidden rounded-3xl ${className}`}
    >
      {/* Cursor-reactive prismatic reflection */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: pos.active ? 1 : 0,
          background: `radial-gradient(380px circle at ${pos.x}% ${pos.y}%, ${glowColor}, transparent 65%)`,
        }}
      />
      {/* Top specular glass highlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white to-transparent"
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}
