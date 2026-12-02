import './style.css';
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { createBipedalCharacter } from './characters.js';
import { buildTokyo2035World } from './world.js';
import { ITEMS, NPC_PROFILES, INITIAL_QUESTS, WORLD_BOUNDS, DISTRICTS, TOWNSFOLK_PROFILES } from './data.js';
import { STAMP_STATIONS, HIDDEN_NEKOS, OMIKUJI_FORTUNES, BAY_FISH_TABLE } from './discovery.js';
import { createVendingMachineUI } from './vending.js';
import { buildAllInteriors } from './interiors.js';
import { sound } from './audio.js';

const SAVE_KEY = 'neko2035_shimokita_save_v1';

// ===== GAME STATE =====
function createDefaultState() {
  const friendships = {};
  const metNpcs = {};
  NPC_PROFILES.forEach((n) => {
    friendships[n.id] = 1;
    metNpcs[n.id] = false;
  });
  return {
    day: 1,
    hour: 8.5, // 08:30 AM
    energy: 95,
    mood: 88,
    yen: 1200,
    jacketIndex: 0,
    inventory: {
      seed_pack: 2,
      sakura_onigiri: 1
    },
    friendships,
    metNpcs,
    quests: INITIAL_QUESTS.map((q) => ({ ...q })),
    ramenParcelPickedUp: false,
    stamps: {},
    foundNekos: {},
    fishCaught: 0,
    photosTaken: 0,
    stampMasterRewarded: false
  };
}

let state = createDefaultState();
const hasExistingSave = (() => {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const def = createDefaultState();
      state = {
        ...def,
        ...parsed,
        stamps: { ...def.stamps, ...(parsed.stamps || {}) },
        foundNekos: { ...def.foundNekos, ...(parsed.foundNekos || {}) }
      };
      return true;
    }
  } catch {
    // ignore storage errors
  }
  return false;
})();

function saveState() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

const JACKET_COLORS = [
  { name: 'Neo-Teal', hex: '#248f82' },
  { name: 'Sakura Coral', hex: '#d96b7e' },
  { name: 'Shibuya Amber', hex: '#d4882e' },
  { name: 'Midnight Slate', hex: '#38465a' },
  { name: 'Golden Kimono', hex: '#d4a024' }
];

// ===== DOM ELEMENTS =====
const canvas = document.getElementById('game-canvas');
const titleOverlay = document.getElementById('title-overlay');
const btnStart = document.getElementById('btn-start-game');
const btnResetSave = document.getElementById('btn-reset-save');
const hudTop = document.getElementById('hud-top');
const objectiveStrip = document.getElementById('objective-strip');
const objectiveText = document.getElementById('objective-text');
const zoneBanner = document.getElementById('zone-banner');
const toastContainer = document.getElementById('toast-container');
const interactPrompt = document.getElementById('interact-prompt');
const interactText = document.getElementById('interact-text');
const dialogueBox = document.getElementById('dialogue-box');
const dlgSpeaker = document.getElementById('dlg-speaker');
const dlgRole = document.getElementById('dlg-role');
const dlgHearts = document.getElementById('dlg-hearts');
const dlgText = document.getElementById('dlg-text');
const dlgChoices = document.getElementById('dlg-choices');

const modalBackdrop = document.getElementById('modal-backdrop');
const modalBody = document.getElementById('modal-body');
const btnCloseModal = document.getElementById('btn-close-modal');
const daySummary = document.getElementById('day-summary');
const summaryTitle = document.getElementById('summary-title');
const summaryBody = document.getElementById('summary-body');
const btnNextDay = document.getElementById('btn-next-day');
const touchControls = document.getElementById('touch-controls');
const minimapWrap = document.getElementById('minimap-wrap');
const minimapCanvas = document.getElementById('minimap-canvas');
const minimapCtx = minimapCanvas.getContext('2d');
const minimapCoords = document.getElementById('minimap-coords');
const btnDash = document.getElementById('btn-dash');
const dashLabel = document.getElementById('dash-label');
const zoomControls = document.getElementById('zoom-controls');
const btnZoomIn = document.getElementById('btn-zoom-in');
const btnZoomOut = document.getElementById('btn-zoom-out');
const zoomReadout = document.getElementById('zoom-readout');
const discoverLabel = document.getElementById('discover-label');
const photoFlash = document.getElementById('photo-flash');
const fishingUi = document.getElementById('fishing-ui');
const fishingCursor = document.getElementById('fishing-cursor');
const btnReel = document.getElementById('btn-reel');
const btnCancelFish = document.getElementById('btn-cancel-fish');
const sceneFade = document.getElementById('scene-fade');
const btnExitInterior = document.getElementById('btn-exit-interior');

if (hasExistingSave) {
  btnStart.textContent = `Continue Day ${state.day}`;
  btnResetSave.hidden = false;
}

// ===== THREE.JS SCENE, 2.5D CAMERA & STEAM-GRADE BLOOM COMPOSER =====
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.04;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#9cd3f5');
scene.fog = new THREE.Fog('#9cd3f5', 56, 175);

// 2.5D low-FOV angled camera with smooth zoom from close-up (0.4x) to city overview (2.6x)
const camera = new THREE.PerspectiveCamera(34, window.innerWidth / window.innerHeight, 0.5, 280);
camera.position.set(-6, 11.2, 4.5);
camera.lookAt(-6, 1.3, -13.8);

const composer = new EffectComposer(renderer);
const renderPass = new RenderPass(scene, camera);
composer.addPass(renderPass);
const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(window.innerWidth, window.innerHeight),
  0.18, // subtle daylight bloom, ramps smoothly to 0.52 at neon night!
  0.45,
  0.86
);
composer.addPass(bloomPass);
composer.addPass(new OutputPass());

// Build Outdoor Tokyo 2035 World & Independent Walkable Building Interiors
const world = buildTokyo2035World(scene);
world.discovery.syncDiscovered(state.stamps, state.foundNekos);
const interiors = buildAllInteriors();
let activeInterior = null;
let transitioningScene = false;

// ===== MAIN CHARACTER: SORA (BIPEDAL SILVER TABBY CAT) =====
const playerChar = createBipedalCharacter({
  species: 'cat',
  pattern: 'silver_tabby',
  furColor: '#bcc5ce',
  secondaryColor: '#f4f7f9',
  earStyle: 'cat',
  outfitColor: JACKET_COLORS[state.jacketIndex]?.hex || '#248f82',
  shirtColor: '#232c36',
  pantsColor: '#2e3744',
  shoeColor: '#f5f7f9',
  eyeColor: '#2bc4a8',
  isPlayer: true
});
playerChar.root.position.set(-6.0, 0, -13.8);
scene.add(playerChar.root);

// Click-to-walk ground marker
const markerRing = new THREE.Mesh(
  new THREE.RingGeometry(0.24, 0.34, 24),
  new THREE.MeshBasicMaterial({ color: '#45d4be', side: THREE.DoubleSide, transparent: true, opacity: 0.78 })
);
markerRing.rotation.x = -Math.PI / 2;
markerRing.position.y = 0.04;
markerRing.visible = false;
scene.add(markerRing);

// ===== BIPEDAL HERO NEIGHBORS + 18 STROLLING TOWNSFOLK (CATS, DOGS, RABBITS) =====
const npcs = NPC_PROFILES.map((profile) => {
  const char = createBipedalCharacter(profile.appearance);
  char.root.position.set(profile.homePos.x, 0, profile.homePos.z);
  scene.add(char.root);
  return {
    profile,
    char,
    patrolIdx: 0,
    waitTimer: 1.5 + Math.random() * 3.0,
    talking: false,
    isHero: true
  };
});

TOWNSFOLK_PROFILES.forEach((tf, idx) => {
  const char = createBipedalCharacter({
    species: tf.species,
    furColor: tf.fur,
    secondaryColor: tf.sec,
    earStyle: tf.earStyle || (tf.species === 'rabbit' ? 'tall' : tf.species),
    outfitColor: tf.outfit,
    shirtColor: '#f6f2eb',
    pantsColor: '#313a47'
  });
  char.root.position.set(tf.x, 0, tf.z);
  scene.add(char.root);
  npcs.push({
    profile: {
      id: `town_${idx}`,
      name: tf.name,
      species: tf.species,
      speciesLabel: tf.label,
      role: 'Shimokita-Neo Resident',
      patrolPoints: [
        { x: tf.x, z: tf.z },
        { x: tf.x + (idx % 2 === 0 ? 7 : -7), z: tf.z + 2.2 },
        { x: tf.x + (idx % 2 === 0 ? 3 : -3), z: tf.z - 2.2 }
      ],
      greetings: [tf.line],
      chatReplies: [
        { label: 'Wave & say hi!', reply: `Nice seeing you around Tokyo 2035, Sora! Have a wonderful day!` }
      ]
    },
    char,
    patrolIdx: 0,
    waitTimer: 1.0 + Math.random() * 4.0,
    talking: false,
    isHero: false
  });
});

// ===== INPUT & CONTROL STATE =====
const keys = {};
let gameStarted = false;
let dialogueOpen = false;
let modalOpen = false;
let currentTab = 'discover';
let timeSpeed = 1;
let hoverDash = false;
let isSitting = false;
let fishingActive = false;
let fishingPos = 0;
let fishingDir = 1;
let vendingFocusPos = null;
let walkTarget = null;
let currentTarget = null;
let lastZone = '';
let zoneTimer = 0;

// Smooth Zoom In / Zoom Out state (0.42 = intimate close-up, 1.0 = default, 2.65 = sweeping Tokyo overview)
let targetZoom = 1.0;
let currentZoom = 1.0;
const MIN_ZOOM = 0.42;
const MAX_ZOOM = 2.65;

