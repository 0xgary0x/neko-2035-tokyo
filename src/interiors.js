import * as THREE from 'three';
import { createBipedalCharacter } from './characters.js';
import { createSignTexture, createTokyoFacadeTexture } from './textures.js';

function makeWoodFloorTexture(base = '#c49664', plank = '#a87b4b') {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = 'rgba(55, 34, 18, 0.25)';
  ctx.lineWidth = 2;
  for (let y = 0; y < 256; y += 32) {
    ctx.fillStyle = (y / 32) % 2 === 0 ? base : plank;
    ctx.fillRect(0, y, 256, 32);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
    const off = ((y / 32) % 2) * 64;
    for (let x = off; x < 256; x += 128) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + 32);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

function makeTatamiTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#c8cc92';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = 'rgba(90, 98, 52, 0.18)';
  for (let y = 0; y < 256; y += 4) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }
  // Dark woven tatami border
  ctx.strokeStyle = '#334a3f';
  ctx.lineWidth = 14;
  ctx.strokeRect(7, 7, 242, 242);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function addExitDoorMat(scene, x, z, label, interactables) {
  const mat = new THREE.Mesh(
    new THREE.BoxGeometry(2.0, 0.05, 1.0),
    new THREE.MeshStandardMaterial({ color: '#248f82', emissive: '#17665c', emissiveIntensity: 0.35, roughness: 0.85 })
  );
  mat.position.set(x, 0.025, z);
  scene.add(mat);

  const glowRing = new THREE.Mesh(
    new THREE.RingGeometry(0.65, 0.8, 24),
    new THREE.MeshBasicMaterial({ color: '#5eead4', side: THREE.DoubleSide, transparent: true, opacity: 0.65 })
  );
  glowRing.rotation.x = -Math.PI / 2;
  glowRing.position.set(x, 0.06, z);
  scene.add(glowRing);

  interactables.push({
    id: 'exit_door',
    type: 'interior_exit',
    label,
    x,
    z,
    radius: 1.8
  });
}

function buildRoomShell(scene, { w, d, h, wallColor, floorTex, bgHex }) {
  scene.background = new THREE.Color(bgHex);

  const hemi = new THREE.HemisphereLight(0xfff4e6, 0x6b5848, 0.92);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xffe8c8, 1.1);
  keyLight.position.set(4, 11, 7);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.left = -9;
  keyLight.shadow.camera.right = 9;
  keyLight.shadow.camera.top = 9;
  keyLight.shadow.camera.bottom = -9;
  scene.add(keyLight);

  const warmLamp = new THREE.PointLight(0xffcb80, 1.6, 16, 1.4);
  warmLamp.position.set(0, h - 0.6, 0);
  scene.add(warmLamp);

  // Floor
  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(w, 0.2, d),
    new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.82 })
  );
  floor.position.y = -0.1;
  floor.receiveShadow = true;
  scene.add(floor);

  const wallTex = createTokyoFacadeTexture(wallColor, 'tile');
  const wallMat = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.85 });
  const trimMat = new THREE.MeshStandardMaterial({ color: '#5e4430', roughness: 0.7 });

  // Back wall (-Z)
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(w + 0.4, h, 0.25), wallMat);
  backWall.position.set(0, h / 2, -d / 2 - 0.12);
  backWall.receiveShadow = true;
  scene.add(backWall);

  // Left wall (-X)
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.25, h, d + 0.2), wallMat);
  leftWall.position.set(-w / 2 - 0.12, h / 2, 0);
  leftWall.receiveShadow = true;
  scene.add(leftWall);

  // Right wall (+X)
  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.25, h, d + 0.2), wallMat);
  rightWall.position.set(w / 2 + 0.12, h / 2, 0);
  rightWall.receiveShadow = true;
  scene.add(rightWall);

  // Baseboard wood trims
  const backTrim = new THREE.Mesh(new THREE.BoxGeometry(w, 0.22, 0.08), trimMat);
  backTrim.position.set(0, 0.11, -d / 2 + 0.03);
  scene.add(backTrim);
}

/**
 * 1. INDEPENDENT INTERIOR: SORA'S LOFT — ROOM 203
 */
