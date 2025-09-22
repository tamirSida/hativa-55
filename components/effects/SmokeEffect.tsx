'use client';

import React, { useEffect, useState } from 'react';

interface SmokeEffectProps {
  intensity?: 'light' | 'medium' | 'heavy';
  disabled?: boolean;
}

interface SmokeParticle {
  id: number;
  size: number;
  left: number;
  delay: number;
  driftX: number;
  driftXEnd: number;
}

interface SmokeWisp {
  id: number;
  left: number;
  top: number;
  delay: number;
  size: number;
}

export default function SmokeEffect({ intensity = 'medium', disabled = false }: SmokeEffectProps) {
  const [particles, setParticles] = useState<SmokeParticle[]>([]);
  const [wisps, setWisps] = useState<SmokeWisp[]>([]);

  useEffect(() => {
    if (disabled) return;

    const particleCount = {
      light: 8,
      medium: 15,
      heavy: 35
    }[intensity];

    const wispCount = {
      light: 2,
      medium: 4,
      heavy: 10
    }[intensity];

    // Generate smoke particles
    const newParticles = Array.from({ length: particleCount }, (_, i) => ({
      id: i,
      size: Math.random() * 80 + 40, // 40-120px
      left: Math.random() * 100, // 0-100%
      delay: Math.random() * 8, // 0-8 seconds
      driftX: (Math.random() - 0.5) * 200, // -100 to 100px drift
      driftXEnd: (Math.random() - 0.5) * 400, // -200 to 200px final drift
    }));

    // Generate smoke wisps
    const newWisps = Array.from({ length: wispCount }, (_, i) => ({
      id: i,
      left: Math.random() * 80 + 10, // 10-90%
      top: Math.random() * 60 + 20, // 20-80%
      delay: Math.random() * 15, // 0-15 seconds
      size: Math.random() * 60 + 80, // 80-140px
    }));

    setParticles(newParticles);
    setWisps(newWisps);
  }, [intensity, disabled]);

  if (disabled) return null;

  return (
    <div className="smoke-container">
      {/* Rising smoke particles */}
      {particles.map((particle) => (
        <div
          key={`particle-${particle.id}`}
          className="smoke-particle"
          style={{
            width: `${particle.size}px`,
            height: `${particle.size}px`,
            left: `${particle.left}%`,
            animationDelay: `${particle.delay}s`,
            '--drift-x': `${particle.driftX}px`,
            '--drift-x-end': `${particle.driftXEnd}px`,
          } as React.CSSProperties}
        />
      ))}

      {/* Floating smoke wisps */}
      {wisps.map((wisp) => (
        <div
          key={`wisp-${wisp.id}`}
          className="smoke-wisp"
          style={{
            left: `${wisp.left}%`,
            top: `${wisp.top}%`,
            animationDelay: `${wisp.delay}s`,
            width: `${wisp.size}px`,
            height: `${wisp.size * 0.6}px`, // Keep aspect ratio
          }}
        />
      ))}

      {/* Ambient fog effect */}
      <div 
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `
            radial-gradient(ellipse at 20% 80%, rgba(255, 255, 255, 0.06) 0%, transparent 50%),
            radial-gradient(ellipse at 80% 60%, rgba(128, 128, 128, 0.04) 0%, transparent 50%),
            radial-gradient(ellipse at 40% 40%, rgba(255, 255, 255, 0.04) 0%, transparent 60%),
            radial-gradient(ellipse at 60% 20%, rgba(200, 200, 200, 0.03) 0%, transparent 70%)
          `,
          animation: 'wispFloat 20s ease-in-out infinite'
        }}
      />
    </div>
  );
}