import * as THREE from 'three';
import { createSignTexture, createAsphaltTexture } from './textures.js';

/**
 * Builds unmistakable Real Tokyo landmarks, asphalt avenues, Shibuya Scramble Crossing,
 * Tokyo Tower, Tokyo Skytree, Asakusa Kaminarimon, Shinjuku Tocho Twin Towers,
 * Odaiba Rainbow Bridge, Konbini 24H, Koban, Hachiko Statue, and autonomous Tokyo taxis!
 */
export function buildRealTokyoLandmarks(worldGroup, nightEmissives, interactables) {
  // ===== 1. REAL TOKYO ASPHALT ROAD NETWORK + SHIBUYA SCRAMBLE CROSSWALK =====
  const asphaltTex = createAsphaltTexture();
  const asphaltMat = new THREE.MeshStandardMaterial({ map: asphaltTex, roughness: 0.84, metalness: 0.08 });
  const laneWhiteMat = new THREE.MeshStandardMaterial({ color: '#f3f5f7', roughness: 0.85 });

  // Main East-West Tokyo Avenue (z = 4.0, width 8.5m across the 320m city)
  const ewRoad = new THREE.Mesh(new THREE.PlaneGeometry(330, 8.6), asphaltMat);
  ewRoad.rotation.x = -Math.PI / 2;
  ewRoad.position.set(0, 0.014, 4.0);
  ewRoad.receiveShadow = true;
  worldGroup.add(ewRoad);

  // Main North-South Shibuya Avenue (x = 0, width 9.2m)
  const nsRoad = new THREE.Mesh(new THREE.PlaneGeometry(9.2, 76), asphaltMat);
  nsRoad.rotation.x = -Math.PI / 2;
  nsRoad.position.set(0, 0.015, 2.0);
  nsRoad.receiveShadow = true;
  worldGroup.add(nsRoad);

  // Dashed white lane dividers along East-West Avenue
  for (let rx = -152; rx <= 152; rx += 7.5) {
    if (Math.abs(rx) < 11) continue; // Keep Shibuya Scramble clear
    const dash = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.22), laneWhiteMat);
    dash.rotation.x = -Math.PI / 2;
    dash.position.set(rx, 0.022, 4.0);
    worldGroup.add(dash);
  }

  // Iconic Shibuya Diagonal X-Scramble Crosswalk at (0, 4.0)
  for (const angle of [Math.PI / 4, -Math.PI / 4]) {
    const diagGroup = new THREE.Group();
    diagGroup.position.set(0, 0.024, 4.0);
    diagGroup.rotation.y = angle;
    for (let s = -4; s <= 4; s++) {
      const bar = new THREE.Mesh(new THREE.PlaneGeometry(0.65, 2.6), laneWhiteMat);
      bar.rotation.x = -Math.PI / 2;
      bar.position.x = s * 1.45;
      diagGroup.add(bar);
    }
    worldGroup.add(diagGroup);
  }

  // Sidewalk zebra crosswalks on East & West approaches of Shibuya Scramble
  [-6.8, 6.8].forEach((cx) => {
    for (let z = 0.6; z <= 7.4; z += 1.15) {
      const bar = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.52), laneWhiteMat);
      bar.rotation.x = -Math.PI / 2;
      bar.position.set(cx, 0.023, z);
      worldGroup.add(bar);
    }
  });

  // ===== 2. SHIBUYA TRAFFIC LIGHTS, GIANT LED SCREEN & BRONZE HACHIKO STATUE =====
  const poleMat = new THREE.MeshStandardMaterial({ color: '#394452', roughness: 0.5, metalness: 0.4 });
  const redLightMat = new THREE.MeshStandardMaterial({ color: '#ff4d5a', emissive: '#ff2e3d', emissiveIntensity: 1.4 });
  const greenLightMat = new THREE.MeshStandardMaterial({ color: '#38e8a5', emissive: '#10b981', emissiveIntensity: 1.4 });
  const trafficSignals = [];

  [[-6.2, -1.6], [6.2, -1.6], [-6.2, 9.6], [6.2, 9.6]].forEach(([sx, sz], idx) => {
    const sg = new THREE.Group();
    sg.position.set(sx, 0, sz);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 4.8, 8), poleMat);
    pole.position.y = 2.4;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.38, 0.28), poleMat);
    arm.position.set(sx < 0 ? 0.6 : -0.6, 4.45, 0);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), idx % 2 === 0 ? greenLightMat.clone() : redLightMat.clone());
    lamp.position.set(sx < 0 ? 0.6 : -0.6, 4.45, 0.18);
    sg.add(pole, arm, lamp);
    worldGroup.add(sg);
    trafficSignals.push({ lamp, groupIdx: idx % 2 });
  });

  // Giant Shibuya QFRONT / 109 Glowing LED Jumbotron Billboard overlooking Scramble
  const jumbotronTex = createSignTexture('渋谷 2035 · SHIBUYA', 'WELCOME TO NEO-TOKYO SCRAMBLE', '#111927', '#38bdf8', '#ffffff');
  const jumbotronMat = new THREE.MeshStandardMaterial({
    map: jumbotronTex,
    emissive: '#ffffff',
    emissiveMap: jumbotronTex,
    emissiveIntensity: 0.75,
    roughness: 0.15
  });
  nightEmissives.push({ mat: jumbotronMat, day: 0.6, night: 1.45 });
  const qfront = new THREE.Group();
  qfront.position.set(-10.5, 0, -5.5);
  const qBody = new THREE.Mesh(new THREE.BoxGeometry(8.5, 11.5, 4.2), new THREE.MeshStandardMaterial({ color: '#273140', roughness: 0.5 }));
  qBody.position.y = 5.75;
  const qScreen = new THREE.Mesh(new THREE.BoxGeometry(7.6, 4.2, 0.2), jumbotronMat);
  qScreen.position.set(0, 6.2, 2.15);
  qfront.add(qBody, qScreen);
  worldGroup.add(qfront);

  // Iconic Bronze Hachiko Dog Statue right at Shibuya Scramble Plaza (-9.2, 11.2)
  const hachiko = new THREE.Group();
  hachiko.position.set(-9.2, 0, 11.2);
  const stoneMat = new THREE.MeshStandardMaterial({ color: '#b8b4aa', roughness: 0.9 });
  const bronzeMat = new THREE.MeshStandardMaterial({ color: '#6b533b', roughness: 0.42, metalness: 0.65 });
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.95, 1.5), stoneMat);
  plinth.position.y = 0.475;
  const dogBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.46, 6, 10), bronzeMat);
  dogBody.position.y = 1.32;
  const dogHead = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 10), bronzeMat);
  dogHead.position.set(0, 1.78, 0.08);
  const earL = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.18, 4), bronzeMat);
  earL.position.set(-0.14, 2.02, 0.08);
  const earR = earL.clone();
  earR.position.x = 0.14;
  hachiko.add(plinth, dogBody, dogHead, earL, earR);
  worldGroup.add(hachiko);

  // Authentic Japanese Koban (交番 Police Box) at Shibuya East Corner (10.5, 11.4)
  const koban = new THREE.Group();
  koban.position.set(10.5, 0, 11.4);
  const kBody = new THREE.Mesh(new THREE.BoxGeometry(3.4, 3.0, 2.6), new THREE.MeshStandardMaterial({ color: '#f2f0ea', roughness: 0.7 }));
  kBody.position.y = 1.5;
  const kSignTex = createSignTexture('渋谷交番', 'SHIBUYA KOBAN', '#1d2b3a', '#f59e0b', '#ffffff');
  const kSign = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.72, 0.12), new THREE.MeshStandardMaterial({ map: kSignTex, emissive: '#ffffff', emissiveMap: kSignTex, emissiveIntensity: 0.5 }));
  kSign.position.set(0, 2.55, 1.34);
  const kRedGlobe = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), redLightMat);
  kRedGlobe.position.set(-1.3, 2.4, 1.42);
  koban.add(kBody, kSign, kRedGlobe);
  worldGroup.add(koban);

  // ===== 3. ICONIC TOKYO TOWER (SW — Shiba Park, x = -105, z = 20) =====
  const tokyoTower = new THREE.Group();
  tokyoTower.position.set(-105, 0, 18.5);
  const ttRed = new THREE.MeshStandardMaterial({ color: '#e6422c', emissive: '#a82210', emissiveIntensity: 0.18, roughness: 0.45 });
  const ttWhite = new THREE.MeshStandardMaterial({ color: '#f7f8fa', emissive: '#ffe4c4', emissiveIntensity: 0.15, roughness: 0.45 });
  nightEmissives.push({ mat: ttRed, day: 0.12, night: 0.95 });
  nightEmissives.push({ mat: ttWhite, day: 0.1, night: 0.85 });

  // 4 splayed Eiffel-style legs
  for (const [lx, lz] of [[-2.4, -2.4], [2.4, -2.4], [-2.4, 2.4], [2.4, 2.4]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.55, 8.5, 6), ttRed);
    leg.position.set(lx * 0.7, 4.0, lz * 0.7);
    leg.rotation.z = lx > 0 ? 0.24 : -0.24;
    leg.rotation.x = lz > 0 ? -0.24 : 0.24;
    tokyoTower.add(leg);
  }
  // Striped tapered tower sections
  const ttSections = [
    { y: 10.5, h: 5.5, rTop: 1.55, rBot: 2.35, mat: ttWhite },
    { y: 16.0, h: 5.5, rTop: 1.05, rBot: 1.55, mat: ttRed },
    { y: 21.5, h: 5.5, rTop: 0.65, rBot: 1.05, mat: ttWhite },
    { y: 26.8, h: 5.2, rTop: 0.35, rBot: 0.65, mat: ttRed },
    { y: 31.8, h: 5.0, rTop: 0.08, rBot: 0.32, mat: ttWhite }
  ];
  ttSections.forEach((s) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(s.rTop, s.rBot, s.h, 4), s.mat);
    m.rotation.y = Math.PI / 4;
    m.position.y = s.y;
    tokyoTower.add(m);
  });
  // Main & Top Observation Decks
  const deck1 = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.35, 3.6), ttWhite);
  deck1.position.y = 13.4;
  const deck2 = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.1, 1.9), ttRed);
  deck2.position.y = 24.0;
  tokyoTower.add(deck1, deck2);
  worldGroup.add(tokyoTower);

  // ===== 4. ICONIC TOKYO SKYTREE & ASAKUSA KAMINARIMON GATE (NE) =====
  // Kaminarimon Gate (雷門) with giant hanging red lantern
  const kGate = new THREE.Group();
  kGate.position.set(105, 0, -20.5);
  const kRedMat = new THREE.MeshStandardMaterial({ color: '#c8322b', roughness: 0.65 });
  const kRoofMat = new THREE.MeshStandardMaterial({ color: '#2b323b', roughness: 0.7 });
  for (const px of [-3.4, -1.9, 1.9, 3.4]) {
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 4.6, 10), kRedMat);
    pillar.position.set(px, 2.3, 0);
    kGate.add(pillar);
  }
  const kBeam = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.75, 2.4), kRedMat);
  kBeam.position.y = 4.6;
  const kRoof = new THREE.Mesh(new THREE.ConeGeometry(6.4, 2.2, 4), kRoofMat);
  kRoof.rotation.y = Math.PI / 4;
  kRoof.scale.set(1.2, 1.0, 0.55);
  kRoof.position.y = 6.0;
  // Giant hanging Kaminarimon Red Lantern
  const bigLanternMat = new THREE.MeshStandardMaterial({ color: '#e63946', emissive: '#d62828', emissiveIntensity: 0.55 });
  nightEmissives.push({ mat: bigLanternMat, day: 0.4, night: 1.4 });
  const bigLantern = new THREE.Mesh(new THREE.SphereGeometry(1.05, 14, 12), bigLanternMat);
  bigLantern.scale.set(0.88, 1.32, 0.88);
  bigLantern.position.set(0, 3.1, 0);
  kGate.add(kBeam, kRoof, bigLantern);
  worldGroup.add(kGate);

  // Towering Tokyo Skytree rising behind Asakusa (x = 128, z = -34)
  const skytree = new THREE.Group();
  skytree.position.set(128, 0, -34);
  const stBodyMat = new THREE.MeshStandardMaterial({ color: '#dce8f5', emissive: '#60a5fa', emissiveIntensity: 0.16, roughness: 0.35 });
  const stRingMat = new THREE.MeshStandardMaterial({ color: '#7dd3fc', emissive: '#38bdf8', emissiveIntensity: 0.65 });
  nightEmissives.push({ mat: stBodyMat, day: 0.08, night: 0.55 });
  nightEmissives.push({ mat: stRingMat, day: 0.4, night: 1.6 });

  const stLower = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 2.6, 22, 6), stBodyMat);
  stLower.position.y = 11;
  const stDeck1 = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.0, 1.6, 16), stRingMat);
  stDeck1.position.y = 22.5;
  const stUpper = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 1.1, 14, 6), stBodyMat);
  stUpper.position.y = 30;
  const stDeck2 = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.35, 1.1, 16), stRingMat);
  stDeck2.position.y = 32;
  const stSpire = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.35, 11, 6), stBodyMat);
  stSpire.position.y = 42.5;
  skytree.add(stLower, stDeck1, stUpper, stDeck2, stSpire);
  worldGroup.add(skytree);

  // ===== 5. SHINJUKU TOCHO TWIN TOWERS (NW — x = -132, z = -34) =====
  const tocho = new THREE.Group();
  tocho.position.set(-132, 0, -34);
  const tochoMat = new THREE.MeshStandardMaterial({ color: '#b4c2d1', roughness: 0.65 });
  const tochoBase = new THREE.Mesh(new THREE.BoxGeometry(11.5, 16, 6.2), tochoMat);
  tochoBase.position.y = 8;
  const tochoL = new THREE.Mesh(new THREE.BoxGeometry(4.4, 14, 5.4), tochoMat);
  tochoL.position.set(-3.2, 22, 0);
  const tochoR = tochoL.clone();
  tochoR.position.x = 3.2;
  tocho.add(tochoBase, tochoL, tochoR);
  worldGroup.add(tocho);

  // ===== 6. ODAIBA RAINBOW BRIDGE SPANNING TOKYO BAY (South — z = 78) =====
  const bridge = new THREE.Group();
  bridge.position.set(0, 0, 78);
  const rbWhite = new THREE.MeshStandardMaterial({ color: '#eef3f8', emissive: '#93c5fd', emissiveIntensity: 0.14, roughness: 0.45 });
  const rbCableMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', emissive: '#67e8f9', emissiveIntensity: 0.45 });
  nightEmissives.push({ mat: rbWhite, day: 0.08, night: 0.65 });
  nightEmissives.push({ mat: rbCableMat, day: 0.2, night: 1.35 });

  // Bridge road deck spanning 160m across the bay
  const rbDeck = new THREE.Mesh(new THREE.BoxGeometry(170, 1.3, 4.2), rbWhite);
  rbDeck.position.y = 7.5;
  bridge.add(rbDeck);

  // Iconic twin white H-shaped suspension towers
  [-42, 42].forEach((tx) => {
    for (const tz of [-2.2, 2.2]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(1.6, 24, 1.4), rbWhite);
      leg.position.set(tx, 12, tz);
      bridge.add(leg);
    }
    const crossTop = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.4, 5.6), rbWhite);
    crossTop.position.set(tx, 22.5, 0);
    const crossMid = crossTop.clone();
    crossMid.position.y = 15.0;
    bridge.add(crossTop, crossMid);
  });

  // Sweeping catenary suspension cables across the center span
  for (let cx = -40; cx <= 40; cx += 4) {
    const t = cx / 42;
    const cableY = 9.0 + t * t * 13.5;
    const seg = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.35, 0.35), rbCableMat);
    seg.position.set(cx, cableY, 2.0);
    bridge.add(seg);
    // Vertical suspender wire down to deck
    const h = cableY - 7.5;
    const wire = new THREE.Mesh(new THREE.BoxGeometry(0.14, h, 0.14), rbWhite);
    wire.position.set(cx, 7.5 + h / 2, 2.0);
    bridge.add(wire);
  }
  worldGroup.add(bridge);

  // ===== 7. AUTHENTIC TOKYO 24H KONBINI (NEKO-MART 24H in Akihabara / Shibuya East) =====
  const konbini = new THREE.Group();
  konbini.position.set(62, 0, -4.5);
  const konBody = new THREE.Mesh(new THREE.BoxGeometry(7.2, 3.9, 4.2), new THREE.MeshStandardMaterial({ color: '#f7f8fa', roughness: 0.65 }));
  konBody.position.y = 1.95;
  const konSignTex = createSignTexture('ネコマート 24H', 'NEKO-MART KONBINI · TOKYO', '#0f3d3e', '#4ade80', '#ffffff');
  const konSign = new THREE.Mesh(
    new THREE.BoxGeometry(6.8, 1.0, 0.18),
    new THREE.MeshStandardMaterial({ map: konSignTex, emissive: '#ffffff', emissiveMap: konSignTex, emissiveIntensity: 0.65 })
  );
  konSign.position.set(0, 3.25, 2.15);
  const konWin = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 1.9, 0.12),
    new THREE.MeshStandardMaterial({ color: '#e6fbff', emissive: '#a5f3fc', emissiveIntensity: 0.7 })
  );
  konWin.position.set(0, 1.25, 2.12);
  konbini.add(konBody, konSign, konWin);
  worldGroup.add(konbini);
  interactables.push({ id: 'konbini_24h', type: 'shop_cafe', label: 'Neko-Mart 24H Konbini', x: 62, z: -1.4, radius: 2.6 });

  // ===== 8. AUTONOMOUS TOKYO 2035 SOLAR TAXIS ON EAST-WEST ASPHALT AVENUE =====
  const taxis = [];
  const taxiBlackMat = new THREE.MeshStandardMaterial({ color: '#1f2630', roughness: 0.3, metalness: 0.35 });
  const taxiRoofMat = new THREE.MeshStandardMaterial({ color: '#fbbf24', emissive: '#f59e0b', emissiveIntensity: 0.9 });
  const headlightMat = new THREE.MeshStandardMaterial({ color: '#fff9db', emissive: '#fef08a', emissiveIntensity: 1.4 });

  for (let i = 0; i < 6; i++) {
    const tg = new THREE.Group();
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.72, 1.35), taxiBlackMat);
    chassis.position.y = 0.56;
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.62, 1.22), taxiBlackMat);
    cabin.position.set(-0.1, 1.15, 0);
    const lantern = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.2, 0.32), taxiRoofMat);
    lantern.position.set(0, 1.54, 0);
    const lights = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.2, 1.1), headlightMat);
    lights.position.set(1.32, 0.58, 0);
    tg.add(chassis, cabin, lantern, lights);

    const dir = i % 2 === 0 ? 1 : -1;
    if (dir < 0) tg.rotation.y = Math.PI;
    // Left-hand traffic like real Japan! Eastbound on South lane (z=6.1), Westbound on North lane (z=1.9)
    const laneZ = dir > 0 ? 6.1 : 1.9;
    tg.position.set(-145 + i * 56, 0, laneZ);
    worldGroup.add(tg);
    taxis.push({ group: tg, dir, speed: 6.2 + (i % 3) * 1.1 });
  }

  let signalTimer = 0;
  function updateRealTokyo(dt) {
    // Autonomous Tokyo taxis obeying Japan's left-hand traffic
    taxis.forEach((tx) => {
      tx.group.position.x += dt * tx.speed * tx.dir;
      if (tx.dir > 0 && tx.group.position.x > 164) tx.group.position.x = -164;
      if (tx.dir < 0 && tx.group.position.x < -164) tx.group.position.x = 164;
    });

    // Cycle Shibuya Scramble traffic signals every 6 seconds
    signalTimer += dt;
    if (signalTimer >= 6.0) {
      signalTimer = 0;
      trafficSignals.forEach((ts) => {
        ts.groupIdx = 1 - ts.groupIdx;
        if (ts.groupIdx === 0) {
          ts.lamp.material.color.set('#38e8a5');
          ts.lamp.material.emissive.set('#10b981');
        } else {
          ts.lamp.material.color.set('#ff4d5a');
          ts.lamp.material.emissive.set('#ff2e3d');
        }
      });
    }
  }

  return { updateRealTokyo };
}