function setTargetZoom(val) {
  targetZoom = THREE.MathUtils.clamp(val, MIN_ZOOM, MAX_ZOOM);
  // Display magnification intuitively: 1.0x default, >1x when zoomed in, <1x when zoomed out
  const mag = (1 / targetZoom).toFixed(1);
  zoomReadout.textContent = `${mag}×`;
}

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const walkPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  composer.setSize(window.innerWidth, window.innerHeight);
});

// Mouse wheel Zoom In / Zoom Out
canvas.addEventListener('wheel', (e) => {
  if (!gameStarted || modalOpen) return;
  e.preventDefault();
  const delta = e.deltaY > 0 ? 0.14 : -0.14;
  setTargetZoom(targetZoom + delta);
}, { passive: false });

// Two-finger pinch-to-zoom on touch screens
let lastPinchDist = null;
canvas.addEventListener('touchstart', (e) => {
  if (e.touches.length === 2) {
    lastPinchDist = Math.hypot(
      e.touches[0].clientX - e.touches[1].clientX,
      e.touches[0].clientY - e.touches[1].clientY
    );
  }
}, { passive: true });
canvas.addEventListener('touchmove', (e) => {
  if (e.touches.length === 2 && lastPinchDist !== null) {
    const dist = Math.hypot(
      e.touches[0].clientX - e.touches[1].clientX,
      e.touches[0].clientY - e.touches[1].clientY
    );
    const diff = (lastPinchDist - dist) * 0.005;
    setTargetZoom(targetZoom + diff);
    lastPinchDist = dist;
  }
}, { passive: true });
canvas.addEventListener('touchend', () => { lastPinchDist = null; }, { passive: true });

btnZoomIn.addEventListener('click', () => { sound.playUi(); setTargetZoom(targetZoom - 0.22); });
btnZoomOut.addEventListener('click', () => { sound.playUi(); setTargetZoom(targetZoom + 0.26); });

window.addEventListener('keydown', (e) => {
  const code = e.code;
  keys[code] = true;
  if (!gameStarted) return;

  if (code === 'Escape') {
    if (vendingUI.isOpen) {
      vendingUI.close();
      return;
    }
    if (fishingActive) stopFishing();
    if (dialogueOpen) closeDialogue();
    if (modalOpen) closeModal();
    return;
  }

  if (vendingUI.isOpen) return;

  if (fishingActive) {
    if (code === 'Space' || code === 'KeyE') {
      e.preventDefault();
      attemptReelFish();
    }
    return;
  }

  if (dialogueOpen || modalOpen) return;

  if (code === 'Equal' || code === 'NumpadAdd') {
    setTargetZoom(targetZoom - 0.2);
  } else if (code === 'Minus' || code === 'NumpadSubtract') {
    setTargetZoom(targetZoom + 0.24);
  } else if (code === 'Digit0') {
    setTargetZoom(1.0);
  } else if (code === 'KeyE' || code === 'Space') {
    e.preventDefault();
    triggerInteraction();
  } else if (code === 'KeyF') {
    playerChar.triggerEmote();
    sound.playVoice('cat');
    showToast('Sora waves cheerfully! 🐾');
  } else if (code === 'KeyI') {
    openModal('bag');
  } else if (code === 'KeyQ') {
    openModal('quests');
  } else if (code === 'KeyM') {
    openModal('map');
  } else if (code === 'KeyB') {
    openModal('discover');
  } else if (code === 'KeyP') {
    snapTokyoPostcard();
  } else if (code === 'Tab') {
    e.preventDefault();
    toggleHoverDash();
  }
});

window.addEventListener('keyup', (e) => {
  keys[e.code] = false;
});

function toggleHoverDash() {
  hoverDash = !hoverDash;
  btnDash.classList.toggle('active-boost', hoverDash);
  dashLabel.textContent = hoverDash ? 'Dash' : 'Walk';
  sound.playUi();
  showToast(hoverDash ? '⚡ Solar Hover-Dash ON (2.5× speed!)' : 'Hover-Dash OFF (Cozy stroll)');
}

// Click / Tap on 3D city or building floor to walk
canvas.addEventListener('pointerdown', (e) => {
  if (!gameStarted || dialogueOpen || modalOpen || fishingActive || vendingUI.isOpen || transitioningScene) return;
  sound.unlock();
  const rect = canvas.getBoundingClientRect();
  pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);

  const hit = new THREE.Vector3();
  if (raycaster.ray.intersectPlane(walkPlane, hit)) {
    const b = activeInterior ? activeInterior.bounds : {
      minX: WORLD_BOUNDS.minX + 1,
      maxX: WORLD_BOUNDS.maxX - 1,
      minZ: WORLD_BOUNDS.minZ + 1,
      maxZ: WORLD_BOUNDS.maxZ - 0.5
    };
    const tx = THREE.MathUtils.clamp(hit.x, b.minX, b.maxX);
    const tz = THREE.MathUtils.clamp(hit.z, b.minZ, b.maxZ);
    walkTarget = new THREE.Vector3(tx, 0, tz);
    markerRing.position.set(tx, 0.04, tz);
    markerRing.visible = true;
    isSitting = false;
  }
});

// Touch controls
if ('ontouchstart' in window || navigator.maxTouchPoints > 0) {
  touchControls.hidden = false;
}
document.querySelectorAll('.dpad-btn').forEach((btn) => {
  const dir = btn.dataset.dir;
  const map = { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' };
  btn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    keys[map[dir]] = true;
    walkTarget = null;
  });
  btn.addEventListener('pointerup', () => { keys[map[dir]] = false; });
  btn.addEventListener('pointerleave', () => { keys[map[dir]] = false; });
});
document.getElementById('touch-interact').addEventListener('click', () => {
  if (gameStarted && !dialogueOpen && !modalOpen) triggerInteraction();
});

// ===== UI HELPERS =====
function showToast(msg, variant = '') {
  const el = document.createElement('div');
  el.className = `toast ${variant}`;
  el.textContent = msg;
  toastContainer.appendChild(el);
  setTimeout(() => el.remove(), 3100);
}

function addItem(id, qty = 1) {
  state.inventory[id] = (state.inventory[id] || 0) + qty;
  saveState();
}

function removeItem(id, qty = 1) {
  if (!state.inventory[id]) return false;
  state.inventory[id] -= qty;
  if (state.inventory[id] <= 0) delete state.inventory[id];
  saveState();
  return true;
}

function changeStat(stat, delta) {
  state[stat] = Math.max(0, Math.min(100, Math.round(state[stat] + delta)));
}

function changeYen(delta) {
  state.yen = Math.max(0, state.yen + delta);
  if (delta > 0) sound.playCoin();
  saveState();
}

function advanceQuest(questId, amount = 1) {
  const q = state.quests.find((item) => item.id === questId);
  if (!q || q.completed) return;
  q.progress = Math.min(q.target, q.progress + amount);
  if (q.progress >= q.target) {
    q.completed = true;
    changeYen(q.rewardYen);
    changeStat('mood', 15);
    sound.playHeart();
    showToast(`Task Complete: ${q.title} (+¥${q.rewardYen})`, 'warm');
  }
  saveState();
  updateHud();
}

function getPhaseName(hour) {
  if (hour < 11.5) return 'Morning';
  if (hour < 16.5) return 'Afternoon';
  if (hour < 19.5) return 'Sunset';
  return 'Neon Night';
}

