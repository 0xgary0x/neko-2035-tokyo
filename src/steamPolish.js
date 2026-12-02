import * as THREE from 'three';
import { createNoboriTexture } from './textures.js';

/**
 * Steam-benchmark Tokyo micro-detail layer:
 * - Japanese concrete utility poles (Denchuu) with transformers & overhead catenary wires
 * - Parked Japanese commuter bicycles (Mamachari) with baskets
 * - Fluttering storefront Nobori banners
 * - Curved orange street safety mirrors (Kaabu Miraa)
 * - Stacked plastic delivery crates, A-frame chalkboard menus, recycling bins & manhole covers
 * - Animated rising ramen steam wisps & floating Tokyo 2035 holo-ad projections & night fireflies
 */
export function buildSteamTokyoPolish(worldGroup, nightEmissives) {
  const dummy = new THREE.Object3D();

  // ===== 1. JAPANESE UTILITY POLES (DENCHUU) + TRANSFORMERS + OVERHEAD POWER LINES =====
  const poleMat = new THREE.MeshStandardMaterial({ color: '#9aa2ab', roughness: 0.9 });
  const darkMetalMat = new THREE.MeshStandardMaterial({ color: '#2f3844', roughness: 0.55, metalness: 0.4 });
  const wireMat = new THREE.LineBasicMaterial({ color: '#262f3b', transparent: true, opacity: 0.55 });

  const poleLines = [
    // Shimokitazawa & Akihabara north avenue poles
    { z: -17.9, xs: [-44, -30, -19.8, -5.0, 7.4, 22.8, 38, 56, 74, 92, 114, 136] },
    // South market & Shiba Park avenue poles
    { z: 24.8, xs: [-136, -114, -92, -70, 70, 90, 110, 130, 148] }
  ];

  poleLines.forEach((line) => {
    line.xs.forEach((px, idx) => {
      const pg = new THREE.Group();
      pg.position.set(px, 0, line.z);

      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 7.6, 8), poleMat);
      shaft.position.y = 3.8;
      pg.add(shaft);

      // Dual metal crossarms
      for (const cy of [6.4, 7.1]) {
        const arm = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.09, 0.12), darkMetalMat);
        arm.position.y = cy;
        pg.add(arm);
      }

      // Cylindrical pole transformer on every second pole
      if (idx % 2 === 0) {
        const trans = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.72, 10), poleMat);
        trans.position.set(0.28, 5.55, 0);
        pg.add(trans);
      }

      // Yellow/black striped safety wrap near street level (classic Tokyo detail!)
      const wrap = new THREE.Mesh(
        new THREE.CylinderGeometry(0.158, 0.165, 1.0, 8),
        new THREE.MeshStandardMaterial({ color: '#eab308', roughness: 0.65 })
      );
      wrap.position.y = 1.25;
      pg.add(wrap);

      worldGroup.add(pg);

      // Catenary sagging overhead power wires to next pole
      if (idx < line.xs.length - 1) {
        const nx = line.xs[idx + 1];
        if (nx - px < 26) {
          for (const wy of [6.45, 7.12]) {
            const curve = new THREE.QuadraticBezierCurve3(
              new THREE.Vector3(px, wy, line.z),
              new THREE.Vector3((px + nx) / 2, wy - 0.55, line.z),
              new THREE.Vector3(nx, wy, line.z)
            );
            const geom = new THREE.BufferGeometry().setFromPoints(curve.getPoints(8));
            worldGroup.add(new THREE.Line(geom, wireMat));
          }
        }
      }
    });
  });

  // ===== 2. PARKED JAPANESE COMMUTER BICYCLES (MAMACHARI) WITH BASKETS =====
  const bikeColors = ['#3b82f6', '#e11d48', '#10b981', '#f59e0b', '#e2e8f0'];
  const tireMat = new THREE.MeshStandardMaterial({ color: '#1e242b', roughness: 0.9 });
  const basketMat = new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.7, metalness: 0.3 });

  const bikeSpots = [
    [-19.2, -16.8, 0.4], [-18.3, -16.6, 0.25],
    [-11.8, -16.9, -0.3], [-5.6, -16.7, 0.5],
    [7.8, -16.9, -0.2], [15.4, -16.8, 0.4],
    [58.5, -1.6, 0.2], [59.5, -1.6, 0.15], [65.2, -1.6, -0.35],
    [-108, -26.8, 0.3], [98, -19.5, -0.4], [88, 26.2, 0.5], [116, 26.2, -0.3]
  ];

  bikeSpots.forEach(([bx, bz, rot], i) => {
    const bg = new THREE.Group();
    bg.position.set(bx, 0, bz);
    bg.rotation.y = rot;

    const frameMat = new THREE.MeshStandardMaterial({ color: bikeColors[i % bikeColors.length], roughness: 0.4, metalness: 0.4 });
    // Front & back wheels
    for (const wx of [-0.42, 0.42]) {
      const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.045, 6, 14), tireMat);
      wheel.position.set(wx, 0.28, 0);
      bg.add(wheel);
    }
    // Frame crossbar + stem + handlebars
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.06, 0.06), frameMat);
    bar.position.set(0, 0.52, 0);
    bar.rotation.z = -0.15;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.58, 6), frameMat);
    stem.position.set(0.36, 0.56, 0);
    stem.rotation.z = 0.18;
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.48, 6), darkMetalMat);
    handle.rotation.x = Math.PI / 2;
    handle.position.set(0.32, 0.84, 0);
    const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.07, 0.14), tireMat);
    saddle.position.set(-0.22, 0.72, 0);
    const basket = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.2, 0.3), basketMat);
    basket.position.set(0.48, 0.72, 0);

    bg.add(bar, stem, handle, saddle, basket);
    worldGroup.add(bg);
  });

  // ===== 3. FLUTTERING VERTICAL STOREFRONT NOBORI FLAGS =====
  const noboriList = [];
  const noboriConfigs = [
    { x: -12.0, z: -17.5, text: '抹茶珈琲', bg: '#2f7a62' },
    { x: 15.2, z: -17.5, text: '東京拉麺', bg: '#c4363e' },
    { x: 21.8, z: -17.5, text: '自家製麺', bg: '#d97724' },
    { x: 58.2, z: -2.0, text: '営業中！', bg: '#16806e' },
    { x: 65.8, z: -2.0, text: 'おにぎり', bg: '#2563eb' },
    { x: -101, z: -27.5, text: '抹茶甘味', bg: '#4d7c49' },
    { x: 90, z: 24.8, text: '海鮮焼鳥', bg: '#b91c1c' },
    { x: 98, z: 24.8, text: '築地名物', bg: '#d97706' }
  ];
  noboriConfigs.forEach((nc, idx) => {
    const ng = new THREE.Group();
    ng.position.set(nc.x, 0, nc.z);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 2.5, 6), poleMat);
    pole.position.y = 1.25;
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.65, 6), poleMat);
    arm.rotation.z = Math.PI / 2;
    arm.position.set(0.32, 2.42, 0);
    const flagTex = createNoboriTexture(nc.text, nc.bg);
    const flagMat = new THREE.MeshStandardMaterial({ map: flagTex, side: THREE.DoubleSide, roughness: 0.75 });
    const cloth = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 1.65), flagMat);
    cloth.position.set(0.33, 1.56, 0);
    ng.add(pole, arm, cloth);
    worldGroup.add(ng);
    noboriList.push({ cloth, phase: idx * 1.15 });
  });

  // ===== 4. CURVED ORANGE TOKYO STREET MIRRORS (KAABU MIRAA) =====
  const mirrorBackMat = new THREE.MeshStandardMaterial({ color: '#f97316', roughness: 0.45 });
  const mirrorGlassMat = new THREE.MeshStandardMaterial({ color: '#d8eefc', roughness: 0.06, metalness: 0.85 });
  [[-6.8, -9.8], [6.8, -9.8], [-52, -1.2], [52, -1.2], [-100, 14.5], [100, 14.5]].forEach(([mx, mz]) => {
    const mg = new THREE.Group();
    mg.position.set(mx, 0, mz);
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 3.1, 6), mirrorBackMat);
    p.position.y = 1.55;
    const back = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.1, 14), mirrorBackMat);
    back.rotation.x = Math.PI / 2;
    back.position.set(0, 2.95, 0);
    const glass = new THREE.Mesh(new THREE.CircleGeometry(0.36, 14), mirrorGlassMat);
    glass.position.set(0, 2.95, 0.06);
    mg.add(p, back, glass);
    worldGroup.add(mg);
  });

  // ===== 5. STACKED PLASTIC CRATES, A-FRAME CHALKBOARDS, RECYCLING BINS & MANHOLES =====
  // Plastic delivery crates (Instanced)
  const crateGeo = new THREE.BoxGeometry(0.56, 0.36, 0.42);
  const crateColors = ['#2563eb', '#16a34a', '#ea580c'];
  const crateSpots = [
    [-13.5, 0.18, -18.2], [-13.5, 0.54, -18.2], [-12.9, 0.18, -18.2],
    [15.8, 0.18, -18.1], [15.8, 0.54, -18.1], [21.3, 0.18, -18.1],
    [66.2, 0.18, -2.5], [66.2, 0.54, -2.5], [73.0, 0.18, 24.0], [97.4, 0.18, 24.0]
  ];
  crateSpots.forEach(([x, y, z], i) => {
    const m = new THREE.Mesh(crateGeo, new THREE.MeshStandardMaterial({ color: crateColors[i % 3], roughness: 0.6 }));
    m.position.set(x, y, z);
    m.rotation.y = (i % 4) * 0.15;
    worldGroup.add(m);
  });

  // Wooden A-Frame Sidewalk Menu Chalkboards
  const woodMat = new THREE.MeshStandardMaterial({ color: '#9c6638', roughness: 0.8 });
  const slateMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.9 });
  [[-10.4, -17.4], [-6.6, -17.4], [16.5, -17.4], [60.2, -1.6], [92.2, 24.8]].forEach(([ax, az]) => {
    const ag = new THREE.Group();
    ag.position.set(ax, 0, az);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.88, 0.08), woodMat);
    frame.position.y = 0.46;
    frame.rotation.x = -0.14;
    const board = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.64), slateMat);
    board.position.set(0, 0.5, 0.045);
    board.rotation.x = -0.14;
    ag.add(frame, board);
    worldGroup.add(ag);
  });

  // Japanese Recycling / PET Bottle Bins next to Vending Machines (Instanced)
  const binGeo = new THREE.BoxGeometry(0.48, 0.92, 0.44);
  const binMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.5 });
  const binSpots = [[15.1, -18.8], [18.9, 12], [108.9, 12], [-11.1, 36], [114.9, 35], [66.5, -2.8]];
  const binInst = new THREE.InstancedMesh(binGeo, binMat, binSpots.length);
  binSpots.forEach(([x, z], i) => {
    dummy.position.set(x, 0.46, z);
    dummy.scale.set(1, 1, 1);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    binInst.setMatrixAt(i, dummy.matrix);
  });
  worldGroup.add(binInst);

  // Embossed Tokyo Manhole Covers along roads & promenades (Instanced)
  const manholeGeo = new THREE.CylinderGeometry(0.45, 0.45, 0.025, 16);
  const manholeMat = new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.55, metalness: 0.6 });
  const manholeCoords = [];
  for (let mx = -140; mx <= 140; mx += 28) {
    manholeCoords.push([mx, 4.0]);
    manholeCoords.push([mx + 8, -13.5]);
  }
  const manholeInst = new THREE.InstancedMesh(manholeGeo, manholeMat, manholeCoords.length);
  manholeCoords.forEach(([x, z], i) => {
    dummy.position.set(x, 0.015, z);
    dummy.scale.set(1, 1, 1);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    manholeInst.setMatrixAt(i, dummy.matrix);
  });
  worldGroup.add(manholeInst);

  // ===== 6. FLOATING HOLOGRAPHIC 2035 STREET AD PROJECTIONS (Shibuya & Akihabara) =====
  const holos = [];
  const holoMatCyan = new THREE.MeshBasicMaterial({ color: '#38bdf8', transparent: true, opacity: 0.45, wireframe: true });
  const holoMatPink = new THREE.MeshBasicMaterial({ color: '#f472b6', transparent: true, opacity: 0.45, wireframe: true });
  [
    { x: 10.5, y: 5.5, z: -4.2, mat: holoMatCyan },
    { x: -10.5, y: 12.6, z: -5.5, mat: holoMatPink },
    { x: 105, y: 15.2, z: -28, mat: holoMatCyan },
    { x: 96, y: 11.4, z: -6, mat: holoMatPink }
  ].forEach((h, i) => {
    const mesh = new THREE.Mesh(i % 2 === 0 ? new THREE.OctahedronGeometry(1.15, 0) : new THREE.TorusKnotGeometry(0.75, 0.18, 36, 6), h.mat);
    mesh.position.set(h.x, h.y, h.z);
    worldGroup.add(mesh);
    holos.push({ mesh, baseY: h.y, phase: i * 1.4 });
  });

  // ===== 7. ANIMATED RISING RAMEN STEAM WISPS (Noodle Pod & Tsukiji Yatai) =====
  const steamWisps = [];
  const steamGeo = new THREE.SphereGeometry(0.24, 8, 8);
  const steamSources = [[18.4, -18.5], [94, 24.0], [114, 24.0]];
  steamSources.forEach(([sx, sz]) => {
    for (let k = 0; k < 5; k++) {
      const sm = new THREE.Mesh(
        steamGeo,
        new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.32, depthWrite: false })
      );
      worldGroup.add(sm);
      steamWisps.push({ mesh: sm, sx, sz, life: k * 0.2, offsetX: (k - 2) * 0.22 });
    }
  });

  // ===== 8. WARM NIGHT FIREFLIES / NEON BOKEH PARTICLES AROUND SORA =====
  const fireflyCount = 64;
  const ffPos = new Float32Array(fireflyCount * 3);
  const ffSeed = [];
  for (let i = 0; i < fireflyCount; i++) {
    ffPos[i * 3] = (Math.random() - 0.5) * 38;
    ffPos[i * 3 + 1] = 0.6 + Math.random() * 4.5;
    ffPos[i * 3 + 2] = (Math.random() - 0.5) * 24;
    ffSeed.push(Math.random() * Math.PI * 2);
  }
  const ffGeo = new THREE.BufferGeometry();
  ffGeo.setAttribute('position', new THREE.BufferAttribute(ffPos, 3));
  const ffMat = new THREE.PointsMaterial({
    color: '#ffe082',
    size: 0.22,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const fireflies = new THREE.Points(ffGeo, ffMat);
  worldGroup.add(fireflies);

  // ===== PER-FRAME ANIMATION =====
  function updatePolish(dt, nightFactor, playerPos) {
    const t = performance.now() * 0.0025;

    // Gentle Tokyo breeze on Nobori banners
    noboriList.forEach((n) => {
      n.cloth.rotation.y = Math.sin(t * 2.1 + n.phase) * 0.24;
    });

    // Rotating 2035 holographic projections
    holos.forEach((h) => {
      h.mesh.rotation.y += dt * 0.85;
      h.mesh.rotation.x += dt * 0.35;
      h.mesh.position.y = h.baseY + Math.sin(t * 1.4 + h.phase) * 0.3;
    });

    // Rising ramen steam wisps
    steamWisps.forEach((w) => {
      w.life = (w.life + dt * 0.42) % 1;
      const y = 1.65 + w.life * 2.2;
      w.mesh.position.set(w.sx + w.offsetX + Math.sin(t * 2 + w.life * 6) * 0.16, y, w.sz);
      const sc = 0.6 + w.life * 1.4;
      w.mesh.scale.setScalar(sc);
      w.mesh.material.opacity = Math.sin(w.life * Math.PI) * 0.28;
    });

    // Floating warm fireflies / neon bokeh at dusk & night
    ffMat.opacity = nightFactor * 0.85;
    if (nightFactor > 0.05 && playerPos) {
      const attr = ffGeo.attributes.position;
      for (let i = 0; i < fireflyCount; i++) {
        let x = attr.getX(i) + Math.sin(t * 0.9 + ffSeed[i]) * dt * 0.5;
        let y = attr.getY(i) + Math.cos(t * 1.1 + ffSeed[i]) * dt * 0.3;
        let z = attr.getZ(i) + Math.cos(t * 0.8 + ffSeed[i]) * dt * 0.4;
        if (Math.abs(x - playerPos.x) > 22 || Math.abs(z - playerPos.z) > 16 || y < 0.3 || y > 5.5) {
          x = playerPos.x + (Math.random() - 0.5) * 38;
          y = 0.7 + Math.random() * 4.2;
          z = playerPos.z + (Math.random() - 0.5) * 24;
        }
        attr.setXYZ(i, x, y, z);
      }
      attr.needsUpdate = true;
    }
  }

  return { updatePolish };
}
