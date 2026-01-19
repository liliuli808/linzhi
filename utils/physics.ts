import { FireworkShape, Particle, Point } from '../types';

/**
 * Generates a random neon HSL color
 */
export const getRandomNeonColor = (): string => {
  const hue = Math.floor(Math.random() * 360);
  // High saturation (90-100%) and medium lightness (50-60%) for neon effect
  return `hsl(${hue}, 100%, 60%)`;
};

/**
 * Creates particles for a standard explosion
 */
export const createExplosionParticles = (
  x: number, 
  y: number, 
  shape: FireworkShape, 
  color: string
): Particle[] => {
  const particles: Particle[] = [];
  const particleCount = 100 + Math.random() * 100;

  for (let i = 0; i < particleCount; i++) {
    let vx = 0;
    let vy = 0;
    const speed = Math.random() * 4 + 2;
    const angle = Math.random() * Math.PI * 2;

    switch (shape) {
      case FireworkShape.RING:
        // Uniform circular distribution
        vx = Math.cos(angle) * (speed * 0.8);
        vy = Math.sin(angle) * (speed * 0.8);
        break;
        
      case FireworkShape.STAR:
        // 5-point star math
        const starAngle = (i / particleCount) * Math.PI * 2;
        // Parametric equation for a star-ish shape intensity
        const radiusMod = 2 + Math.cos(starAngle * 5); 
        vx = Math.cos(starAngle) * speed * 0.5 * radiusMod;
        vy = Math.sin(starAngle) * speed * 0.5 * radiusMod;
        break;

      case FireworkShape.SCATTER:
        vx = (Math.random() - 0.5) * speed * 3;
        vy = (Math.random() - 0.5) * speed * 3;
        break;

      case FireworkShape.SPHERE:
      default:
        vx = Math.cos(angle) * speed * Math.random();
        vy = Math.sin(angle) * speed * Math.random();
        break;
    }

    particles.push({
      x,
      y,
      vx,
      vy,
      alpha: 1,
      color,
      size: Math.random() * 2 + 1,
      life: 0,
      maxLife: 80 + Math.random() * 40,
      decay: 0.01 + Math.random() * 0.015,
      isImageParticle: false
    });
  }

  return particles;
};

/**
 * Creates particles that morph into an image
 */
export const createImageParticles = (
  originX: number,
  originY: number,
  targetPoints: Point[],
  color: string
): Particle[] => {
  return targetPoints.map((point) => {
    // Start at click location with high random velocity (explosive start)
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * 10 + 5;

    return {
      x: originX,
      y: originY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      alpha: 1,
      color: color,
      size: Math.random() * 2 + 1, // Slightly larger for visibility
      life: 0,
      maxLife: 200, // Longer life to allow formation
      decay: 0.005,
      targetX: point.x,
      targetY: point.y,
      isImageParticle: true
    };
  });
};