function formatClock(hour) {
  const h = Math.floor(hour) % 24;
  const m = Math.floor((hour - Math.floor(hour)) * 60);
  return `Day ${state.day} · ${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function updateHud() {
  document.getElementById('hud-clock').textContent = formatClock(state.hour);
  document.getElementById('hud-phase').textContent = getPhaseName(state.hour);
  document.getElementById('bar-energy').style.width = `${state.energy}%`;
  document.getElementById('val-energy').textContent = state.energy;
  document.getElementById('bar-mood').style.width = `${state.mood}%`;
  document.getElementById('val-mood').textContent = state.mood;
  document.getElementById('val-yen').textContent = state.yen;

  const stampCount = Object.keys(state.stamps || {}).length;
  const nekoCount = Object.keys(state.foundNekos || {}).length;
  discoverLabel.textContent = `${stampCount + nekoCount}/${STAMP_STATIONS.length + HIDDEN_NEKOS.length}`;

  const activeQuest = state.quests.find((q) => !q.completed);
  if (activeQuest) {
    objectiveText.textContent = `${activeQuest.title} (${activeQuest.progress}/${activeQuest.target})`;
    document.getElementById('quest-badge').hidden = false;
  } else {
    objectiveText.textContent = 'All neighborhood tasks complete — enjoy slow Tokyo 2035 life!';
    document.getElementById('quest-badge').hidden = true;
  }
}

function renderHearts(count) {
  const filled = Math.min(5, Math.max(0, count));
  return '♥'.repeat(filled) + '♡'.repeat(5 - filled);
}

// ===== DIALOGUE & INTERACTION SYSTEM =====
function openDialogue({ speaker, role, hearts = null, text, choices, species = 'cat' }) {
  dialogueOpen = true;
  walkTarget = null;
  markerRing.visible = false;
  interactPrompt.hidden = true;
  sound.playVoice(species);

  dlgSpeaker.textContent = speaker;
  dlgRole.textContent = role;
  dlgHearts.textContent = hearts !== null ? renderHearts(hearts) : '';
  dlgText.textContent = text;
  dlgChoices.innerHTML = '';

  choices.forEach((c) => {
    const btn = document.createElement('button');
    btn.className = `choice-btn ${c.primary ? 'primary' : ''}`;
    btn.textContent = c.label;
    if (c.disabled) btn.disabled = true;
    btn.addEventListener('click', () => {
      sound.playUi();
      c.onClick();
    });
    dlgChoices.appendChild(btn);
  });

  dialogueBox.hidden = false;
}

function closeDialogue() {
  dialogueOpen = false;
  dialogueBox.hidden = true;
  npcs.forEach((n) => { n.talking = false; });
}

function interactWithNpc(npcObj) {
  const p = npcObj.profile;
  npcObj.talking = true;

  // Turn NPC to face Sora
  const dx = playerChar.root.position.x - npcObj.char.root.position.x;
  const dz = playerChar.root.position.z - npcObj.char.root.position.z;
  npcObj.char.root.rotation.y = Math.atan2(dx, dz);

  // Track first-time meeting quest for hero neighbors
  if (npcObj.isHero && !state.metNpcs[p.id]) {
    state.metNpcs[p.id] = true;
    advanceQuest('q_meet_neighbors', 1);
  }

  const greeting = p.greetings[Math.floor(Math.random() * p.greetings.length)];
  const choices = [];

  if (!npcObj.isHero) {
    p.chatReplies.forEach((cr) => {
      choices.push({
        label: cr.label,
        primary: true,
        onClick: () => {
          changeStat('mood', 3);
          npcObj.char.triggerEmote();
          updateHud();
          openDialogue({
            speaker: p.name,
            role: `${p.speciesLabel} · ${p.role}`,
            species: p.species,
            text: cr.reply,
            choices: [{ label: 'See you around!', primary: true, onClick: closeDialogue }]
          });
        }
      });
    });
    choices.push({ label: 'Say goodbye', onClick: closeDialogue });
    openDialogue({
      speaker: p.name,
      role: `${p.speciesLabel} · ${p.role}`,
      species: p.species,
      text: greeting,
      choices
    });
    return;
  }

  // Special Quest Hooks
  if (p.id === 'kenji' && (state.inventory.solar_cell || 0) > 0) {
    const count = state.inventory.solar_cell;
    choices.push({
      label: `Give ${count} Solar Micro-Cell(s) (+¥${count * 150})`,
      primary: true,
      onClick: () => {
        removeItem('solar_cell', count);
        changeYen(count * 150);
        state.friendships[p.id] = Math.min(5, state.friendships[p.id] + 1);
        advanceQuest('q_solar_cells', count);
        npcObj.char.triggerEmote();
        openDialogue({
          speaker: p.name,
          role: `${p.speciesLabel} · ${p.role}`,
          hearts: state.friendships[p.id],
          species: p.species,
          text: `Awesome find, Sora! My delivery drone is back in business. Here's ¥${count * 150} for your sharp feline eyes!`,
          choices: [{ label: 'Happy to help!', primary: true, onClick: closeDialogue }]
        });
      }
    });
  }

  const ramenQuest = state.quests.find((q) => q.id === 'q_ramen_delivery');
  if (p.id === 'taro' && ramenQuest && !ramenQuest.completed && !state.ramenParcelPickedUp) {
    choices.push({
      label: "Pick up Riku's Insulated Ramen Box",
      primary: true,
      onClick: () => {
        state.ramenParcelPickedUp = true;
        addItem('warm_ramen_parcel', 1);
        showToast("Picked up Riku's Insulated Ramen Box! Deliver it to Riku.");
        openDialogue({
          speaker: p.name,
          role: `${p.speciesLabel} · ${p.role}`,
          hearts: state.friendships[p.id],
          species: p.species,
          text: "Thanks, Sora! Riku is usually snapping photos over near the plaza promenade. Keep it level!",
          choices: [{ label: "I'm on it!", primary: true, onClick: closeDialogue }]
        });
      }
    });
  }

  if (p.id === 'riku' && (state.inventory.warm_ramen_parcel || 0) > 0) {
    choices.push({
      label: 'Deliver Insulated Ramen Box',
      primary: true,
      onClick: () => {
        removeItem('warm_ramen_parcel', 1);
        state.friendships[p.id] = Math.min(5, state.friendships[p.id] + 1);
        advanceQuest('q_ramen_delivery', 1);
        npcObj.char.triggerEmote();
        openDialogue({
          speaker: p.name,
          role: `${p.speciesLabel} · ${p.role}`,
          hearts: state.friendships[p.id],
          species: p.species,
          text: "WHOA, still piping hot! You're the fastest silver tabby in Tokyo 2035, Sora. Let me snap a photo of you next time!",
          choices: [{ label: 'Enjoy your ramen!', primary: true, onClick: closeDialogue }]
        });
      }
    });
  }

  // Gift favorite item if Sora has it
  const fav = ITEMS[p.favoriteItem];
  if (fav && (state.inventory[fav.id] || 0) > 0) {
    choices.push({
      label: `Gift ${fav.icon} ${fav.name} (+♥)`,
      onClick: () => {
        removeItem(fav.id, 1);
        state.friendships[p.id] = Math.min(5, state.friendships[p.id] + 1);
        changeStat('mood', 12);
        sound.playHeart();
        npcObj.char.triggerEmote();
        saveState();
        updateHud();
        openDialogue({
          speaker: p.name,
          role: `${p.speciesLabel} · ${p.role}`,
          hearts: state.friendships[p.id],
          species: p.species,
          text: `Wait—${fav.name}?! That's my absolute favorite in Shimokita-Neo! Thank you so much, Sora!`,
          choices: [{ label: 'Smile & wave', primary: true, onClick: closeDialogue }]
        });
      }
    });
  }

  // Standard chat replies
  p.chatReplies.forEach((cr) => {
    choices.push({
      label: cr.label,
      onClick: () => {
        changeStat('mood', 5);
        updateHud();
        openDialogue({
          speaker: p.name,
          role: `${p.speciesLabel} · ${p.role}`,
          hearts: state.friendships[p.id],
          species: p.species,
          text: cr.reply,
          choices: [{ label: 'See you around!', primary: true, onClick: closeDialogue }]
        });
      }
    });
  });

  choices.push({ label: 'Say goodbye', onClick: closeDialogue });

  openDialogue({
    speaker: p.name,
    role: `${p.speciesLabel} · ${p.role}`,
    hearts: state.friendships[p.id],
    species: p.species,
    text: greeting,
    choices
  });
}

function interactWithShop(type) {
  const configs = {
    shop_cafe: {
      speaker: 'Kissa Usagi 2035',
      role: 'Solar Matcha & Bakery Counter',
      text: "Warm cedar aroma fills the café. Order something to sip now or pack in Sora's bag!",
      items: ['matcha_latte', 'sakura_onigiri', 'seed_pack']
    },
    shop_ramen: {
      speaker: 'Noodle Pod 2035',
      role: "Chef Taro's Cyber-Yatai",
      text: 'Steam curls beneath glowing crimson lanterns. Nothing beats hot ramen in Shimokita-Neo!',
      items: ['neo_ramen', 'sakura_onigiri']
    },
    vending: {
      speaker: 'Shimokita Holo-Vend 2035',
      role: 'Beverages & Collectible Gacha',
      text: 'The futuristic machine chimes softly. Grab a sparkling citrus drink or try your paw at a 2035 Gacha capsule!',
      items: ['yuzu_soda', 'seed_pack']
    }
  };
  const cfg = configs[type];
  const choices = cfg.items.map((itemId) => {
    const it = ITEMS[itemId];
    return {
      label: `Buy ${it.icon} ${it.name} (¥${it.price})`,
      disabled: state.yen < it.price,
      onClick: () => {
        changeYen(-it.price);
        addItem(it.id, 1);
        showToast(`Bought ${it.icon} ${it.name}`);
        updateHud();
        interactWithShop(type);
      }
    };
  });

  if (type === 'vending') {
    choices.push({
      label: '🎲 Roll Tokyo 2035 Gacha (¥200)',
      primary: true,
      disabled: state.yen < 200,
      onClick: () => {
        changeYen(-200);
        const prize = Math.random() < 0.5 ? ITEMS.gacha_daruma : ITEMS.gacha_maneki;
        addItem(prize.id, 1);
        changeStat('mood', 12);
        sound.playHeart();
        showToast(`Gacha Prize! Got ${prize.icon} ${prize.name}!`, 'love');
        updateHud();
        closeDialogue();
      }
    });
  }

  // Allow selling harvested hydro-crops, caught Tokyo Bay fish & rare discoveries at Cafe/Ramen shops
  if (type === 'shop_cafe' || type === 'shop_ramen') {
    for (const sellId of ['glow_yuzu', 'cyber_berry', 'cyber_tai', 'golden_tuna', 'retro_capsule', 'golden_neko_charm']) {
      const qty = state.inventory[sellId] || 0;
      if (qty > 0) {
        const it = ITEMS[sellId];
        choices.push({
          label: `Sell ${qty}× ${it.icon} ${it.name} (+¥${qty * it.price})`,
          primary: true,
          onClick: () => {
            removeItem(sellId, qty);
            changeYen(qty * it.price);
            showToast(`Sold ${qty}× ${it.name} for ¥${qty * it.price}!`, 'warm');
            updateHud();
            interactWithShop(type);
          }
        });
      }
    }
  }

  choices.push({ label: 'Close', onClick: closeDialogue });
  openDialogue({ speaker: cfg.speaker, role: cfg.role, text: cfg.text, choices });
}

