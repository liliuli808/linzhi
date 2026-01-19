export enum FireworkShape {
  SPHERE = 'SPHERE',
  STAR = 'STAR',
  SCATTER = 'SCATTER',
  RING = 'RING',
  IMAGE = 'IMAGE'
}

export interface Point {
  x: number;
  y: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  color: string;
  size: number;
  life: number;
  maxLife: number;
  decay: number;
  // Specific to Image Mode
  targetX?: number;
  targetY?: number;
  isImageParticle?: boolean;
}
