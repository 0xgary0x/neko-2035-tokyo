import * as THREE from 'three';

export const STAMP_STATIONS = [
  {
    id: 'stamp_shinjuku',
    district: 'Shinjuku & Meiji Shrine',
    kanji: '新宿',
    title: 'Meiji Forest & Tocho Stamp',
    lore: 'Twin government towers rise above century-old cedar trees cooled by 2035 bio-canopies.',
    x: -105,
    z: -23.2
  },
  {
    id: 'stamp_shimokita',
    district: 'Shimokitazawa & Yamanote',
    kanji: '下北',
    title: 'Shimokita-Neo Home Stamp',
    lore: 'Sora’s neighborhood: indie cafes, hydro-planters, and the lime-green JR Yamanote Line overhead.',
    x: -1.5,
    z: -13.0
  },
  {
    id: 'stamp_asakusa',
    district: 'Asakusa & Tokyo Skytree',
    kanji: '浅草',
    title: 'Kaminarimon & Skytree Stamp',
    lore: 'Ancient crimson thunder-gate lantern standing proudly beneath 634-meter Tokyo Skytree.',
    x: 105,
    z: -16.2
  },
  {
    id: 'stamp_nakameguro',
    district: 'Nakameguro River',
    kanji: '中目',
    title: 'Meguro Sakura Bridge Stamp',
    lore: 'Bioluminescent cherry blossoms mirror onto the crystal-filtered Meguro River every evening.',
    x: -105,
    z: 9.5
  },
  {
    id: 'stamp_shibuya',
    district: 'Shibuya Scramble Crossing',
    kanji: '渋谷',
    title: 'Scramble & Hachiko Stamp',
    lore: 'Tokyo’s beating heart—where bipedal cats, dogs, and rabbits cross diagonally beneath giant LEDs.',
    x: -9.2,
    z: 13.6
  },
  {
    id: 'stamp_akihabara',
    district: 'Akihabara Electric Town',
    kanji: '秋葉',
    title: 'Electric Town Gacha Stamp',
    lore: 'Retro-tech hobbyists, glowing konbini, and 2035 solar-drone tinkerers gather here day and night.',
    x: 96,
    z: 1.5
  },
  {
    id: 'stamp_tokyo_tower',
    district: 'Shiba Park & Tokyo Tower',
    kanji: '塔芝',
    title: 'Tokyo Tower Glow Stamp',
    lore: 'Built in 1958 and still Tokyo’s warmest orange-white lighthouse overlooking Shiba Park’s gardens.',
    x: -105,
    z: 24.0
  },
  {
    id: 'stamp_odaiba',
    district: 'Odaiba & Rainbow Bridge',
    kanji: '台場',
    title: 'Rainbow Bridge Harbor Stamp',
    lore: 'Sea breeze, wooden piers, solar water-taxis, and the gleaming suspension span across Tokyo Bay.',
    x: 0,
    z: 42.2
  },
  {
    id: 'stamp_tsukiji',
    district: 'Tsukiji Outer Market',
    kanji: '築地',
    title: 'Tsukiji Lantern Market Stamp',
    lore: 'Steaming broths, grilled skewers, and paper chochin lanterns glowing beside the harbor.',
    x: 104,
    z: 28.5
  }
];

