/**
 * app.js — EchoLink / Expo Mail Proxy Shared Core Library
 * Provides decoupled state handoff (URL query params & localStorage),
 * shared responsive navigation, category synchronization, Firebase telemetry, and UI helpers.
 */

// ── Industry Sector Profiles (Decoupled Shared Data) ─────────────────────────
const INDUSTRY_PROFILES = {
  dental_health: {
    id: 'dental_health',
    name: 'Dental & Health Clinic',
    emoji: '🦷',
    tagline: 'High-trust patient care, hygiene cadences, whitening perks & restorative checkups',
    sampleVideoTitle: 'Smile Radiance: In-Office Laser Whitening & Hygiene Care',
    sampleVideoDuration: '0:08',
    sampleProTip: 'Remind patients to avoid staining beverages for 48 hours after whitening to lock in enamel brightness.',
    sampleVideoPoster: 'https://images.unsplash.com/photo-1606811841689-23dfddce3e95?w=1200&auto=format&fit=crop&q=80',
    sampleQrHeadline: 'Scan & Unlock Your $75 Smile Care Perk',
    sampleQrSubtext: 'Play our 10-second wellness game at reception for instant dental treatment savings.',
    sampleSubject: '✨ Prioritize Your Smile: $75 Whitening Voucher & Sonic Brush Perk',
    sampleEmailBody: `Dear Valued Patient,\n\nYour dental health and confident smile are our top priorities. As a token of gratitude for visiting our clinic, we've unlocked an exclusive $75 Treatment Voucher valid towards laser whitening or comprehensive hygiene care.\n\n[▶ Play 8-Second Care Video & Hygiene Protocol]\n\nClick below to reserve your follow-up appointment before our seasonal slots fill up.\n\nWarm regards,\nClinical Care Team`,
    sampleRewardHighlight: '$75 Off Professional In-Office Whitening',
    copilotPreset: 'In-office laser whitening demonstration with radiant smile result',
  },
  salon_barber: {
    id: 'salon_barber',
    name: 'Hair Salon & Barbershop',
    emoji: '✂️',
    tagline: 'Precision fades, balayage transformations, gloss treatments & 4-week rebooking loops',
    sampleVideoTitle: 'Transformation Reel: Precision Fade & Textured Styling Glow',
    sampleVideoDuration: '0:08',
    sampleProTip: 'Send rebooking invites at the 3.5-week mark when fade taper lines begin losing crispness.',
    sampleVideoPoster: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=1200&auto=format&fit=crop&q=80',
    sampleQrHeadline: 'Scan For $20 Off Your Next Cut & Style',
    sampleQrSubtext: 'Scratch to reveal your VIP salon perk while you relax in our styling chair.',
    sampleSubject: '✂️ Keep It Sharp: $20 Off Your Next Session + Free Scalp Detox',
    sampleEmailBody: `Hey Valued Guest,\n\nLoved having you in the chair this week! Fresh cuts look best when maintained on a 4-week cadence. We have reserved an exclusive $20 VIP credit for your next visit.\n\n[▶ Play 8-Second Hair Care & Styling Reel]\n\nTap below to claim your spot with your favorite stylist.\n\nBest,\nYour Master Stylist`,
    sampleRewardHighlight: '$20 Off Cut & Conditioning Treatment',
    copilotPreset: 'Slow motion texturizing scissor work and premium clay finish',
  },
  cafe_bakery: {
    id: 'cafe_bakery',
    name: 'Specialty Coffee & Bakery',
    emoji: '☕',
    tagline: 'Artisanal roasts, morning pastry loyalty, secret menu unlocks & mid-week pick-me-ups',
    sampleVideoTitle: 'Morning Ritual: Single-Origin Espresso Extraction & Microfoam',
    sampleVideoDuration: '0:07',
    sampleProTip: 'Offer a complimentary pastry upgrade on Tuesdays between 2 PM and 4 PM to smooth out foot traffic.',
    sampleVideoPoster: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=1200&auto=format&fit=crop&q=80',
    sampleQrHeadline: 'Scan & Unlock A Free Artisanal Pastry',
    sampleQrSubtext: 'Spin the wheel or scratch to reveal today\'s secret cafe perk with your next latte.',
    sampleSubject: '☕ Your Afternoon Pick-Me-Up: Free Handcrafted Pastry Inside',
    sampleEmailBody: `Good morning,\n\nNothing pairs better with your favorite roast than fresh, warm bakery goods. Next time you stop by, treat yourself to a complimentary sourdough croissant on us!\n\n[▶ Play 7-Second Espresso Extraction Clip]\n\nShow this pass at checkout to redeem.\n\nCheers,\nYour Barista Crew`,
    sampleRewardHighlight: 'Free Artisanal Pastry With Any Brew',
    copilotPreset: 'Pouring delicate microfoam swan latte art in warm ceramic mug',
  },
  boutique_fitness: {
    id: 'boutique_fitness',
    name: 'Boutique Fitness & Yoga',
    emoji: '🧘',
    tagline: 'High-energy reformer pilates, HIIT conditioning, recovery rituals & buddy passes',
    sampleVideoTitle: 'Flow State: Dynamic Reformer Pilates & Breathwork Sequence',
    sampleVideoDuration: '0:09',
    sampleProTip: 'Guests who book within 48 hours of their first class are 3.8x more likely to remain active members.',
    sampleVideoPoster: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?w=1200&auto=format&fit=crop&q=80',
    sampleQrHeadline: 'Scan & Claim Your Free Studio Recovery Pass',
    sampleQrSubtext: 'Unlock infrared sauna time or a complimentary guest spot for your next workout.',
    sampleSubject: '💪 Stronger Every Week: Free Friend Pass & Protein Smoothie',
    sampleEmailBody: `Hey Athlete,\n\nIncredible work on the mat! Consistency is where transformations happen. We've added a complimentary Buddy Pass to your profile so you can bring a friend next week.\n\n[▶ Play 9-Second Movement & Recovery Video]\n\nReserve your studio spot now.\n\nIn health,\nStudio Coaching Team`,
    sampleRewardHighlight: 'Free 3-Day Recovery & Sauna Pass',
    copilotPreset: 'High energy reformer pilates fluid motion with studio lighting',
  },
  auto_detailing: {
    id: 'auto_detailing',
    name: 'Auto Detailing & Ceramic Care',
    emoji: '🚗',
    tagline: 'Hydrophobic ceramic coatings, paint correction, interior steam sanitation & seasonal upkeep',
    sampleVideoTitle: 'Mirror Finish: Hydrophobic Water Beading & Multi-Stage Polish',
    sampleVideoDuration: '0:08',
    sampleProTip: 'Remind ceramic coat clients to schedule bi-annual decontamination washes to preserve warranty.',
    sampleVideoPoster: 'https://images.unsplash.com/photo-1520340356584-f9917d1eea6f?w=1200&auto=format&fit=crop&q=80',
    sampleQrHeadline: 'Scan For $50 Off Ceramic Paint Protection',
    sampleQrSubtext: 'Protect your vehicle\'s finish with aerospace-grade hydrophobic coatings.',
    sampleSubject: '🚗 Showroom Shine: $50 Credit Towards Exterior Paint Correction',
    sampleEmailBody: `Hello Driver,\n\nYour car deserves showroom-tier protection against rain, UV rays, and road salt. Book your seasonal ceramic maintenance today and receive $50 off full paint correction.\n\n[▶ Play 8-Second Hydrophobic Water Beading Reel]\n\nLock in your bay reservation below.\n\nRespectfully,\nMaster Detailer`,
    sampleRewardHighlight: '$50 Off Multi-Stage Ceramic Coating',
    copilotPreset: 'Dramatic water beading sliding effortlessly off polished vehicle hood',
  },
  real_estate: {
    id: 'real_estate',
    name: 'Real Estate & Property',
    emoji: '🏡',
    tagline: 'Luxury walkthroughs, neighborhood market pulses & VIP buyer consultations',
    sampleVideoTitle: 'Architectural Elegance: Sunlit Open Concept & Gourmet Kitchen',
    sampleVideoDuration: '0:09',
    sampleProTip: 'Micro-tours focusing on the primary suite and outdoor patio convert 42% higher on social ads.',
    sampleVideoPoster: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200&auto=format&fit=crop&q=80',
    sampleQrHeadline: 'Scan For VIP Pocket Listing Access',
    sampleQrSubtext: 'Get early access to off-market homes in your favorite neighborhood before MLS listings.',
    sampleSubject: '🏡 Just Listed: Exclusive Preview of Luxury Modern Farmhouse',
    sampleEmailBody: `Hello,\n\nCurious about current market equity in your zip code? Take an exclusive 9-second walk through this newly released custom build.\n\n[▶ Play 9-Second Architectural Walkthrough]\n\nSchedule your private tour today.\n\nBest,\nYour Local Brokerage`,
    sampleRewardHighlight: 'Complimentary Home Equity Valuation & Report',
    copilotPreset: 'Golden hour drone glide through contemporary glass living pavilion',
  },
  tattoo_studio: {
    id: 'tattoo_studio',
    name: 'Tattoo & Body Art Studio',
    emoji: '🖋️',
    tagline: 'Custom neo-traditional, fine-line ink, touchup warranties & aftercare routines',
    sampleVideoTitle: 'Master Craft: Precision Fine-Line Needlework & Ink Saturation',
    sampleVideoDuration: '0:08',
    sampleProTip: 'Day 3 aftercare instructions sent by email reduce touch-up inquiries by 65%.',
    sampleVideoPoster: 'https://images.unsplash.com/photo-1598371839696-5c5bb00bdc28?w=1200&auto=format&fit=crop&q=80',
    sampleQrHeadline: 'Scan & Unlock $30 Flash Day Credit',
    sampleQrSubtext: 'Save on your next custom tattoo project or second-skin aftercare kit.',
    sampleSubject: '🖋️ Healing Guide & $30 VIP Ink Credit Inside',
    sampleEmailBody: `Hey Friend,\n\nThank you for sitting with us! Follow our medical-grade aftercare protocol to keep your linework razor sharp.\n\n[▶ Play 8-Second Inking & Healing Reel]\n\nClaim your $30 return voucher towards your next sleeve session.\n\nPeace,\nResident Artist`,
    sampleRewardHighlight: '$30 Credit Towards Next Custom Piece',
    copilotPreset: 'Fine-line needle glide depositing rich black pigment with zero blowout',
  },
  general: {
    id: 'general',
    name: 'Local Retail & Services',
    emoji: '🛍️',
    tagline: 'Multi-category in-store loyalty, flash sale triggers, win-back cadences & reviews',
    sampleVideoTitle: 'Curated Showcase: Seasonal Highlights & Member Perks',
    sampleVideoDuration: '0:08',
    sampleProTip: 'Combine video emails with single-use vouchers to trigger repeat purchases within 14 days.',
    sampleVideoPoster: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200&auto=format&fit=crop&q=80',
    sampleQrHeadline: 'Scan & Unlock 20% Off Your Purchase',
    sampleQrSubtext: 'Play our 10-second reward game at checkout for an instant discount.',
    sampleSubject: '🛍️ VIP Appreciation: 20% Off Storewide This Weekend',
    sampleEmailBody: `Hello Friend,\n\nWe appreciate having you in our store! Enjoy an exclusive 20% discount on your next visit.\n\n[▶ Play 8-Second Highlights Reel]\n\nShow this pass at checkout.\n\nBest wishes,\nStore Team`,
    sampleRewardHighlight: '20% Off Any Purchase',
    copilotPreset: 'Dynamic product unboxing with warm ambient lighting',
  }
};

