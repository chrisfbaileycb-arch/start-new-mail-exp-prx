/**
 * games.js — 4 Interactive Customer Engagement Games
 * Provides canvas scratch card, mystery box picker, animated slot reels,
 * and memory card matching game with dynamic sector reward generation.
 */

let activeGameType = 'scratch';
let scratchedCount = 0;
let isScratching = false;

document.addEventListener('DOMContentLoaded', () => {
  initSharedNav('games');
  renderSharedFooter();
  syncCategoryToGames(getStoredCategory());
  initScratchCanvas();
  initMemoryGame();
});

window.addEventListener('categoryChanged', (e) => {
  syncCategoryToGames(e.detail.categoryId);
  resetActiveGame();
});

function syncCategoryToGames(catId) {
  const profile = INDUSTRY_PROFILES[catId] || INDUSTRY_PROFILES['dental_health'];
  
  const emojiEl = document.getElementById('scratchRewardEmoji');
  const nameEl = document.getElementById('scratchRewardName');
  const codeEl = document.getElementById('scratchRewardCode');

  if (emojiEl) emojiEl.textContent = profile.emoji;
  if (nameEl) nameEl.textContent = profile.sampleRewardHighlight;
  if (codeEl) codeEl.textContent = `${catId.split('_')[0].toUpperCase()}75`;
}

function setGameType(type) {
  activeGameType = type;
  ['scratch', 'mystery_box', 'slot_machine', 'match_flip'].forEach(t => {
    const btn = document.getElementById(`gameSubBtn-${t}`);
    const wrapper = document.getElementById(`gameWrapper-${t}`);
    if (btn) {
      if (t === type) {
        btn.className = 'px-3 py-1.5 text-xs font-bold rounded-xl bg-white text-brand-dark shadow-xs transition-all';
      } else {
        btn.className = 'px-3 py-1.5 text-xs font-bold rounded-xl text-brand-muted hover:text-brand-dark transition-all';
      }
    }
    if (wrapper) {
      if (t === type) wrapper.classList.remove('hidden');
      else wrapper.classList.add('hidden');
    }
  });

  const titles = {
    scratch: '✨ Digital Scratch & Reveal Card',
    mystery_box: '🎁 VIP Reception Mystery Boxes',
    slot_machine: '🎰 Lucky Loyalty Slot Reels',
    match_flip: '🃏 Memory Card Match Challenge'
  };

  const subtitles = {
    scratch: 'Use your finger or mouse to scratch off the protective foil and unveil your exclusive voucher reward!',
    mystery_box: 'Select one of the three mystery gift boxes to reveal today\'s surprise reward perk.',
    slot_machine: 'Pull the lever to align three matching wellness symbols and win an instant checkout discount.',
    match_flip: 'Flip cards to find the matching pair and unlock your VIP treatment voucher.'
  };

  document.getElementById('gameActiveTitle').textContent = titles[type];
  document.getElementById('gameActiveSubtitle').textContent = subtitles[type];
}