function interactWithPlanter(idx) {
  const p = world.planters[idx];
  const crop = ITEMS[p.cropType];

  if (p.stage === 0) {
    const seeds = state.inventory.seed_pack || 0;
    openDialogue({
      speaker: `Smart Hydro-Planter #${idx + 1}`,
      role: 'Sakura Hydro-Plaza',
      text: `Ready to grow ${crop.icon} ${crop.name}. You have ${seeds} Hydro-Seed Capsule(s) in your bag.`,
      choices: [
        {
          label: 'Plant Hydro-Seed (-5 EN)',
          primary: true,
          disabled: seeds <= 0 || state.energy < 5,
          onClick: () => {
            removeItem('seed_pack', 1);
            changeStat('energy', -5);
            p.stage = 1;
            p.sprout.visible = true;
            sound.playWater();
            showToast('Planted a Hydro-Seed! Water it to start LED growth.');
            updateHud();
            closeDialogue();
          }
        },
        { label: 'Leave it', onClick: closeDialogue }
      ]
    });
  } else if (p.stage === 1) {
    openDialogue({
      speaker: `Smart Hydro-Planter #${idx + 1}`,
      role: 'Needs Mist & Water',
      text: 'A tiny green sprout is peeking out! Activate the rainwater mister to help it ripen.',
      choices: [
        {
          label: 'Water & Activate LEDs (-5 EN)',
          primary: true,
          disabled: state.energy < 5,
          onClick: () => {
            changeStat('energy', -5);
            p.stage = 2;
            p.growthTimer = 0;
            p.soilMat.color.set('#3d2b1f');
            sound.playWater();
            showToast('Hydro-mister active! Fruit will ripen in ~12 seconds.');
            updateHud();
            closeDialogue();
          }
        },
        { label: 'Later', onClick: closeDialogue }
      ]
    });
  } else if (p.stage === 2) {
    const left = Math.max(1, Math.ceil(12 - p.growthTimer));
    openDialogue({
      speaker: `Smart Hydro-Planter #${idx + 1}`,
      role: 'Bio-LEDs Active',
      text: `The ${crop.name} is humming under warm hydroponic lights. Ready to harvest in about ${left} seconds!`,
      choices: [{ label: 'Nice!', primary: true, onClick: closeDialogue }]
    });
  } else if (p.stage === 3) {
    openDialogue({
      speaker: `Smart Hydro-Planter #${idx + 1}`,
      role: 'Ready to Harvest!',
      text: `Glowing ${crop.icon} ${crop.name} are ripe and fragrant! Harvest them to eat, gift, or sell at Kissa Usagi.`,
      choices: [
        {
          label: `Harvest 2× ${crop.icon} ${crop.name}`,
          primary: true,
          onClick: () => {
            addItem(crop.id, 2);
            p.stage = 0;
            p.ripe.visible = false;
            p.soilMat.color.set('#5c4332');
            changeStat('mood', 10);
            sound.playHeart();
            advanceQuest('q_hydro_harvest', 1);
            showToast(`Harvested 2× ${crop.icon} ${crop.name}!`, 'warm');
            updateHud();
            closeDialogue();
          }
        }
      ]
    });
  }
}

function interactWithHome() {
  openDialogue({
    speaker: "Sora's Loft — Room 203",
    role: 'Home · Shimokita-Neo',
    text: 'Your cozy sunlit Tokyo 2035 studio loft. Sleep until tomorrow morning to restore full Energy, or swap your techwear jacket!',
    choices: [
      {
        label: '🌙 Sleep Until Tomorrow Morning',
        primary: true,
        onClick: () => {
          closeDialogue();
          triggerNextDay();
        }
      },
      {
        label: `🧥 Swap Jacket (${JACKET_COLORS[(state.jacketIndex + 1) % JACKET_COLORS.length].name})`,
        onClick: () => {
          state.jacketIndex = (state.jacketIndex + 1) % JACKET_COLORS.length;
          const col = JACKET_COLORS[state.jacketIndex];
          playerChar.setJacketColor(col.hex);
          playerChar.triggerEmote();
          saveState();
          showToast(`Sora switched to the ${col.name} tech-jacket!`);
          closeDialogue();
        }
      },
      { label: 'Stay outside', onClick: closeDialogue }
    ]
  });
}

function triggerNextDay() {
  const prevDay = state.day;
  state.day += 1;
  state.hour = 8.0;
  state.energy = 100;
  state.mood = Math.min(100, state.mood + 20);
  world.respawnCollectibles();
  saveState();
  updateHud();

  summaryTitle.textContent = `End of Day ${prevDay}`;
  summaryBody.textContent = `Sora curled up by the balcony window as the midnight maglev whispered past. Energy restored to 100%, and fresh stray Solar Micro-Cells have appeared around Shimokita-Neo for Day ${state.day}!`;
  daySummary.hidden = false;
}

btnNextDay.addEventListener('click', () => {
  sound.playUi();
  daySummary.hidden = true;
  showToast(`Good morning! Welcome to Day ${state.day} in Tokyo 2035.`);
});

// ===== DISCOVERY ACTIVITIES: STAMP RALLY, HIDDEN NEKOS, OMIKUJI, FISHING, BUSKING & POSTCARD SNAP =====
function interactWithStampKiosk(station) {
  const already = !!state.stamps[station.id];
  if (!already) {
    state.stamps[station.id] = true;
    changeYen(250);
    changeStat('mood', 15);
    sound.playHeart();
    playerChar.triggerEmote();
    world.discovery.syncDiscovered(state.stamps, state.foundNekos);
    saveState();
    updateHud();

    const total = Object.keys(state.stamps).length;
    showToast(`💮 Stamp Collected: ${station.kanji} ${station.title} (+¥250)`, 'warm');

    if (total === STAMP_STATIONS.length && !state.stampMasterRewarded) {
      state.stampMasterRewarded = true;
      changeYen(1500);
      saveState();
      showToast('🏆 ALL 9 TOKYO STAMPS COLLECTED! +¥1500 & Golden Kimono unlocked!', 'love');
    }
  }

  openDialogue({
    speaker: `💮 ${station.kanji} · ${station.title}`,
    role: `${station.district} · Stamp Rally 2035`,
    text: `${station.lore}${already ? ' (Already stamped in your Tokyo Stamp Book!)' : ' Stamp pressed cleanly into Sora’s Stamp Book (+¥250, +15 Mood)!'}`,
    choices: [
      { label: 'View Stamp Book', primary: true, onClick: () => { closeDialogue(); openModal('discover'); } },
      { label: 'Keep Exploring', onClick: closeDialogue }
    ]
  });
}

function interactWithGoldenNeko(neko) {
  if (state.foundNekos[neko.id]) return;
  state.foundNekos[neko.id] = true;
  changeYen(300);
  addItem('golden_neko_charm', 1);
  changeStat('mood', 18);
  sound.playHeart();
  playerChar.triggerEmote();
  world.discovery.syncDiscovered(state.stamps, state.foundNekos);
  saveState();
  updateHud();
  showToast(`🐱✨ Secret Found: ${neko.name}! (+¥300 & Golden Coin)`, 'love');

  openDialogue({
    speaker: `✨ ${neko.name}`,
    role: `Hidden Tokyo Secret (${Object.keys(state.foundNekos).length}/${HIDDEN_NEKOS.length})`,
    text: `You discovered a secret Golden Maneki-Neko tucked away in Tokyo 2035! It waves its golden paw and drops ¥300 plus a Secret Maneki-Neko Coin into Sora’s bag.`,
    choices: [{ label: 'Awesome!', primary: true, onClick: closeDialogue }]
  });
}

function interactWithOmikuji() {
  openDialogue({
    speaker: 'Meiji-Jingu Omikuji 2035',
    role: 'Shinjuku Shrine Fortune Box',
    text: 'Shake the hexagonal crimson cylinder to draw a traditional Japanese fortune paper for ¥50!',
    choices: [
      {
        label: '🎋 Draw Fortune Slip (¥50)',
        primary: true,
        disabled: state.yen < 50,
        onClick: () => {
          changeYen(-50);
          const f = OMIKUJI_FORTUNES[Math.floor(Math.random() * OMIKUJI_FORTUNES.length)];
          changeYen(f.yen);
          changeStat('mood', f.mood);
          changeStat('energy', f.energy);
          sound.playHeart();
          playerChar.triggerEmote();
          updateHud();
          openDialogue({
            speaker: f.rank,
            role: 'Meiji-Jingu Fortune Blessing',
            text: `${f.text} (Blessing: +¥${f.yen}, +${f.mood} Mood, +${f.energy} Energy!)`,
            choices: [{ label: 'Tie fortune & bow', primary: true, onClick: closeDialogue }]
          });
        }
      },
      { label: 'Maybe later', onClick: closeDialogue }
    ]
  });
}

function startFishing() {
  if (state.energy < 8) {
    showToast('Sora is too tired to fish — grab a snack or rest at home!');
    return;
  }
  fishingActive = true;
  fishingPos = 0.08;
  fishingDir = 1;
  walkTarget = null;
  markerRing.visible = false;
  interactPrompt.hidden = true;
  fishingUi.hidden = false;
  sound.playWater();
}

function stopFishing() {
  fishingActive = false;
  fishingUi.hidden = true;
}

function attemptReelFish() {
  if (!fishingActive) return;
  stopFishing();
  changeStat('energy', -8);
  if (fishingPos >= 0.36 && fishingPos <= 0.64) {
    // Success! Weighted catch roll
    const r = Math.random();
    let acc = 0;
    let caughtId = BAY_FISH_TABLE[0].id;
    for (const entry of BAY_FISH_TABLE) {
      acc += entry.weight;
      if (r <= acc) {
        caughtId = entry.id;
        break;
      }
    }
    const item = ITEMS[caughtId];
    addItem(caughtId, 1);
    state.fishCaught = (state.fishCaught || 0) + 1;
    changeStat('mood', 14);
    sound.playHeart();
    playerChar.triggerEmote();
    saveState();
    updateHud();
    showToast(`🎣 Caught ${item.icon} ${item.name}! (Worth ¥${item.price} at shops)`, 'warm');
  } else {
    sound.playUi();
    updateHud();
    showToast('💦 Splash! The fish slipped away — try reeling inside the green zone!');
  }
}