function buildSoraLoftInterior() {
  const scene = new THREE.Scene();
  const interactables = [];
  const bounds = { minX: -4.4, maxX: 4.4, minZ: -3.1, maxZ: 3.3 };

  buildRoomShell(scene, {
    w: 10.2,
    d: 7.8,
    h: 4.6,
    wallColor: '#f3eadb',
    floorTex: makeWoodFloorTexture('#c99a6b', '#b58456'),
    bgHex: '#1b2432'
  });

  // Woven Tatami Mat in center of Sora's Loft
  const tatami = new THREE.Mesh(
    new THREE.BoxGeometry(4.2, 0.05, 3.0),
    new THREE.MeshStandardMaterial({ map: makeTatamiTexture(), roughness: 0.9 })
  );
  tatami.position.set(0, 0.025, 0.35);
  tatami.receiveShadow = true;
  scene.add(tatami);

  // Large Panoramic Tokyo 2035 Apartment Window on Back Wall
  const winFrameMat = new THREE.MeshStandardMaterial({ color: '#313a46', roughness: 0.5 });
  const winGlassMat = new THREE.MeshStandardMaterial({
    color: '#93d5ff',
    emissive: '#38bdf8',
    emissiveIntensity: 0.45,
    roughness: 0.15
  });
  const winFrame = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.1, 0.14), winFrameMat);
  winFrame.position.set(0, 2.4, -3.84);
  const winGlass = new THREE.Mesh(new THREE.BoxGeometry(3.9, 1.82, 0.16), winGlassMat);
  winGlass.position.set(0, 2.4, -3.82);
  scene.add(winFrame, winGlass);

  // Hanging Japanese Paper Lantern Pendant
  const lampCord = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.0, 6), winFrameMat);
  lampCord.position.set(0, 4.1, 0);
  const lampShade = new THREE.Mesh(
    new THREE.SphereGeometry(0.45, 14, 12),
    new THREE.MeshStandardMaterial({ color: '#fff3d6', emissive: '#ffbf5e', emissiveIntensity: 1.1 })
  );
  lampShade.scale.set(1.15, 0.85, 1.15);
  lampShade.position.set(0, 3.45, 0);
  scene.add(lampCord, lampShade);

  // === STATION 1: Cozy Futon / Loft Bed (Left-Back) ===
  const bedGroup = new THREE.Group();
  bedGroup.position.set(-3.3, 0, -2.3);
  const bedBase = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.42, 2.4), new THREE.MeshStandardMaterial({ color: '#8f623d', roughness: 0.8 }));
  bedBase.position.y = 0.21;
  const mattress = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.26, 2.22), new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.9 }));
  mattress.position.y = 0.52;
  const blanket = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.2, 1.45), new THREE.MeshStandardMaterial({ color: '#2a8f82', roughness: 0.85 }));
  blanket.position.set(0, 0.58, 0.36);
  const pillow = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.18, 0.48), new THREE.MeshStandardMaterial({ color: '#fde68a', roughness: 0.85 }));
  pillow.position.set(0, 0.72, -0.72);
  bedGroup.add(bedBase, mattress, blanket, pillow);
  scene.add(bedGroup);

  interactables.push({
    id: 'loft_bed',
    type: 'loft_bed',
    label: 'Rest / Sleep in Sora’s Bed 🌙',
    x: -2.2,
    z: -1.8,
    radius: 1.9
  });

  // === STATION 2: Tokyo 2035 Holo-Desk & PC (Back-Center) ===
  const deskGroup = new THREE.Group();
  deskGroup.position.set(0.3, 0, -2.95);
  const deskTop = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.12, 0.95), new THREE.MeshStandardMaterial({ color: '#a8764b', roughness: 0.7 }));
  deskTop.position.y = 0.85;
  for (const lx of [-0.88, 0.88]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.85, 0.85), winFrameMat);
    leg.position.set(lx, 0.425, 0);
    deskGroup.add(leg);
  }
  const monitor = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.58, 0.08),
    new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0284c7', emissiveIntensity: 0.95 })
  );
  monitor.position.set(0, 1.32, -0.15);
  const deskChair = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.52, 0.62), new THREE.MeshStandardMaterial({ color: '#e26d7e', roughness: 0.7 }));
  deskChair.position.set(0, 0.26, 0.75);
  deskGroup.add(deskTop, monitor, deskChair);
  scene.add(deskGroup);

  interactables.push({
    id: 'loft_desk',
    type: 'loft_desk',
    label: 'Use Tokyo 2035 Holo-PC (Freelance Gig / Diary) 💻',
    x: 0.3,
    z: -1.7,
    radius: 1.7
  });

  // === STATION 3: Techwear Wardrobe Closet (Right-Back) ===
  const closet = new THREE.Group();
  closet.position.set(3.55, 0, -2.8);
  const cBody = new THREE.Mesh(new THREE.BoxGeometry(1.7, 2.6, 0.95), new THREE.MeshStandardMaterial({ color: '#7a5233', roughness: 0.75 }));
  cBody.position.y = 1.3;
  const cDoorLine = new THREE.Mesh(new THREE.BoxGeometry(0.05, 2.3, 0.06), winFrameMat);
  cDoorLine.position.set(0, 1.3, 0.48);
  closet.add(cBody, cDoorLine);
  scene.add(closet);

  interactables.push({
    id: 'loft_closet',
    type: 'loft_closet',
    label: 'Open Wardrobe (Swap Tech-Jacket) 🧥',
    x: 3.4,
    z: -1.6,
    radius: 1.8
  });

  // === STATION 4: Lo-Fi Vinyl & Synth Turntable (Right-Front) ===
  const shelf = new THREE.Group();
  shelf.position.set(4.1, 0, 1.1);
  const stand = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, 1.6), new THREE.MeshStandardMaterial({ color: '#455160', roughness: 0.65 }));
  stand.position.y = 0.45;
  const platter = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.06, 16), new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.25 }));
  platter.position.set(0, 0.95, 0);
  const recLabel = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.07, 12), new THREE.MeshStandardMaterial({ color: '#f43f5e', emissive: '#e11d48', emissiveIntensity: 0.6 }));
  recLabel.position.set(0, 0.955, 0);
  shelf.add(stand, platter, recLabel);
  scene.add(shelf);

  interactables.push({
    id: 'loft_vinyl',
    type: 'loft_vinyl',
    label: 'Spin Tokyo Lo-Fi Vinyl Record 🎵',
    x: 3.2,
    z: 1.1,
    radius: 1.7
  });

  // Cozy Low Kotatsu Table + Cat Cushion in Center
  const kotatsu = new THREE.Group();
  kotatsu.position.set(-0.2, 0, 0.45);
  const kTop = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.1, 1.1), new THREE.MeshStandardMaterial({ color: '#a87449', roughness: 0.7 }));
  kTop.position.y = 0.48;
  const kQuilt = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.42, 1.22), new THREE.MeshStandardMaterial({ color: '#d96b7e', roughness: 0.9 }));
  kQuilt.position.y = 0.22;
  const teapot = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), new THREE.MeshStandardMaterial({ color: '#248f82', roughness: 0.3 }));
  teapot.position.set(0.25, 0.62, 0);
  kotatsu.add(kTop, kQuilt, teapot);
  scene.add(kotatsu);

  // Indoor Potted Plants
  const potMat = new THREE.MeshStandardMaterial({ color: '#b86843', roughness: 0.8 });
  const leafMat = new THREE.MeshStandardMaterial({ color: '#45965d', roughness: 0.85 });
  [[-4.2, 1.8], [4.2, -1.0]].forEach(([px, pz]) => {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.46, 8), potMat);
    pot.position.set(px, 0.23, pz);
    const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 1), leafMat);
    bush.position.set(px, 0.78, pz);
    scene.add(pot, bush);
  });

  // Exit Mat back to Shimokitazawa Street
  addExitDoorMat(scene, 0, 3.15, 'Step Outside → Shimokitazawa Street 🚪', interactables);

  function updateInterior(dt) {
    platter.rotation.y += dt * 1.8;
    recLabel.rotation.y += dt * 1.8;
  }

  return {
    id: 'home_loft',
    name: "Sora's Loft — Room 203",
    scene,
    bounds,
    spawn: { x: 0, z: 2.35 },
    exitPos: { x: -16.8, z: -16.2 },
    interactables,
    updateInterior
  };
}