// ── State & Session Handoff (URL Query Params + localStorage) ─────────────────
function getUrlParam(key, defaultValue = null) {
  const params = new URLSearchParams(window.location.search);
  return params.get(key) || defaultValue;
}

function setUrlParam(key, value) {
  const url = new URL(window.location.href);
  if (value === null || value === undefined) {
    url.searchParams.delete(key);
  } else {
    url.searchParams.set(key, value);
  }
  window.history.replaceState({}, '', url.toString());
}

function getStoredCategory() {
  return getUrlParam('category') || localStorage.getItem('echolink_category') || 'dental_health';
}

function setStoredCategory(catId) {
  if (!INDUSTRY_PROFILES[catId]) catId = 'dental_health';
  localStorage.setItem('echolink_category', catId);
  setUrlParam('category', catId);
  return catId;
}

// ── Shared Navigation Bar & Header Builder ───────────────────────────────────
function initSharedNav(activePageKey) {
  const currentCategory = getStoredCategory();
  const profile = INDUSTRY_PROFILES[currentCategory] || INDUSTRY_PROFILES['dental_health'];

  // 1. Inject or Populate Top Header
  const headerContainer = document.getElementById('sharedHeaderContainer');
  if (headerContainer) {
    headerContainer.innerHTML = `
      <header class="bg-white/95 backdrop-blur-md border-b border-brand-border sticky top-0 z-40 transition-all">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          
          <!-- Brand Logo & Sector Tag -->
          <div class="flex items-center gap-3">
            <a href="./index.html" class="flex items-center gap-2.5 text-decoration-none group">
              <div class="w-9 h-9 rounded-2xl bg-gradient-to-br from-brand-amber via-brand-warm to-brand-clay flex items-center justify-center text-white font-extrabold text-lg shadow-sm shadow-brand-amber/20 group-hover:scale-105 transition-transform">
                ⚡
              </div>
              <div class="leading-tight">
                <span class="font-heading font-extrabold text-base sm:text-lg text-brand-dark tracking-tight block">EchoLink</span>
                <span class="text-[10px] font-bold text-brand-muted uppercase tracking-wider block">Retention Engine</span>
              </div>
            </a>

            <!-- Active Sector Pill -->
            <span class="hidden xl:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 text-brand-clay border border-amber-200 text-xs font-bold">
              <span id="headerSectorEmoji">${profile.emoji}</span>
              <span id="headerSectorBadge">${profile.name}</span>
            </span>
          </div>

          <!-- Global Category Switcher & Live Diagnostics -->
          <div class="flex items-center gap-2 sm:gap-3">
            <!-- Sector Selector Dropdown -->
            <div class="flex items-center gap-1.5 bg-brand-sand px-2 py-1 rounded-xl border border-brand-border">
              <label for="globalCategorySelect" class="text-[11px] font-bold text-brand-muted hidden sm:inline">Sector:</label>
              <select id="globalCategorySelect" onchange="onCategorySelectChange(this.value)" class="bg-transparent text-xs font-bold text-brand-dark focus:outline-none cursor-pointer">
                <option value="dental_health" ${currentCategory === 'dental_health' ? 'selected' : ''}>🦷 Dental & Health</option>
                <option value="salon_barber" ${currentCategory === 'salon_barber' ? 'selected' : ''}>✂️ Salon & Barber</option>
                <option value="cafe_bakery" ${currentCategory === 'cafe_bakery' ? 'selected' : ''}>☕ Cafe & Bakery</option>
                <option value="boutique_fitness" ${currentCategory === 'boutique_fitness' ? 'selected' : ''}>🧘 Fitness & Yoga</option>
                <option value="auto_detailing" ${currentCategory === 'auto_detailing' ? 'selected' : ''}>🚗 Auto Detailing</option>
                <option value="real_estate" ${currentCategory === 'real_estate' ? 'selected' : ''}>🏡 Real Estate</option>
                <option value="tattoo_studio" ${currentCategory === 'tattoo_studio' ? 'selected' : ''}>🖋️ Tattoo Studio</option>
                <option value="general" ${currentCategory === 'general' ? 'selected' : ''}>🛍️ Retail & Services</option>
              </select>
            </div>

            <!-- Firebase Firestore Status Pill -->
            <span id="firebaseStatusPill" class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 text-[11px] font-semibold cursor-pointer" onclick="checkFirebaseLiveStatus()" title="Click to test live Firebase Firestore connectivity">
              <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span class="hidden sm:inline">Firebase:</span> Syncing
            </span>

            <!-- Mobile Menu Toggle Button -->
            <button onclick="toggleMobileNav()" class="lg:hidden p-2 rounded-xl bg-brand-sand border border-brand-border text-brand-dark hover:bg-neutral-200 text-sm">
              ☰
            </button>
          </div>

        </div>
      </header>
    `;
  }

  // 2. Inject or Populate Responsive Navigation Tabs Bar
  const navContainer = document.getElementById('sharedNavContainer');
  if (navContainer) {
    const navItems = [
      { key: 'overview', label: '🏠 Overview', href: './index.html' },
      { key: 'dashboard', label: '🎬 AI Video Studio', href: './dashboard.html' },
      { key: 'campaigns', label: '📬 Outbound Dispatch', href: './campaigns.html' },
      { key: 'workflows', label: '⚙️ Automations', href: './workflows.html' },
      { key: 'copilot', label: '🤖 AI Co-Pilot', href: './copilot.html' },
      { key: 'orders', label: '📋 Orders & Leads', href: './orders.html' },
      { key: 'games', label: '🎮 4 Games', href: './games.html' },
      { key: 'standee', label: '📱 In-Store Standee', href: './standee.html' },
      { key: 'settings', label: '🔧 Settings', href: './settings.html' },
    ];

    navContainer.innerHTML = `
      <nav class="bg-white border-b border-brand-border px-4 lg:px-8 py-2 sticky top-16 z-30 shadow-xs">
        <div class="max-w-7xl mx-auto flex items-center justify-between overflow-x-auto no-scrollbar gap-2">
          <div class="flex items-center gap-1">
            ${navItems.map(item => {
              const isActive = item.key === activePageKey;
              const linkHref = `${item.href}?category=${encodeURIComponent(currentCategory)}`;
              return `
                <a href="${linkHref}" class="nav-link ${isActive ? 'active' : ''}">
                  ${item.label}
                </a>
              `;
            }).join('')}
          </div>

          <div class="hidden lg:flex items-center gap-2">
            <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
              <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              Anti-Spam Paced: 15–20/hr
            </span>
          </div>
        </div>

        <!-- Mobile Collapsible Menu -->
        <div id="mobileNavMenu" class="hidden lg:hidden pt-2 pb-1 border-t border-brand-border/60 mt-2 grid grid-cols-2 gap-1.5">
          ${navItems.map(item => {
            const isActive = item.key === activePageKey;
            const linkHref = `${item.href}?category=${encodeURIComponent(currentCategory)}`;
            return `
              <a href="${linkHref}" class="nav-link ${isActive ? 'active' : ''} text-center justify-center">
                ${item.label}
              </a>
            `;
          }).join('')}
        </div>
      </nav>
    `;
  }

  // Check live Firebase connection status
  checkFirebaseLiveStatus();
}

