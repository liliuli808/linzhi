import { Point } from '../types';
import { IMAGE_PARTICLE_DENSITY } from '../constants';

/**
 * Loads an image and extracts points from non-transparent pixels.
 * Returns points centered around (0,0).
 */
export const processImageToPoints = (
  imageUrl: string, 
  canvasWidth: number, 
  canvasHeight: number
): Promise<Point[]> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "Anonymous"; // Allow loading from external URLs
    
    img.onload = () => {
      const offCanvas = document.createElement('canvas');
      const ctx = offCanvas.getContext('2d');
      
      if (!ctx) {
        reject('Could not get canvas context');
        return;
      }

      // Scale image to fit reasonably within the screen (max 60% of min dimension)
      const maxSize = Math.min(canvasWidth, canvasHeight) * 0.6;
      const scale = Math.min(maxSize / img.width, maxSize / img.height);
      const width = img.width * scale;
      const height = img.height * scale;

      offCanvas.width = width;
      offCanvas.height = height;

      // Draw image
      ctx.drawImage(img, 0, 0, width, height);

      const imageData = ctx.getImageData(0, 0, width, height);
      const data = imageData.data;
      const points: Point[] = [];

      // Scan pixels
      // We skip pixels based on density constant to avoid creating 100k+ particles
      for (let y = 0; y < height; y += IMAGE_PARTICLE_DENSITY) {
        for (let x = 0; x < width; x += IMAGE_PARTICLE_DENSITY) {
          const index = (y * width + x) * 4;
          const alpha = data[index + 3];
          const red = data[index];
          const green = data[index + 1];
          const blue = data[index + 2];

          // Threshold: Look for visible pixels. 
          // If the image is a line art on white background, check brightness < threshold
          // If transparent PNG, check alpha > threshold
          const isVisible = alpha > 128;
          
          if (isVisible) {
            // Offset to center the points
            points.push({
              x: x - width / 2,
              y: y - height / 2
            });
          }
        }
      }

      resolve(points);
    };

    img.onerror = (err) => {
      console.error("Failed to load particle image", err);
      // Fallback: Return a circle shape if image fails
      const fallbackPoints: Point[] = [];
      for(let i=0; i<360; i+=2) {
        const rad = i * (Math.PI/180);
        fallbackPoints.push({
           x: Math.cos(rad) * 150,
           y: Math.sin(rad) * 150
        });
      }
      resolve(fallbackPoints);
    };

    img.src = imageUrl;
  });
};
