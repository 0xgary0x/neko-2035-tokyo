import * as THREE from 'three';

/**
 * Adds rich Tokyo 2035 street-level, architectural, and animated environmental details
 * across the 320x80m 9-district metropolis using InstancedMesh for 60 FPS performance.
 */
export function addTokyo2035Details(worldGroup, nightEmissives) {
  const dummy = new THREE.Object3D();

  // ===== 1. ANIMATED DELIVERY DRONES (14 hovering across the 9 districts) =====
  const drones = [];
  const droneBodyMat = new THREE.MeshStandardMaterial({ color: '#eef3f8', roughness: 0.3, metalness: 0.3 });
  const droneGlowMat = new THREE.MeshStandardMaterial({ color: '#45e3cf', emissive: '#14b8a6', emissiveIntensity: 1.1 });
  const parcelMat = new THREE.MeshStandardMaterial({ color: '#c9935b', roughness: 0.85 });
  const rotorMat = new THREE.MeshStandardMaterial({ color: '#2b3440', roughness: 0.4 });

  for (let i = 0; i < 14; i++) {
    const dg = new THREE.Group();
    const hull = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.2, 0.48), droneBodyMat);
    dg.add(hull);
    const ring = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.06, 0.16), droneGlowMat);
    dg.add(ring);
    const parcel = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.24, 0.32), parcelMat);
    parcel.position.y = -0.22;
    dg.add(parcel);

    const rotors = [];
    for (const [rx, rz] of [[-0.36, -0.26], [0.36, -0.26], [-0.36, 0.26], [0.36, 0.26]]) {
      const r = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.025, 0.06), rotorMat);
      r.position.set(rx, 0.14, rz);
      dg.add(r);
      rotors.push(r);
    }

    const laneZ = [-14, 4, 29][i % 3] + ((i % 2) * 2.4 - 1.2);
    const startX = -150 + i * 22;
    const alt = 3.8 + (i % 4) * 0.65;
    dg.position.set(startX, alt, laneZ);
    worldGroup.add(dg);
    drones.push({
      group: dg,
      rotors,
      dir: i % 2 === 0 ? 1 : -1,
      speed: 4.5 + (i % 3) * 1.4,
      baseY: alt,
      phase: i * 1.3
    });
  }

  // ===== 2. SPINNING ROOFTOP WIND TURBINES (Solarpunk Tokyo 2035) =====
  const turbines = [];
  const turbMat = new THREE.MeshStandardMaterial({ color: '#f2f5f8', roughness: 0.35 });
  const turbineSpots = [
    [-16.8, 6.6, -20.5], [-8.6, 5.3, -20.5], [10.4, 5.6, -20.5],
    [78, 12.0, -28], [105, 14.0, -28], [132, 11.0, -28],
    [74, 9.0, -6], [118, 8.3, -6], [-105, 4.9, -32]
  ];
  turbineSpots.forEach(([x, y, z], idx) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 1.8, 6), turbMat);
    pole.position.set(x + 1.4, y + 0.9, z);
    worldGroup.add(pole);

    const rotor = new THREE.Group();
    rotor.position.set(x + 1.4, y + 1.65, z);
    for (let b = 0; b < 3; b++) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.25, 0.04), turbMat);
      blade.rotation.y = (b * Math.PI * 2) / 3;
      blade.position.set(Math.cos(blade.rotation.y) * 0.42, 0, Math.sin(blade.rotation.y) * 0.42);
      rotor.add(blade);
    }
    worldGroup.add(rotor);
    turbines.push({ rotor, speed: 2.2 + (idx % 3) * 0.6 });
  });

  // ===== 3. GLOWING VERTICAL NEON BLADE SIGNS (Katakana/Kanji Tokyo Look) =====
  function makeVerticalSignTex(chars, bg, glow) {
    const c = document.createElement('canvas');
    c.width = 96;
    c.height = 320;
    const ctx = c.getContext('2d');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 96, 320);
    ctx.strokeStyle = glow;
    ctx.lineWidth = 6;
    ctx.strokeRect(5, 5, 86, 310);
    ctx.fillStyle = glow;
    ctx.font = '800 44px "Noto Sans JP", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    [...chars].forEach((ch, idx) => {
      ctx.fillText(ch, 48, 52 + idx * 62);
    });
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  const bladeSpecs = [
    { x: -13.7, y: 4.1, z: -18.3, text: '猫町珈琲', bg: '#162728', glow: '#5eead4' },
    { x: 13.5, y: 4.0, z: -18.3, text: '柴電工社', bg: '#1b2230', glow: '#f5a642' },
    { x: 21.6, y: 3.6, z: -18.3, text: '東京拉麺', bg: '#2c1719', glow: '#ff8a65' },
    { x: 83.2, y: 7.4, z: -25.0, text: '秋葉電脳', bg: '#131d2d', glow: '#38bdf8' },
    { x: 110.5, y: 8.8, z: -24.8, text: 'ガチャ館', bg: '#21192e', glow: '#fbbf24' },
    { x: 78.5, y: 5.8, z: -3.4, text: '渋谷太陽', bg: '#291c24', glow: '#f48fa1' },
    { x: 100.5, y: 6.4, z: -3.4, text: '未来百貨', bg: '#16262a', glow: '#5eead4' },
    { x: 122.5, y: 5.4, z: -3.4, text: '兎カフェ', bg: '#262018', glow: '#fcd34d' }
  ];
  bladeSpecs.forEach((bs) => {
    const tex = makeVerticalSignTex(bs.text, bs.bg, bs.glow);
    const mat = new THREE.MeshStandardMaterial({
      map: tex,
      emissive: '#ffffff',
      emissiveMap: tex,
      emissiveIntensity: 0.45,
      roughness: 0.25
    });
    nightEmissives.push({ mat, day: 0.35, night: 1.35 });
    const sign = new THREE.Mesh(new THREE.BoxGeometry(0.75, 2.5, 0.22), mat);
    sign.position.set(bs.x, bs.y, bs.z);
    worldGroup.add(sign);
  });

  // ===== 4. GLOWING CHOCHIN PAPER LANTERN GARLANDS (Shimokita, Yanaka, Yatai Pier) =====
  const lanternSpots = [];
  // Shimokita-Neo Core row
  for (let x = -20; x <= 22; x += 2.6) lanternSpots.push([x, 3.65 + Math.sin(x * 0.4) * 0.16, -17.6, x % 2 === 0]);
  // Yanaka Heights torii approach
  for (let x = -124; x <= -86; x += 3.0) lanternSpots.push([x, 3.85, -24.8, true]);
  // Night-Market Yatai Pier (SE)
  for (let x = 70; x <= 140; x += 2.8) lanternSpots.push([x, 3.45 + Math.sin(x * 0.35) * 0.18, 24.4, x % 2 === 0]);

  const chochinGeo = new THREE.SphereGeometry(0.22, 8, 8);
  const chochinRed = new THREE.MeshStandardMaterial({ color: '#f05a5a', emissive: '#e63946', emissiveIntensity: 0.45 });
  const chochinGold = new THREE.MeshStandardMaterial({ color: '#ffe194', emissive: '#f59e0b', emissiveIntensity: 0.45 });
  nightEmissives.push({ mat: chochinRed, day: 0.3, night: 1.55 });
  nightEmissives.push({ mat: chochinGold, day: 0.3, night: 1.55 });

  const redSpots = lanternSpots.filter((s) => s[3]);
  const goldSpots = lanternSpots.filter((s) => !s[3]);
  const redInst = new THREE.InstancedMesh(chochinGeo, chochinRed, redSpots.length);
  const goldInst = new THREE.InstancedMesh(chochinGeo, chochinGold, goldSpots.length);

  redSpots.forEach(([x, y, z], i) => {
    dummy.position.set(x, y, z);
    dummy.scale.set(0.85, 1.25, 0.85);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    redInst.setMatrixAt(i, dummy.matrix);
  });
  goldSpots.forEach(([x, y, z], i) => {
    dummy.position.set(x, y, z);
    dummy.scale.set(0.85, 1.25, 0.85);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    goldInst.setMatrixAt(i, dummy.matrix);
  });
  worldGroup.add(redInst, goldInst);

  // ===== 5. OUTDOOR CAFÉ TABLES + PARASOLS & RAMEN STOOLS =====
  const tableMat = new THREE.MeshStandardMaterial({ color: '#faf6ef', roughness: 0.6 });
  const parasolMat = new THREE.MeshStandardMaterial({ color: '#3b8c7c', roughness: 0.7 });
  const poleMat = new THREE.MeshStandardMaterial({ color: '#39424e', roughness: 0.5 });

  const cafeTerraces = [
    [-10.2, -16.2], [-7.0, -16.2],
    [76, -1.6], [84, -1.6], [116, -1.6], [124, -1.6],
    [-109, -26.5], [-101, -26.5]
  ];
  cafeTerraces.forEach(([tx, tz]) => {
    const g = new THREE.Group();
    g.position.set(tx, 0, tz);
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 0.07, 14), tableMat);
    top.position.y = 0.74;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.74, 8), poleMat);
    leg.position.y = 0.37;
    const umbrellaPole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.2, 6), poleMat);
    umbrellaPole.position.y = 1.15;
    const canopy = new THREE.Mesh(new THREE.ConeGeometry(1.15, 0.45, 10), parasolMat);
    canopy.position.y = 2.25;
    g.add(top, leg, umbrellaPole, canopy);
    worldGroup.add(g);
  });

  // Hanging crimson Noren curtains & counter stools at Noodle Pod & Yatai Pier
  const norenMat = new THREE.MeshStandardMaterial({ color: '#b8323c', roughness: 0.8 });
  const stoolMat = new THREE.MeshStandardMaterial({ color: '#c4864f', roughness: 0.75 });
  [[18.4, -18.2], [94, 24.2], [114, 24.2]].forEach(([nx, nz]) => {
    for (let s = -1.6; s <= 1.6; s += 0.8) {
      const cloth = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.75, 0.06), norenMat);
      cloth.position.set(nx + s, 2.15, nz);
      worldGroup.add(cloth);

      const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.2, 0.52, 10), stoolMat);
      stool.position.set(nx + s, 0.26, nz + 0.85);
      worldGroup.add(stool);
    }
  });

  // ===== 6. JAPANESE STREET DETAILS: BOLLARDS, POSTBOXES, POTTED SHRUBS, TENJI BLOCKS =====
  // Tactile yellow Tenji guiding blocks along the main east-west boulevards
  const tenjiMat = new THREE.MeshStandardMaterial({ color: '#e6c245', roughness: 0.85 });
  [-15.6, 2.2, 31.8].forEach((tz) => {
    const line = new THREE.Mesh(new THREE.PlaneGeometry(310, 0.36), tenjiMat);
    line.rotation.x = -Math.PI / 2;
    line.position.set(0, 0.018, tz);
    worldGroup.add(line);
  });

  // Harborfront safety bollards along Tokyo Bay boardwalk (z = 44.6)
  const bollardGeo = new THREE.CylinderGeometry(0.11, 0.13, 0.85, 8);
  const bollardMat = new THREE.MeshStandardMaterial({ color: '#394656', roughness: 0.5, metalness: 0.3 });
  const bollardXs = [];
  for (let bx = -156; bx <= 156; bx += 6) {
    if (Math.abs(bx) < 5 || Math.abs(bx - 35) < 5 || Math.abs(bx + 35) < 5 || Math.abs(bx - 115) < 5 || Math.abs(bx + 115) < 5) continue;
    bollardXs.push(bx);
  }
  const bollardInst = new THREE.InstancedMesh(bollardGeo, bollardMat, bollardXs.length);
  bollardXs.forEach((bx, i) => {
    dummy.position.set(bx, 0.45, 44.6);
    dummy.scale.set(1, 1, 1);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    bollardInst.setMatrixAt(i, dummy.matrix);
  });
  worldGroup.add(bollardInst);

  // Classic Japanese Red Postboxes (Yuubin-posuto 2035) at key corners
  const postMat = new THREE.MeshStandardMaterial({ color: '#d9383a', roughness: 0.4 });
  [[-19.5, -17.5], [7.2, -17.5], [-8, -2.5], [70, -2.5], [-98, -26], [88, 25]].forEach(([px, pz]) => {
    const pg = new THREE.Group();
    pg.position.set(px, 0, pz);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.65, 8), poleMat);
    leg.position.y = 0.32;
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.62, 0.42), postMat);
    box.position.y = 0.92;
    pg.add(leg, box);
    worldGroup.add(pg);
  });

  // Potted Shopfront Shrubs (Instanced)
  const potGeo = new THREE.CylinderGeometry(0.28, 0.22, 0.42, 8);
  const potMat = new THREE.MeshStandardMaterial({ color: '#b56743', roughness: 0.85 });
  const bushGeo = new THREE.DodecahedronGeometry(0.38, 0);
  const bushMat = new THREE.MeshStandardMaterial({ color: '#45965d', roughness: 0.85 });
  const potSpots = [
    [-19.6, -18.4], [-14.0, -18.4], [-11.8, -18.4], [-5.4, -18.4], [7.6, -18.4], [13.2, -18.4],
    [-20, 4], [20, 4], [70, -3.2], [92, -3.2], [114, -3.2], [136, -3.2],
    [-124, 26], [-88, 26], [72, 24.4], [138, 24.4]
  ];
  const potInst = new THREE.InstancedMesh(potGeo, potMat, potSpots.length);
  const bushInst = new THREE.InstancedMesh(bushGeo, bushMat, potSpots.length);
  potSpots.forEach(([x, z], i) => {
    dummy.position.set(x, 0.21, z);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    potInst.setMatrixAt(i, dummy.matrix);
    dummy.position.set(x, 0.66, z);
    dummy.updateMatrix();
    bushInst.setMatrixAt(i, dummy.matrix);
  });
  worldGroup.add(potInst, bushInst);

  // ===== 7. HARBOR LIGHTHOUSE & ANIMATED SOLAR WATER-TAXIS IN TOKYO BAY =====
  const lhGroup = new THREE.Group();
  lhGroup.position.set(0, 0, 56.5);
  const lhTower = new THREE.Mesh(
    new THREE.CylinderGeometry(0.7, 1.15, 7.5, 12),
    new THREE.MeshStandardMaterial({ color: '#f5f2eb', roughness: 0.6 })
  );
  lhTower.position.y = 3.75;
  const lhStripe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.88, 0.96, 1.6, 12),
    new THREE.MeshStandardMaterial({ color: '#d94c54', roughness: 0.6 })
  );
  lhStripe.position.y = 4.6;
  const lhLampMat = new THREE.MeshStandardMaterial({ color: '#fff3b0', emissive: '#ffbe3b', emissiveIntensity: 1.4 });
  const lhLamp = new THREE.Mesh(new THREE.SphereGeometry(0.62, 12, 12), lhLampMat);
  lhLamp.position.y = 7.8;
  lhGroup.add(lhTower, lhStripe, lhLamp);
  worldGroup.add(lhGroup);

  // 4 Animated Tokyo Bay Solar Water-Taxis
  const boats = [];
  const boatHullMat = new THREE.MeshStandardMaterial({ color: '#f4f7fa', roughness: 0.3 });
  const boatCabinMat = new THREE.MeshStandardMaterial({ color: '#2b7a94', emissive: '#1e5b70', emissiveIntensity: 0.35, roughness: 0.2 });
  for (let i = 0; i < 4; i++) {
    const bg = new THREE.Group();
    const hull = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.85, 2.1), boatHullMat);
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.85, 1.65), boatCabinMat);
    cabin.position.set(0.2, 0.72, 0);
    bg.add(hull, cabin);
    const bz = 62 + i * 11;
    bg.position.set(-130 + i * 85, -0.05, bz);
    worldGroup.add(bg);
    boats.push({ group: bg, dir: i % 2 === 0 ? 1 : -1, speed: 3.4 + i * 0.7, phase: i * 1.7 });
  }

  // ===== 8. ANIMATED GLOWING HOLO-KOI IN REFLECTION PONDS =====
  const koiList = [];
  const koiGeo = new THREE.CapsuleGeometry(0.08, 0.22, 4, 6);
  const koiOrange = new THREE.MeshStandardMaterial({ color: '#ff8a4c', emissive: '#ff6b2b', emissiveIntensity: 0.8 });
  const koiWhite = new THREE.MeshStandardMaterial({ color: '#fff5e6', emissive: '#7be3f6', emissiveIntensity: 0.7 });
  [[0.8, -20.2, 1.2], [-16, 4, 2.0], [16, 4, 2.0]].forEach(([cx, cz, rad], pIdx) => {
    for (let k = 0; k < 4; k++) {
      const m = new THREE.Mesh(koiGeo, k % 2 === 0 ? koiOrange : koiWhite);
      m.rotation.z = Math.PI / 2;
      worldGroup.add(m);
      koiList.push({ mesh: m, cx, cz, rad: rad * (0.55 + (k % 2) * 0.25), angle: k * 1.57 + pIdx, speed: 0.65 + k * 0.12 });
    }
  });

  // ===== PER-FRAME ANIMATION FOR ALL DETAILS =====
  function updateDetails(dt) {
    const t = performance.now() * 0.0025;

    // Hovering delivery drones
    drones.forEach((d) => {
      d.group.position.x += dt * d.speed * d.dir;
      if (d.dir > 0 && d.group.position.x > 165) d.group.position.x = -165;
      if (d.dir < 0 && d.group.position.x < -165) d.group.position.x = 165;
      d.group.position.y = d.baseY + Math.sin(t * 2.2 + d.phase) * 0.16;
      d.rotors.forEach((r) => { r.rotation.y += dt * 28; });
    });

    // Spinning rooftop wind turbines
    turbines.forEach((tb) => {
      tb.rotor.rotation.y += dt * tb.speed;
    });

    // Gliding Tokyo Bay solar water-taxis
    boats.forEach((b) => {
      b.group.position.x += dt * b.speed * b.dir;
      if (b.dir > 0 && b.group.position.x > 180) b.group.position.x = -180;
      if (b.dir < 0 && b.group.position.x < -180) b.group.position.x = 180;
      b.group.position.y = -0.05 + Math.sin(t * 1.5 + b.phase) * 0.09;
    });

    // Swimming Holo-Koi in reflection ponds
    koiList.forEach((k) => {
      k.angle += dt * k.speed;
      k.mesh.position.set(k.cx + Math.cos(k.angle) * k.rad, 0.28, k.cz + Math.sin(k.angle) * k.rad);
      k.mesh.rotation.y = -k.angle;
    });
  }

  return { updateDetails };
}