btnReel.addEventListener('click', attemptReelFish);
btnCancelFish.addEventListener('click', stopFishing);

function snapTokyoPostcard() {
  if (!gameStarted) return;
  sound.playCoin();
  photoFlash.hidden = false;
  photoFlash.style.animation = 'none';
  void photoFlash.offsetHeight;
  photoFlash.style.animation = '';
  setTimeout(() => { photoFlash.hidden = true; }, 430);

  const distObj = getDistrictAt(playerChar.root.position.x, playerChar.root.position.z);
  state.photosTaken = (state.photosTaken || 0) + 1;
  changeStat('mood', 6);
  saveState();
  updateHud();

  // Save crisp WebGL postcard PNG
  try {
    composer.render();
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `tokyo-2035-${distObj.id}-day${state.day}.png`;
    a.click();
  } catch {
    // ignore download restrictions
  }
  showToast(`📷 Snapped Tokyo 2035 Postcard in ${distObj.name}! (+6 Mood)`, 'love');
}

const vendingUI = createVendingMachineUI({
  getYen: () => state.yen,
  changeYen,
  addItem,
  changeStat,
  showToast,
  updateHud,
  onClose: () => {
    vendingFocusPos = null;
  }
});

// ===== INDEPENDENT BUILDING INTERIOR TRANSITIONS =====
function enterInterior(interiorId) {
  const target = interiors[interiorId];
  if (!target || transitioningScene) return;
  transitioningScene = true;
  walkTarget = null;
  markerRing.visible = false;
  interactPrompt.hidden = true;
  isSitting = false;
  sound.playDoorChime();
  sceneFade.classList.add('active');

  setTimeout(() => {
    activeInterior = target;
    target.scene.add(playerChar.root);
    target.scene.add(markerRing);
    playerChar.root.position.set(target.spawn.x, 0, target.spawn.z);
    playerChar.root.rotation.y = Math.PI; // face into the room
    renderPass.scene = target.scene;

    // Snap camera immediately for crisp interior framing
    camera.position.set(target.spawn.x, 7.6, target.spawn.z + 9.2);
    camera.lookAt(target.spawn.x, 1.2, target.spawn.z - 2.0);

    minimapWrap.hidden = true;
    btnExitInterior.hidden = false;
    zoneBanner.textContent = `🏠 ${target.name}`;
    zoneBanner.hidden = false;
    zoneTimer = 3.2;

    setTimeout(() => {
      sceneFade.classList.remove('active');
      transitioningScene = false;
    }, 90);
  }, 220);
}

function exitInterior(customSpawn = null) {
  if (!activeInterior || transitioningScene) return;
  transitioningScene = true;
  walkTarget = null;
  markerRing.visible = false;
  interactPrompt.hidden = true;
  isSitting = false;
  sound.playDoorChime();
  sceneFade.classList.add('active');

  const exitTarget = customSpawn || activeInterior.exitPos;

  setTimeout(() => {
    activeInterior = null;
    scene.add(playerChar.root);
    scene.add(markerRing);
    playerChar.root.position.set(exitTarget.x, 0, exitTarget.z);
    playerChar.root.rotation.y = 0; // face south onto Tokyo street
    renderPass.scene = scene;

    camera.position.set(exitTarget.x, 11.0, exitTarget.z + 18.2 * currentZoom);
    camera.lookAt(exitTarget.x, 1.35, exitTarget.z);

    minimapWrap.hidden = false;
    btnExitInterior.hidden = true;
    lastZone = '';

    setTimeout(() => {
      sceneFade.classList.remove('active');
      transitioningScene = false;
    }, 90);
  }, 220);
}

btnExitInterior.addEventListener('click', () => exitInterior());

// ===== INTERIOR STATION INTERACTIONS =====
function handleInteriorStation(target) {
  if (target.type === 'interior_exit') {
    exitInterior();
  } else if (target.type === 'loft_bed') {
    openDialogue({
      speaker: "Sora's Cozy Loft Bed",
      role: 'Room 203 · Rest & Recharge',
      text: 'Soft cotton sheets and the gentle hum of the passing Yamanote Line outside. How long should Sora rest?',
      choices: [
        {
          label: '🌙 Sleep Until Tomorrow Morning (100% EN)',
          primary: true,
          onClick: () => {
            closeDialogue();
            triggerNextDay();
          }
        },
        {
          label: '😺 Take a 1-Hour Catnap (+30 EN, +10 MO)',
          onClick: () => {
            state.hour = Math.min(23.5, state.hour + 1.0);
            changeStat('energy', 30);
            changeStat('mood', 10);
            sound.playHeart();
            updateHud();
            showToast('Purrr... Feeling refreshed after a cozy catnap! (+30 EN)');
            closeDialogue();
          }
        },
        { label: 'Not sleepy yet', onClick: closeDialogue }
      ]
    });
  } else if (target.type === 'loft_closet') {
    openDialogue({
      speaker: 'Techwear Wardrobe Closet',
      role: 'Room 203 · Outfit Customizer',
      text: 'Pick a Tokyo 2035 streetwear jacket for Sora to wear around the city!',
      choices: [
        ...JACKET_COLORS.map((col, idx) => ({
          label: `${state.jacketIndex === idx ? '✓ ' : ''}🧥 ${col.name}`,
          primary: state.jacketIndex === idx,
          onClick: () => {
            state.jacketIndex = idx;
            playerChar.setJacketColor(col.hex);
            playerChar.triggerEmote();
            saveState();
            sound.playHeart();
            showToast(`Sora put on the ${col.name} jacket!`);
            closeDialogue();
          }
        })),
        { label: 'Close Closet', onClick: closeDialogue }
      ]
    });
  } else if (target.type === 'loft_desk') {
    openDialogue({
      speaker: 'Tokyo 2035 Holo-PC Desk',
      role: 'Room 203 · Freelance & Diary',
      text: 'Your glowing holographic workstation hums quietly. Complete a quick Shimokita Drone-Map calibration gig for Neo-Yen, or inspect your Explorer Stamp Book!',
      choices: [
        {
          label: '💻 Do Drone-Map Freelance Gig (+¥180, -15 EN)',
          primary: true,
          disabled: state.energy < 15,
          onClick: () => {
            changeStat('energy', -15);
            changeStat('mood', 6);
            changeYen(180);
            state.hour = Math.min(23.8, state.hour + 0.5);
            sound.playCoin();
            playerChar.triggerEmote();
            updateHud();
            showToast('💻 Uploaded Shimokita drone map! Earned ¥180!', 'warm');
            closeDialogue();
          }
        },
        {
          label: '💮 Open Tokyo Stamp Book',
          onClick: () => { closeDialogue(); openModal('discover'); }
        },
        { label: 'Log off', onClick: closeDialogue }
      ]
    });
  } else if (target.type === 'loft_vinyl') {
    changeStat('mood', 12);
    playerChar.triggerEmote();
    sound.playHeart();
    setTimeout(() => sound.playDoorChime(), 220);
    updateHud();
    showToast('🎵 Spinning "Rainy Shimokita 2035" on vinyl! (+12 Mood)', 'love');
  } else if (target.type === 'cafe_inside_counter') {
    const mochiHearts = state.friendships.mochi || 1;
    openDialogue({
      speaker: 'Mochi (Behind the Espresso Bar)',
      role: 'Lop-Eared Rabbit · Kissa Usagi 2035',
      hearts: mochiHearts,
      species: 'rabbit',
      text: "Welcome inside Kissa Usagi, Sora! Make yourself at home—want to browse our matcha menu, sell fresh crops/fish, or help me run a quick barista shift?",
      choices: [
        {
          label: '🍵 Open Matcha & Sell Menu',
          primary: true,
          onClick: () => interactWithShop('shop_cafe')
        },
        {
          label: '☕ Work Barista Shift (+¥260, -20 EN, +♥)',
          disabled: state.energy < 20,
          onClick: () => {
            changeStat('energy', -20);
            changeStat('mood', 12);
            changeYen(260);
            state.hour = Math.min(23.8, state.hour + 1.0);
            state.friendships.mochi = Math.min(5, (state.friendships.mochi || 1) + 1);
            if (activeInterior?.mochiInside) activeInterior.mochiInside.triggerEmote();
            playerChar.triggerEmote();
            sound.playHeart();
            saveState();
            updateHud();
            showToast('☕ Great teamwork with Mochi! Earned ¥260 & +1♥!', 'warm');
            closeDialogue();
          }
        },
        { label: 'Just hanging out!', onClick: closeDialogue }
      ]
    });
  } else if (target.type === 'cafe_pastry_case') {
    openDialogue({
      speaker: 'Kissa Usagi Warm Bakery Case',
      role: 'Freshly Baked Every Morning',
      text: 'Crisp cookie-crust Matcha Melonpan and warm Sakura Onigiri glow behind the glass!',
      choices: [
        {
          label: '🥐 Eat Fresh Matcha Melonpan Now (¥120 · +25 EN, +18 MO)',
          primary: true,
          disabled: state.yen < 120,
          onClick: () => {
            changeYen(-120);
            changeStat('energy', 25);
            changeStat('mood', 18);
            sound.playHeart();
            playerChar.triggerEmote();
            updateHud();
            showToast('🥐 Warm crispy Matcha Melonpan! (+25 EN, +18 Mood)', 'love');
            closeDialogue();
          }
        },
        { label: 'Just looking', onClick: closeDialogue }
      ]
    });
  } else if (target.type === 'cafe_corkboard') {
    const nextNeko = HIDDEN_NEKOS.find((nk) => !state.foundNekos[nk.id]);
    const clueText = nextNeko
      ? `📌 Neighborhood Rumor: "${nextNeko.clue}"`
      : '📌 Bulletin: "All 8 Secret Golden Maneki-Neko statues in Tokyo 2035 have been found by Sora!"';
    openDialogue({
      speaker: 'Shimokita Community Corkboard',
      role: 'Local Tips & Tokyo 2035 Notes',
      text: `${clueText} — Also: Odaiba Bay fishing is hot right now, and Tsukiji & Kissa Usagi buy fresh Golden Maguro for ¥680!`,
      choices: [{ label: 'Good to know!', primary: true, onClick: closeDialogue }]
    });
  } else if (target.type === 'cafe_jukebox') {
    changeStat('mood', 10);
    sound.playJackpot();
    playerChar.triggerEmote();
    if (activeInterior?.mochiInside) activeInterior.mochiInside.triggerEmote();
    updateHud();
    showToast('🎶 Queued "Midnight Shibuya Jazz 2035" on the café jukebox! Mochi dances along! (+10 Mood)', 'love');
  }
}

