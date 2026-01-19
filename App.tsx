import React, { useEffect, useRef, useState, useCallback } from 'react';
import { TARGET_IMAGE_URL, SPECIAL_TRIGGER_COUNT, GRAVITY, FRICTION } from './constants';
import { FireworkShape, Particle, Point } from './types';
import { createExplosionParticles, createImageParticles, getRandomNeonColor } from './utils/physics';
import { processImageToPoints } from './utils/imageProcessor';

const App: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const animationFrameRef = useRef<number>(0);
  
  // State for game logic
  const [clickCount, setClickCount] = useState(0);
  const [imagePoints, setImagePoints] = useState<Point[] | null>(null);
  const [isLoadingImage, setIsLoadingImage] = useState(true);
  const [windowSize, setWindowSize] = useState({ w: window.innerWidth, h: window.innerHeight });

  // Initialize: Load the target image for the special effect
  useEffect(() => {
    const initImage = async () => {
      try {
        const points = await processImageToPoints(
          TARGET_IMAGE_URL, 
          window.innerWidth, 
          window.innerHeight
        );
        setImagePoints(points);
      } catch (e) {
        console.error("Failed to process image", e);
      } finally {
        setIsLoadingImage(false);
      }
    };
    initImage();
    
    const handleResize = () => {
      setWindowSize({ w: window.innerWidth, h: window.innerHeight });
      if (canvasRef.current) {
        canvasRef.current.width = window.innerWidth;
        canvasRef.current.height = window.innerHeight;
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Main Animation Loop
  const loop = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear with trail effect
    // We use 'destination-out' or simple fillRect with low opacity to create trails
    ctx.fillStyle = 'rgba(0, 0, 0, 0.2)'; 
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Filter dead particles and update existing ones
    particlesRef.current = particlesRef.current.filter((p) => p.alpha > 0.01);

    particlesRef.current.forEach((p) => {
      // Physics Update
      if (p.isImageParticle && p.targetX !== undefined && p.targetY !== undefined) {
        // --- Image Formation Physics ---
        // Calculate vector to target
        // Target is relative to center, so we add center coords
        const absoluteTargetX = (windowSize.w / 2) + p.targetX;
        const absoluteTargetY = (windowSize.h / 2) + p.targetY;

        const dx = absoluteTargetX - p.x;
        const dy = absoluteTargetY - p.y;
        
        // Spring physics: Pull towards target
        p.vx += dx * 0.05; // Spring strength
        p.vy += dy * 0.05;
        
        // Heavy friction to stop at the point
        p.vx *= 0.85;
        p.vy *= 0.85;

        // Visual jitter for neon buzz effect when settled
        if (Math.abs(dx) < 2 && Math.abs(dy) < 2) {
             p.x = absoluteTargetX + (Math.random() - 0.5);
             p.y = absoluteTargetY + (Math.random() - 0.5);
        } else {
             p.x += p.vx;
             p.y += p.vy;
        }

        // Slow fade out for image particles so they last a while then vanish
        p.life++;
        if (p.life > 250) {
            p.alpha -= 0.01;
        }
      } else {
        // --- Standard Firework Physics ---
        p.vy += GRAVITY;
        p.vx *= FRICTION;
        p.vy *= FRICTION;
        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= p.decay;
      }

      // Render
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = p.alpha;
      ctx.fill();
      
      // Add a glow effect
      ctx.shadowBlur = 10;
      ctx.shadowColor = p.color;
    });

    // Reset global alpha for next frame
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;

    animationFrameRef.current = requestAnimationFrame(loop);
  }, [windowSize]);

  useEffect(() => {
    if (canvasRef.current) {
      canvasRef.current.width = windowSize.w;
      canvasRef.current.height = windowSize.h;
    }
    animationFrameRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animationFrameRef.current);
  }, [loop, windowSize]);

  // Click Interaction
  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    triggerFirework(x, y);
  };

  const triggerFirework = (x: number, y: number) => {
    // Check if it's time for the special image effect
    const isSpecialTurn = clickCount >= SPECIAL_TRIGGER_COUNT;
    const neonColor = getRandomNeonColor();

    let newParticles: Particle[] = [];

    if (isSpecialTurn && imagePoints && imagePoints.length > 0) {
      // Create Image Reconstruction Effect
      newParticles = createImageParticles(x, y, imagePoints, neonColor);
      
      // Reset counter
      setClickCount(0);
    } else {
      // Random Shape for regular clicks
      const shapes = [FireworkShape.SPHERE, FireworkShape.STAR, FireworkShape.SCATTER, FireworkShape.RING];
      const randomShape = shapes[Math.floor(Math.random() * shapes.length)];
      
      newParticles = createExplosionParticles(x, y, randomShape, neonColor);
      
      // Increment counter
      setClickCount((prev) => prev + 1);
    }

    // Add to main reference
    particlesRef.current = [...particlesRef.current, ...newParticles];
  };

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden select-none">
      <canvas
        ref={canvasRef}
        onClick={handleCanvasClick}
        className="block absolute top-0 left-0 w-full h-full cursor-crosshair z-10"
      />
      
      {/* UI Overlay */}
      <div className="absolute top-4 left-4 z-20 text-white pointer-events-none opacity-80 mix-blend-difference">
        <h1 className="text-2xl font-bold font-mono tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-pink-500 via-purple-500 to-cyan-500 animate-pulse">
          NEON FLUX
        </h1>
        <div className="mt-2 text-sm font-light space-y-1 text-gray-300">
           <p>Click screen to launch fireworks.</p>
           <p className="text-xs text-gray-500">
             {isLoadingImage 
               ? "Loading special blueprints..." 
               : `Special charge: ${Math.min(clickCount, SPECIAL_TRIGGER_COUNT)} / ${SPECIAL_TRIGGER_COUNT}`
             }
           </p>
           {clickCount >= SPECIAL_TRIGGER_COUNT && (
             <p className="text-cyan-400 font-bold animate-bounce">
               READY! NEXT CLICK IS SPECIAL!
             </p>
           )}
        </div>
      </div>
    </div>
  );
};

export default App;