// ── Game 1: Scratch Canvas ───────────────────────────────────────────────────
function initScratchCanvas() {
  const canvas = document.getElementById('scratchCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  scratchedCount = 0;

  // Fill with silver-gray gradient foil
  const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  grad.addColorStop(0, '#D4D4D8');
  grad.addColorStop(0.5, '#A1A1AA');
  grad.addColorStop(1, '#71717A');

  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Scratch Pattern overlay
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 13px Outfit, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('✨ SCRATCH HERE WITH FINGER OR MOUSE ✨', canvas.width / 2, canvas.height / 2 + 5);

  function scratch(e) {
    if (!isScratching) return;
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    const x = (clientX - rect.left) * (canvas.width / rect.width);
    const y = (clientY - rect.top) * (canvas.height / rect.height);

    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.fill();

    scratchedCount++;
    if (scratchedCount > 35) {
      revealReward();
    }
  }

  canvas.onmousedown = () => { isScratching = true; };
  canvas.onmouseup = () => { isScratching = false; };
  canvas.onmousemove = scratch;
  canvas.ontouchstart = () => { isScratching = true; };
  canvas.ontouchend = () => { isScratching = false; };
  canvas.ontouchmove = scratch;
}

// ── Game 2: Mystery Box ──────────────────────────────────────────────────────
function pickMysteryBox(boxNum) {
  if (window.confetti) {
    window.confetti({ particleCount: 70, spread: 60, origin: { y: 0.6 } });
  }
  revealReward();
}

// ── Game 3: Slot Reels ───────────────────────────────────────────────────────
function spinSlots() {
  const r1 = document.getElementById('reel-1');
  const r2 = document.getElementById('reel-2');
  const r3 = document.getElementById('reel-3');
  const btn = document.getElementById('btnSpinSlot');
  if (!r1 || !r2 || !r3 || !btn) return;

  btn.disabled = true;
  r1.classList.add('slot-spinning');
  r2.classList.add('slot-spinning');
  r3.classList.add('slot-spinning');

  const profile = INDUSTRY_PROFILES[getStoredCategory()] || INDUSTRY_PROFILES['dental_health'];

  setTimeout(() => {
    r1.classList.remove('slot-spinning');
    r1.textContent = profile.emoji;
  }, 600);

  setTimeout(() => {
    r2.classList.remove('slot-spinning');
    r2.textContent = profile.emoji;
  }, 1000);

  setTimeout(() => {
    r3.classList.remove('slot-spinning');
    r3.textContent = profile.emoji;
    btn.disabled = false;
    if (window.confetti) {
      window.confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
    }
    revealReward();
  }, 1400);
}

// ── Game 4: Memory Match Flip ────────────────────────────────────────────────
function initMemoryGame() {
  const grid = document.getElementById('memoryCardsGrid');
  if (!grid) return;
  const profile = INDUSTRY_PROFILES[getStoredCategory()] || INDUSTRY_PROFILES['dental_health'];
  
  const symbols = [profile.emoji, '💎', '⭐', profile.emoji, '💎', '⭐'];
  grid.innerHTML = symbols.map((sym, idx) => `
    <button onclick="flipMemoryCard(this, '${sym}')" class="memory-card h-20 bg-white rounded-xl border border-brand-border flex items-center justify-center text-2xl font-bold shadow-xs transition-all hover:scale-105">
      ❓
    </button>
  `).join('');
}

let flippedCards = [];
function flipMemoryCard(cardEl, symbol) {
  if (flippedCards.length >= 2 || cardEl.textContent === symbol) return;
  cardEl.textContent = symbol;
  cardEl.classList.add('bg-amber-50', 'border-brand-amber');
  flippedCards.push({ el: cardEl, symbol });

  if (flippedCards.length === 2) {
    if (flippedCards[0].symbol === flippedCards[1].symbol) {
      if (window.confetti) window.confetti({ particleCount: 60, spread: 60 });
      revealReward();
      flippedCards = [];
    } else {
      setTimeout(() => {
        flippedCards.forEach(c => {
          c.el.textContent = '❓';
          c.el.classList.remove('bg-amber-50', 'border-brand-amber');
        });
        flippedCards = [];
      }, 700);
    }
  }
}

// ── Universal Reward Unlocking ───────────────────────────────────────────────
function revealReward() {
  const profile = INDUSTRY_PROFILES[getStoredCategory()] || INDUSTRY_PROFILES['dental_health'];
  const card = document.getElementById('gameRewardResultCard');
  if (!card) return;

  document.getElementById('resultRewardName').textContent = profile.sampleRewardHighlight;
  document.getElementById('resultRewardDesc').textContent = profile.tagline;
  document.getElementById('resultVoucherCode').textContent = `${profile.id.split('_')[0].toUpperCase()}75`;
  card.classList.remove('hidden');
}

function copyVoucherCode() {
  const code = document.getElementById('resultVoucherCode').textContent;
  copyToClipboard(code, `Voucher ${code} copied!`);
}

function resetActiveGame() {
  const card = document.getElementById('gameRewardResultCard');
  if (card) card.classList.add('hidden');
  initScratchCanvas();
  initMemoryGame();
  showToast('Game reset! Ready for next guest.');
}