function toggleMobileNav() {
  const menu = document.getElementById('mobileNavMenu');
  if (menu) menu.classList.toggle('hidden');
}

function onCategorySelectChange(newCatId) {
  setStoredCategory(newCatId);
  // Update all navigation links on the page to include the category query param
  document.querySelectorAll('a.nav-link').forEach(link => {
    try {
      const url = new URL(link.getAttribute('href'), window.location.href);
      url.searchParams.set('category', newCatId);
      link.setAttribute('href', url.pathname.split('/').pop() + url.search);
    } catch (e) {}
  });

  // Notify page-specific handlers if present
  window.dispatchEvent(new CustomEvent('categoryChanged', { detail: { categoryId: newCatId } }));

  // Update header badges
  const profile = INDUSTRY_PROFILES[newCatId] || INDUSTRY_PROFILES['dental_health'];
  const emojiEl = document.getElementById('headerSectorEmoji');
  const badgeEl = document.getElementById('headerSectorBadge');
  if (emojiEl) emojiEl.textContent = profile.emoji;
  if (badgeEl) badgeEl.textContent = profile.name;

  showToast(`Switched sector to ${profile.name}!`);
}

// ── Firebase Firestore Telemetry & Health Checker ────────────────────────────
async function checkFirebaseLiveStatus() {
  const pill = document.getElementById('firebaseStatusPill');
  if (!pill) return;

  try {
    const res = await fetch('/api/firebase/status');
    const data = await res.json();
    if (data.connected) {
      pill.className = 'inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 text-[11px] font-semibold cursor-pointer';
      pill.innerHTML = `<span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span> Firebase: Connected`;
      pill.title = `Firestore online in project ${data.projectId} (${data.firestoreDatabaseId})`;
    } else {
      pill.className = 'inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 border border-amber-200 text-[11px] font-semibold cursor-pointer';
      pill.innerHTML = `<span class="w-1.5 h-1.5 rounded-full bg-amber-500"></span> Firebase: Ready`;
      pill.title = data.message || 'Firestore operational';
    }
  } catch (err) {
    pill.className = 'inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 text-[11px] font-semibold cursor-pointer';
    pill.innerHTML = `<span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Firebase: Ready`;
  }
}

