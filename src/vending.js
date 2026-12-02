import { ITEMS } from './data.js';
import { sound } from './audio.js';

const VENDING_SLOTS = [
  // Top Shelf — COLD (つめた〜い)
  {
    shelf: 0,
    temp: 'cold',
    itemId: 'yuzu_soda',
    jp: 'ゆず炭酸',
    en: 'Yuzu 2035',
    price: 140,
    shape: 'can',
    color1: '#facc15',
    color2: '#f59e0b',
    labelColor: '#1e293b'
  },
  {
    shelf: 0,
    temp: 'cold',
    itemId: 'cyber_coffee',
    jp: 'ボス珈琲',
    en: 'Neo-Black',
    price: 150,
    shape: 'can',
    color1: '#1e293b',
    color2: '#0f172a',
    labelColor: '#f8fafc'
  },
  {
    shelf: 0,
    temp: 'cold',
    itemId: 'sakura_ramune',
    jp: '桜ラムネ',
    en: 'Ramune',
    price: 160,
    shape: 'bottle',
    color1: '#f9a8d4',
    color2: '#ec4899',
    labelColor: '#ffffff'
  },
  {
    shelf: 0,
    temp: 'cold',
    itemId: 'matcha_latte',
    jp: '宇治抹茶',
    en: 'Matcha',
    price: 260,
    shape: 'bottle',
    color1: '#34d399',
    color2: '#059669',
    labelColor: '#ffffff'
  },
  // Bottom Shelf — HOT (あたたか〜い) & 2035 Gacha
  {
    shelf: 1,
    temp: 'hot',
    itemId: 'corn_potage',
    jp: 'コーン',
    en: 'Corn Soup',
    price: 150,
    shape: 'can',
    color1: '#fde047',
    color2: '#eab308',
    labelColor: '#713f12'
  },
  {
    shelf: 1,
    temp: 'hot',
    itemId: 'hot_hojicha',
    jp: 'ほうじ茶',
    en: 'Hojicha',
    price: 140,
    shape: 'bottle',
    color1: '#b45309',
    color2: '#78350f',
    labelColor: '#fef3c7'
  },
  {
    shelf: 1,
    temp: 'cold',
    itemId: 'seed_pack',
    jp: '水耕の種',
    en: 'Hydro-Seed',
    price: 90,
    shape: 'capsule',
    color1: '#4ade80',
    color2: '#15803d',
    labelColor: '#ffffff'
  },
  {
    shelf: 1,
    temp: 'special',
    itemId: 'gacha_roll',
    jp: 'ガチャ',
    en: '2035 Gacha',
    price: 200,
    shape: 'capsule',
    color1: '#f43f5e',
    color2: '#fbbf24',
    labelColor: '#ffffff'
  }
];

