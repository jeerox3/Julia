// Pixel art utilities and sprite management

export interface PixelSprite {
  width: number;
  height: number;
  data: number[][]; // 2D array of color indices
  palette: string[]; // Array of hex colors
}

// Create a simple pixel pattern
export function createPixelPattern(width: number, height: number, pattern: string): string {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  
  if (!ctx) return '';

  // Set pixelated rendering
  ctx.imageSmoothingEnabled = false;
  
  // Create checkerboard or stripe patterns
  const cellSize = 4;
  for (let y = 0; y < height; y += cellSize) {
    for (let x = 0; x < width; x += cellSize) {
      const isEven = (Math.floor(x / cellSize) + Math.floor(y / cellSize)) % 2 === 0;
      ctx.fillStyle = isEven ? '#ff69b4' : '#ffb6c1'; // Pink shades
      ctx.fillRect(x, y, cellSize, cellSize);
    }
  }
  
  return canvas.toDataURL();
}

// Generate CSS for pixelated effects
export function getPixelatedCSS(): string {
  return `
    .pixel-effect {
      image-rendering: -moz-crisp-edges;
      image-rendering: -webkit-crisp-edges;
      image-rendering: pixelated;
      image-rendering: crisp-edges;
    }
    
    .pixel-font {
      font-family: 'Courier New', monospace;
      font-size: 14px;
      font-weight: bold;
      text-rendering: optimizeSpeed;
    }
    
    .pixel-border {
      border: 2px solid #333;
      border-image: repeating-linear-gradient(
        0deg,
        #333 0px,
        #333 2px,
        transparent 2px,
        transparent 4px
      ) 2;
    }
  `;
}

// Create animated pixel effects
export function createPixelAnimation(element: HTMLElement, duration: number = 1000): void {
  const keyframes = [
    { transform: 'scale(1)', filter: 'hue-rotate(0deg)' },
    { transform: 'scale(1.1)', filter: 'hue-rotate(180deg)' },
    { transform: 'scale(1)', filter: 'hue-rotate(360deg)' }
  ];
  
  element.animate(keyframes, {
    duration,
    iterations: 1,
    easing: 'steps(8, end)' // Stepped animation for pixel effect
  });
}