export const HIDDEN_NEKOS = [
  {
    id: 'neko_bamboo',
    name: 'Bamboo Shrine Neko',
    clue: 'Hiding quietly inside the western bamboo grove of Shinjuku & Meiji Shrine.',
    x: -137,
    z: -25
  },
  {
    id: 'neko_loft',
    name: 'Alleyway Tabby Neko',
    clue: 'Tucked beside the townhouses far west of Sora’s Room 203 Loft.',
    x: -44,
    z: -16.5
  },
  {
    id: 'neko_skytree',
    name: 'Skytree Shadow Neko',
    clue: 'Resting near the towering blue base of Tokyo Skytree in Asakusa (NE).',
    x: 128,
    z: -24.5
  },
  {
    id: 'neko_bridge',
    name: 'Riverside Blossom Neko',
    clue: 'Perched by the far-west crimson bridge over Nakameguro River.',
    x: -136,
    z: 14.5
  },
  {
    id: 'neko_koban',
    name: 'Shibuya Watch Neko',
    clue: 'Keeping watch right behind Shibuya Koban & the eastern Scramble trees.',
    x: 17.5,
    z: 13.8
  },
  {
    id: 'neko_akiba',
    name: 'Electric Alley Neko',
    clue: 'Glowing near the easternmost solar tower of Akihabara Electric Town.',
    x: 146,
    z: 1.5
  },
  {
    id: 'neko_biodome',
    name: 'Glass Dome Gardener Neko',
    clue: 'Curled up near the western hydro bio-dome in Shiba Park & Tokyo Tower.',
    x: -139,
    z: 28.5
  },
  {
    id: 'neko_pier',
    name: 'Harbor Sunset Neko',
    clue: 'Watching the solar boats out on the far-east pier near Tsukiji Market.',
    x: 115,
    z: 42.5
  }
];

export const OMIKUJI_FORTUNES = [
  {
    rank: '大吉 · DAIKICHI (Great Blessing!)',
    text: 'A golden tail-wind follows Sora today! Your paws lead straight to hidden treasure and warm ramen.',
    yen: 220,
    mood: 20,
    energy: 15
  },
  {
    rank: '中吉 · CHUKICHI (Middle Blessing)',
    text: 'Good company awaits near Shibuya Scramble and Nakameguro River. Share a snack with a neighbor!',
    yen: 120,
    mood: 15,
    energy: 10
  },
  {
    rank: '小吉 · SHOKICHI (Small Blessing)',
    text: 'Slow steps reveal the nicest Tokyo 2035 details. Try zooming in close by the harbor piers!',
    yen: 80,
    mood: 12,
    energy: 8
  },
  {
    rank: '吉 · KICHI (Lucky Purr)',
    text: 'The fish are biting at Odaiba Bay Pier and the Yamanote Line runs right on time for you.',
    yen: 150,
    mood: 14,
    energy: 12
  }
];

export const BAY_FISH_TABLE = [
  { id: 'cyber_tai', weight: 0.52 },
  { id: 'retro_capsule', weight: 0.28 },
  { id: 'golden_tuna', weight: 0.2 }
];

/**
 * Builds 3D interactive discovery points across all 9 districts of Tokyo 2035:
 * - 9 Stamp Rally Kiosks with spinning glowing crest
 * - 8 Hidden Golden Maneki-Neko statues with sparkle aura
 * - Meiji-Jingu Omikuji Fortune Box (NW)
 * - Odaiba Harbor Fishing Pier spot (S)
 * - Bronze Hachiko Statue interactable (Center)
 * - Nakameguro Street-Synth Busking Spot (W)
 */
