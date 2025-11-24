import React, { useEffect, useRef, useState } from 'react';
import { CONSTANTS, Village } from '../types';

interface RiverCanvasProps {
  waterLevel: number;
  rainIntensity: number;
}

const RiverCanvas: React.FC<RiverCanvasProps> = ({ waterLevel: targetLevel, rainIntensity }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [waveOffset, setWaveOffset] = useState(0);
  
  // Internal state for smooth physics-based level transition (Lerp)
  const [currentLevel, setCurrentLevel] = useState(targetLevel);
  const targetLevelRef = useRef(targetLevel);

  // Update ref when prop changes
  useEffect(() => {
    targetLevelRef.current = targetLevel;
  }, [targetLevel]);

  // Configuration for the cross-section
  const width = 1000;
  const height = 500;
  
  const mToY = (meters: number) => {
    const range = CONSTANTS.MAX_RENDER_HEIGHT - 5; 
    const pct = (meters - 5) / range;
    return height - (pct * height);
  };

  // Terrain Path
  const terrainPath = `
    M 0 ${mToY(14)} 
    L 250 ${mToY(14)} 
    C 300 ${mToY(14)}, 350 ${mToY(10)}, 400 ${mToY(10)} 
    L 600 ${mToY(10)} 
    C 650 ${mToY(10)}, 700 ${mToY(16)}, 750 ${mToY(16)} 
    L 1000 ${mToY(16)} 
    L 1000 ${height} 
    L 0 ${height} 
    Z
  `;

  // Main Animation Loop
  useEffect(() => {
    let animationFrameId: number;
    const animate = () => {
      // 1. Wave Animation Time Step
      // 减慢增量，模拟真实水体的“重量感”和惯性
      // 从之前的快速抖动改为平滑流动
      setWaveOffset((prev) => (prev + 1.5) % 360000); 

      // 2. Water Level Physics: Lerp towards target
      setCurrentLevel(prev => {
        const diff = targetLevelRef.current - prev;
        if (Math.abs(diff) < 0.005) return targetLevelRef.current;
        // 0.1 smoothing factor = heavy fluid feel
        return prev + diff * 0.1; 
      });

      animationFrameId = requestAnimationFrame(animate);
    };
    animate();
    return () => cancelAnimationFrame(animationFrameId);
  }, []);

  /**
   * Generates a realistic water surface using Multi-Layered Sine Superposition (Gerstner-like approximation)
   * @param zIndex Layer index (0 for back/deep, 1 for front/surface)
   */
  const generateWaterPath = (zIndex: number) => {
    const yBase = mToY(currentLevel);
    let path = `M 0 ${yBase}`;
    
    // Base amplitude scales with water level (higher water = more turbulence)
    const baseAmp = 4 + (currentLevel / 20) * 3; 
    
    // Time factor derived from offset
    // Front layer moves slightly faster visually
    const t = waveOffset * (zIndex === 0 ? 0.02 : 0.025); 

    // Resolution: step 5 pixels for smoother curves
    for (let x = 0; x <= width; x += 5) {
      // Normalized X coordinate for frequency calculations
      const nx = x * 0.01; 

      // --- Wave Layer Construction ---
      
      // Layer 1: The Swell (Long wavelength, slow, heavy)
      // Simulates the main body of water moving
      const swell = Math.sin(nx * 0.4 + t) * (baseAmp * 1.0);

      // Layer 2: The Chop (Medium wavelength, opposing phase)
      // Adds complexity and breaks the uniformity
      const chop = Math.cos(nx * 1.1 + t * 1.3 + 1.5) * (baseAmp * 0.4);

      // Layer 3: Surface Ripples (Short wavelength, fast)
      // Simulates wind interaction or surface tension
      const ripple = Math.sin(nx * 2.8 - t * 1.8) * (baseAmp * 0.2);

      // Layer 4: Micro Noise (Very high frequency)
      // Adds realism close up
      const noise = Math.cos(nx * 5.5 + t * 3.0) * (baseAmp * 0.1);

      // Combine layers
      // If back layer (zIndex 0), we reduce detail and shift phase for depth effect
      let yOffset = 0;
      if (zIndex === 0) {
        // Back layer: calmer, phase shifted
        yOffset = (Math.sin(nx * 0.5 + t + 2) * baseAmp) + (Math.cos(nx * 1.5 + t) * (baseAmp * 0.3));
      } else {
        // Front layer: full detail
        yOffset = swell + chop + ripple + noise;
      }

      const y = yBase + yOffset;
      path += ` L ${x} ${y}`;
    }

    path += ` L ${width} ${height} L 0 ${height} Z`;
    return path;
  };

  const renderRain = () => {
    if (rainIntensity < 20) return null;
    const drops = [];
    const count = Math.min(Math.floor(rainIntensity / 2), 250); 
    
    for (let i = 0; i < count; i++) {
      const style = {
        left: `${Math.random() * 100}%`,
        animationDuration: `${0.4 + Math.random() * 0.3}s`, 
        animationDelay: `${Math.random() * 1}s`,
        opacity: 0.3 + Math.random() * 0.5,
      };
      drops.push(<div key={i} className="drop" style={style} />);
    }
    return <div className="rain">{drops}</div>;
  };

  const villages: Village[] = [
    { id: 'left', name: '大通镇', elevation: 14.0, positionX: 15, houseHeight: 2 },
    { id: 'right', name: '平江县', elevation: 16.0, positionX: 85, houseHeight: 2 },
  ];

  return (
    <div className="relative w-full h-[400px] md:h-[500px] bg-slate-900 rounded-xl overflow-hidden shadow-2xl border border-slate-700">
      {/* Dynamic Sky */}
      <div 
        className="absolute inset-0 transition-colors duration-1000"
        style={{
          background: rainIntensity > 100 
            ? 'linear-gradient(to bottom, #111827, #1e293b)' 
            : 'linear-gradient(to bottom, #0284c7, #7dd3fc)' 
        }}
      />

      {/* Storm Clouds */}
      <div 
        className="absolute inset-0 bg-slate-900 transition-opacity duration-1000 pointer-events-none"
        style={{ opacity: Math.min(rainIntensity / 400, 0.6) }}
      ></div>

      {renderRain()}

      <svg 
        ref={svgRef}
        viewBox={`0 0 ${width} ${height}`} 
        className="absolute bottom-0 w-full h-full"
        preserveAspectRatio="none"
      >
        {/* Terrain Layer */}
        <path d={terrainPath} fill="#3f2e26" stroke="#2a1e19" strokeWidth="2" />
        <path d={terrainPath} fill="none" stroke="#22c55e" strokeWidth="6" strokeDasharray="1000, 2000" className="opacity-80" />

        {/* Villages */}
        {villages.map((v) => {
            const yPos = mToY(v.elevation);
            const xPos = v.positionX * 10;
            const isFlooded = currentLevel > v.elevation;
            const floodDepth = Math.max(0, currentLevel - v.elevation);
            const isFullySubmerged = floodDepth > v.houseHeight;

            return (
                <g key={v.id} transform={`translate(${xPos}, ${yPos})`}>
                    <path 
                        transform="translate(-20, -40)"
                        d="M20 0 L40 20 L40 40 L0 40 L0 20 Z" 
                        fill={isFullySubmerged ? "#1f2937" : "#f59e0b"} 
                        stroke="#000"
                    />
                    <text x="0" y="20" textAnchor="middle" fill="white" fontSize="14" fontWeight="bold" style={{ textShadow: '1px 1px 2px black' }}>
                        {v.name}
                    </text>
                    {isFlooded && (
                        <g transform="translate(0, -60)">
                            <rect x="-40" y="-20" width="80" height="20" rx="4" fill="#dc2626" opacity="0.9" />
                            <text x="0" y="-5" textAnchor="middle" fill="white" fontSize="10" fontWeight="bold">
                                {isFullySubmerged ? '完全淹没' : '受灾'}
                            </text>
                        </g>
                    )}
                </g>
            );
        })}

        {/* Back Water Layer (Deep, Darker, Slower visual) */}
        <path 
          d={generateWaterPath(0)} 
          fill="#1e3a8a" 
          opacity="0.5"
        />

        {/* Front Water Layer (Surface, Detailed, Specular) */}
        <defs>
          <linearGradient id="waterGradient" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.85" />
            <stop offset="20%" stopColor="#0ea5e9" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#172554" stopOpacity="0.98" />
          </linearGradient>
          <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        <path 
          d={generateWaterPath(1)} 
          fill="url(#waterGradient)" 
          // opacity="0.9"
        />
        
        {/* Surface Specular Highlight (Rim light) */}
        <path 
          d={generateWaterPath(1)} 
          fill="none" 
          stroke="rgba(255, 255, 255, 0.3)" 
          strokeWidth="3"
          style={{ mixBlendMode: 'overlay' }}
        />

        {/* Warning Line */}
        <line x1="0" y1={mToY(CONSTANTS.WARNING_LEVEL)} x2="1000" y2={mToY(CONSTANTS.WARNING_LEVEL)} stroke="#ef4444" strokeWidth="2" strokeDasharray="10 5" opacity="0.9" />
        <text x="15" y={mToY(CONSTANTS.WARNING_LEVEL) - 8} fill="#ef4444" fontSize="12" fontWeight="bold" style={{ textShadow: '0px 1px 2px black' }}>
          警戒水位 {CONSTANTS.WARNING_LEVEL}米
        </text>
      </svg>
    </div>
  );
};

export default RiverCanvas;