// Generate flower pixel sprites
export function createFlowerSprite(type: 'rose' | 'tulip' | 'daisy' | 'sunflower'): PixelSprite {
  const sprites = {
    rose: {
      width: 16,
      height: 16,
      data: [
        [0,0,0,1,1,1,0,0,0,0,1,1,1,0,0,0],
        [0,0,1,2,2,2,1,0,0,1,2,2,2,1,0,0],
        [0,1,2,3,3,3,2,1,1,2,3,3,3,2,1,0],
        [1,2,3,4,4,4,3,2,2,3,4,4,4,3,2,1],
        [1,2,3,4,5,4,3,2,2,3,4,5,4,3,2,1],
        [1,2,3,4,4,4,3,2,2,3,4,4,4,3,2,1],
        [0,1,2,3,3,3,2,1,1,2,3,3,3,2,1,0],
        [0,0,1,2,2,2,1,0,0,1,2,2,2,1,0,0],
        [0,0,0,1,1,1,0,0,0,0,1,1,1,0,0,0],
        [0,0,0,0,6,6,0,0,0,0,6,6,0,0,0,0],
        [0,0,0,0,6,6,0,0,0,0,6,6,0,0,0,0],
        [0,0,0,0,6,6,0,0,0,0,6,6,0,0,0,0],
        [0,0,0,0,6,6,0,0,0,0,6,6,0,0,0,0],
        [0,0,0,0,6,6,6,6,6,6,6,6,0,0,0,0],
        [0,0,0,0,0,7,7,7,7,7,7,0,0,0,0,0],
        [0,0,0,0,0,0,7,7,7,7,0,0,0,0,0,0]
      ],
      palette: ['#ffffff00', '#8B4513', '#FF1493', '#FF69B4', '#FFB6C1', '#FFCCCB', '#228B22', '#32CD32']
    },
    tulip: {
      width: 16,
      height: 16,
      data: [
        [0,0,0,0,1,1,1,1,1,1,1,1,0,0,0,0],
        [0,0,0,1,2,2,2,2,2,2,2,2,1,0,0,0],
        [0,0,1,2,3,3,3,3,3,3,3,3,2,1,0,0],
        [0,1,2,3,4,4,4,4,4,4,4,4,3,2,1,0],
        [0,1,2,3,4,5,5,5,5,5,5,4,3,2,1,0],
        [0,1,2,3,4,5,5,5,5,5,5,4,3,2,1,0],
        [0,0,1,2,3,4,4,4,4,4,4,3,2,1,0,0],
        [0,0,0,1,2,3,3,3,3,3,3,2,1,0,0,0],
        [0,0,0,0,1,2,2,2,2,2,2,1,0,0,0,0],
        [0,0,0,0,0,6,6,0,0,6,6,0,0,0,0,0],
        [0,0,0,0,0,6,6,0,0,6,6,0,0,0,0,0],
        [0,0,0,0,0,6,6,0,0,6,6,0,0,0,0,0],
        [0,0,0,0,0,6,6,6,6,6,6,0,0,0,0,0],
        [0,0,0,0,0,0,7,7,7,7,0,0,0,0,0,0],
        [0,0,0,0,0,0,7,7,7,7,0,0,0,0,0,0],
        [0,0,0,0,0,0,0,7,7,0,0,0,0,0,0,0]
      ],
      palette: ['#ffffff00', '#8B4513', '#FF1493', '#FF69B4', '#FFB6C1', '#FFCCCB', '#228B22', '#32CD32']
    },
    daisy: {
      width: 16, 
      height: 16,
      data: Array(16).fill(null).map(() => Array(16).fill(0)),
      palette: ['#ffffff00', '#8B4513', '#FFFFFF', '#FFFF00', '#FFD700', '#FFF8DC', '#228B22', '#32CD32']
    },
    sunflower: {
      width: 16,
      height: 16, 
      data: Array(16).fill(null).map(() => Array(16).fill(0)),
      palette: ['#ffffff00', '#8B4513', '#FFFF00', '#FFD700', '#FFA500', '#FF8C00', '#228B22', '#32CD32']
    }
  };
  
  return sprites[type];
}

// Convert sprite to CSS background
export function spriteToCSS(sprite: PixelSprite): string {
  const canvas = document.createElement('canvas');
  canvas.width = sprite.width;
  canvas.height = sprite.height;
  const ctx = canvas.getContext('2d');
  
  if (!ctx) return '';
  
  ctx.imageSmoothingEnabled = false;
  
  for (let y = 0; y < sprite.height; y++) {
    for (let x = 0; x < sprite.width; x++) {
      const colorIndex = sprite.data[y]?.[x] || 0;
      const color = sprite.palette[colorIndex] || '#ffffff00';
      if (color !== '#ffffff00') {
        ctx.fillStyle = color;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
  
  return canvas.toDataURL();
}

// Create particle effects
export interface PixelParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

export function createPixelParticles(x: number, y: number, count: number = 10): PixelParticle[] {
  const particles: PixelParticle[] = [];
  const colors = ['#FF69B4', '#FFB6C1', '#FFCCCB', '#FF1493', '#DA70D6'];
  
  for (let i = 0; i < count; i++) {
    particles.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 4,
      vy: (Math.random() - 0.5) * 4,
      life: 60,
      maxLife: 60,
      color: colors[Math.floor(Math.random() * colors.length)],
      size: Math.random() * 3 + 1
    });
  }
  
  return particles;
}

export function updatePixelParticles(particles: PixelParticle[]): PixelParticle[] {
  return particles
    .map(particle => ({
      ...particle,
      x: particle.x + particle.vx,
      y: particle.y + particle.vy,
      vy: particle.vy + 0.1, // Gravity
      life: particle.life - 1
    }))
    .filter(particle => particle.life > 0);
}
