import * as THREE from 'three';
import { createFaceTexture, createTabbyStripeTexture } from './textures.js';

/**
 * Builds an articulated 2-legged bipedal character (cat, dog, or rabbit)
 * that walks upright like a human with swinging legs, arms, ears, and tail.
 */
export function createBipedalCharacter(config) {
  const {
    species = 'cat',
    furColor = '#bcc5ce',
    secondaryColor = '#f4f6f8',
    patchColor = '#343b45',
    pattern = 'solid',
    earStyle = 'cat',
    outfitColor = '#288f83',
    shirtColor = '#222a33',
    pantsColor = '#2e3744',
    shoeColor = '#f4f6f8',
    eyeColor = '#28a894',
    hasVisor = false,
    hasHeadband = false,
    isPlayer = false
  } = config;

  const root = new THREE.Group();
  const bodyRig = new THREE.Group();
  root.add(bodyRig);

  const furMat = new THREE.MeshStandardMaterial({ color: furColor, roughness: 0.78 });
  const secMat = new THREE.MeshStandardMaterial({ color: secondaryColor, roughness: 0.8 });
  const tabbyMat = pattern === 'silver_tabby'
    ? new THREE.MeshStandardMaterial({ map: createTabbyStripeTexture(furColor, '#3d4652'), roughness: 0.78 })
    : furMat;

  const jacketMat = new THREE.MeshStandardMaterial({ color: outfitColor, roughness: 0.65 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.72 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: pantsColor, roughness: 0.75 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: shoeColor, roughness: 0.55 });
  const pinkInnerMat = new THREE.MeshStandardMaterial({ color: '#efb1bb', roughness: 0.8 });
  const glowTrimMat = new THREE.MeshStandardMaterial({
    color: isPlayer ? '#5eead4' : '#f3c669',
    emissive: isPlayer ? '#2dd4bf' : '#c9882c',
    emissiveIntensity: isPlayer ? 0.65 : 0.25,
    roughness: 0.3
  });

  // Soft ground contact shadow disc
  const shadowGeo = new THREE.CircleGeometry(0.46, 20);
  const shadowMat = new THREE.MeshBasicMaterial({
    color: 0x10161e,
    transparent: true,
    opacity: 0.26,
    depthWrite: false
  });
  const shadowDisc = new THREE.Mesh(shadowGeo, shadowMat);
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.02;
  root.add(shadowDisc);

  // ===== TWO BIPEDAL LEGS (walking like human) =====
  function makeLeg(side) {
    const hip = new THREE.Group();
    hip.position.set(side * 0.14, 0.68, 0);

    // Thigh + calf in pants
    const legMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.34, 6, 12), pantsMat);
    legMesh.position.y = -0.24;
    legMesh.castShadow = true;
    hip.add(legMesh);

    // Sneaker / foot
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.28), shoeMat);
    shoe.position.set(0, -0.52, 0.045);
    shoe.castShadow = true;
    hip.add(shoe);

    // Sneaker sole accent
    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.04, 0.29), jacketMat);
    sole.position.set(0, -0.57, 0.045);
    hip.add(sole);

    return hip;
  }

  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);
  bodyRig.add(leftLeg, rightLeg);

  // ===== UPRIGHT TORSO (Tokyo 2035 streetwear) =====
  const torsoGroup = new THREE.Group();
  torsoGroup.position.y = 0.96;
  bodyRig.add(torsoGroup);

  // Inner shirt
  const shirt = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.34, 8, 16), shirtMat);
  shirt.scale.set(1.0, 1.0, 0.82);
  shirt.castShadow = true;
  torsoGroup.add(shirt);

  // Cropped techwear jacket / apron / vest
  const jacket = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.28, 0.44, 16), jacketMat);
  jacket.scale.set(1.02, 1.0, 0.86);
  jacket.position.y = 0.01;
  jacket.castShadow = true;
  torsoGroup.add(jacket);

  // Glowing 2035 collar trim
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.032, 8, 18), glowTrimMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.23;
  torsoGroup.add(collar);

  // Sora's detailed Tokyo 2035 tech-backpack (great silhouette when zoomed in!)
  if (isPlayer) {
    const packMat = new THREE.MeshStandardMaterial({ color: '#27313d', roughness: 0.65 });
    const pack = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.36, 0.16), packMat);
    pack.position.set(0, 0.05, -0.25);
    pack.castShadow = true;
    const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.05), jacketMat);
    pocket.position.set(0, -0.05, -0.34);
    const ledBar = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.032, 0.03), glowTrimMat);
    ledBar.position.set(0, 0.15, -0.34);
    torsoGroup.add(pack, pocket, ledBar);
  }

  // ===== TWO ARMS =====
  function makeArm(side) {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.3, 0.17, 0);

    const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.28, 6, 10), jacketMat);
    sleeve.position.y = -0.17;
    sleeve.castShadow = true;
    shoulder.add(sleeve);

    const paw = new THREE.Mesh(new THREE.SphereGeometry(0.082, 10, 10), pattern === 'silver_tabby' ? secMat : furMat);
    paw.position.y = -0.35;
    shoulder.add(paw);

    return shoulder;
  }

  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);
  torsoGroup.add(leftArm, rightArm);

  // ===== SPECIES TAIL =====
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, -0.18, -0.2);
  torsoGroup.add(tailPivot);

  if (species === 'cat') {
    // Graceful upright/curved ringed cat tail
    const seg1 = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.34, 6, 10), tabbyMat);
    seg1.position.set(0, 0.08, -0.16);
    seg1.rotation.x = -0.95;
    seg1.castShadow = true;
    tailPivot.add(seg1);

    const seg2 = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.24, 6, 10), tabbyMat);
    seg2.position.set(0, 0.24, -0.32);
    seg2.rotation.x = -0.3;
    tailPivot.add(seg2);
  } else if (species === 'dog') {
    if (earStyle === 'shiba') {
      // Curled Shiba tail
      const curl = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.055, 8, 14, Math.PI * 1.45), furMat);
      curl.position.set(0, 0.14, -0.12);
      curl.rotation.y = Math.PI / 2;
      tailPivot.add(curl);
    } else {
      // Fluffy wagging retriever tail
      const wag = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.34, 6, 10), furMat);
      wag.position.set(0, 0.04, -0.17);
      wag.rotation.x = -1.1;
      tailPivot.add(wag);
    }
  } else if (species === 'rabbit') {
    // Fluffy round cotton-ball rabbit tail
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 12), secMat);
    puff.position.set(0, -0.02, -0.07);
    tailPivot.add(puff);
  }

  // ===== HEAD WITH PROCEDURAL FACE TEXTURE =====
  const headGroup = new THREE.Group();
  headGroup.position.y = 0.56;
  torsoGroup.add(headGroup);

  const faceTex = createFaceTexture({
    species,
    furColor,
    secondaryColor,
    patchColor,
    pattern,
    eyeColor
  });
  const headMat = new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.72 });
  const headGeo = new THREE.SphereGeometry(0.35, 24, 20);
  const headMesh = new THREE.Mesh(headGeo, headMat);
  // Rotate sphere so u=0.5 faces +Z (forward)
  headMesh.rotation.y = -Math.PI / 2;
  headMesh.scale.set(1.06, 0.96, 0.96);
  headMesh.castShadow = true;
  headGroup.add(headMesh);

  // Subtle 3D muzzle snout for dogs
  if (species === 'dog') {
    const snout = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), secMat);
    snout.scale.set(1.05, 0.78, 1.0);
    snout.position.set(0, -0.06, 0.28);
    headGroup.add(snout);

    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 10), new THREE.MeshStandardMaterial({ color: '#27201c', roughness: 0.35 }));
    nose.position.set(0, -0.03, 0.39);
    headGroup.add(nose);
  }

  // ===== SPECIES EARS =====
  const leftEarPivot = new THREE.Group();
  const rightEarPivot = new THREE.Group();
  headGroup.add(leftEarPivot, rightEarPivot);

  if (species === 'cat') {
    for (const [side, pivot] of [[-1, leftEarPivot], [1, rightEarPivot]]) {
      pivot.position.set(side * 0.21, 0.28, 0.02);
      pivot.rotation.z = -side * 0.24;
      const outer = new THREE.Mesh(new THREE.ConeGeometry(0.115, 0.26, 4), tabbyMat);
      outer.position.y = 0.08;
      outer.rotation.y = Math.PI / 4;
      outer.castShadow = true;
      pivot.add(outer);

      const inner = new THREE.Mesh(new THREE.ConeGeometry(0.062, 0.17, 4), pinkInnerMat);
      inner.position.set(0, 0.06, 0.045);
      inner.rotation.y = Math.PI / 4;
      pivot.add(inner);
    }
  } else if (species === 'dog') {
    if (earStyle === 'shiba') {
      for (const [side, pivot] of [[-1, leftEarPivot], [1, rightEarPivot]]) {
        pivot.position.set(side * 0.22, 0.27, 0.02);
        pivot.rotation.z = -side * 0.28;
        const ear = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.22, 4), furMat);
        ear.position.y = 0.07;
        ear.rotation.y = Math.PI / 4;
        pivot.add(ear);
      }
    } else {
      // Floppy retriever ears
      for (const [side, pivot] of [[-1, leftEarPivot], [1, rightEarPivot]]) {
        pivot.position.set(side * 0.33, 0.14, 0.0);
        pivot.rotation.z = side * 0.22;
        const ear = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.22, 6, 10), furMat);
        ear.scale.set(0.7, 1.0, 1.15);
        ear.position.y = -0.14;
        pivot.add(ear);
      }
    }
  } else if (species === 'rabbit') {
    if (earStyle === 'lop') {
      // Long bouncing lop rabbit ears
      for (const [side, pivot] of [[-1, leftEarPivot], [1, rightEarPivot]]) {
        pivot.position.set(side * 0.34, 0.18, 0.0);
        pivot.rotation.z = side * 0.18;
        const ear = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.36, 6, 10), furMat);
        ear.scale.set(0.75, 1.0, 1.1);
        ear.position.y = -0.22;
        pivot.add(ear);
      }
    } else {
      // Tall upright rabbit ears
      for (const [side, pivot] of [[-1, leftEarPivot], [1, rightEarPivot]]) {
        pivot.position.set(side * 0.14, 0.32, -0.02);
        pivot.rotation.z = -side * 0.1;
        const ear = new THREE.Mesh(new THREE.CapsuleGeometry(0.072, 0.36, 6, 10), furMat);
        ear.scale.set(0.85, 1.0, 0.65);
        ear.position.y = 0.2;
        pivot.add(ear);

        const inner = new THREE.Mesh(new THREE.CapsuleGeometry(0.038, 0.24, 4, 8), pinkInnerMat);
        inner.position.set(0, 0.18, 0.03);
        pivot.add(inner);
      }
    }
  }

  // Optional accessories
  if (hasVisor) {
    const visor = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.11, 0.14),
      new THREE.MeshStandardMaterial({ color: '#f59e0b', emissive: '#d97706', emissiveIntensity: 0.35, roughness: 0.2 })
    );
    visor.position.set(0, 0.24, 0.26);
    visor.rotation.x = -0.25;
    headGroup.add(visor);
  }
  if (hasHeadband) {
    const band = new THREE.Mesh(
      new THREE.TorusGeometry(0.34, 0.035, 6, 20),
      new THREE.MeshStandardMaterial({ color: '#f8f4ec', roughness: 0.7 })
    );
    band.rotation.x = Math.PI / 2 - 0.15;
    band.position.y = 0.18;
    headGroup.add(band);
  }

  // Floating subtle marker ring for player or quest-giver
  let emoteTime = 0;
  let walkPhase = 0;

  /**
   * Updates bipedal walk cycle, idle breathing, ear bounce, tail swish, and wave emote.
   */
  function updateAnimation(dt, speed, isSitting = false) {
    if (emoteTime > 0) {
      emoteTime = Math.max(0, emoteTime - dt);
    }

    if (isSitting) {
      bodyRig.position.y = -0.24;
      leftLeg.rotation.x = -Math.PI / 2.2;
      rightLeg.rotation.x = -Math.PI / 2.2;
      leftArm.rotation.x = -0.25;
      rightArm.rotation.x = -0.25;
      torsoGroup.rotation.x = 0.05;
      tailPivot.rotation.y = Math.sin(performance.now() * 0.004) * 0.28;
      return;
    }

    if (speed > 0.08) {
      const freq = 6.5 + speed * 1.45;
      walkPhase += dt * freq;
      const swing = Math.min(0.75, 0.42 + speed * 0.08);

      // Human-like bipedal stride!
      leftLeg.rotation.x = Math.sin(walkPhase) * swing;
      rightLeg.rotation.x = -Math.sin(walkPhase) * swing;

      // Opposite arm swing
      leftArm.rotation.x = -Math.sin(walkPhase) * swing * 0.75;
      rightArm.rotation.x = Math.sin(walkPhase) * swing * 0.75;
      leftArm.rotation.z = 0.08;
      rightArm.rotation.z = -0.08;

      // Natural vertical stride bounce & slight torso lean
      bodyRig.position.y = Math.abs(Math.sin(walkPhase)) * 0.085;
      torsoGroup.rotation.x = 0.07;
      torsoGroup.rotation.z = Math.cos(walkPhase) * 0.04;
      headGroup.rotation.z = -Math.cos(walkPhase) * 0.03;

      // Tail swish + ear bounce
      tailPivot.rotation.y = Math.sin(walkPhase * 1.1) * 0.35;
      if (earStyle === 'lop' || earStyle === 'floppy') {
        leftEarPivot.rotation.x = Math.abs(Math.sin(walkPhase)) * 0.24;
        rightEarPivot.rotation.x = Math.abs(Math.sin(walkPhase)) * 0.24;
      }
    } else {
      // Cozy idle breathing
      const t = performance.now() * 0.0024;
      leftLeg.rotation.x = THREE.MathUtils.lerp(leftLeg.rotation.x, 0, dt * 10);
      rightLeg.rotation.x = THREE.MathUtils.lerp(rightLeg.rotation.x, 0, dt * 10);
      leftArm.rotation.x = THREE.MathUtils.lerp(leftArm.rotation.x, 0, dt * 10);
      rightArm.rotation.x = THREE.MathUtils.lerp(rightArm.rotation.x, 0, dt * 10);
      leftArm.rotation.z = 0.1 + Math.sin(t) * 0.02;
      rightArm.rotation.z = -0.1 - Math.sin(t) * 0.02;
      bodyRig.position.y = Math.sin(t * 1.4) * 0.022;
      torsoGroup.rotation.x = THREE.MathUtils.lerp(torsoGroup.rotation.x, 0, dt * 8);
      torsoGroup.rotation.z = THREE.MathUtils.lerp(torsoGroup.rotation.z, 0, dt * 8);
      tailPivot.rotation.y = Math.sin(t * 1.6) * 0.25;
      if (earStyle === 'lop' || earStyle === 'floppy') {
        leftEarPivot.rotation.x = Math.sin(t) * 0.05;
        rightEarPivot.rotation.x = Math.sin(t) * 0.05;
      }
    }

    // Happy wave / bounce emote
    if (emoteTime > 0) {
      const p = emoteTime * 10;
      rightArm.rotation.z = -2.45 + Math.sin(p) * 0.32;
      rightArm.rotation.x = -0.25;
      bodyRig.position.y += Math.abs(Math.sin(p * 0.6)) * 0.14;
    }
  }

  function triggerEmote() {
    emoteTime = 1.1;
  }

  function setJacketColor(hex) {
    jacketMat.color.set(hex);
  }

  return {
    root,
    updateAnimation,
    triggerEmote,
    setJacketColor
  };
}