function triggerInteraction() {
  if (!currentTarget) return;
  if (currentTarget.type === 'enter_interior') {
    enterInterior(currentTarget.interiorId);
  } else if (
    currentTarget.type === 'interior_exit' ||
    currentTarget.type.startsWith('loft_') ||
    currentTarget.type.startsWith('cafe_')
  ) {
    handleInteriorStation(currentTarget);
  } else if (currentTarget.type === 'npc') {
    interactWithNpc(currentTarget.npc);
  } else if (currentTarget.type === 'home') {
    interactWithHome();
  } else if (currentTarget.type === 'planter') {
    interactWithPlanter(currentTarget.planterIndex);
  } else if (currentTarget.type === 'stamp_kiosk') {
    interactWithStampKiosk(currentTarget.station);
  } else if (currentTarget.type === 'golden_neko') {
    interactWithGoldenNeko(currentTarget.neko);
  } else if (currentTarget.type === 'omikuji') {
    interactWithOmikuji();
  } else if (currentTarget.type === 'fishing_pier') {
    startFishing();
  } else if (currentTarget.type === 'hachiko') {
    changeStat('mood', 10);
    sound.playHeart();
    playerChar.triggerEmote();
    updateHud();
    showToast('🐕 You gently pat Bronze Hachiko’s paw! Good luck in Shibuya (+10 Mood)', 'love');
  } else if (currentTarget.type === 'busk_amp') {
    if (state.energy < 10) {
      showToast('Need at least 10 Energy to jam on the riverside synth!');
      return;
    }
    changeStat('energy', -10);
    changeStat('mood', 15);
    changeYen(120);
    playerChar.triggerEmote();
    sound.playHeart();
    setTimeout(() => sound.playCoin(), 220);
    npcs.forEach((n) => {
      if (Math.hypot(n.char.root.position.x - playerChar.root.position.x, n.char.root.position.z - playerChar.root.position.z) < 28) {
        n.char.triggerEmote();
      }
    });
    updateHud();
    showToast('🎵 Sora jams a lo-fi Tokyo synth riff by Meguro River! Neighbors tip ¥120!', 'warm');
  } else if (currentTarget.type === 'bench') {
    isSitting = !isSitting;
    if (isSitting) {
      playerChar.root.position.set(currentTarget.sitX, 0, currentTarget.sitZ);
      playerChar.root.rotation.y = Math.PI;
      walkTarget = null;
      markerRing.visible = false;
      showToast('Relaxing... (+Energy & Mood)');
    }
  } else if (currentTarget.type === 'vending') {
    walkTarget = null;
    markerRing.visible = false;
    interactPrompt.hidden = true;
    vendingFocusPos = { x: currentTarget.x, z: currentTarget.z - 0.9 };
    vendingUI.open(currentTarget.label || 'Tokyo 2035 Holo-Vend');
  } else if (currentTarget.type.startsWith('shop_')) {
    interactWithShop(currentTarget.type);
  }
}

interactPrompt.addEventListener('click', triggerInteraction);

// ===== MODAL (STAMP BOOK, DISTRICT MAP, TASKS, BAG, NEIGHBORS) =====
function openModal(tab = 'discover') {
  currentTab = tab;
  modalOpen = true;
  modalBackdrop.hidden = false;
  document.querySelectorAll('.tab-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.tab === tab);
  });
  renderModalBody();
}

function closeModal() {
  modalOpen = false;
  modalBackdrop.hidden = true;
}

function getDistrictAt(x, z) {
  return DISTRICTS.find((d) => x >= d.bounds.x0 && x <= d.bounds.x1 && z >= d.bounds.z0 && z <= d.bounds.z1) || DISTRICTS[1];
}

function fastTravelToDistrict(d) {
  closeModal();
  if (activeInterior) {
    exitInterior(d.spawn);
    showToast(`🚄 Maglev Fast-Travel → ${d.name}!`, 'warm');
    return;
  }
  playerChar.root.position.set(d.spawn.x, 0, d.spawn.z);
  walkTarget = null;
  markerRing.visible = false;
  isSitting = false;
  sound.playHeart();
  showToast(`🚄 Maglev Fast-Travel → ${d.name}!`, 'warm');
}

function renderModalBody() {
  modalBody.innerHTML = '';

  if (currentTab === 'discover') {
    const stampedCount = Object.keys(state.stamps || {}).length;
    const nekoCount = Object.keys(state.foundNekos || {}).length;

    const summary = document.createElement('div');
    summary.className = 'list-card';
    summary.innerHTML = `
      <div class="list-card-left">
        <div class="list-title">💮 Tokyo 2035 Explorer Log</div>
        <div class="list-sub">Stamps: <strong>${stampedCount}/9</strong> · Secret Nekos: <strong>${nekoCount}/8</strong> · Bay Fish: <strong>${state.fishCaught || 0}</strong> · Postcards: <strong>${state.photosTaken || 0}</strong></div>
      </div>
      <span class="tag-done">${Math.round(((stampedCount + nekoCount) / 17) * 100)}%</span>
    `;
    modalBody.appendChild(summary);

    const h1 = document.createElement('div');
    h1.className = 'section-heading';
    h1.textContent = 'Tokyo Stamp Rally Kiosks (1 per District · Golden Pins on Minimap)';
    modalBody.appendChild(h1);

    const sGrid = document.createElement('div');
    sGrid.className = 'stamp-grid';
    STAMP_STATIONS.forEach((st) => {
      const done = !!state.stamps[st.id];
      const card = document.createElement('div');
      card.className = `stamp-card ${done ? 'stamped' : ''}`;
      card.innerHTML = `
        <div class="hanko-seal">${st.kanji}</div>
        <div class="stamp-name">${st.title}</div>
        <div class="stamp-lore">${done ? st.lore : `Find in ${st.district}`}</div>
      `;
      sGrid.appendChild(card);
    });
    modalBody.appendChild(sGrid);

    const h2 = document.createElement('div');
    h2.className = 'section-heading';
    h2.textContent = 'Hidden Golden Maneki-Neko Statues (Treasure Hunt Clues)';
    modalBody.appendChild(h2);

    HIDDEN_NEKOS.forEach((nk) => {
      const found = !!state.foundNekos[nk.id];
      const card = document.createElement('div');
      card.className = 'list-card';
      card.innerHTML = `
        <div class="list-card-left">
          <div class="list-title">${found ? `🐱✨ ${nk.name}` : '❓ Hidden Golden Maneki-Neko'}</div>
          <div class="list-sub">${found ? 'Discovered! (+¥300 & Lucky Coin)' : `Clue: ${nk.clue}`}</div>
        </div>
        <span class="${found ? 'tag-done' : 'tag-active'}">${found ? 'Found' : 'Hidden'}</span>
      `;
      modalBody.appendChild(card);
    });
    return;
  }

  if (currentTab === 'map') {
    const cur = getDistrictAt(playerChar.root.position.x, playerChar.root.position.z);
    const intro = document.createElement('div');
    intro.className = 'list-sub';
    intro.style.marginBottom = '4px';
    intro.textContent = 'Tokyo 2035 Shimokita-Neo Ward (320m × 80m · 9 Districts). Click any district to Maglev Fast-Travel there immediately:';
    modalBody.appendChild(intro);

    const grid = document.createElement('div');
    grid.className = 'district-grid';
    DISTRICTS.forEach((d) => {
      const btn = document.createElement('button');
      btn.className = `district-card ${cur.id === d.id ? 'current' : ''}`;
      btn.innerHTML = `
        <span class="district-tag">${d.code}${cur.id === d.id ? ' · YOU ARE HERE' : ''}</span>
        <span class="district-name">${d.name}</span>
        <span class="district-desc">${d.desc}</span>
      `;
      btn.addEventListener('click', () => fastTravelToDistrict(d));
      grid.appendChild(btn);
    });
    modalBody.appendChild(grid);
    return;
  }

  if (currentTab === 'quests') {
    state.quests.forEach((q) => {
      const card = document.createElement('div');
      card.className = 'list-card';
      card.innerHTML = `
        <div class="list-card-left">
          <div class="list-title">${q.title}</div>
          <div class="list-sub">${q.desc} · Reward: ¥${q.rewardYen}</div>
        </div>
        <span class="${q.completed ? 'tag-done' : 'tag-active'}">
          ${q.completed ? '✓ Done' : `${q.progress} / ${q.target}`}
        </span>
      `;
      modalBody.appendChild(card);
    });
  } else if (currentTab === 'bag') {
    const entries = Object.entries(state.inventory).filter(([, qty]) => qty > 0);
    if (entries.length === 0) {
      modalBody.innerHTML = '<div class="list-card"><div class="list-sub">Your bag is empty! Visit Kissa Usagi, Noodle Pod, or collect shimmering Solar Cells outside.</div></div>';
      return;
    }
    entries.forEach(([id, qty]) => {
      const it = ITEMS[id];
      if (!it) return;
      const card = document.createElement('div');
      card.className = 'list-card';
      const left = document.createElement('div');
      left.className = 'list-card-left';
      left.innerHTML = `
        <div class="list-title">${it.icon} ${it.name} ×${qty}</div>
        <div class="list-sub">${it.desc}</div>
      `;
      card.appendChild(left);

      if (it.energy > 0 || it.mood > 0) {
        const useBtn = document.createElement('button');
        useBtn.className = 'choice-btn primary';
        useBtn.textContent = 'Eat / Drink';
        useBtn.addEventListener('click', () => {
          removeItem(id, 1);
          changeStat('energy', it.energy);
          changeStat('mood', it.mood);
          sound.playHeart();
          showToast(`Enjoyed ${it.icon} ${it.name}! (+${it.energy} EN, +${it.mood} MO)`);
          updateHud();
          renderModalBody();
        });
        card.appendChild(useBtn);
      }
      modalBody.appendChild(card);
    });
  } else if (currentTab === 'friends') {
    NPC_PROFILES.forEach((n) => {
      const hearts = state.friendships[n.id] || 1;
      const fav = ITEMS[n.favoriteItem];
      const card = document.createElement('div');
      card.className = 'list-card';
      card.innerHTML = `
        <div class="list-card-left">
          <div class="list-title">${n.name} · <span style="color:var(--teal);font-weight:700">${n.speciesLabel}</span></div>
          <div class="list-sub">${n.role} · Loves: ${fav ? `${fav.icon} ${fav.name}` : 'Good company'}</div>
        </div>
        <div class="dlg-hearts">${renderHearts(hearts)}</div>
      `;
      modalBody.appendChild(card);
    });
  } else if (currentTab === 'guide') {
    const notes = [
      ['Tokyo 2035 · Shimokita-Neo', 'Following the 2030 Green-Neon Accord, elevated whisper-quiet maglev lines, rooftop solar panels, and bio-luminescent cherry trees transformed the ward into a pedestrian paradise for cats, dogs, and rabbits.'],
      ['Bipedal Life-Sim Controls', 'Move Sora with WASD / Arrow Keys or click/tap anywhere on the promenade. Hold Shift to jog, press E or Space to interact, and press F to wave!'],
      ['Hydro-Gardening & Errands', 'Plant Hydro-Seeds in the 4 Smart Planters in Sakura Plaza, water them, and harvest glowing fruit to sell at Kissa Usagi or gift to neighbors.'],
      ['Day-Night Cycle', 'Watch Shimokita-Neo shift from crisp morning light to golden sunset and glowing neon night. Head back to Sora’s Room 203 Loft on the west end to rest for the next day.']
    ];
    notes.forEach(([title, body]) => {
      const card = document.createElement('div');
      card.className = 'list-card';
      card.innerHTML = `<div class="list-card-left"><div class="list-title">${title}</div><div class="list-sub">${body}</div></div>`;
      modalBody.appendChild(card);
    });
  }
}

