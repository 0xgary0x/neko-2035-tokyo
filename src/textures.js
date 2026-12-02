import * as THREE from 'three';

function makeCanvas(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return { canvas, ctx: canvas.getContext('2d') };
}

/**
 * Generates an expressive wrapped face texture for bipedal cats, dogs, and rabbits.
 * UV wraps horizontally around a SphereGeometry; front face sits centered at u = 0.5 (x = 128).
 */
export function createFaceTexture(opts) {
  const { canvas, ctx } = makeCanvas(512, 256);
  const {
    species = 'cat',
    furColor = '#bcc5ce',
    secondaryColor = '#f4f6f8',
    patchColor = '#343b45',
    pattern = 'solid',
    eyeColor = '#28a894'
  } = opts;

  // Base fur
  ctx.fillStyle = furColor;
  ctx.fillRect(0, 0, 512, 256);

  // Subtle fur shading band at bottom
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, 'rgba(255,255,255,0.12)');
  grad.addColorStop(0.7, 'rgba(0,0,0,0)');
  grad.addColorStop(1, 'rgba(0,0,0,0.14)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  const cx = 256; // front center
  const cy = 136;

  // Species / coat patterns
  if (pattern === 'silver_tabby') {
    // Back & side tabby stripes
    ctx.strokeStyle = '#3b434f';
    ctx.lineCap = 'round';
    ctx.lineWidth = 7;
    for (let x = 28; x <= 484; x += 36) {
      if (Math.abs(x - cx) < 92) continue;
      ctx.beginPath();
      ctx.moveTo(x, 36);
      ctx.quadraticCurveTo(x + 6, 118, x - 4, 195);
      ctx.stroke();
    }
    // Iconic tabby "M" on forehead
    ctx.strokeStyle = '#363e4a';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(cx - 32, 66);
    ctx.lineTo(cx - 18, 102);
    ctx.lineTo(cx, 74);
    ctx.lineTo(cx + 18, 102);
    ctx.lineTo(cx + 32, 66);
    ctx.stroke();

    // Crown stripes
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(cx, 30);
    ctx.lineTo(cx, 68);
    ctx.moveTo(cx - 22, 34);
    ctx.lineTo(cx - 14, 64);
    ctx.moveTo(cx + 22, 34);
    ctx.lineTo(cx + 14, 64);
    ctx.stroke();

    // Cheek tabby stripes
    ctx.lineWidth = 5;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + side * 66, 128);
      ctx.lineTo(cx + side * 96, 120);
      ctx.moveTo(cx + side * 66, 146);
      ctx.lineTo(cx + side * 98, 144);
      ctx.moveTo(cx + side * 62, 162);
      ctx.lineTo(cx + side * 90, 168);
      ctx.stroke();
    }
  } else if (pattern === 'calico') {
    ctx.fillStyle = secondaryColor;
    ctx.beginPath();
    ctx.ellipse(cx - 56, 78, 52, 46, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = patchColor;
    ctx.beginPath();
    ctx.ellipse(cx + 62, 82, 46, 40, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = secondaryColor;
    ctx.beginPath();
    ctx.ellipse(90, 125, 48, 44, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (pattern === 'tuxedo') {
    ctx.fillStyle = secondaryColor;
    ctx.beginPath();
    ctx.ellipse(cx, 180, 62, 56, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx - 18, 134);
    ctx.lineTo(cx, 108);
    ctx.lineTo(cx + 18, 134);
    ctx.closePath();
    ctx.fill();
  } else if (species === 'dog' && opts.earStyle === 'shiba') {
    // Classic cream Shiba cheeks & muzzle mask
    ctx.fillStyle = secondaryColor;
    ctx.beginPath();
    ctx.ellipse(cx, 172, 68, 48, 0, 0, Math.PI * 2);
    ctx.fill();
    // Cute Shiba "maro" eyebrow dots
    ctx.beginPath();
    ctx.ellipse(cx - 32, 100, 11, 7, -0.2, 0, Math.PI * 2);
    ctx.ellipse(cx + 32, 100, 11, 7, 0.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (species === 'rabbit' && opts.earStyle === 'tall') {
    // Dutch rabbit slate patches on sides of face
    ctx.fillStyle = secondaryColor;
    ctx.beginPath();
    ctx.ellipse(cx - 72, 124, 48, 56, -0.15, 0, Math.PI * 2);
    ctx.ellipse(cx + 72, 124, 48, 56, 0.15, 0, Math.PI * 2);
    ctx.fill();
  }

  // Soft lighter muzzle area
  if (pattern === 'silver_tabby' || species === 'dog' || species === 'rabbit') {
    ctx.fillStyle = pattern === 'silver_tabby' ? '#f3f6f8' : secondaryColor;
    ctx.beginPath();
    ctx.ellipse(cx, 166, 36, 26, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Rosy cheek blushes
  ctx.fillStyle = 'rgba(236, 132, 146, 0.32)';
  ctx.beginPath();
  ctx.ellipse(cx - 48, 152, 14, 9, 0, 0, Math.PI * 2);
  ctx.ellipse(cx + 48, 152, 14, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  // Expressive Eyes
  for (const side of [-1, 1]) {
    const ex = cx + side * 34;
    const ey = cy - 6;
    // Outer iris
    ctx.fillStyle = '#1b2028';
    ctx.beginPath();
    ctx.ellipse(ex, ey, 13, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    // Colored lower iris crescent
    ctx.fillStyle = eyeColor;
    ctx.beginPath();
    ctx.arc(ex, ey + 3, 9, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.fill();
    // Crisp white catchlights
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex - 4, ey - 5, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(ex + 4, ey + 4, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Nose
  ctx.fillStyle = species === 'dog' ? '#2c2420' : '#e58595';
  ctx.beginPath();
  if (species === 'dog') {
    ctx.ellipse(cx, 155, 11, 8, 0, 0, Math.PI * 2);
  } else {
    ctx.moveTo(cx - 8, 150);
    ctx.lineTo(cx + 8, 150);
    ctx.lineTo(cx, 160);
    ctx.closePath();
  }
  ctx.fill();

  // Smile / muzzle line
  ctx.strokeStyle = '#313842';
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx, 160);
  ctx.lineTo(cx, 168);
  ctx.moveTo(cx - 14, 169);
  ctx.quadraticCurveTo(cx - 6, 178, cx, 168);
  ctx.quadraticCurveTo(cx + 6, 178, cx + 14, 169);
  ctx.stroke();

  // Whiskers for cats & rabbits
  if (species === 'cat' || species === 'rabbit') {
    ctx.strokeStyle = 'rgba(45, 52, 62, 0.55)';
    ctx.lineWidth = 2.2;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + side * 26, 158);
      ctx.lineTo(cx + side * 66, 152);
      ctx.moveTo(cx + side * 26, 165);
      ctx.lineTo(cx + side * 66, 167);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Striped silver tabby fur texture for Sora's tail and limbs.
 */
export function createTabbyStripeTexture(base = '#bcc5ce', stripe = '#3d4652') {
  const { canvas, ctx } = makeCanvas(128, 128);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = stripe;
  for (let y = 10; y < 128; y += 26) {
    ctx.fillRect(0, y, 128, 10);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

/**
 * Tokyo 2035 storefront / holographic neon sign texture.
 */
export function createSignTexture(jpText, enText, bg = '#182430', accent = '#43d2bc', textCol = '#faf6ef') {
  const { canvas, ctx } = makeCanvas(512, 160);

  // Background panel
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 160);

  // Subtle glowing border
  ctx.strokeStyle = accent;
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 496, 144);

  // Accent bar
  ctx.fillStyle = accent;
  ctx.fillRect(24, 24, 12, 112);

  // Japanese title
  ctx.fillStyle = textCol;
  ctx.font = '800 54px "M PLUS Rounded 1c", "Noto Sans JP", sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText(jpText, 54, 68);

  // English subtitle
  ctx.fillStyle = accent;
  ctx.font = '700 24px "M PLUS Rounded 1c", sans-serif';
  ctx.fillText(enText, 56, 118);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Tactile Shimokita-Neo 2035 stone promenade & street texture.
 */
export function createPromenadeTexture() {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#ddd6c8';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle tile grid
  ctx.strokeStyle = 'rgba(70, 64, 56, 0.14)';
  ctx.lineWidth = 2;
  const step = 64;
  for (let x = 0; x <= 512; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 512);
    ctx.stroke();
  }
  for (let y = 0; y <= 512; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }

  // Slight natural color variation per tile
  for (let gx = 0; gx < 8; gx++) {
    for (let gy = 0; gy < 8; gy++) {
      const shade = (Math.sin(gx * 12.98 + gy * 78.23) * 0.5 + 0.5) * 14 - 7;
      ctx.fillStyle = shade > 0 ? `rgba(255,255,255,${shade / 255})` : `rgba(40,35,28,${-shade / 255})`;
      ctx.fillRect(gx * step + 1, gy * step + 1, step - 2, step - 2);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 5);
  return tex;
}

/**
 * Procedural Japanese ceramic wall tile texture + subtle weathering for Tokyo buildings.
 */
export function createTokyoFacadeTexture(baseHex = '#e6dfd3', style = 'tile') {
  const { canvas, ctx } = makeCanvas(256, 256);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  if (style === 'tile') {
    // Classic Japanese mosaic exterior cladding tiles
    ctx.strokeStyle = 'rgba(28, 34, 42, 0.14)';
    ctx.lineWidth = 2;
    for (let y = 0; y < 256; y += 16) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(256, y);
      ctx.stroke();
      const offset = (y / 16) % 2 === 0 ? 0 : 16;
      for (let x = offset; x < 256; x += 32) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y + 16);
        ctx.stroke();
      }
    }
    // Subtle tile tone shifts
    for (let i = 0; i < 60; i++) {
      const rx = ((i * 53) % 8) * 32;
      const ry = ((i * 29) % 16) * 16;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(20,25,32,0.06)';
      ctx.fillRect(rx + 1, ry + 1, 30, 14);
    }
  } else if (style === 'wood') {
    // Traditional Tokyo machiya vertical cedar slats
    for (let x = 0; x < 256; x += 14) {
      ctx.fillStyle = x % 28 === 0 ? 'rgba(40, 24, 14, 0.12)' : 'rgba(255, 240, 220, 0.05)';
      ctx.fillRect(x, 0, 11, 256);
      ctx.fillStyle = 'rgba(25, 16, 10, 0.24)';
      ctx.fillRect(x + 11, 0, 3, 256);
    }
  } else {
    // Modern Tokyo architectural concrete panels with tie-rod bolt holes
    ctx.strokeStyle = 'rgba(25, 32, 42, 0.18)';
    ctx.lineWidth = 2;
    for (let y = 0; y < 256; y += 64) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(256, y);
      ctx.stroke();
    }
    for (let x = 0; x < 256; x += 128) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 256);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(30, 38, 48, 0.28)';
    for (let y = 16; y < 256; y += 32) {
      for (let x = 24; x < 256; x += 48) {
        ctx.beginPath();
        ctx.arc(x, y, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Soft bottom ambient-occlusion grime gradient
  const ao = ctx.createLinearGradient(0, 180, 0, 256);
  ao.addColorStop(0, 'rgba(0,0,0,0)');
  ao.addColorStop(1, 'rgba(18,22,28,0.22)');
  ctx.fillStyle = ao;
  ctx.fillRect(0, 180, 256, 76);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

/**
 * Grained Japanese asphalt road texture with micro-aggregate speckle & tire wear.
 */
export function createAsphaltTexture() {
  const { canvas, ctx } = makeCanvas(256, 256);
  ctx.fillStyle = '#313740';
  ctx.fillRect(0, 0, 256, 256);

  // Fine mineral aggregate noise
  for (let i = 0; i < 2400; i++) {
    const x = (i * 73) % 256;
    const y = (i * 137 + Math.floor(i / 256) * 19) % 256;
    const light = i % 3 === 0;
    ctx.fillStyle = light ? 'rgba(220,230,240,0.06)' : 'rgba(12,15,20,0.12)';
    ctx.fillRect(x, y, 2, 2);
  }
  // Subtle wheel track sheen
  ctx.fillStyle = 'rgba(20, 24, 30, 0.14)';
  ctx.fillRect(0, 56, 256, 26);
  ctx.fillRect(0, 174, 256, 26);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(42, 2);
  return tex;
}

/**
 * Crisp Japanese storefront Nobori vertical street banner texture.
 */
export function createNoboriTexture(jpText, bg = '#c83e48', fg = '#fffaf0') {
  const { canvas, ctx } = makeCanvas(96, 256);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 96, 256);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.fillRect(8, 0, 6, 256);
  ctx.fillStyle = fg;
  ctx.font = '800 40px "Noto Sans JP", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  [...jpText].forEach((ch, idx) => {
    ctx.fillText(ch, 50, 52 + idx * 54);
  });
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
