// Configuration for the application

// The number of regular fireworks before the image firework triggers
export const SPECIAL_TRIGGER_COUNT = 3;

// URL of the image to reconstruct. 
// Uses a high-contrast transparent PNG for best results.
// We use a base64 placeholder of a Heart here to ensure it works immediately without CORS issues.
// You can replace this string with any valid image URL (e.g. '/assets/my-sketch.png')
export const TARGET_IMAGE_URL = "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a7/React-icon.svg/1200px-React-icon.svg.png";

// Particle Settings
export const GRAVITY = 0.05;
export const FRICTION = 0.98;
export const PARTICLE_COUNT_BASE = 150;
export const IMAGE_PARTICLE_DENSITY = 6; // Higher number = fewer particles (skips pixels)