document.querySelectorAll('.tab-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    sound.playUi();
    openModal(btn.dataset.tab);
  });
});
btnCloseModal.addEventListener('click', closeModal);
modalBackdrop.addEventListener('click', (e) => {
  if (e.target === modalBackdrop) closeModal();
});

// Top HUD buttons
document.getElementById('btn-discover').addEventListener('click', () => { sound.playUi(); openModal('discover'); });
document.getElementById('btn-photo').addEventListener('click', snapTokyoPostcard);
document.getElementById('btn-map').addEventListener('click', () => { sound.playUi(); openModal('map'); });
btnDash.addEventListener('click', toggleHoverDash);
minimapWrap.addEventListener('click', () => { sound.playUi(); openModal('map'); });
document.getElementById('btn-quests').addEventListener('click', () => { sound.playUi(); openModal('quests'); });
document.getElementById('btn-bag').addEventListener('click', () => { sound.playUi(); openModal('bag'); });
document.getElementById('btn-emote').addEventListener('click', () => {
  playerChar.triggerEmote();
  sound.playVoice('cat');
  showToast('Sora waves cheerfully! 🐾');
});
document.getElementById('btn-speed').addEventListener('click', () => {
  timeSpeed = timeSpeed === 1 ? 3 : 1;
  document.getElementById('speed-label').textContent = `${timeSpeed}×`;
  sound.playUi();
});
document.getElementById('btn-audio').addEventListener('click', () => {
  sound.unlock();
  const on = sound.toggle();
  document.getElementById('audio-icon').textContent = on ? '🔊' : '🔇';
});

btnStart.addEventListener('click', () => {
  sound.unlock();
  sound.playHeart();
  gameStarted = true;
  titleOverlay.hidden = true;
  hudTop.hidden = false;
  objectiveStrip.hidden = false;
  minimapWrap.hidden = false;
  zoomControls.hidden = false;
  updateHud();
  showToast('Explore Tokyo 2035! Collect 9 Stamp Rally Seals, find 8 Secret Nekos, fish at Odaiba, or press P to Snap!');
});

btnResetSave.addEventListener('click', () => {
  localStorage.removeItem(SAVE_KEY);
  state = createDefaultState();
  playerChar.setJacketColor(JACKET_COLORS[0].hex);
  world.discovery.syncDiscovered(state.stamps, state.foundNekos);
  btnStart.textContent = 'Begin Your Day';
  btnResetSave.hidden = true;
  showToast('Save reset — ready for a fresh Day 1!');
});