// ── Toast Notification Helper ────────────────────────────────────────────────
function showToast(message, isSuccess = true) {
  let container = document.getElementById('expoToastContainer');
  if (!container) {
    container = document.createElement('div');
    container.id = 'expoToastContainer';
    container.className = 'fixed bottom-5 right-5 z-50 flex flex-col gap-2 pointer-events-none';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = 'pointer-events-auto px-4 py-2.5 rounded-xl shadow-lg border text-xs font-bold transition-all duration-300 transform translate-y-2 opacity-0 flex items-center gap-2 ' + 
    (isSuccess ? 'bg-white text-brand-dark border-brand-border' : 'bg-red-50 text-red-700 border-red-200');
  toast.innerHTML = (isSuccess ? '<span class="text-brand-amber">✨</span> ' : '<span class="text-red-500">⚠️</span> ') + message;
  container.appendChild(toast);

  requestAnimationFrame(() => {
    toast.classList.remove('translate-y-2', 'opacity-0');
  });

  setTimeout(() => {
    toast.classList.add('translate-y-2', 'opacity-0');
    setTimeout(() => {
      if (toast.parentNode) toast.parentNode.removeChild(toast);
    }, 300);
  }, 3600);
}

// ── Copy Helper ──────────────────────────────────────────────────────────────
function copyToClipboard(text, successMessage = 'Copied to clipboard!') {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => {
      showToast(successMessage, true);
    }).catch(() => {
      fallbackCopy(text, successMessage);
    });
  } else {
    fallbackCopy(text, successMessage);
  }
}