export function buildDiscoveryWorld(worldGroup, interactables, nightEmissives) {
  const kioskVisuals = new Map();
  const nekoVisuals = new Map();

  // ===== 1. 9 TOKYO STAMP RALLY KIOSKS =====
  const baseMat = new THREE.MeshStandardMaterial({ color: '#f5f0e6', roughness: 0.6 });
  const trimMat = new THREE.MeshStandardMaterial({ color: '#c83e48', roughness: 0.55 });

  STAMP_STATIONS.forEach((st) => {
    const g = new THREE.Group();
    g.position.set(st.x, 0, st.z);

    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.52, 1.15, 8), baseMat);
    ped.position.y = 0.575;
    ped.castShadow = true;
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.46, 0.14, 8), trimMat);
    cap.position.y = 1.2;

    // Floating rotating hologram diamond above kiosk (gold -> emerald when stamped)
    const crestMat = new THREE.MeshStandardMaterial({
      color: '#fbbf24',
      emissive: '#f59e0b',
      emissiveIntensity: 0.95,
      roughness: 0.2
    });
    const crest = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), crestMat);
    crest.position.y = 1.95;

    // Soft glowing beacon ring on the ground
    const ringMat = new THREE.MeshBasicMaterial({
      color: '#fbbf24',
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.55
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.78, 24), ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.04;

    g.add(ped, cap, crest, ring);
    worldGroup.add(g);

    kioskVisuals.set(st.id, { crest, crestMat, ringMat, baseY: 1.95 });

    interactables.push({
      id: st.id,
      type: 'stamp_kiosk',
      station: st,
      label: `Stamp Rally: ${st.title}`,
      x: st.x,
      z: st.z,
      radius: 2.35
    });
  });

  // ===== 2. 8 HIDDEN GOLDEN MANEKI-NEKO STATUES =====
  const goldMatBase = new THREE.MeshStandardMaterial({
    color: '#fcd34d',
    emissive: '#d97706',
    emissiveIntensity: 0.72,
    roughness: 0.25,
    metalness: 0.65
  });
  nightEmissives.push({ mat: goldMatBase, day: 0.55, night: 1.4 });
  const bibMat = new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.6 });

  HIDDEN_NEKOS.forEach((nk) => {
    const g = new THREE.Group();
    g.position.set(nk.x, 0, nk.z);

    // Cute seated Golden Maneki-Neko (beckoning cat!)
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.28, 6, 10), goldMatBase);
    body.position.y = 0.36;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), goldMatBase);
    head.position.y = 0.74;
    const earL = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.16, 4), goldMatBase);
    earL.position.set(-0.12, 0.96, 0);
    const earR = earL.clone();
    earR.position.x = 0.12;
    const raisedPaw = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.18, 4, 8), goldMatBase);
    raisedPaw.position.set(0.22, 0.64, 0.08);
    raisedPaw.rotation.z = -0.35;
    const bib = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.04, 6, 12), bibMat);
    bib.rotation.x = Math.PI / 2;
    bib.position.y = 0.54;

    const halo = new THREE.Mesh(
      new THREE.RingGeometry(0.38, 0.5, 20),
      new THREE.MeshBasicMaterial({ color: '#fde047', side: THREE.DoubleSide, transparent: true, opacity: 0.65 })
    );
    halo.rotation.x = -Math.PI / 2;
    halo.position.y = 0.05;

    g.add(body, head, earL, earR, raisedPaw, bib, halo);
    worldGroup.add(g);

    nekoVisuals.set(nk.id, { group: g, raisedPaw });

    interactables.push({
      id: nk.id,
      type: 'golden_neko',
      neko: nk,
      label: `Discover Secret: ${nk.name}!`,
      x: nk.x,
      z: nk.z,
      radius: 2.2
    });
  });

  // ===== 3. MEIJI-JINGU OMIKUJI FORTUNE BOX (NW: -97, -25.5) =====
  const omiGroup = new THREE.Group();
  omiGroup.position.set(-97, 0, -25.5);
  const omiStand = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 1.05, 0.75),
    new THREE.MeshStandardMaterial({ color: '#9c6638', roughness: 0.8 })
  );
  omiStand.position.y = 0.525;
  const omiBox = new THREE.Mesh(
    new THREE.CylinderGeometry(0.2, 0.2, 0.45, 6),
    new THREE.MeshStandardMaterial({ color: '#d14334', roughness: 0.5 })
  );
  omiBox.position.y = 1.28;
  omiGroup.add(omiStand, omiBox);
  worldGroup.add(omiGroup);

  interactables.push({
    id: 'meiji_omikuji',
    type: 'omikuji',
    label: 'Draw Meiji-Jingu Omikuji Fortune (¥50)',
    x: -97,
    z: -24.2,
    radius: 2.2
  });

  // ===== 4. ODAIBA HARBOR FISHING PIER (South: -35, 43.2) =====
  const fishMarker = new THREE.Group();
  fishMarker.position.set(-35, 0, 44.2);
  const rodPole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.03, 0.05, 2.2, 6),
    new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0284c7', emissiveIntensity: 0.4 })
  );
  rodPole.position.set(0.5, 1.1, 0);
  rodPole.rotation.x = 0.55;
  const bucket = new THREE.Mesh(
    new THREE.CylinderGeometry(0.26, 0.2, 0.4, 10),
    new THREE.MeshStandardMaterial({ color: '#2563eb', roughness: 0.5 })
  );
  bucket.position.set(-0.4, 0.25, -0.3);
  const bobber = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 10, 10),
    new THREE.MeshStandardMaterial({ color: '#ef4444', emissive: '#dc2626', emissiveIntensity: 0.7 })
  );
  bobber.position.set(0, -0.25, 3.2);
  fishMarker.add(rodPole, bucket, bobber);
  worldGroup.add(fishMarker);

  interactables.push({
    id: 'odaiba_fishing',
    type: 'fishing_pier',
    label: 'Go Solar Fishing in Tokyo Bay! 🎣',
    x: -35,
    z: 42.6,
    radius: 2.6
  });

  // ===== 5. BRONZE HACHIKO STATUE INTERACTION (Center — Shibuya Scramble) =====
  interactables.push({
    id: 'hachiko_pat',
    type: 'hachiko',
    label: 'Pat Bronze Hachiko Statue for Luck 🐕',
    x: -9.2,
    z: 11.2,
    radius: 2.4
  });

  // ===== 6. NAKAMEGURO RIVERSIDE SYNTH-BUSKING AMP (West: -92, 4.2) =====
  const ampGroup = new THREE.Group();
  ampGroup.position.set(-92, 0, 3.8);
  const ampBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.8, 0.7, 0.55),
    new THREE.MeshStandardMaterial({ color: '#1f2937', roughness: 0.6 })
  );
  ampBox.position.y = 0.35;
  const ampGlow = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 0.12, 0.06),
    new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#38bdf8', emissiveIntensity: 1.2 })
  );
  ampGlow.position.set(0, 0.56, 0.28);
  ampGroup.add(ampBox, ampGlow);
  worldGroup.add(ampGroup);

  interactables.push({
    id: 'busk_spot',
    type: 'busk_amp',
    label: 'Play Riverside Lo-Fi Synth Jam 🎵',
    x: -92,
    z: 4.5,
    radius: 2.2
  });

  // ===== PER-FRAME UPDATE & STATE SYNC =====
  function syncDiscovered(stampsObj, nekosObj) {
    kioskVisuals.forEach((v, id) => {
      const done = !!stampsObj[id];
      v.crestMat.color.set(done ? '#34d399' : '#fbbf24');
      v.crestMat.emissive.set(done ? '#10b981' : '#f59e0b');
      v.ringMat.color.set(done ? '#34d399' : '#fbbf24');
    });
    nekoVisuals.forEach((v, id) => {
      v.group.visible = !nekosObj[id];
    });
  }

  function updateDiscovery(dt) {
    const t = performance.now() * 0.003;
    kioskVisuals.forEach((v, idx) => {
      v.crest.rotation.y += dt * 1.6;
      v.crest.position.y = v.baseY + Math.sin(t + v.baseY) * 0.14;
    });
    nekoVisuals.forEach((v) => {
      if (!v.group.visible) return;
      v.group.rotation.y = Math.sin(t * 0.7) * 0.35;
      v.raisedPaw.rotation.x = Math.sin(t * 2.8) * 0.35;
    });
    bobber.position.y = -0.22 + Math.sin(t * 2.2) * 0.09;
  }

  return {
    syncDiscovered,
    updateDiscovery
  };
}