/**
 * 2. INDEPENDENT INTERIOR: KISSA USAGI 2035 (MOCHI'S MATCHA & CYBER-CAFÉ)
 */
function buildKissaUsagiInterior() {
  const scene = new THREE.Scene();
  const interactables = [];
  const bounds = { minX: -5.2, maxX: 5.2, minZ: -2.6, maxZ: 3.5 };

  buildRoomShell(scene, {
    w: 11.8,
    d: 8.2,
    h: 4.8,
    wallColor: '#efe6d5',
    floorTex: makeWoodFloorTexture('#b07d4f', '#9a6b41'),
    bgHex: '#1b2622'
  });

  // Matcha-Green Café Accent Back Panel + Glowing Menu Sign
  const menuTex = createSignTexture('喫茶うさぎ 2035', 'SOLAR MATCHA · ONIGIRI · BAKERY', '#182e26', '#8ee0be', '#fffdf7');
  const menuBoard = new THREE.Mesh(
    new THREE.BoxGeometry(4.4, 1.35, 0.14),
    new THREE.MeshStandardMaterial({ map: menuTex, emissive: '#ffffff', emissiveMap: menuTex, emissiveIntensity: 0.42 })
  );
  menuBoard.position.set(-0.5, 2.9, -3.95);
  scene.add(menuBoard);

  // Hanging Warm Edison Pendant Lights above Bar Counter
  const cordMat = new THREE.MeshStandardMaterial({ color: '#272f38' });
  const bulbMat = new THREE.MeshStandardMaterial({ color: '#ffe8a3', emissive: '#ffb84d', emissiveIntensity: 1.5 });
  [-2.6, -0.5, 1.6].forEach((lx) => {
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.3, 6), cordMat);
    cord.position.set(lx, 4.15, -1.7);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), bulbMat);
    bulb.position.set(lx, 3.45, -1.7);
    scene.add(cord, bulb);
  });

  // === MAIN MATCHA ESPRESSO BAR COUNTER + MOCHI THE BARISTA RABBIT ===
  const counterMat = new THREE.MeshStandardMaterial({ color: '#3b6e5c', roughness: 0.6 });
  const counterTopMat = new THREE.MeshStandardMaterial({ color: '#e6caa0', roughness: 0.5 });
  const counter = new THREE.Mesh(new THREE.BoxGeometry(6.6, 1.05, 1.15), counterMat);
  counter.position.set(-0.8, 0.525, -1.9);
  counter.castShadow = true;
  counter.receiveShadow = true;
  const counterTop = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.12, 1.3), counterTopMat);
  counterTop.position.set(-0.8, 1.08, -1.9);
  scene.add(counter, counterTop);

  // Espresso Machine on Counter
  const espr = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.72, 0.65), new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.55, roughness: 0.3 }));
  espr.position.set(-2.9, 1.5, -1.9);
  scene.add(espr);

  // Mochi the Lop-Eared Rabbit standing right behind the counter!
  const mochiInside = createBipedalCharacter({
    species: 'rabbit',
    furColor: '#f3e7d4',
    secondaryColor: '#e2cfb5',
    earStyle: 'lop',
    outfitColor: '#4c8b76',
    shirtColor: '#f8f2e7',
    pantsColor: '#48505c',
    eyeColor: '#4a3525'
  });
  mochiInside.root.position.set(-0.6, 0, -3.05);
  scene.add(mochiInside.root);

  interactables.push({
    id: 'cafe_inside_counter',
    type: 'cafe_inside_counter',
    label: 'Order Matcha / Work Shift with Mochi ☕',
    x: -0.6,
    z: -0.9,
    radius: 2.1
  });

  // === STATION 2: Illuminated Glass Bakery & Pastry Display Case ===
  const caseBase = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.95, 0.95), counterMat);
  caseBase.position.set(1.75, 0.475, -1.9);
  const glassBox = new THREE.Mesh(
    new THREE.BoxGeometry(1.62, 0.75, 0.86),
    new THREE.MeshStandardMaterial({ color: '#e0f7ff', transparent: true, opacity: 0.42, roughness: 0.1 })
  );
  glassBox.position.set(1.75, 1.32, -1.9);
  // Cute pastries inside glass case
  const pastryMat1 = new THREE.MeshStandardMaterial({ color: '#78c281', roughness: 0.7 });
  const pastryMat2 = new THREE.MeshStandardMaterial({ color: '#f3b562', roughness: 0.7 });
  for (let i = 0; i < 3; i++) {
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), i % 2 === 0 ? pastryMat1 : pastryMat2);
    bun.scale.set(1.1, 0.75, 1.0);
    bun.position.set(1.25 + i * 0.48, 1.12, -1.9);
    scene.add(bun);
  }
  scene.add(caseBase, glassBox);

  interactables.push({
    id: 'cafe_pastry_case',
    type: 'cafe_pastry_case',
    label: 'Fresh Matcha Bakery Display (¥120 Melonpan) 🥐',
    x: 1.85,
    z: -0.85,
    radius: 1.8
  });

  // === STATION 3: Cozy Wooden Café Booths (2 Sit Spots!) ===
  const boothWood = new THREE.MeshStandardMaterial({ color: '#7d5434', roughness: 0.75 });
  const seatRed = new THREE.MeshStandardMaterial({ color: '#b54a54', roughness: 0.85 });
  const cupMat = new THREE.MeshStandardMaterial({ color: '#faf6ef', roughness: 0.4 });

  [[-3.6, 1.2, 'cafe_booth_1'], [3.6, 1.2, 'cafe_booth_2']].forEach(([bx, bz, id]) => {
    const bg = new THREE.Group();
    bg.position.set(bx, 0, bz);
    const tbl = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.1, 1.1), boothWood);
    tbl.position.y = 0.76;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.76, 8), cordMat);
    leg.position.y = 0.38;
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.06, 0.14, 10), cupMat);
    cup.position.set(0.2, 0.88, 0);
    const sofa = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.48, 0.65), seatRed);
    sofa.position.set(0, 0.24, 0.88);
    const sofaBack = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.55, 0.16), seatRed);
    sofaBack.position.set(0, 0.66, 1.15);
    bg.add(tbl, leg, cup, sofa, sofaBack);
    scene.add(bg);

    interactables.push({
      id,
      type: 'bench',
      label: 'Sit in Cozy Café Booth ☕',
      x: bx,
      z: bz + 0.15,
      sitX: bx,
      sitZ: bz + 0.72,
      radius: 1.75
    });
  });

  // === STATION 4: Community Corkboard & Shimokita Notice Wall (Right-Back) ===
  const cork = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.35, 0.1), new THREE.MeshStandardMaterial({ color: '#c48d56', roughness: 0.9 }));
  cork.position.set(4.15, 2.0, -3.95);
  scene.add(cork);
  const noteColors = ['#fef08a', '#fbcfe8', '#bae6fd'];
  for (let i = 0; i < 3; i++) {
    const note = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.42, 0.03), new THREE.MeshStandardMaterial({ color: noteColors[i] }));
    note.position.set(3.65 + i * 0.5, 2.05 + (i % 2) * 0.14, -3.88);
    scene.add(note);
  }

  interactables.push({
    id: 'cafe_corkboard',
    type: 'cafe_corkboard',
    label: 'Read Shimokita Community Noticeboard 📌',
    x: 4.0,
    z: -2.4,
    radius: 1.9
  });

  // === STATION 5: Retro Café Jukebox (Left-Back) ===
  const juke = new THREE.Group();
  juke.position.set(-4.8, 0, -2.5);
  const jBody = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.8, 0.72), new THREE.MeshStandardMaterial({ color: '#8f3a43', roughness: 0.5 }));
  jBody.position.y = 0.9;
  const jGlow = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.95, 0.08), new THREE.MeshStandardMaterial({ color: '#fbbf24', emissive: '#f59e0b', emissiveIntensity: 1.1 }));
  jGlow.position.set(0, 1.05, 0.36);
  juke.add(jBody, jGlow);
  scene.add(juke);

  interactables.push({
    id: 'cafe_jukebox',
    type: 'cafe_jukebox',
    label: 'Play Kissa Usagi Jazz & Lo-Fi Jukebox 🎶',
    x: -4.2,
    z: -1.4,
    radius: 1.8
  });

  // Exit Mat back to Shimokitazawa Street
  addExitDoorMat(scene, 0, 3.35, 'Step Outside → Shimokitazawa Street 🚪', interactables);

  function updateInterior(dt) {
    mochiInside.updateAnimation(dt, 0, false);
  }

  return {
    id: 'kissa_usagi',
    name: 'Kissa Usagi 2035 · Inside Café',
    scene,
    bounds,
    spawn: { x: 0, z: 2.55 },
    exitPos: { x: -8.6, z: -16.2 },
    interactables,
    mochiInside,
    updateInterior
  };
}

export function buildAllInteriors() {
  return {
    home_loft: buildSoraLoftInterior(),
    kissa_usagi: buildKissaUsagiInterior()
  };
}