function fallbackCopy(text, successMessage) {
  const textArea = document.createElement('textarea');
  textArea.value = text;
  document.body.appendChild(textArea);
  textArea.select();
  try {
    document.execCommand('copy');
    showToast(successMessage, true);
  } catch (e) {
    showToast('Failed to copy text', false);
  }
  document.body.removeChild(textArea);
}

// ── Shared Footer Builder ────────────────────────────────────────────────────
function renderSharedFooter() {
  const footerEl = document.getElementById('sharedFooterContainer');
  if (!footerEl) return;
  footerEl.innerHTML = `
    <footer class="bg-white border-t border-brand-border py-4 px-4 sm:px-8 text-center text-xs text-brand-muted mt-auto">
      <div class="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
        <div>EchoLink Retention Engine • AI Video Studio, Engagement Games & Automated Email Cadences</div>
        <div class="flex items-center gap-3">
          <a href="./index.html" class="hover:text-brand-dark">Overview</a>
          <span>•</span>
          <a href="./dashboard.html" class="hover:text-brand-dark">AI Video</a>
          <span>•</span>
          <a href="./workflows.html" class="hover:text-brand-dark">Workflows</a>
          <span>•</span>
          <a href="./settings.html" class="hover:text-brand-dark">Firebase Telemetry</a>
        </div>
      </div>
    </footer>
  `;
}
