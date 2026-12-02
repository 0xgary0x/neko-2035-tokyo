import * as THREE from 'three';
import { createPromenadeTexture, createSignTexture, createTokyoFacadeTexture } from './textures.js';
import { addTokyo2035Details } from './details.js';
import { buildRealTokyoLandmarks } from './realTokyo.js';
import { buildSteamTokyoPolish } from './steamPolish.js';
import { buildDiscoveryWorld } from './discovery.js';

export function buildTokyo2035World(scene) {
  const worldGroup = new THREE.Group();
  scene.add(worldGroup);

  const nightEmissives = [];
  const interactables = [];
  const lampPositions = [];
  const pooledStreetLights = [];

  // ===== LIGHTING (Shadow camera dynamically tracks Sora across the 320x80m city!) =====
  const hemiLight = new THREE.HemisphereLight(0xdff0ff, 0x8d7b68, 0.95);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfff4e0, 1.35);
  sunLight.position.set(16, 28, 16);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.left = -30;
  sunLight.shadow.camera.right = 30;
  sunLight.shadow.camera.top = 30;
  sunLight.shadow.camera.bottom = -30;
  sunLight.shadow.camera.near = 2;
  sunLight.shadow.camera.far = 90;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);
  scene.add(sunLight.target);

  // 4 pooled point lights that smoothly snap to the 4 closest streetlamps around Sora
  for (let i = 0; i < 4; i++) {
    const pt = new THREE.PointLight(0xffbe6b, 0.0, 15, 1.5);
    scene.add(pt);
    pooledStreetLights.push(pt);
  }

  // ===== MASSIVE 100x CITY GROUND (360m x 100m) + TOKYO BAY =====
  const promenadeTex = createPromenadeTexture();
  promenadeTex.repeat.set(90, 25);
  const groundMat = new THREE.MeshStandardMaterial({ map: promenadeTex, roughness: 0.9 });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(360, 100), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, 0, 4);
  ground.receiveShadow = true;
  worldGroup.add(ground);

  // District Lawn Pads (Yanaka Heights NW & Catnip Botanical Gardens SW & Central Park)
  const grassMat = new THREE.MeshStandardMaterial({ color: '#7ea86f', roughness: 0.92 });
  function addGrassPad(x, z, w, d) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), grassMat);
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, 0.012, z);
    m.receiveShadow = true;
    worldGroup.add(m);
  }
  addGrassPad(-108, -24, 90, 22); // Shinjuku / Meiji-Jingu Forest
  addGrassPad(-108, 28, 92, 24);  // Shiba Park & Tokyo Tower

  // Wooden Boardwalk along South Harborfront & Yatai Pier (z = 34..45)
  const boardwalkMat = new THREE.MeshStandardMaterial({ color: '#b88656', roughness: 0.85 });
  const boardwalk = new THREE.Mesh(new THREE.BoxGeometry(330, 0.14, 11.5), boardwalkMat);
  boardwalk.position.set(0, 0.07, 39.5);
  boardwalk.receiveShadow = true;
  worldGroup.add(boardwalk);

  // Wooden Harbor Piers jutting out into Tokyo Bay 2035
  [-115, -35, 0, 35, 115].forEach((px) => {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(8, 0.24, 14), boardwalkMat);
    pier.position.set(px, 0.12, 50);
    worldGroup.add(pier);
  });

  // Expansive Tokyo Bay 2035 Water (South of z = 44.5)
  const bayMat = new THREE.MeshStandardMaterial({
    color: '#296e8c',
    roughness: 0.18,
    metalness: 0.28
  });
  const tokyoBay = new THREE.Mesh(new THREE.PlaneGeometry(520, 140), bayMat);
  tokyoBay.rotation.x = -Math.PI / 2;
  tokyoBay.position.set(0, -0.35, 114);
  worldGroup.add(tokyoBay);

  // Meguro Sakura Canal (West District, running east-west at z = 9.5)
  const canalWater = new THREE.Mesh(new THREE.PlaneGeometry(98, 6.2), bayMat);
  canalWater.rotation.x = -Math.PI / 2;
  canalWater.position.set(-106, 0.02, 9.5);
  worldGroup.add(canalWater);

  // 3 Arched Wooden Footbridges over Meguro Canal
  const bridgeWood = new THREE.MeshStandardMaterial({ color: '#a8653c', roughness: 0.8 });
  [-136, -105, -74].forEach((bx) => {
    const deck = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.22, 8.0), bridgeWood);
    deck.position.set(bx, 0.22, 9.5);
    deck.receiveShadow = true;
    worldGroup.add(deck);
    for (const side of [-2.6, 2.6]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.85, 8.0), bridgeWood);
      rail.position.set(bx + side, 0.65, 9.5);
      worldGroup.add(rail);
    }
  });

  // ===== GLOWING 2035 SOLAR-GUIDE STRIPS & GRAND SCRAMBLE CROSSWALK =====
  const stripMat = new THREE.MeshStandardMaterial({
    color: '#52c7b8',
    emissive: '#2ca89a',
    emissiveIntensity: 0.4,
    roughness: 0.3
  });
  nightEmissives.push({ mat: stripMat, day: 0.25, night: 1.15 });

  // East-West Solar Promenade Strips across the full 320m width
  [-17.2, -10.4, 0.4, 7.6, 26.0, 33.4].forEach((sz) => {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(320, 0.024, 0.16), stripMat);
    strip.position.set(0, 0.016, sz);
    worldGroup.add(strip);
  });

  // North-South Avenue Solar Strips connecting all 9 districts
  [-109, -101, -4.5, 4.5, 101, 109].forEach((sx) => {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.024, 78), stripMat);
    strip.position.set(sx, 0.016, 4);
    worldGroup.add(strip);
  });

  // Scramble Crosswalk White Stripes at Grand Sakura Crossing (0, 4)
  const stripeMat = new THREE.MeshStandardMaterial({ color: '#f7f4ee', roughness: 0.85 });
  for (let i = -3; i <= 3; i++) {
    const s1 = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 4.2), stripeMat);
    s1.rotation.x = -Math.PI / 2;
    s1.position.set(i * 1.4, 0.02, -4.2);
    worldGroup.add(s1);

    const s2 = s1.clone();
    s2.position.set(i * 1.4, 0.02, 12.2);
    worldGroup.add(s2);
  }

  // ===== SHARED BUILDING BUILDER =====
  const solarMat = new THREE.MeshStandardMaterial({ color: '#1c354d', roughness: 0.25, metalness: 0.55 });
  const sharedWinWarm = new THREE.MeshStandardMaterial({
    color: '#ffdf9e',
    emissive: '#ffcf70',
    emissiveIntensity: 0.3,
    roughness: 0.2
  });
  const sharedWinCyan = new THREE.MeshStandardMaterial({
    color: '#9be7ff',
    emissive: '#4cd3f5',
    emissiveIntensity: 0.35,
    roughness: 0.2
  });
  nightEmissives.push({ mat: sharedWinWarm, day: 0.2, night: 1.25 });
  nightEmissives.push({ mat: sharedWinCyan, day: 0.25, night: 1.35 });

  const acMat = new THREE.MeshStandardMaterial({ color: '#d8dee6', roughness: 0.55 });
  const acFanMat = new THREE.MeshStandardMaterial({ color: '#27303b', roughness: 0.7 });
  const railMat = new THREE.MeshStandardMaterial({ color: '#2c3642', roughness: 0.45, metalness: 0.5 });
  const facadeCache = new Map();
  function getFacadeMat(wallColor, style) {
    const key = `${wallColor}_${style}`;
    if (!facadeCache.has(key)) {
      const tex = createTokyoFacadeTexture(wallColor, style);
      tex.repeat.set(2, 2);
      facadeCache.set(key, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.78 }));
    }
    return facadeCache.get(key);
  }

  function addBuilding({ x, z, w, h, d, wallColor, roofColor, trimColor, cyanWin = false, sign = null, castShadow = true }) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);

    const style = cyanWin ? 'concrete' : (h < 5.0 ? 'wood' : 'tile');
    const wallMat = getFacadeMat(wallColor, style);
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
    body.position.y = h / 2;
    body.castShadow = castShadow;
    body.receiveShadow = true;
    g.add(body);

    // Concrete foundation plinth base
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(w + 0.16, 0.36, d + 0.16), railMat);
    plinth.position.y = 0.18;
    g.add(plinth);

    const roof = new THREE.Mesh(
      new THREE.BoxGeometry(w + 0.35, 0.3, d + 0.35),
      new THREE.MeshStandardMaterial({ color: roofColor, roughness: 0.7 })
    );
    roof.position.y = h + 0.15;
    g.add(roof);

    const solar = new THREE.Mesh(new THREE.BoxGeometry(w * 0.62, 0.08, d * 0.5), solarMat);
    solar.position.set(-w * 0.1, h + 0.38, -0.1);
    solar.rotation.x = 0.22;
    g.add(solar);

    // Rooftop stainless water tank / HVAC penthouse (authentic Tokyo rooftop detail)
    if (h >= 5.2) {
      const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.95, 10), acMat);
      tank.position.set(w * 0.32, h + 0.75, -0.35);
      g.add(tank);
    }

    // Storefront window + dark aluminum frame mullions
    const winMat = cyanWin ? sharedWinCyan : sharedWinWarm;
    const winW = w * 0.64;
    const winH = Math.min(2.1, h * 0.34);
    const winFrame = new THREE.Mesh(new THREE.BoxGeometry(winW + 0.18, winH + 0.18, 0.12), railMat);
    winFrame.position.set(0, 1.45, d / 2 + 0.01);
    g.add(winFrame);

    const win = new THREE.Mesh(new THREE.BoxGeometry(winW, winH, 0.14), winMat);
    win.position.set(0, 1.45, d / 2 + 0.03);
    g.add(win);

    // Exterior AC outdoor unit sitting beside storefront (iconic Tokyo street detail!)
    const acBox = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.56, 0.34), acMat);
    acBox.position.set(w * 0.4, 0.56, d / 2 + 0.18);
    const acFan = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.04, 10), acFanMat);
    acFan.rotation.x = Math.PI / 2;
    acFan.position.set(w * 0.37, 0.56, d / 2 + 0.36);
    g.add(acBox, acFan);

    const awning = new THREE.Mesh(
      new THREE.BoxGeometry(w * 0.84, 0.18, 1.0),
      new THREE.MeshStandardMaterial({ color: trimColor, roughness: 0.7 })
    );
    awning.position.set(0, 2.55, d / 2 + 0.45);
    awning.rotation.x = 0.25;
    g.add(awning);

    // Upper-floor windows with Japanese balconies & metal railings
    if (h >= 5.5) {
      for (let floor = 3.9; floor < h - 0.8; floor += 2.1) {
        const balFloor = new THREE.Mesh(new THREE.BoxGeometry(w * 0.76, 0.12, 0.62), acMat);
        balFloor.position.set(0, floor - 0.56, d / 2 + 0.31);
        const balRail = new THREE.Mesh(new THREE.BoxGeometry(w * 0.76, 0.42, 0.06), railMat);
        balRail.position.set(0, floor - 0.28, d / 2 + 0.59);
        g.add(balFloor, balRail);

        for (const wx of [-w * 0.24, w * 0.24]) {
          const upFrame = new THREE.Mesh(new THREE.BoxGeometry(1.22, 1.12, 0.1), railMat);
          upFrame.position.set(wx, floor, d / 2 + 0.01);
          const upWin = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.96, 0.12), winMat);
          upWin.position.set(wx, floor, d / 2 + 0.03);
          g.add(upFrame, upWin);
        }
      }
    }

    if (sign) {
      const signTex = createSignTexture(sign.jp, sign.en, sign.bg, sign.accent);
      const signMat = new THREE.MeshStandardMaterial({
        map: signTex,
        emissive: '#ffffff',
        emissiveMap: signTex,
        emissiveIntensity: 0.4,
        roughness: 0.3
      });
      nightEmissives.push({ mat: signMat, day: 0.32, night: 1.15 });
      const signBoard = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.05, 0.16), signMat);
      signBoard.position.set(0, 3.35, d / 2 + 0.24);
      g.add(signBoard);
    }

    worldGroup.add(g);
    return g;
  }

  // ===== 1. SHIMOKITA-NEO CORE LANDMARKS (North-Center, z = -20.5) =====
  addBuilding({
    x: -16.8, z: -20.5, w: 5.4, h: 6.2, d: 3.8,
    wallColor: '#e7dfd3', roofColor: '#36414d', trimColor: '#2d8d81',
    sign: { jp: 'ハイツ下北 203', en: "SORA'S LOFT · HOME", bg: '#1b2836', accent: '#5eead4' }
  });
  interactables.push({ id: 'home_door', type: 'enter_interior', interiorId: 'home_loft', label: "Enter Sora's Loft — Room 203 🚪", x: -16.8, z: -17.8, radius: 2.5 });

  addBuilding({
    x: -8.6, z: -20.5, w: 6.2, h: 4.9, d: 3.8,
    wallColor: '#f2e8d9', roofColor: '#4e6357', trimColor: '#4c8b76',
    sign: { jp: '喫茶うさぎ 2035', en: 'KISSA USAGI · MATCHA', bg: '#1e332c', accent: '#8ee0be' }
  });
  interactables.push({ id: 'cafe_counter', type: 'enter_interior', interiorId: 'kissa_usagi', label: 'Enter Kissa Usagi 2035 Café 🚪', x: -8.6, z: -17.8, radius: 2.5 });

  addBuilding({
    x: 10.4, z: -20.5, w: 5.4, h: 5.2, d: 3.8,
    wallColor: '#dce3ea', roofColor: '#2b3645', trimColor: '#d96834', cyanWin: true,
    sign: { jp: '柴電 SHIBA TECH', en: 'DRONES & SOLAR CELLS', bg: '#1c2432', accent: '#f5a642' }
  });

  addBuilding({
    x: 18.4, z: -20.5, w: 5.6, h: 4.6, d: 3.8,
    wallColor: '#d8c3a5', roofColor: '#2c333f', trimColor: '#b83c44',
    sign: { jp: '麺ポッド 2035', en: 'NOODLE POD · RAMEN', bg: '#2b191c', accent: '#f7a541' }
  });
  interactables.push({ id: 'ramen_counter', type: 'shop_ramen', label: 'Noodle Pod 2035 Menu', x: 18.4, z: -17.8, radius: 2.5 });

  // Additional Shimokita-Neo flanking townhouses
  addBuilding({ x: -28, z: -20.5, w: 7, h: 6.8, d: 4.2, wallColor: '#e9decb', roofColor: '#3f4a57', trimColor: '#c46a54', castShadow: false });
  addBuilding({ x: -39, z: -20.5, w: 6.5, h: 5.4, d: 4.0, wallColor: '#dfe5ec', roofColor: '#344150', trimColor: '#4c8b76', castShadow: false });
  addBuilding({ x: 30, z: -20.5, w: 7.2, h: 7.2, d: 4.2, wallColor: '#e3e8ee', roofColor: '#2f3c4c', trimColor: '#3c7ea6', cyanWin: true, castShadow: false });
  addBuilding({ x: 42, z: -20.5, w: 6.8, h: 5.8, d: 4.0, wallColor: '#f0e4d3', roofColor: '#485461', trimColor: '#d96834', castShadow: false });

  // ===== 2. YANAKA BAMBOO HEIGHTS (NW: x = -150..-60, z = -34..-12) =====
  // Iconic Vermilion Torii Gates
  const toriiMat = new THREE.MeshStandardMaterial({ color: '#d14334', roughness: 0.65 });
  [-118, -105, -92].forEach((tx) => {
    const tg = new THREE.Group();
    tg.position.set(tx, 0, -28);
    const p1 = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 4.8, 10), toriiMat);
    p1.position.set(-1.9, 2.4, 0);
    const p2 = p1.clone();
    p2.position.set(1.9, 2.4, 0);
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.42, 0.55), toriiMat);
    topBar.position.set(0, 4.85, 0);
    const subBar = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.28, 0.35), toriiMat);
    subBar.position.set(0, 3.9, 0);
    tg.add(p1, p2, topBar, subBar);
    worldGroup.add(tg);
  });

  // Yanaka Tea Pavilion (interactive café)
  addBuilding({
    x: -105, z: -32, w: 7.5, h: 4.4, d: 4.5,
    wallColor: '#e8dcc8', roofColor: '#3d4c41', trimColor: '#b83c44',
    sign: { jp: '谷中茶屋 2035', en: 'YANAKA BAMBOO TEA', bg: '#223026', accent: '#9ae6b4' },
    castShadow: false
  });
  interactables.push({ id: 'yanaka_tea', type: 'shop_cafe', label: 'Yanaka Bamboo Tea Stall', x: -105, z: -28.5, radius: 2.8 });

  // ===== 3. AKIBA-NEO TECH QUARTER (NE: x = +60..+150, z = -34..-12) =====
  addBuilding({
    x: 78, z: -28, w: 9, h: 11.5, d: 5.5,
    wallColor: '#ccd6e2', roofColor: '#1f2937', trimColor: '#2b6cb0', cyanWin: true,
    sign: { jp: '秋葉ネオ電器', en: 'AKIBA-NEO CYBER MALL', bg: '#131d2c', accent: '#38bdf8' },
    castShadow: false
  });
  addBuilding({
    x: 105, z: -28, w: 10, h: 13.5, d: 5.8,
    wallColor: '#c3d0df', roofColor: '#1b2432', trimColor: '#d96834', cyanWin: true,
    sign: { jp: 'ガチャタワー 2035', en: 'HOLO-GACHA ARCADE', bg: '#1e1b2e', accent: '#f59e0b' },
    castShadow: false
  });
  addBuilding({
    x: 132, z: -28, w: 9, h: 10.5, d: 5.5,
    wallColor: '#d2dce6', roofColor: '#232f40', trimColor: '#248f82', cyanWin: true,
    sign: { jp: 'ドローン港 NE', en: 'SKY DRONE DEPOT', bg: '#14262b', accent: '#5eead4' },
    castShadow: false
  });
  interactables.push({ id: 'akiba_gacha', type: 'vending', label: 'Akiba-Neo Holo-Gacha Arcade', x: 105, z: -23.5, radius: 3.0 });

  // ===== 4. SHIBUYA-EAST SOLAR BOULEVARD (E: x = +60..+150, z = -8..+16) =====
  const shibuyaSpecs = [
    { x: 74, z: -6, w: 7.5, h: 8.5, c: '#efe4d6', trim: '#d96b7e', sign: { jp: '渋谷ネオ 2035', en: 'SHIBUYA-EAST BLVD', bg: '#261c24', accent: '#f48fa1' } },
    { x: 96, z: -6, w: 8.0, h: 9.8, c: '#dde6ef', trim: '#2d8d81', cyan: true },
    { x: 118, z: -6, w: 7.8, h: 7.8, c: '#f2eadc', trim: '#df962e' },
    { x: 140, z: -6, w: 8.2, h: 10.2, c: '#d6dfe8', trim: '#3d7fb8', cyan: true }
  ];
  shibuyaSpecs.forEach((b) => {
    addBuilding({
      x: b.x, z: b.z, w: b.w, h: b.h, d: 4.5,
      wallColor: b.c, roofColor: '#2b3644', trimColor: b.trim,
      cyanWin: !!b.cyan, sign: b.sign || null, castShadow: false
    });
  });

  // ===== 5. CATNIP BOTANICAL GARDENS (SW: x = -150..-60, z = +18..+42) =====
  // Translucent Futuristic Glass Bio-Domes
  const domeMat = new THREE.MeshStandardMaterial({
    color: '#bceee6',
    emissive: '#3bb8a8',
    emissiveIntensity: 0.16,
    transparent: true,
    opacity: 0.52,
    roughness: 0.12,
    metalness: 0.15
  });
  nightEmissives.push({ mat: domeMat, day: 0.12, night: 0.55 });
  const domeBaseMat = new THREE.MeshStandardMaterial({ color: '#e8e2d5', roughness: 0.8 });

  [[-132, 24, 5.2], [-82, 24, 5.2]].forEach(([dx, dz, rad]) => {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad + 0.3, 0.8, 20), domeBaseMat);
    base.position.set(dx, 0.4, dz);
    worldGroup.add(base);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(rad, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2), domeMat);
    dome.position.set(dx, 0.8, dz);
    worldGroup.add(dome);
  });

  // ===== 6. NIGHT-MARKET YATAI PIER (SE: x = +60..+150, z = +18..+42) =====
  [76, 94, 114, 134].forEach((yx, i) => {
    addBuilding({
      x: yx, z: 22, w: 6.2, h: 3.8, d: 3.6,
      wallColor: i % 2 === 0 ? '#dec5a4' : '#e7d7c1',
      roofColor: '#2c333f',
      trimColor: i % 2 === 0 ? '#b83c44' : '#df962e',
      sign: i === 1 ? { jp: '夜台ピア 2035', en: 'NIGHT MARKET YATAI', bg: '#2c191a', accent: '#f7a541' } : null,
      castShadow: false
    });
  });
  interactables.push({ id: 'yatai_ramen', type: 'shop_ramen', label: 'Yatai Pier Night Market', x: 94, z: 25.0, radius: 2.8 });

  // ===== 7. VENDING & GACHA MACHINES ACROSS THE CITY =====
  const vendPositions = [
    { id: 'vending_core', x: 14.2, z: -18.8, label: 'Shimokita Holo-Vend 2035' },
    { id: 'vending_crossing', x: 18, z: 12, label: 'Crossing Beverage & Gacha' },
    { id: 'vending_shibuya', x: 108, z: 12, label: 'Shibuya-East Holo-Vend' },
    { id: 'vending_harbor', x: -12, z: 36, label: 'Harborfront Gacha Machine' },
    { id: 'vending_yatai', x: 114, z: 35, label: 'Yatai Pier Gacha Machine' }
  ];
  const vendBodyMat = new THREE.MeshStandardMaterial({ color: '#e85d6f', roughness: 0.4 });
  const vendScreenMat = new THREE.MeshStandardMaterial({
    color: '#c9f8ff',
    emissive: '#64d8eb',
    emissiveIntensity: 0.7,
    roughness: 0.2
  });
  nightEmissives.push({ mat: vendScreenMat, day: 0.5, night: 1.4 });

  vendPositions.forEach((vp) => {
    const vg = new THREE.Group();
    vg.position.set(vp.x, 0, vp.z);
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.3, 2.25, 0.9), vendBodyMat);
    body.position.y = 1.125;
    vg.add(body);
    const screen = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.15, 0.08), vendScreenMat);
    screen.position.set(0, 1.35, 0.46);
    vg.add(screen);
    worldGroup.add(vg);

    interactables.push({ id: vp.id, type: 'vending', label: vp.label, x: vp.x, z: vp.z + 1.0, radius: 2.2 });
  });

  // ===== 8. 12 INTERACTIVE SMART HYDRO-PLANTERS (6 in Sakura Plaza + 6 in Botanical Gardens) =====
  const planters = [];
  const planterCoords = [
    // Shimokita-Neo Sakura Hydro-Plaza
    [-3.4, -17.6], [-1.7, -17.6], [0, -17.6], [1.7, -17.6], [3.4, -17.6], [5.1, -17.6],
    // Catnip Botanical Gardens (SW)
    [-116, 28], [-112, 28], [-108, 28], [-104, 28], [-100, 28], [-96, 28]
  ];
  const planterBoxMat = new THREE.MeshStandardMaterial({ color: '#f1ece2', roughness: 0.7 });

  planterCoords.forEach(([px, pz], idx) => {
    const pg = new THREE.Group();
    pg.position.set(px, 0, pz);

    const box = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.5, 0.85), planterBoxMat);
    box.position.y = 0.25;
    box.receiveShadow = true;
    pg.add(box);

    const soil = new THREE.Mesh(
      new THREE.BoxGeometry(1.04, 0.08, 0.7),
      new THREE.MeshStandardMaterial({ color: '#5c4332', roughness: 0.95 })
    );
    soil.position.y = 0.49;
    pg.add(soil);

    const sprout = new THREE.Group();
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.35, 6), new THREE.MeshStandardMaterial({ color: '#45a366' }));
    stem.position.y = 0.68;
    const leaf1 = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), new THREE.MeshStandardMaterial({ color: '#5cc47b' }));
    leaf1.scale.set(1.4, 0.45, 0.8);
    leaf1.position.set(-0.11, 0.82, 0);
    const leaf2 = leaf1.clone();
    leaf2.position.set(0.11, 0.82, 0);
    sprout.add(stem, leaf1, leaf2);
    sprout.visible = false;
    pg.add(sprout);

    const ripe = new THREE.Group();
    const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32, 1), new THREE.MeshStandardMaterial({ color: '#399e63', roughness: 0.8 }));
    bush.position.y = 0.78;
    const fruitMat = new THREE.MeshStandardMaterial({
      color: idx % 2 === 0 ? '#f7ca45' : '#f25c78',
      emissive: idx % 2 === 0 ? '#e5a422' : '#e04263',
      emissiveIntensity: 0.55
    });
    const f1 = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), fruitMat);
    f1.position.set(-0.16, 0.94, 0.16);
    const f2 = f1.clone();
    f2.position.set(0.16, 0.88, 0.14);
    const f3 = f1.clone();
    f3.position.set(0, 1.04, -0.05);
    ripe.add(bush, f1, f2, f3);
    ripe.visible = false;
    pg.add(ripe);

    worldGroup.add(pg);

    planters.push({
      index: idx,
      cropType: idx % 2 === 0 ? 'glow_yuzu' : 'cyber_berry',
      stage: 0,
      growthTimer: 0,
      sprout,
      ripe,
      soilMat: soil.material
    });

    interactables.push({
      id: `planter_${idx}`,
      type: 'planter',
      planterIndex: idx,
      label: `Smart Hydro-Planter #${idx + 1}`,
      x: px,
      z: pz + 0.85,
      radius: 1.55
    });
  });

  // Koi-Holo Reflection Ponds (Sakura Plaza & Grand Crossing)
  const pondRingMat = new THREE.MeshStandardMaterial({ color: '#c4bfb4', roughness: 0.85 });
  const pondWaterMat = new THREE.MeshStandardMaterial({ color: '#46a8b8', emissive: '#1e6e7d', emissiveIntensity: 0.35, roughness: 0.15 });
  [[0.8, -20.2, 2.2], [-16, 4, 3.2], [16, 4, 3.2]].forEach(([px, pz, rad]) => {
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad + 0.18, 0.24, 24), pondRingMat);
    ring.position.set(px, 0.12, pz);
    worldGroup.add(ring);
    const water = new THREE.Mesh(new THREE.CircleGeometry(rad - 0.18, 24), pondWaterMat);
    water.rotation.x = -Math.PI / 2;
    water.position.set(px, 0.25, pz);
    worldGroup.add(water);
  });

  // ===== 9. COZY PARK BENCHES ACROSS ALL DISTRICTS =====
  const benchWoodMat = new THREE.MeshStandardMaterial({ color: '#b57b4a', roughness: 0.8 });
  const benchLegMat = new THREE.MeshStandardMaterial({ color: '#39424e', roughness: 0.6 });
  const benchCoords = [
    [-5.0, -11.4], [5.5, -11.4],
    [-118, 3.2], [-92, 3.2],
    [-10, 12], [10, 12],
    [82, 12], [122, 12],
    [-108, 36], [-28, 38], [0, 38], [28, 38], [88, 38], [128, 38]
  ];
  benchCoords.forEach(([bx, bz], i) => {
    const bg = new THREE.Group();
    bg.position.set(bx, 0, bz);
    const seat = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.12, 0.56), benchWoodMat);
    seat.position.y = 0.45;
    bg.add(seat);
    const back = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.45, 0.1), benchWoodMat);
    back.position.set(0, 0.72, 0.24);
    bg.add(back);
    for (const lx of [-0.78, 0.78]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.44, 0.46), benchLegMat);
      leg.position.set(lx, 0.22, 0);
      bg.add(leg);
    }
    worldGroup.add(bg);
    interactables.push({
      id: `bench_${i}`,
      type: 'bench',
      label: 'Sit on Park Bench',
      x: bx,
      z: bz - 0.55,
      sitX: bx,
      sitZ: bz - 0.05,
      radius: 1.65
    });
  });

  // ===== 10. INSTANCED BIO-SAKURA TREES & YANAKA BAMBOO GROVES (60 FPS!) =====
  const sakuraPositions = [
    // Giant Bio-Sakura flanking Shibuya Scramble Plaza
    [-16, -2.5, 1.45], [16, -2.5, 1.45],
    // Shimokita-Neo Core
    [-12.5, -19.5, 1.05], [-5.2, -19.5, 1.1], [6.2, -19.5, 1.05], [-22, -11, 1.0], [22, -11, 1.0],
    // Meguro Sakura Canal banks (lining the whole canal!)
    [-148, 5, 1.15], [-132, 5, 1.1], [-116, 5, 1.2], [-96, 5, 1.1], [-80, 5, 1.15], [-64, 5, 1.05],
    [-148, 14, 1.1], [-130, 14, 1.15], [-114, 14, 1.05], [-96, 14, 1.2], [-78, 14, 1.1], [-62, 14, 1.05],
    // Grand Crossing & Avenues
    [-36, -4, 1.1], [-22, -4, 1.0], [22, -4, 1.0], [36, -4, 1.1],
    [-36, 14, 1.15], [-22, 14, 1.05], [22, 14, 1.05], [36, 14, 1.15],
    // Shibuya-East Solar Blvd
    [64, 10, 1.0], [84, 10, 1.1], [104, 10, 1.05], [124, 10, 1.1], [144, 10, 1.0],
    // Botanical Gardens & Harborfront
    [-145, 22, 1.15], [-122, 34, 1.1], [-90, 34, 1.1], [-64, 24, 1.05],
    [-44, 34, 1.05], [44, 34, 1.05], [64, 34, 1.05], [146, 34, 1.1]
  ];

  const trunkGeo = new THREE.CylinderGeometry(0.2, 0.34, 2.7, 8);
  const trunkMat = new THREE.MeshStandardMaterial({ color: '#5c463c', roughness: 0.9 });
  const canopyGeo = new THREE.DodecahedronGeometry(1.55, 1);
  const canopyMat = new THREE.MeshStandardMaterial({
    color: '#f6b4c4',
    emissive: '#e67896',
    emissiveIntensity: 0.12,
    roughness: 0.85
  });
  nightEmissives.push({ mat: canopyMat, day: 0.08, night: 0.5 });

  const trunkInst = new THREE.InstancedMesh(trunkGeo, trunkMat, sakuraPositions.length);
  const canopyInst = new THREE.InstancedMesh(canopyGeo, canopyMat, sakuraPositions.length);
  const dummy = new THREE.Object3D();

  sakuraPositions.forEach(([tx, tz, sc], i) => {
    dummy.position.set(tx, 1.35 * sc, tz);
    dummy.scale.set(sc, sc, sc);
    dummy.rotation.set(0, i * 1.1, 0);
    dummy.updateMatrix();
    trunkInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(tx, 3.25 * sc, tz);
    dummy.scale.set(sc * 1.15, sc * 0.92, sc * 1.1);
    dummy.updateMatrix();
    canopyInst.setMatrixAt(i, dummy.matrix);
  });
  worldGroup.add(trunkInst, canopyInst);

  // Instanced Bamboo Grove in Yanaka Heights (NW)
  const bambooCount = 72;
  const bambooGeo = new THREE.CylinderGeometry(0.11, 0.14, 6.2, 6);
  const bambooMat = new THREE.MeshStandardMaterial({ color: '#558b4e', roughness: 0.75 });
  const bambooInst = new THREE.InstancedMesh(bambooGeo, bambooMat, bambooCount);
  for (let i = 0; i < bambooCount; i++) {
    const side = i < 36 ? -142 + (i % 9) * 3.1 : -84 + (i % 9) * 3.1;
    const bz = -33 + Math.floor((i % 36) / 9) * 4.2 + ((i * 7) % 10) * 0.15;
    const bh = 0.85 + ((i * 13) % 10) * 0.05;
    dummy.position.set(side, 3.1 * bh, bz);
    dummy.scale.set(1, bh, 1);
    dummy.rotation.set(0, 0, ((i % 5) - 2) * 0.02);
    dummy.updateMatrix();
    bambooInst.setMatrixAt(i, dummy.matrix);
  }
  worldGroup.add(bambooInst);

  // ===== 11. INSTANCED STREETLAMPS ACROSS ALL 9 DISTRICTS =====
  for (let lx = -148; lx <= 148; lx += 24) {
    for (const lz of [-17.4, 0.2, 25.8]) {
      lampPositions.push({ x: lx, z: lz });
    }
  }
  const poleGeo = new THREE.CylinderGeometry(0.06, 0.09, 4.0, 6);
  const poleMat = new THREE.MeshStandardMaterial({ color: '#394452', roughness: 0.5, metalness: 0.4 });
  const lanternGeo = new THREE.SphereGeometry(0.26, 8, 8);
  const lanternMat = new THREE.MeshStandardMaterial({
    color: '#fff2cc',
    emissive: '#ffb84d',
    emissiveIntensity: 0.3,
    roughness: 0.2
  });
  nightEmissives.push({ mat: lanternMat, day: 0.2, night: 1.9 });

  const poleInst = new THREE.InstancedMesh(poleGeo, poleMat, lampPositions.length);
  const lanternInst = new THREE.InstancedMesh(lanternGeo, lanternMat, lampPositions.length);
  lampPositions.forEach((lp, i) => {
    dummy.position.set(lp.x, 2.0, lp.z);
    dummy.scale.set(1, 1, 1);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    poleInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(lp.x, 4.05, lp.z + 0.22);
    dummy.updateMatrix();
    lanternInst.setMatrixAt(i, dummy.matrix);
  });
  worldGroup.add(poleInst, lanternInst);

  // ===== 12. TOKYO 2035 ELEVATED MAGLEV MONORAILS (2 PARALLEL LINES) & SKYLINE =====
  const trackMat = new THREE.MeshStandardMaterial({ color: '#c8d1da', roughness: 0.6 });
  const trainBodyMat = new THREE.MeshStandardMaterial({ color: '#e6ecf0', roughness: 0.25, metalness: 0.35 });
  const yamanoteGreenMat = new THREE.MeshStandardMaterial({ color: '#80c342', emissive: '#65a30d', emissiveIntensity: 0.65 });
  const shinkansenBlueMat = new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0284c7', emissiveIntensity: 0.75 });

  const maglevs = [];
  [-38, -26].forEach((mz, lineIdx) => {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(380, 0.7, 1.4), trackMat);
    beam.position.set(0, 8.2 + lineIdx * 2.2, mz);
    worldGroup.add(beam);

    for (let px = -165; px <= 165; px += 22) {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.95, 8.2 + lineIdx * 2.2, 0.95), trackMat);
      pillar.position.set(px, (8.2 + lineIdx * 2.2) / 2, mz);
      worldGroup.add(pillar);
    }

    const train = new THREE.Group();
    train.position.set(lineIdx === 0 ? -150 : 150, 8.95 + lineIdx * 2.2, mz);
    const stripeMat = lineIdx === 1 ? yamanoteGreenMat : shinkansenBlueMat;
    for (let c = 0; c < 4; c++) {
      const car = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.1, 1.2), trainBodyMat);
      car.position.x = c * 5.6;
      train.add(car);
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.26, 1.24), stripeMat);
      stripe.position.set(c * 5.6, 0.05, 0);
      train.add(stripe);
    }
    worldGroup.add(train);
    maglevs.push({ group: train, dir: lineIdx === 0 ? 1 : -1, speed: lineIdx === 0 ? 22 : 14 });
  });

  // Expansive Tokyo 2035 Distant Skyline along North Horizon (z = -52..-68)
  const towerMat = new THREE.MeshStandardMaterial({ color: '#6b7e96', roughness: 0.85 });
  const towerWinMat = new THREE.MeshStandardMaterial({ color: '#ffe5a8', emissive: '#ffc966', emissiveIntensity: 0.15 });
  nightEmissives.push({ mat: towerWinMat, day: 0.08, night: 1.15 });

  for (let tx = -175; tx <= 175; tx += 11) {
    const th = 14 + Math.abs(Math.sin(tx * 0.17)) * 22;
    const tw = 6.2 + (Math.abs(tx) % 4);
    const tz = -52 - (Math.abs(tx * 3) % 14);
    const tower = new THREE.Mesh(new THREE.BoxGeometry(tw, th, 4.5), towerMat);
    tower.position.set(tx, th / 2 - 1, tz);
    worldGroup.add(tower);

    const winBar = new THREE.Mesh(new THREE.BoxGeometry(tw * 0.65, th * 0.65, 0.15), towerWinMat);
    winBar.position.set(tx, th * 0.52, tz + 2.3);
    worldGroup.add(winBar);
  }

  // Iconic Neo-Tokyo Spire on the Northern Horizon
  const spire = new THREE.Group();
  spire.position.set(0, 0, -68);
  const spireBase = new THREE.Mesh(
    new THREE.ConeGeometry(3.2, 46, 6),
    new THREE.MeshStandardMaterial({ color: '#8ea2b8', roughness: 0.6 })
  );
  spireBase.position.y = 23;
  spire.add(spireBase);
  const beacon = new THREE.Mesh(
    new THREE.SphereGeometry(0.65, 10, 10),
    new THREE.MeshStandardMaterial({ color: '#ff6b81', emissive: '#ff4757', emissiveIntensity: 1.5 })
  );
  beacon.position.y = 46.5;
  spire.add(beacon);
  worldGroup.add(spire);

  // ===== 13. 36 STRAY SOLAR MICRO-CELLS SCATTERED ACROSS ALL 9 DISTRICTS =====
  const collectibles = [];
  const cellMat = new THREE.MeshStandardMaterial({
    color: '#5eead4',
    emissive: '#14b8a6',
    emissiveIntensity: 0.9,
    roughness: 0.2
  });
  const cellGeo = new THREE.OctahedronGeometry(0.26, 0);
  const cellSpawns = [
    // Shimokita-Neo Core
    [-12.4, -13.1], [-2.2, -12.6], [6.8, -14.8], [15.2, -12.5],
    // Yanaka Heights
    [-132, -22], [-112, -18], [-94, -24], [-72, -16],
    // Akiba-Neo
    [72, -20], [92, -18], [116, -21], [142, -18],
    // Meguro Canal
    [-140, 3], [-118, 13], [-90, 3], [-68, 12],
    // Grand Crossing
    [-28, 3], [-10, 8], [12, -1], [32, 6],
    // Shibuya-East
    [68, 4], [92, 7], [118, 3], [144, 6],
    // Botanical Gardens
    [-138, 32], [-116, 35], [-92, 22], [-70, 32],
    // Harborfront Boardwalk
    [-38, 36], [-14, 40], [16, 40], [38, 36],
    // Yatai Pier
    [72, 32], [96, 36], [122, 34], [146, 32]
  ];
  cellSpawns.forEach(([cx, cz], idx) => {
    const mesh = new THREE.Mesh(cellGeo, cellMat);
    mesh.position.set(cx, 0.44, cz);
    worldGroup.add(mesh);
    collectibles.push({ id: `cell_${idx}`, x: cx, z: cz, collected: false, mesh });
  });

  function respawnCollectibles() {
    collectibles.forEach((c) => {
      c.collected = false;
      c.mesh.visible = true;
    });
  }

  // ===== 14. LOCALIZED DRIFTING SAKURA PETALS (Follows Sora across the 100x map!) =====
  const petalCount = 150;
  const petalPositions = new Float32Array(petalCount * 3);
  const petalSeeds = [];
  for (let i = 0; i < petalCount; i++) {
    petalPositions[i * 3] = (Math.random() - 0.5) * 48;
    petalPositions[i * 3 + 1] = Math.random() * 9 + 0.5;
    petalPositions[i * 3 + 2] = (Math.random() - 0.5) * 28;
    petalSeeds.push(Math.random() * Math.PI * 2);
  }
  const petalGeo = new THREE.BufferGeometry();
  petalGeo.setAttribute('position', new THREE.BufferAttribute(petalPositions, 3));
  const petalMat = new THREE.PointsMaterial({ color: 0xffc2d4, size: 0.17, transparent: true, opacity: 0.85 });
  const petals = new THREE.Points(petalGeo, petalMat);
  worldGroup.add(petals);

  // ===== DYNAMIC TIME-OF-DAY & PLAYER-LOCAL UPDATES =====
  const skyMorning = new THREE.Color('#9cd3f5');
  const skyAfternoon = new THREE.Color('#8ecae6');
  const skySunset = new THREE.Color('#ef9774');
  const skyNight = new THREE.Color('#142033');
  const curSky = new THREE.Color();

  const details = addTokyo2035Details(worldGroup, nightEmissives);
  const realTokyo = buildRealTokyoLandmarks(worldGroup, nightEmissives, interactables);
  const steamPolish = buildSteamTokyoPolish(worldGroup, nightEmissives);
  const discovery = buildDiscoveryWorld(worldGroup, interactables, nightEmissives);

  function updateWorld(dt, gameHour, playerPos) {
    const px = playerPos ? playerPos.x : 0;
    const pz = playerPos ? playerPos.z : 0;

    details.updateDetails(dt);
    realTokyo.updateRealTokyo(dt);
    discovery.updateDiscovery(dt);

    // 1. Glide Maglev trains across the 320m sky
    maglevs.forEach((m) => {
      m.group.position.x += dt * m.speed * m.dir;
      if (m.dir > 0 && m.group.position.x > 190) m.group.position.x = -200;
      if (m.dir < 0 && m.group.position.x < -200) m.group.position.x = 190;
    });

    // 2. Float collectibles
    const t = performance.now() * 0.003;
    collectibles.forEach((c, idx) => {
      if (!c.collected) {
        c.mesh.rotation.y = t + idx;
        c.mesh.position.y = 0.44 + Math.sin(t * 1.4 + idx) * 0.1;
      }
    });

    // 3. Drift sakura petals in a 48x28m cloud centered around Sora
    const pos = petalGeo.attributes.position;
    for (let i = 0; i < petalCount; i++) {
      let x = pos.getX(i) + dt * 0.7 + Math.sin(t * 0.6 + petalSeeds[i]) * dt * 0.3;
      let y = pos.getY(i) - dt * 0.42;
      let z = pos.getZ(i);
      if (y < 0.15 || Math.abs(x - px) > 28 || Math.abs(z - pz) > 18) {
        y = 7.5 + Math.random() * 2.5;
        x = px + (Math.random() - 0.5) * 48;
        z = pz + (Math.random() - 0.5) * 28;
      }
      pos.setXYZ(i, x, y, z);
    }
    pos.needsUpdate = true;

    // 4. Advance watered planters
    planters.forEach((p) => {
      if (p.stage === 2) {
        p.growthTimer += dt;
        if (p.growthTimer >= 12) {
          p.stage = 3;
          p.sprout.visible = false;
          p.ripe.visible = true;
        }
      }
    });

    // 5. Dynamic Time-of-Day lighting
    let nightFactor = 0;
    if (gameHour < 12) {
      const f = THREE.MathUtils.clamp((gameHour - 6) / 6, 0, 1);
      curSky.copy(skyMorning).lerp(skyAfternoon, f);
      sunLight.color.setHex(0xfff4e0);
      sunLight.intensity = 1.2 + f * 0.25;
      nightFactor = 0;
    } else if (gameHour < 17) {
      const f = (gameHour - 12) / 5;
      curSky.copy(skyAfternoon).lerp(skySunset, f * 0.6);
      sunLight.color.setHex(0xffdfba);
      sunLight.intensity = 1.35 - f * 0.25;
      nightFactor = f * 0.25;
    } else if (gameHour < 20) {
      const f = (gameHour - 17) / 3;
      curSky.copy(skySunset).lerp(skyNight, f);
      sunLight.color.setHex(0xff9b71);
      sunLight.intensity = THREE.MathUtils.lerp(1.05, 0.32, f);
      nightFactor = THREE.MathUtils.lerp(0.25, 1.0, f);
    } else {
      curSky.copy(skyNight);
      sunLight.color.setHex(0x88b4e8);
      sunLight.intensity = 0.34;
      nightFactor = 1.0;
    }

    scene.background = curSky;
    if (scene.fog) scene.fog.color.copy(curSky);
    hemiLight.intensity = THREE.MathUtils.lerp(0.95, 0.4, nightFactor);

    // Move directional sun & shadow frustum with Sora so shadows stay razor-sharp everywhere!
    const sunAngle = ((gameHour - 6) / 14) * Math.PI;
    sunLight.target.position.set(px, 0, pz);
    sunLight.position.set(px + Math.cos(sunAngle) * -24, Math.max(8, Math.sin(sunAngle) * 28), pz + 14);

    // Night emissives & pooled dynamic streetlamp point lights around Sora
    nightEmissives.forEach((e) => {
      e.mat.emissiveIntensity = THREE.MathUtils.lerp(e.day, e.night, nightFactor);
    });

    if (nightFactor > 0.05) {
      // Pick 4 nearest streetlamps to Sora
      const nearest = lampPositions
        .map((lp) => ({ lp, d2: (lp.x - px) ** 2 + (lp.z - pz) ** 2 }))
        .sort((a, b) => a.d2 - b.d2)
        .slice(0, 4);
      pooledStreetLights.forEach((pt, idx) => {
        if (nearest[idx]) {
          pt.position.set(nearest[idx].lp.x, 3.8, nearest[idx].lp.z + 0.3);
          pt.intensity = nightFactor * 2.8;
        }
      });
    } else {
      pooledStreetLights.forEach((pt) => { pt.intensity = 0; });
    }

    steamPolish.updatePolish(dt, nightFactor, playerPos);
    return nightFactor;
  }

  return {
    interactables,
    planters,
    collectibles,
    discovery,
    respawnCollectibles,
    updateWorld
  };
}