// ===== LIVE MINIMAP RENDERER =====
function renderMinimap() {
  const w = minimapCanvas.width;
  const h = minimapCanvas.height;
  const ctx = minimapCtx;
  const mapW = WORLD_BOUNDS.maxX - WORLD_BOUNDS.minX;
  const mapH = WORLD_BOUNDS.maxZ - WORLD_BOUNDS.minZ;
  const toX = (x) => ((x - WORLD_BOUNDS.minX) / mapW) * w;
  const toY = (z) => ((z - WORLD_BOUNDS.minZ) / mapH) * h;

  ctx.fillStyle = '#182430';
  ctx.fillRect(0, 0, w, h);

  // Draw 9 District blocks
  DISTRICTS.forEach((d) => {
    const x0 = toX(d.bounds.x0);
    const y0 = toY(d.bounds.z0);
    const x1 = toX(d.bounds.x1);
    const y1 = toY(d.bounds.z1);
    ctx.fillStyle = d.color + '44';
    ctx.fillRect(x0 + 1, y0 + 1, x1 - x0 - 2, y1 - y0 - 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.strokeRect(x0 + 0.5, y0 + 0.5, x1 - x0 - 1, y1 - y0 - 1);
  });

  // Draw Tokyo Bay strip at bottom & Meguro River
  ctx.fillStyle = '#2a7da1';
  ctx.fillRect(0, h - 6, w, 6);
  ctx.fillRect(toX(-155), toY(6.5), toX(-57) - toX(-155), 5);

  // Draw Real Tokyo East-West & North-South Asphalt Avenues (Shibuya Scramble)
  ctx.fillStyle = 'rgba(30, 36, 44, 0.72)';
  ctx.fillRect(0, toY(4.0) - 2.5, w, 5);
  ctx.fillRect(toX(0) - 2.5, 0, 5, h - 6);

  // Draw 9 Tokyo Stamp Rally Kiosks (Gold diamond if unstamped, Emerald if stamped!)
  STAMP_STATIONS.forEach((st) => {
    const done = !!state.stamps[st.id];
    ctx.fillStyle = done ? '#34d399' : '#fde047';
    const px = toX(st.x);
    const py = toY(st.z);
    ctx.fillRect(px - 2, py - 2, 4, 4);
  });

  // Draw glowing Solar Micro-Cell collectibles
  ctx.fillStyle = '#5eead4';
  world.collectibles.forEach((c) => {
    if (!c.collected) {
      ctx.fillRect(toX(c.x) - 1, toY(c.z) - 1, 2, 2);
    }
  });

  // Draw Hero NPC dots (gold)
  ctx.fillStyle = '#fbbf24';
  npcs.forEach((n) => {
    if (!n.isHero) return;
    ctx.beginPath();
    ctx.arc(toX(n.char.root.position.x), toY(n.char.root.position.z), 2.4, 0, Math.PI * 2);
    ctx.fill();
  });

  // Draw Sora (Silver Tabby) live dot
  const sx = toX(playerChar.root.position.x);
  const sy = toY(playerChar.root.position.z);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(sx, sy, 3.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#248f82';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  minimapCoords.textContent = `${Math.round(playerChar.root.position.x)}m, ${Math.round(playerChar.root.position.z)}m`;
}

// ===== MAIN GAME LOOP =====
const clock = new THREE.Clock();
let hudTick = 0;

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);

  // Advance Tokyo 2035 time & world
  if (gameStarted && !dialogueOpen && !modalOpen && daySummary.hidden) {
    state.hour += dt * 0.045 * timeSpeed;
    if (state.hour >= 24) {
      triggerNextDay();
    }
  }
  if (activeInterior) {
    activeInterior.updateInterior(dt);
    bloomPass.strength = 0.22;
  } else {
    const nightFactor = world.updateWorld(dt, state.hour, playerChar.root.position) || 0;
    bloomPass.strength = THREE.MathUtils.lerp(0.16, 0.52, nightFactor);
  }

  // Animate Tokyo Bay Fishing cursor if active
  if (fishingActive) {
    fishingPos += dt * 1.15 * fishingDir;
    if (fishingPos >= 0.96) { fishingPos = 0.96; fishingDir = -1; }
    if (fishingPos <= 0.04) { fishingPos = 0.04; fishingDir = 1; }
    fishingCursor.style.left = `${fishingPos * 100}%`;
  }

  // ===== PLAYER MOVEMENT (BIPEDAL SILVER TABBY) =====
  let moveX = 0;
  let moveZ = 0;
  let playerSpeed = 0;

  if (gameStarted && !dialogueOpen && !modalOpen && !fishingActive && !vendingUI.isOpen && !transitioningScene && daySummary.hidden) {
    if (keys.KeyA || keys.ArrowLeft) moveX -= 1;
    if (keys.KeyD || keys.ArrowRight) moveX += 1;
    if (keys.KeyW || keys.ArrowUp) moveZ -= 1;
    if (keys.KeyS || keys.ArrowDown) moveZ += 1;

    if (moveX !== 0 || moveZ !== 0) {
      walkTarget = null;
      markerRing.visible = false;
      isSitting = false;
      const len = Math.hypot(moveX, moveZ);
      moveX /= len;
      moveZ /= len;
    } else if (walkTarget) {
      const dx = walkTarget.x - playerChar.root.position.x;
      const dz = walkTarget.z - playerChar.root.position.z;
      const dist = Math.hypot(dx, dz);
      if (dist > 0.22) {
        moveX = dx / dist;
        moveZ = dz / dist;
      } else {
        walkTarget = null;
        markerRing.visible = false;
      }
    }

    if (moveX !== 0 || moveZ !== 0) {
      const jogging = keys.ShiftLeft || keys.ShiftRight;
      const baseSpeed = activeInterior ? (jogging ? 4.4 : 3.0) : (hoverDash ? 12.8 : (jogging ? 6.6 : 4.0));
      playerSpeed = baseSpeed;

      const b = activeInterior ? activeInterior.bounds : {
        minX: WORLD_BOUNDS.minX + 1,
        maxX: WORLD_BOUNDS.maxX - 1,
        minZ: WORLD_BOUNDS.minZ + 1,
        maxZ: WORLD_BOUNDS.maxZ - 0.5
      };

      playerChar.root.position.x = THREE.MathUtils.clamp(
        playerChar.root.position.x + moveX * baseSpeed * dt,
        b.minX,
        b.maxX
      );
      playerChar.root.position.z = THREE.MathUtils.clamp(
        playerChar.root.position.z + moveZ * baseSpeed * dt,
        b.minZ,
        b.maxZ
      );

      // Smoothly rotate Sora toward walking direction
      const targetAngle = Math.atan2(moveX, moveZ);
      let diff = targetAngle - playerChar.root.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      playerChar.root.rotation.y += diff * Math.min(1, dt * 12);

      sound.playStep();
    }

    // Sitting recovery
    if (isSitting) {
      state.energy = Math.min(100, state.energy + dt * 4.5);
      state.mood = Math.min(100, state.mood + dt * 3.0);
    }

    // Collect stray Solar Micro-Cells automatically on walk-over (outdoors only)
    if (!activeInterior) {
      world.collectibles.forEach((c) => {
        if (!c.collected) {
          const d = Math.hypot(playerChar.root.position.x - c.x, playerChar.root.position.z - c.z);
          if (d < 1.15) {
            c.collected = true;
            c.mesh.visible = false;
            addItem('solar_cell', 1);
            sound.playCoin();
            showToast('Found a Stray Solar Micro-Cell! 🔋 (Bring to Kenji)', 'warm');
          }
        }
      });
    }
  }

  playerChar.updateAnimation(dt, playerSpeed, isSitting);

  // ===== BIPEDAL NPC PATROL & ANIMATION (Outdoors) =====
  const pxNow = playerChar.root.position.x;
  const pzNow = playerChar.root.position.z;
  if (!activeInterior) {
    npcs.forEach((npc) => {
      const distToPlayer = Math.hypot(pxNow - npc.char.root.position.x, pzNow - npc.char.root.position.z);
      if (!npc.isHero && distToPlayer > 68) return;

      let npcSpeed = 0;
      if (!npc.talking) {
        const pts = npc.profile.patrolPoints;
        const target = pts[npc.patrolIdx];
        const dx = target.x - npc.char.root.position.x;
        const dz = target.z - npc.char.root.position.z;
        const dist = Math.hypot(dx, dz);

        if (dist > 0.25) {
          const spd = 1.5;
          npcSpeed = spd;
          npc.char.root.position.x += (dx / dist) * spd * dt;
          npc.char.root.position.z += (dz / dist) * spd * dt;
          const targetAngle = Math.atan2(dx, dz);
          let diff = targetAngle - npc.char.root.rotation.y;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          npc.char.root.rotation.y += diff * Math.min(1, dt * 8);
        } else {
          npc.waitTimer -= dt;
          if (npc.waitTimer <= 0) {
            npc.patrolIdx = (npc.patrolIdx + 1) % pts.length;
            npc.waitTimer = 2.5 + Math.random() * 4.0;
          }
        }
      }
      npc.char.updateAnimation(dt, npcSpeed, false);
    });
  }

  // ===== NEAREST INTERACTABLE DETECTION =====
  if (gameStarted && !dialogueOpen && !modalOpen && !fishingActive && !vendingUI.isOpen && !transitioningScene) {
    let best = null;
    let bestDist = Infinity;

    if (activeInterior) {
      activeInterior.interactables.forEach((item) => {
        const d = Math.hypot(pxNow - item.x, pzNow - item.z);
        if (d < item.radius && d < bestDist) {
          bestDist = d;
          best = item;
        }
      });
    } else {
      npcs.forEach((npc) => {
        const d = Math.hypot(pxNow - npc.char.root.position.x, pzNow - npc.char.root.position.z);
        if (d < 2.35 && d < bestDist) {
          bestDist = d;
          best = { type: 'npc', npc, label: `Talk to ${npc.profile.name} (${npc.profile.speciesLabel})` };
        }
      });

      world.interactables.forEach((item) => {
        if (item.type === 'golden_neko' && state.foundNekos[item.id]) return;
        const d = Math.hypot(pxNow - item.x, pzNow - item.z);
        if (d < item.radius && d < bestDist) {
          bestDist = d;
          best = item;
        }
      });

      // District banner notification (outdoors only)
      const distObj = getDistrictAt(pxNow, pzNow);
      const zone = `${distObj.code} · ${distObj.name}`;
      if (zone !== lastZone) {
        lastZone = zone;
        zoneBanner.textContent = zone;
        zoneBanner.hidden = false;
        zoneTimer = 3.0;
      }
    }

    currentTarget = best;
    if (best) {
      interactText.textContent = isSitting && best.type === 'bench' ? 'Stand Up' : best.label;
      interactPrompt.hidden = false;
    } else {
      interactPrompt.hidden = true;
    }

    if (zoneTimer > 0) {
      zoneTimer -= dt;
      if (zoneTimer <= 0) zoneBanner.hidden = true;
    }
  }

  // ===== SMOOTH 2.5D ZOOMABLE CAMERA FOLLOW (Interior Room / Vending Close-Up / Outdoor City) =====
  if (vendingFocusPos) {
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, vendingFocusPos.x, Math.min(1, dt * 6.5));
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, 1.85, Math.min(1, dt * 6.5));
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, vendingFocusPos.z + 4.2, Math.min(1, dt * 6.5));
    camera.lookAt(vendingFocusPos.x, 1.35, vendingFocusPos.z);
  } else if (activeInterior) {
    currentZoom = THREE.MathUtils.lerp(currentZoom, THREE.MathUtils.clamp(targetZoom, 0.55, 1.45), Math.min(1, dt * 8.5));
    const roomZ = 10.6 * currentZoom;
    const roomY = 2.2 + 5.8 * currentZoom;
    const targetX = pxNow * 0.45;
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetX, Math.min(1, dt * 6.0));
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, pzNow * 0.35 + roomZ, Math.min(1, dt * 6.0));
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, roomY, Math.min(1, dt * 6.0));
    camera.lookAt(camera.position.x, 1.15, pzNow * 0.35 - 0.8);
  } else {
    currentZoom = THREE.MathUtils.lerp(currentZoom, targetZoom, Math.min(1, dt * 8.5));
    const zoomZ = 18.2 * currentZoom;
    const zoomY = 2.6 + 8.4 * Math.pow(currentZoom, 1.15);
    const lookY = THREE.MathUtils.lerp(1.45, 0.6, THREE.MathUtils.clamp((currentZoom - 0.5) / 2.0, 0, 1));

    const desiredCamX = THREE.MathUtils.clamp(pxNow, WORLD_BOUNDS.minX + 10, WORLD_BOUNDS.maxX - 10);
    const desiredCamZ = pzNow + zoomZ;
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, desiredCamX, Math.min(1, dt * 6.0));
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, desiredCamZ, Math.min(1, dt * 6.0));
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, zoomY, Math.min(1, dt * 6.0));
    camera.lookAt(camera.position.x, lookY, camera.position.z - zoomZ);
  }

  // Periodic HUD + Minimap refresh
  hudTick += dt;
  if (hudTick >= 0.16) {
    hudTick = 0;
    if (gameStarted) {
      updateHud();
      if (!activeInterior) renderMinimap();
    }
  }

  composer.render();
}

animate();