export function createVendingMachineUI({ getYen, changeYen, addItem, changeStat, showToast, updateHud, onClose }) {
  const overlay = document.getElementById('vending-overlay');
  const titleEl = document.getElementById('vm-title');
  const shelfColdEl = document.getElementById('vm-shelf-0');
  const shelfHotEl = document.getElementById('vm-shelf-1');
  const ledEl = document.getElementById('vm-led');
  const statusEl = document.getElementById('vm-status');
  const walletEl = document.getElementById('vm-wallet');
  const icBtn = document.getElementById('vm-ic-pad');
  const returnBtn = document.getElementById('vm-return-btn');
  const trayEl = document.getElementById('vm-tray');
  const closeBtn = document.getElementById('vm-close-btn');

  let isOpen = false;
  let insertedYen = 0;
  let icMode = false;
  let dispensing = false;
  let trayItems = []; // items waiting in the bottom pickup flap!

  function formatLed(val) {
    return String(val).padStart(4, '0');
  }

  function renderShelves() {
    shelfColdEl.innerHTML = '';
    shelfHotEl.innerHTML = '';
    const available = icMode ? getYen() : insertedYen;

    VENDING_SLOTS.forEach((slot) => {
      const canBuy = !dispensing && available >= slot.price;
      const cell = document.createElement('div');
      cell.className = 'vm-slot';

      const bottleVisual = document.createElement('div');
      bottleVisual.className = `vm-drink ${slot.shape}`;
      bottleVisual.style.background = `linear-gradient(135deg, ${slot.color1}, ${slot.color2})`;
      bottleVisual.style.color = slot.labelColor;
      bottleVisual.innerHTML = `
        <span class="vm-drink-jp">${slot.jp}</span>
        <span class="vm-drink-en">${slot.en}</span>
      `;

      const tempBadge = document.createElement('div');
      tempBadge.className = `vm-temp ${slot.temp}`;
      tempBadge.textContent = slot.temp === 'hot' ? 'あたたか〜い' : (slot.temp === 'special' ? '★ 2035限定' : 'つめた〜い');

      const btn = document.createElement('button');
      btn.className = `vm-select-btn ${canBuy ? 'lit' : ''}`;
      btn.disabled = !canBuy;
      btn.innerHTML = `<span class="vm-btn-light"></span><span>¥${slot.price}</span>`;
      btn.addEventListener('click', () => handleVend(slot));

      cell.append(bottleVisual, tempBadge, btn);
      (slot.shelf === 0 ? shelfColdEl : shelfHotEl).appendChild(cell);
    });
  }

  function renderTray() {
    trayEl.innerHTML = '';
    if (trayItems.length === 0) {
      trayEl.innerHTML = '<div class="vm-tray-empty">取り出し口 · PUSH FLAP (Insert coins or tap Neko-IC above)</div>';
      return;
    }

    trayItems.forEach((entry, idx) => {
      const it = ITEMS[entry.itemId];
      const pill = document.createElement('div');
      pill.className = 'vm-dropped-item';
      pill.innerHTML = `
        <div class="vm-dropped-info">
          <span class="vm-dropped-icon">${it.icon}</span>
          <div>
            <div class="vm-dropped-name">${it.name}${entry.bonus ? ' ★FREE BONUS!' : ''}</div>
            <div class="vm-dropped-sub">${it.energy > 0 ? `+${it.energy} EN · +${it.mood} MO` : 'Collectible / Item'}</div>
          </div>
        </div>
        <div class="vm-dropped-actions">
          ${it.energy > 0 ? `<button class="vm-grab-btn primary" data-act="drink">Sip Now</button>` : ''}
          <button class="vm-grab-btn" data-act="bag">Put in Bag</button>
        </div>
      `;

      const drinkBtn = pill.querySelector('[data-act="drink"]');
      if (drinkBtn) {
        drinkBtn.addEventListener('click', () => {
          trayItems.splice(idx, 1);
          changeStat('energy', it.energy);
          changeStat('mood', it.mood);
          sound.playHeart();
          showToast(`Refreshing! Sora enjoyed ${it.icon} ${it.name} (+${it.energy} EN, +${it.mood} MO)`);
          updateHud();
          renderTray();
        });
      }
      pill.querySelector('[data-act="bag"]').addEventListener('click', () => {
        trayItems.splice(idx, 1);
        addItem(entry.itemId, 1);
        sound.playUi();
        showToast(`Packed ${it.icon} ${it.name} into Sora’s backpack!`);
        updateHud();
        renderTray();
      });

      trayEl.appendChild(pill);
    });
  }

  function updatePanel() {
    walletEl.textContent = `¥${getYen()}`;
    if (!dispensing) {
      ledEl.textContent = icMode ? 'IC-OK' : formatLed(insertedYen);
    }
    icBtn.classList.toggle('active', icMode);
    returnBtn.disabled = insertedYen <= 0 || dispensing;
    renderShelves();
    renderTray();
  }

  function insertCoin(amount) {
    if (dispensing) return;
    if (getYen() < amount) {
      sound.playUi();
      statusEl.textContent = 'Not enough Neo-Yen in Sora’s wallet!';
      return;
    }
    icMode = false;
    changeYen(-amount);
    insertedYen += amount;
    sound.playCoinInsert();
    statusEl.textContent = `Clink! Inserted ¥${amount} — glowing buttons are ready to press!`;
    updateHud();
    updatePanel();
  }

  function toggleIcCard() {
    if (dispensing) return;
    // Refund any physical coins first if switching to IC Card
    if (insertedYen > 0) {
      changeYen(insertedYen);
      insertedYen = 0;
    }
    icMode = !icMode;
    sound.playIcTap();
    statusEl.textContent = icMode
      ? 'Pi-Pi! Neko-IC (Suica 2035) linked — press any lit button to buy!'
      : 'IC Card disconnected. Insert coins or tap Neko-IC again.';
    updateHud();
    updatePanel();
  }

  function returnCoins() {
    if (insertedYen <= 0 || dispensing) return;
    const refund = insertedYen;
    insertedYen = 0;
    changeYen(refund);
    sound.playChangeReturn();
    statusEl.textContent = `Clatter! Returned ¥${refund} change to Sora’s wallet.`;
    updateHud();
    updatePanel();
  }

  function handleVend(slot) {
    if (dispensing) return;
    if (icMode) {
      if (getYen() < slot.price) return;
      changeYen(-slot.price);
      sound.playIcTap();
    } else {
      if (insertedYen < slot.price) return;
      insertedYen -= slot.price;
    }

    dispensing = true;
    statusEl.textContent = 'Whirrr... dispensing & spinning Tokyo Lucky Roulette!';
    sound.playVendDrop();
    renderShelves();
    updateHud();

    // Authentic Japanese 4-digit Lucky Roulette spin (15% jackpot for a free bonus can!)
    let ticks = 0;
    const isJackpot = Math.random() < 0.16;
    const spinInterval = setInterval(() => {
      ticks += 1;
      ledEl.textContent = String(Math.floor(1000 + Math.random() * 9000));
      if (ticks >= 10) {
        clearInterval(spinInterval);
        dispensing = false;
        const finalId = slot.itemId === 'gacha_roll'
          ? (Math.random() < 0.5 ? 'gacha_daruma' : 'gacha_maneki')
          : slot.itemId;

        trayItems.push({ itemId: finalId, bonus: false });

        if (isJackpot) {
          ledEl.textContent = '7777';
          sound.playJackpot();
          trayItems.push({ itemId: finalId, bonus: true });
          statusEl.textContent = '🎉 7-7-7-7 ATARI JACKPOT! A FREE bonus drink dropped into the flap!';
          showToast('🎉 Vending Machine 7777 Jackpot! Free extra item!', 'love');
        } else {
          ledEl.textContent = icMode ? 'IC-OK' : formatLed(insertedYen);
          statusEl.textContent = `THUD! Grab your ${ITEMS[finalId].name} from the pickup flap below!`;
        }
        updatePanel();
      }
    }, 65);
  }

  // Coin buttons
  document.querySelectorAll('.vm-coin-btn').forEach((btn) => {
    btn.addEventListener('click', () => insertCoin(Number(btn.dataset.coin)));
  });
  icBtn.addEventListener('click', toggleIcCard);
  returnBtn.addEventListener('click', returnCoins);

  function close() {
    if (!isOpen) return;
    // Automatically refund any leftover inserted coins & pack ungrabbed items safely so player never loses yen!
    if (insertedYen > 0) {
      changeYen(insertedYen);
      showToast(`Collected ¥${insertedYen} change from return slot.`);
      insertedYen = 0;
    }
    if (trayItems.length > 0) {
      trayItems.forEach((e) => addItem(e.itemId, 1));
      showToast(`Packed ${trayItems.length} dispensed item(s) into Sora’s bag!`);
      trayItems = [];
    }
    icMode = false;
    dispensing = false;
    isOpen = false;
    overlay.hidden = true;
    updateHud();
    if (onClose) onClose();
  }

  closeBtn.addEventListener('click', () => {
    sound.playUi();
    close();
  });

  function open(label = 'Tokyo 2035 Holo-Vend') {
    isOpen = true;
    titleEl.textContent = label;
    statusEl.textContent = 'Insert Japanese coins or tap Neko-IC (Suica 2035) to light up the buttons!';
    overlay.hidden = false;
    sound.playUi();
    updatePanel();
  }

  return {
    open,
    close,
    get isOpen() { return isOpen; }
  };
}
