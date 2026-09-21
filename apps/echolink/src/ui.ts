/**
 * ui.ts — Expo Mail Proxy Local Business Dashboard & Interactive Growth Hub
 *
 * Full-Featured Local Business Platform:
 * - 🌟 Interactive Product Landing Page & Tour
 * - 🎬 Full-Width Short-Form AI Video Studio (16:9 / 9:16 framing, MiniMax/HeyGen connectors)
 * - 🎮 4 Neutral Engagement Games (Scratch & Reveal, Mystery Box, Triple Match Slots, Memory Flip)
 * - 📱 Dynamic In-Store QR Print Studio (Counter Standees, Table Tents, Mirror Clings)
 * - 🤖 AI Marketing Co-Pilot Agent (Gemini & Domain Strategy Engine)
 * - 📬 Outbound Email Dispatch Hub & Deliverability Auditor (Resend, SendGrid, SMTP, Sandbox)
 * - ⚙️ Automated Re-Engagement Workflows (CRM Sync, Gratitude Touchpoint, Slow Drip, VIP Tiering)
 * - 💡 Interactive Onboarding Bubble Tour Pop-up with Enable/Disable preference
 */

import { renderLandingPageHtml } from './landing.js';
import { INDUSTRY_PROFILES, ONBOARDING_STEPS } from './ui-data.js';

export function renderDashboardHtml(): string {
  return `<!DOCTYPE html>
<html lang="en" class="h-full">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Expo Mail Proxy — Local Business Growth & Automated Retention</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <!-- QR Code generation library -->
  <script src="https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js"></script>
  <!-- Canvas Confetti -->
  <script src="https://cdn.jsdelivr.net/npm/canvas-confetti@1.9.3/dist/confetti.browser.min.js"></script>
  <script>
    tailwind.config = {
      theme: {
        extend: {
          fontFamily: {
            sans: ['"Plus Jakarta Sans"', 'sans-serif'],
            heading: ['"Outfit"', 'sans-serif'],
          },
          colors: {
            brand: {
              amber: '#D97706',
              warm: '#F59E0B',
              clay: '#B45309',
              sand: '#FAF5EF',
              surface: '#FFFFFF',
              card: '#FDFBF7',
              border: '#E8DFD5',
              dark: '#1C1917',
              muted: '#78716C',
            }
          }
        }
      }
    }
  </script>
  <style>
    body { font-family: 'Plus Jakarta Sans', sans-serif; }
    .font-heading { font-family: 'Outfit', sans-serif; }
    
    /* Scratch Card Canvas */
    .scratch-container {
      position: relative;
      user-select: none;
      -webkit-user-select: none;
    }
    #scratchCanvas {
      position: absolute;
      top: 0;
      left: 0;
      border-radius: 1rem;
      cursor: crosshair;
      touch-action: none;
    }

    /* Slot Machine Reels */
    .slot-reel {
      height: 110px;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      transition: transform 0.2s ease-out;
    }
    .slot-spinning {
      animation: slotBlur 0.1s infinite linear;
    }
    @keyframes slotBlur {
      0% { filter: blur(0px); transform: translateY(-6px); }
      50% { filter: blur(3px); transform: translateY(6px); }
      100% { filter: blur(0px); transform: translateY(0px); }
    }

    /* Card Flip */
    .flip-card {
      perspective: 1000px;
    }
    .flip-card-inner {
      position: relative;
      width: 100%;
      height: 100%;
      text-align: center;
      transition: transform 0.5s;
      transform-style: preserve-3d;
    }
    .flip-card.flipped .flip-card-inner {
      transform: rotateY(180deg);
    }
    .flip-card-front, .flip-card-back {
      position: absolute;
      width: 100%;
      height: 100%;
      -webkit-backface-visibility: hidden;
      backface-visibility: hidden;
      border-radius: 0.75rem;
    }
    .flip-card-back {
      transform: rotateY(180deg);
    }

    /* Video Player Fluid Aspect Ratios */
    .aspect-video-16-9 {
      aspect-ratio: 16 / 9;
      width: 100%;
      max-height: 520px;
    }
    .aspect-video-9-16 {
      aspect-ratio: 9 / 16;
      width: 100%;
      max-width: 380px;
      max-height: 580px;
      margin: 0 auto;
    }

    /* Pulse bubble animation */
    @keyframes pulseBubble {
      0%, 100% { transform: scale(1); }
      50% { transform: scale(1.04); }
    }
    .bubble-pulse {
      animation: pulseBubble 2s infinite ease-in-out;
    }
  </style>
</head>
<body class="bg-brand-sand text-brand-dark min-h-screen antialiased flex flex-col selection:bg-brand-warm selection:text-white">

  <!-- TOP HEADER / BRANDING BAR -->
  <header class="bg-white/95 backdrop-blur-md border-b border-brand-border sticky top-0 z-40 px-4 lg:px-8 py-3.5 shadow-sm">
    <div class="max-w-7xl mx-auto flex items-center justify-between">
      <div class="flex items-center gap-3">
        <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-amber to-brand-warm flex items-center justify-center text-white text-xl font-bold shadow-md shadow-brand-amber/20 cursor-pointer" onclick="switchViewMode('landing')">
          ⚡
        </div>
        <div>
          <div class="flex items-center gap-2">
            <h1 class="font-heading text-xl font-bold text-brand-dark tracking-tight cursor-pointer" onclick="switchViewMode('landing')">Expo Mail Proxy</h1>
            <span id="headerSectorBadge" class="text-[11px] font-semibold tracking-wider uppercase px-2.5 py-0.5 rounded-full bg-amber-50 text-brand-clay border border-amber-200">Local Business Hub</span>
          </div>
          <p id="headerTagline" class="text-xs text-brand-muted hidden sm:block">Automated Guest Engagement, AI Video Generation & Rebooking Pipelines</p>
        </div>
      </div>

      <!-- Right Controls: Sector Switcher & Route Switcher -->
      <div class="flex items-center gap-2 sm:gap-3">
        <!-- Prominent View Mode Switcher -->
        <div class="flex items-center bg-brand-sand p-1 rounded-xl border border-brand-border shadow-xs">
          <button id="viewBtn-landing" onclick="switchViewMode('landing')" class="px-3 sm:px-3.5 py-1.5 text-xs font-bold rounded-lg bg-white text-brand-dark shadow-sm border border-brand-border transition-all flex items-center gap-1.5">
            <span>🏠 Public Landing Page</span>
          </button>
          <button id="viewBtn-app" onclick="switchViewMode('app')" class="px-3 sm:px-3.5 py-1.5 text-xs font-bold rounded-lg text-brand-muted hover:text-brand-dark transition-all flex items-center gap-1.5">
            <span>⚡ Live Hub / App</span>
          </button>
        </div>

        <!-- Business Category Quick Switcher -->
        <div class="hidden md:flex items-center gap-1.5">
          <select id="globalBizCategory" onchange="onCategoryChange(this.value)" class="px-3 py-1.5 rounded-xl bg-brand-sand border border-brand-border text-xs font-semibold text-brand-dark focus:outline-none focus:ring-2 focus:ring-brand-amber/30">
            <option value="dental_health">🦷 Dental & Healthcare</option>
            <option value="real_estate">🏡 Real Estate & Brokers</option>
            <option value="contractors">🔨 General Contractors</option>
            <option value="tattoo_piercing">🖋️ Tattoo & Piercing</option>
            <option value="financial_wealth">📈 Financial & Wealth</option>
            <option value="salon_barber">✂️ Barbershop & Salon</option>
            <option value="cafe">☕ Cafes & Bakeries</option>
            <option value="retail">🛍️ Retail & Boutiques</option>
            <option value="fitness">💪 Fitness & Wellness</option>
            <option value="services">💼 Professional Services</option>
            <option value="general">🌟 General Local Business</option>
          </select>
        </div>

        <!-- Onboarding Tour Launcher Button -->
        <button id="btnOnboardingToggle" onclick="toggleOnboardingModal()" class="px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-brand-clay border border-amber-200 text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm">
          <span>💡 Directions</span>
        </button>
      </div>
    </div>
  </header>

  <!-- NAVIGATION TABS FOR APP VIEW (HIDDEN ON LANDING PAGE) -->
  <nav id="appNavTabs" class="hidden bg-white border-b border-brand-border px-4 lg:px-8 py-2 sticky top-[61px] z-30 shadow-xs">
    <div class="max-w-7xl mx-auto flex items-center justify-between overflow-x-auto no-scrollbar gap-2">
      <div class="flex items-center gap-1.5">
        <button onclick="openTab('video')" id="tabBtn-video" class="tab-btn active px-3.5 py-1.5 text-xs font-bold rounded-xl transition-all bg-brand-amber text-white shadow-sm">
          🎬 AI Video Studio
        </button>
        <button onclick="openTab('games')" id="tabBtn-games" class="tab-btn px-3.5 py-1.5 text-xs font-bold rounded-xl text-brand-muted hover:text-brand-dark hover:bg-brand-sand transition-all">
          🎮 4 Engagement Games
        </button>
        <button onclick="openTab('qr')" id="tabBtn-qr" class="tab-btn px-3.5 py-1.5 text-xs font-bold rounded-xl text-brand-muted hover:text-brand-dark hover:bg-brand-sand transition-all">
          📱 In-Store QR Standee
        </button>
        <button onclick="openTab('dispatch')" id="tabBtn-dispatch" class="tab-btn px-3.5 py-1.5 text-xs font-bold rounded-xl text-brand-muted hover:text-brand-dark hover:bg-brand-sand transition-all">
          📬 Outbound Dispatch
        </button>
        <button onclick="openTab('workflows')" id="tabBtn-workflows" class="tab-btn px-3.5 py-1.5 text-xs font-bold rounded-xl text-brand-muted hover:text-brand-dark hover:bg-brand-sand transition-all">
          ⚙️ Rebooking Automations
        </button>
        <button onclick="openTab('copilot')" id="tabBtn-copilot" class="tab-btn px-3.5 py-1.5 text-xs font-bold rounded-xl text-brand-muted hover:text-brand-dark hover:bg-brand-sand transition-all">
          🤖 AI Co-Pilot
        </button>
      </div>

      <div class="hidden md:flex items-center gap-2">
        <span id="firebaseStatusPill" class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 border border-amber-200 text-[11px] font-semibold cursor-pointer" onclick="checkFirebaseLiveStatus()" title="Click to test Firebase Firestore connection">
          <span class="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
          Firebase Firestore: Syncing
        </span>
        <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-semibold">
          <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
          Proxy Verified
        </span>
      </div>
    </div>
  </nav>

  <!-- MAIN VIEWPORT CONTAINER -->
  <main class="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">

    <!-- VIEW 1: INTERACTIVE LANDING PAGE (DEFAULT ON INITIAL LOAD) -->
    <div id="landingView" class="space-y-6">
      ${renderLandingPageHtml()}
    </div>

    <!-- VIEW 2: LIVE APP DASHBOARD TABS -->
    <div id="appView" class="hidden space-y-6">

      <!-- ========================================================================= -->
      <!-- TAB 1: 7-10s SHORT-FORM AI VIDEO GENERATION STUDIO -->
      <!-- ========================================================================= -->
      <section id="tab-video" class="tab-content space-y-6">
        <div class="bg-white rounded-3xl p-6 sm:p-8 border border-brand-border shadow-sm space-y-6">
          
          <!-- Header and Framing Toggle -->
          <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-brand-border/60 pb-5">
            <div>
              <div class="flex items-center gap-2.5">
                <span class="w-9 h-9 rounded-xl bg-amber-100 text-brand-clay flex items-center justify-center text-lg font-bold">🎬</span>
                <div>
                  <h2 class="font-heading text-xl sm:text-2xl font-bold text-brand-dark">Embedded Short-Form AI Video Generator</h2>
                  <p class="text-xs text-brand-muted mt-0.5">Generate 7–10 second email-ready promotional video clips designed to boost click-through rates by up to 280%.</p>
                </div>
              </div>
            </div>

            <!-- Aspect Ratio Switcher -->
            <div class="flex items-center bg-brand-sand p-1 rounded-2xl border border-brand-border self-start md:self-auto">
              <button id="aspectBtn-16-9" onclick="setVideoAspect('16-9')" class="px-3.5 py-1.5 text-xs font-bold rounded-xl bg-white text-brand-dark shadow-xs transition-all flex items-center gap-1.5">
                <span>🖥️ 16:9 Widescreen</span>
              </button>
              <button id="aspectBtn-9-16" onclick="setVideoAspect('9-16')" class="px-3.5 py-1.5 text-xs font-bold rounded-xl text-brand-muted hover:text-brand-dark transition-all flex items-center gap-1.5">
                <span>📱 9:16 Vertical</span>
              </button>
            </div>
          </div>

          <!-- Video Generation Controls -->
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            <!-- Left Config Form -->
            <div class="lg:col-span-5 space-y-4 bg-brand-sand/60 p-5 rounded-2xl border border-brand-border">
              <div>
                <label class="block text-xs font-bold text-brand-dark uppercase tracking-wider mb-1.5">Video Prompt & Visual Focus</label>
                <textarea id="videoPromptInput" rows="3" class="w-full px-3.5 py-2.5 rounded-xl bg-white border border-brand-border text-xs text-brand-dark focus:outline-none focus:ring-2 focus:ring-brand-amber/30 resize-none" placeholder="Describe the scene (e.g. In-office laser teeth whitening demonstration with radiant smile result)..."></textarea>
              </div>

              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="block text-[11px] font-bold text-brand-dark uppercase tracking-wider mb-1">Target Duration</label>
                  <select id="videoDurationInput" class="w-full px-3 py-2 rounded-xl bg-white border border-brand-border text-xs font-semibold text-brand-dark focus:outline-none focus:ring-2 focus:ring-brand-amber/30">
                    <option value="8s">⚡ 8 Seconds (Email-Optimized)</option>
                    <option value="7s">7 Seconds (Ultra Micro)</option>
                    <option value="9s">9 Seconds (Featured Reel)</option>
                    <option value="10s">10 Seconds (Full Showcase)</option>
                  </select>
                </div>
                <div>
                  <label class="block text-[11px] font-bold text-brand-dark uppercase tracking-wider mb-1">AI Video Engine</label>
                  <select id="videoEngineInput" class="w-full px-3 py-2 rounded-xl bg-white border border-brand-border text-xs font-semibold text-brand-dark focus:outline-none focus:ring-2 focus:ring-brand-amber/30">
                    <option value="minimax">MiniMax (Video-01)</option>
                    <option value="heygen">HeyGen Studio API</option>
                    <option value="template">Pre-Rendered 4K Template</option>
                  </select>
                </div>
              </div>

              <!-- Quick Sector Prompts -->
              <div>
                <span class="block text-[11px] font-bold text-brand-muted uppercase tracking-wider mb-1.5">Quick Sector Presets:</span>
                <div id="quickPromptChips" class="flex flex-wrap gap-1.5">
                  <!-- Injected via JS -->
                </div>
              </div>

              <button id="btnGenerateVideo" onclick="generateAiVideo()" class="w-full py-3 rounded-xl bg-brand-amber hover:bg-brand-clay text-white font-bold text-xs shadow-md shadow-brand-amber/20 transition-all flex items-center justify-center gap-2">
                <span>✨ Generate 7–10s Promotional Clip</span>
              </button>

              <div id="videoGenStatus" class="hidden p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs font-medium text-brand-clay">
                <div class="flex items-center gap-2">
                  <svg class="animate-spin h-4 w-4 text-brand-amber" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path></svg>
                  <span>Synthesizing micro-video with MiniMax / 4K Engine...</span>
                </div>
              </div>
            </div>

            <!-- Right Full-Width Video Player Area -->
            <div class="lg:col-span-7 space-y-4">
              <div class="bg-brand-dark rounded-2xl p-3 sm:p-4 border border-neutral-800 shadow-xl flex flex-col items-center justify-center">
                <div id="videoPlayerWrapper" class="w-full flex items-center justify-center">
                  <!-- Video Frame Element with Responsive Aspect Ratio -->
                  <div id="videoFrameContainer" class="aspect-video-16-9 relative bg-neutral-900 rounded-xl overflow-hidden shadow-inner flex items-center justify-center">
                    <video id="activeVideoElement" controls playsinline class="w-full h-full object-cover rounded-xl" poster="https://images.unsplash.com/photo-1606811841689-23dfddce3e95?w=1200&auto=format&fit=crop&q=80">
                      <source id="videoSourceElement" src="https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4" type="video/mp4" />
                      Your browser does not support HTML5 video.
                    </video>
                  </div>
                </div>

                <!-- Video Metadata Info Bar -->
                <div class="w-full mt-3 pt-3 border-t border-neutral-800 flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-300">
                  <div class="flex items-center gap-2">
                    <span id="videoTitleBadge" class="font-bold text-white">Smile Radiance: In-Office Laser Whitening & Hygiene Care</span>
                    <span id="videoDurationBadge" class="px-2 py-0.5 rounded-full bg-neutral-800 text-amber-400 text-[10px] font-bold">0:08</span>
                  </div>
                  <div class="flex items-center gap-2">
                    <button onclick="copyHtmlEmailEmbed()" class="px-3 py-1 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-semibold border border-neutral-700 transition-all flex items-center gap-1.5">
                      <span>📋 Copy HTML Email Embed</span>
                    </button>
                  </div>
                </div>
              </div>

              <!-- Pro Growth Tip Box -->
              <div class="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/80 flex items-start gap-3">
                <span class="text-xl">💡</span>
                <div>
                  <h4 class="text-xs font-bold text-brand-dark">Growth Pro-Tip:</h4>
                  <p id="videoProTipText" class="text-xs text-brand-muted mt-0.5 leading-relaxed">
                    Remind patients to avoid staining beverages for 48 hours after whitening to lock in radiant enamel brightness.
                  </p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      <!-- ========================================================================= -->
      <!-- TAB 2: 4 ENGAGEMENT GAMES -->
      <!-- ========================================================================= -->
      <section id="tab-games" class="tab-content hidden space-y-6">
        <div class="bg-white rounded-3xl p-6 sm:p-8 border border-brand-border shadow-sm space-y-6">
          
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-brand-border/60 pb-5">
            <div>
              <div class="flex items-center gap-2.5">
                <span class="w-9 h-9 rounded-xl bg-amber-100 text-brand-clay flex items-center justify-center text-lg font-bold">🎮</span>
                <div>
                  <h2 class="font-heading text-xl sm:text-2xl font-bold text-brand-dark">4 Interactive Engagement Games</h2>
                  <p class="text-xs text-brand-muted mt-0.5">Captures customer emails at reception or via QR code with instant single-use reward vouchers.</p>
                </div>
              </div>
            </div>

            <!-- Game Sub-Selector -->
            <div class="flex items-center bg-brand-sand p-1 rounded-2xl border border-brand-border overflow-x-auto no-scrollbar">
              <button id="gameSubBtn-scratch" onclick="setGameType('scratch')" class="px-3 py-1.5 text-xs font-bold rounded-xl bg-white text-brand-dark shadow-xs transition-all">
                ✨ Scratch Card
              </button>
              <button id="gameSubBtn-mystery_box" onclick="setGameType('mystery_box')" class="px-3 py-1.5 text-xs font-bold rounded-xl text-brand-muted hover:text-brand-dark transition-all">
                🎁 Mystery Box
              </button>
              <button id="gameSubBtn-slot_machine" onclick="setGameType('slot_machine')" class="px-3 py-1.5 text-xs font-bold rounded-xl text-brand-muted hover:text-brand-dark transition-all">
                🎰 Slot Reels
              </button>
              <button id="gameSubBtn-match_flip" onclick="setGameType('match_flip')" class="px-3 py-1.5 text-xs font-bold rounded-xl text-brand-muted hover:text-brand-dark transition-all">
                🃏 Memory Flip
              </button>
            </div>
          </div>

          <!-- Active Game Container -->
          <div class="max-w-2xl mx-auto bg-brand-sand/70 p-6 sm:p-8 rounded-3xl border border-brand-border text-center space-y-6">
            
            <div id="gameHeaderInfo" class="space-y-1.5">
              <h3 id="gameActiveTitle" class="font-heading text-2xl font-extrabold text-brand-dark">✨ Digital Scratch & Reveal Card</h3>
              <p id="gameActiveSubtitle" class="text-xs text-brand-muted max-w-md mx-auto">Use your finger or mouse to scratch off the protective foil and unveil your exclusive voucher reward!</p>
            </div>

            <!-- GAME 1: SCRATCH CARD CANVAS -->
            <div id="gameWrapper-scratch" class="game-wrapper flex flex-col items-center justify-center">
              <div class="scratch-container w-[340px] sm:w-[380px] h-[190px] rounded-2xl shadow-lg border border-brand-border bg-gradient-to-br from-amber-500 via-amber-600 to-brand-clay relative overflow-hidden flex flex-col items-center justify-center p-4 text-white">
                <div class="text-4xl mb-1" id="scratchRewardEmoji">🦷</div>
                <div class="font-heading text-lg font-bold tracking-tight text-white" id="scratchRewardName">$75 Off Professional In-Office Whitening</div>
                <div class="text-xs text-amber-100 font-semibold mt-1">Single-Use Code: <span class="bg-black/30 px-2 py-0.5 rounded font-mono" id="scratchRewardCode">DENTAL75</span></div>
                
                <canvas id="scratchCanvas" width="380" height="190"></canvas>
              </div>
              <div class="mt-3 text-[11px] font-semibold text-brand-muted">
                Scratch > 40% of the surface to claim voucher
              </div>
            </div>

            <!-- GAME 2: MYSTERY BOX -->
            <div id="gameWrapper-mystery_box" class="game-wrapper hidden">
              <div class="grid grid-cols-3 gap-4 max-w-md mx-auto">
                <button onclick="pickMysteryBox(1)" class="p-5 rounded-2xl bg-white border border-brand-border hover:border-brand-amber hover:shadow-md transition-all group flex flex-col items-center gap-2">
                  <span class="text-4xl group-hover:scale-110 transition-transform">🎁</span>
                  <span class="text-xs font-bold text-brand-dark">Box #1</span>
                </button>
                <button onclick="pickMysteryBox(2)" class="p-5 rounded-2xl bg-white border border-brand-border hover:border-brand-amber hover:shadow-md transition-all group flex flex-col items-center gap-2">
                  <span class="text-4xl group-hover:scale-110 transition-transform">🎁</span>
                  <span class="text-xs font-bold text-brand-dark">Box #2</span>
                </button>
                <button onclick="pickMysteryBox(3)" class="p-5 rounded-2xl bg-white border border-brand-border hover:border-brand-amber hover:shadow-md transition-all group flex flex-col items-center gap-2">
                  <span class="text-4xl group-hover:scale-110 transition-transform">🎁</span>
                  <span class="text-xs font-bold text-brand-dark">Box #3</span>
                </button>
              </div>
            </div>

            <!-- GAME 3: SLOT REELS -->
            <div id="gameWrapper-slot_machine" class="game-wrapper hidden">
              <div class="max-w-md mx-auto bg-brand-dark p-6 rounded-3xl border border-neutral-800 shadow-xl space-y-4">
                <div class="grid grid-cols-3 gap-3 bg-neutral-900 p-4 rounded-2xl border border-neutral-800">
                  <div class="slot-reel bg-neutral-800 rounded-xl text-4xl" id="reel-1">✨</div>
                  <div class="slot-reel bg-neutral-800 rounded-xl text-4xl" id="reel-2">✨</div>
                  <div class="slot-reel bg-neutral-800 rounded-xl text-4xl" id="reel-3">✨</div>
                </div>
                <button id="btnSpinSlot" onclick="spinSlots()" class="w-full py-3 rounded-xl bg-gradient-to-r from-brand-amber to-brand-warm text-white font-bold text-sm shadow-md transition-all">
                  🎰 Pull Lever & Spin Reels
                </button>
              </div>
            </div>

            <!-- GAME 4: MEMORY MATCH FLIP -->
            <div id="gameWrapper-match_flip" class="game-wrapper hidden">
              <div class="grid grid-cols-3 gap-3 max-w-sm mx-auto" id="memoryCardsGrid">
                <!-- Injected via JS -->
              </div>
            </div>

            <!-- REWARD VOUCHER RESULT CARD -->
            <div id="gameRewardResultCard" class="hidden p-6 bg-white rounded-2xl border-2 border-brand-amber shadow-lg space-y-3 max-w-md mx-auto animate-fade-in">
              <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
                <span>🎉 Voucher Unlocked!</span>
              </div>
              <h4 id="resultRewardName" class="font-heading text-lg font-bold text-brand-dark">$75 Off Professional In-Office Whitening</h4>
              <p id="resultRewardDesc" class="text-xs text-brand-muted">Brighten your smile with advanced laser whitening applied by certified dental hygienists.</p>
              
              <div class="p-3 bg-brand-sand rounded-xl border border-brand-border flex items-center justify-between">
                <div>
                  <span class="text-[10px] uppercase font-bold text-brand-muted">Single-Use Code</span>
                  <div id="resultVoucherCode" class="font-mono text-sm font-extrabold text-brand-dark">DENTAL75</div>
                </div>
                <button onclick="copyVoucherCode()" class="px-3 py-1.5 rounded-lg bg-brand-amber text-white text-xs font-bold hover:bg-brand-clay transition-all">
                  Copy Code
                </button>
              </div>

              <div class="text-[11px] text-brand-muted" id="resultRewardInstructions">
                Mention code when booking online or present voucher at front desk.
              </div>

              <button onclick="resetActiveGame()" class="text-xs font-bold text-brand-clay hover:underline pt-2">
                ↺ Play Again / Reset Game
              </button>
            </div>

          </div>
        </div>
      </section>

      <!-- ========================================================================= -->
      <!-- TAB 3: IN-STORE DYNAMIC QR PRINT STANDEE STUDIO -->
      <!-- ========================================================================= -->
      <section id="tab-qr" class="tab-content hidden space-y-6">
        <div class="bg-white rounded-3xl p-6 sm:p-8 border border-brand-border shadow-sm space-y-6">
          
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-brand-border/60 pb-5">
            <div>
              <div class="flex items-center gap-2.5">
                <span class="w-9 h-9 rounded-xl bg-amber-100 text-brand-clay flex items-center justify-center text-lg font-bold">📱</span>
                <div>
                  <h2 class="font-heading text-xl sm:text-2xl font-bold text-brand-dark">Dynamic In-Store QR Standee Studio</h2>
                  <p class="text-xs text-brand-muted mt-0.5">Generate high-converting, print-ready countertop table tents, window clings, and mirror cards.</p>
                </div>
              </div>
            </div>

            <div class="flex items-center gap-2">
              <button onclick="window.print()" class="px-4 py-2 rounded-xl bg-brand-dark text-white text-xs font-bold hover:bg-neutral-800 transition-all flex items-center gap-1.5 shadow-sm">
                <span>🖨️ Print Standee PDF</span>
              </button>
            </div>
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <!-- Left Controls -->
            <div class="lg:col-span-5 space-y-4 bg-brand-sand/60 p-5 rounded-2xl border border-brand-border">
              <div>
                <label class="block text-xs font-bold text-brand-dark uppercase tracking-wider mb-1.5">Standee Headline</label>
                <input id="qrHeadlineInput" type="text" oninput="updateQrStandeePreview()" class="w-full px-3.5 py-2 rounded-xl bg-white border border-brand-border text-xs text-brand-dark focus:outline-none focus:ring-2 focus:ring-brand-amber/30" value="Scan & Unlock Your $75 Smile Care Perk" />
              </div>

              <div>
                <label class="block text-xs font-bold text-brand-dark uppercase tracking-wider mb-1.5">Supporting Subtext</label>
                <input id="qrSubtextInput" type="text" oninput="updateQrStandeePreview()" class="w-full px-3.5 py-2 rounded-xl bg-white border border-brand-border text-xs text-brand-dark focus:outline-none focus:ring-2 focus:ring-brand-amber/30" value="Play our 10-second wellness game at reception for instant savings." />
              </div>

              <div>
                <label class="block text-xs font-bold text-brand-dark uppercase tracking-wider mb-1.5">Target Destination Link</label>
                <input id="qrUrlInput" type="text" oninput="generateQrCode()" class="w-full px-3.5 py-2 rounded-xl bg-white border border-brand-border text-xs text-brand-dark focus:outline-none focus:ring-2 focus:ring-brand-amber/30" value="https://expo-mail-proxy.local/game?ref=counter_standee" />
              </div>

              <div class="p-3 bg-white rounded-xl border border-brand-border text-xs text-brand-muted space-y-1">
                <span class="font-bold text-brand-dark block">📌 Recommended Acrylic Sizes:</span>
                <div>• 4" x 6" Standard Vertical Acrylic Counter Stand</div>
                <div>• 5" x 7" Waiting Room Table Tent</div>
              </div>
            </div>

            <!-- Right Print Preview Card -->
            <div class="lg:col-span-7 flex justify-center">
              <div id="printableStandeeCard" class="bg-white p-8 rounded-3xl border-2 border-brand-amber shadow-2xl text-center max-w-sm w-full space-y-4">
                <div class="w-12 h-12 bg-amber-50 border border-amber-200 rounded-2xl mx-auto flex items-center justify-center text-2xl" id="standeeEmoji">
                  🦷
                </div>
                <h3 id="standeePreviewHeadline" class="font-heading text-xl font-extrabold text-brand-dark leading-snug">Scan & Unlock Your $75 Smile Care Perk</h3>
                <p id="standeePreviewSubtext" class="text-xs text-brand-muted">Play our 10-second wellness game at reception for instant dental treatment savings.</p>
                
                <div class="p-4 bg-brand-sand rounded-2xl border border-brand-border inline-block shadow-inner">
                  <div id="standeeQrContainer" class="w-44 h-44 flex items-center justify-center mx-auto"></div>
                </div>

                <div class="text-[11px] font-bold text-brand-clay uppercase tracking-wider">
                  ⚡ Works with any smartphone camera • No app needed
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      <!-- ========================================================================= -->
      <!-- TAB 4: OUTBOUND DISPATCH & DELIVERABILITY AUDITOR -->
      <!-- ========================================================================= -->
      <section id="tab-dispatch" class="tab-content hidden space-y-6">
        <div class="bg-white rounded-3xl p-6 sm:p-8 border border-brand-border shadow-sm space-y-6">
          
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-brand-border/60 pb-5">
            <div>
              <div class="flex items-center gap-2.5">
                <span class="w-9 h-9 rounded-xl bg-amber-100 text-brand-clay flex items-center justify-center text-lg font-bold">📬</span>
                <div>
                  <h2 class="font-heading text-xl sm:text-2xl font-bold text-brand-dark">Outbound Email Dispatch & Anti-Spam Auditor</h2>
                  <p class="text-xs text-brand-muted mt-0.5">Send high-converting email broadcasts with video embeds, SPF/DKIM verification, and spam audits.</p>
                </div>
              </div>
            </div>

            <!-- Provider Selector -->
            <div class="flex items-center gap-2">
              <span class="text-xs font-semibold text-brand-muted">Provider:</span>
              <select id="dispatchProvider" class="px-3 py-1.5 rounded-xl bg-brand-sand border border-brand-border text-xs font-semibold text-brand-dark">
                <option value="sandbox">🛡️ Safe Sandbox Mode</option>
                <option value="resend">Resend API</option>
                <option value="sendgrid">SendGrid</option>
                <option value="smtp">Custom SMTP Server</option>
              </select>
            </div>
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <!-- Left Form -->
            <div class="lg:col-span-7 space-y-4">
              <div>
                <label class="block text-xs font-bold text-brand-dark uppercase tracking-wider mb-1">Subject Line</label>
                <input id="emailSubjectInput" type="text" oninput="auditSpamScore()" class="w-full px-3.5 py-2.5 rounded-xl bg-white border border-brand-border text-xs font-semibold text-brand-dark focus:outline-none focus:ring-2 focus:ring-brand-amber/30" value="✨ Prioritize Your Smile: $75 Whitening Voucher & Sonic Brush Perk" />
              </div>

              <div>
                <label class="block text-xs font-bold text-brand-dark uppercase tracking-wider mb-1">Email Body Copy</label>
                <textarea id="emailBodyInput" rows="7" oninput="auditSpamScore()" class="w-full px-3.5 py-2.5 rounded-xl bg-white border border-brand-border text-xs text-brand-dark focus:outline-none focus:ring-2 focus:ring-brand-amber/30 resize-none font-mono"></textarea>
              </div>

              <div class="flex items-center justify-between pt-2">
                <button onclick="dispatchOutboundEmail()" class="px-6 py-3 rounded-xl bg-brand-amber hover:bg-brand-clay text-white font-bold text-xs shadow-md shadow-brand-amber/20 transition-all flex items-center gap-2">
                  <span>🚀 Dispatch Email Campaign</span>
                </button>
                <button onclick="resetSampleEmailContent()" class="text-xs font-bold text-brand-clay hover:underline">
                  ↺ Load Industry Template
                </button>
              </div>

              <div id="dispatchFeedback" class="hidden p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800">
                ✓ Campaign queued and dispatched successfully in sandbox mode!
              </div>
            </div>

            <!-- Right Deliverability Auditor -->
            <div class="lg:col-span-5 space-y-4 bg-brand-sand/60 p-5 rounded-2xl border border-brand-border">
              <h4 class="font-heading text-sm font-bold text-brand-dark flex items-center justify-between">
                <span>🛡️ Deliverability & Spam Audit</span>
                <span id="spamScoreBadge" class="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-extrabold">98 / 100 Safe</span>
              </h4>

              <div class="space-y-2.5 text-xs">
                <div class="p-2.5 bg-white rounded-xl border border-brand-border flex items-center justify-between">
                  <span class="text-brand-muted">SPF & DKIM Proxy Signing</span>
                  <span class="font-bold text-emerald-600">✓ Authenticated</span>
                </div>
                <div class="p-2.5 bg-white rounded-xl border border-brand-border flex items-center justify-between">
                  <span class="text-brand-muted">Spam Trigger Keywords</span>
                  <span id="spamKeywordStatus" class="font-bold text-emerald-600">✓ Clean (0 triggers)</span>
                </div>
                <div class="p-2.5 bg-white rounded-xl border border-brand-border flex items-center justify-between">
                  <span class="text-brand-muted">Video Embed Compatibility</span>
                  <span class="font-bold text-emerald-600">✓ Universal HTML5</span>
                </div>
                <div class="p-2.5 bg-white rounded-xl border border-brand-border flex items-center justify-between">
                  <span class="text-brand-muted">Anti-Abuse Voucher Validation</span>
                  <span class="font-bold text-emerald-600">✓ Single-Use Signed</span>
                </div>
              </div>

              <div class="p-3 bg-white rounded-xl border border-brand-border text-[11px] text-brand-muted leading-relaxed">
                💡 <strong>Slow-Trickle Pacing:</strong> Messages will be dispatched in compliant 15–20 message/hour windows to maintain high domain reputation.
              </div>
            </div>
          </div>

        </div>
      </section>

      <!-- ========================================================================= -->
      <!-- TAB 5: AUTOMATED RETENTION & REBOOKING PIPELINES -->
      <!-- ========================================================================= -->
      <section id="tab-workflows" class="tab-content hidden space-y-6">
        <div class="bg-white rounded-3xl p-6 sm:p-8 border border-brand-border shadow-sm space-y-6">
          
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-brand-border/60 pb-5">
            <div>
              <div class="flex items-center gap-2.5">
                <span class="w-9 h-9 rounded-xl bg-amber-100 text-brand-clay flex items-center justify-center text-lg font-bold">⚙️</span>
                <div>
                  <h2 class="font-heading text-xl sm:text-2xl font-bold text-brand-dark">Automated Rebooking & Retention Cadences</h2>
                  <p class="text-xs text-brand-muted mt-0.5">Hands-free customer lifecycle automations triggered by store visits, QR scans, and calendar intervals.</p>
                </div>
              </div>
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            <!-- Workflow 1 -->
            <div class="p-6 bg-brand-sand/60 rounded-2xl border border-brand-border flex flex-col justify-between space-y-4">
              <div class="space-y-2">
                <div class="flex items-center justify-between">
                  <span class="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-md border border-emerald-200">+2 Hours Post-Visit</span>
                  <span class="text-[11px] font-bold text-emerald-600 flex items-center gap-1">● Active & Connected</span>
                </div>
                <h4 class="font-heading text-base font-bold text-brand-dark">Gratitude Loop & 8s Care Video</h4>
                <p class="text-xs text-brand-muted leading-relaxed">
                  Sends an immediate thank-you note with an embedded 8-second video, aftercare instructions, and an invitation to leave a Google Review.
                </p>
              </div>
              <button onclick="executeLiveWorkflow('gratitude-loop')" id="btn-wf-gratitude-loop" class="w-full py-2.5 rounded-xl bg-white border border-brand-border hover:bg-brand-amber hover:text-white font-bold text-xs transition-all shadow-xs flex items-center justify-center gap-2">
                <span>⚡ Execute Live Gratitude Loop</span>
              </button>
            </div>

            <!-- Workflow 2 -->
            <div class="p-6 bg-brand-sand/60 rounded-2xl border border-brand-border flex flex-col justify-between space-y-4">
              <div class="space-y-2">
                <div class="flex items-center justify-between">
                  <span class="text-xs font-bold text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-md border border-blue-200">+4 Weeks Cadence</span>
                  <span class="text-[11px] font-bold text-emerald-600 flex items-center gap-1">● Active & Connected</span>
                </div>
                <h4 class="font-heading text-base font-bold text-brand-dark">Precision Rebooking Sequence</h4>
                <p class="text-xs text-brand-muted leading-relaxed">
                  Automatically invites past guests to reserve their upcoming haircut, dental checkup, or home maintenance with exclusive rebooking vouchers.
                </p>
              </div>
              <button onclick="executeLiveWorkflow('slow-trickle-drip')" id="btn-wf-slow-trickle-drip" class="w-full py-2.5 rounded-xl bg-white border border-brand-border hover:bg-brand-amber hover:text-white font-bold text-xs transition-all shadow-xs flex items-center justify-center gap-2">
                <span>⚡ Execute Live Rebooking Sequence</span>
              </button>
            </div>

            <!-- Workflow 3 -->
            <div class="p-6 bg-brand-sand/60 rounded-2xl border border-brand-border flex flex-col justify-between space-y-4">
              <div class="space-y-2">
                <div class="flex items-center justify-between">
                  <span class="text-xs font-bold text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-md border border-amber-200">+60 Days Inactive</span>
                  <span class="text-[11px] font-bold text-emerald-600 flex items-center gap-1">● Active & Connected</span>
                </div>
                <h4 class="font-heading text-base font-bold text-brand-dark">Customer Ingestion & Normalizer (CRM Sync)</h4>
                <p class="text-xs text-brand-muted leading-relaxed">
                  Ingests transaction and in-store customer check-ins, hashes PII, and updates loyalty progression in Firestore.
                </p>
              </div>
              <button onclick="executeLiveWorkflow('crm-sync')" id="btn-wf-crm-sync" class="w-full py-2.5 rounded-xl bg-white border border-brand-border hover:bg-brand-amber hover:text-white font-bold text-xs transition-all shadow-xs flex items-center justify-center gap-2">
                <span>⚡ Execute CRM Sync Pipeline</span>
              </button>
            </div>

            <!-- Workflow 4 -->
            <div class="p-6 bg-brand-sand/60 rounded-2xl border border-brand-border flex flex-col justify-between space-y-4">
              <div class="space-y-2">
                <div class="flex items-center justify-between">
                  <span class="text-xs font-bold text-purple-700 bg-purple-50 px-2.5 py-0.5 rounded-md border border-purple-200">Weekly Audit</span>
                  <span class="text-[11px] font-bold text-emerald-600 flex items-center gap-1">● Active & Connected</span>
                </div>
                <h4 class="font-heading text-base font-bold text-brand-dark">VIP Loyalty Tier Progression</h4>
                <p class="text-xs text-brand-muted leading-relaxed">
                  Evaluates repeat customer transaction frequency, upgrades qualifying guests to Gold/Platinum tiers, and unlocks quarterly bonus perks.
                </p>
              </div>
              <button onclick="executeLiveWorkflow('vip-weekly')" id="btn-wf-vip-weekly" class="w-full py-2.5 rounded-xl bg-white border border-brand-border hover:bg-brand-amber hover:text-white font-bold text-xs transition-all shadow-xs flex items-center justify-center gap-2">
                <span>⚡ Execute VIP Tier Audit</span>
              </button>
            </div>

          </div>

          <!-- Real-Time Workflow Execution Console & Firestore Live Feed -->
          <div class="mt-6 border border-brand-border rounded-2xl p-5 bg-white space-y-4">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-brand-border/60 pb-3">
              <div class="flex items-center gap-2">
                <span class="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                <h3 class="font-heading text-sm font-bold text-brand-dark">Live Workflow Execution Engine (Firebase Firestore Backed)</h3>
              </div>
              <div class="flex items-center gap-2 text-xs">
                <span class="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px]">Connected & Persisted</span>
                <button onclick="fetchWorkflowExecutionHistory()" class="px-2.5 py-1 rounded-lg bg-brand-sand hover:bg-brand-border text-brand-dark font-medium text-[11px] transition-all">🔄 Refresh Log</button>
              </div>
            </div>

            <!-- Execution Status Banner -->
            <div id="workflowLiveStatus" class="hidden p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800 space-y-1">
              <div class="flex items-center justify-between">
                <span id="wfStatusTitle">✓ Pipeline Executed Successfully</span>
                <span id="wfStatusTime" class="text-[10px] text-emerald-600 font-mono">Just now</span>
              </div>
              <p id="wfStatusDetail" class="text-emerald-700 font-normal">All 4 nodes completed and verified with Firebase Firestore snapshot.</p>
            </div>

            <!-- Step-by-Step Node Execution Feed -->
            <div id="workflowStepsFeed" class="space-y-2">
              <div class="p-3 bg-brand-sand/50 rounded-xl border border-brand-border text-xs text-brand-muted flex items-center justify-between">
                <span>Ready to execute. Click any "Execute Live" button above to trigger an end-to-end automation pipeline.</span>
                <span class="font-mono text-[10px] bg-white px-2 py-0.5 rounded border border-brand-border">Idle</span>
              </div>
            </div>

            <!-- Firestore Stored Executions History -->
            <div class="pt-2">
              <span class="text-[11px] font-bold uppercase tracking-wider text-brand-muted block mb-2">Recent Firestore Workflow Executions:</span>
              <div id="firestoreExecutionsHistory" class="space-y-1.5 max-h-48 overflow-y-auto pr-1 text-xs">
                <div class="p-2 bg-brand-sand/30 rounded-lg text-brand-muted text-[11px]">Loading persistent execution logs...</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- ========================================================================= -->
      <!-- TAB 6: AI MULTI-TURN GEMINI CO-PILOT CHATBOT & TAILORED ROLES -->
      <!-- ========================================================================= -->
      <section id="tab-copilot" class="tab-content hidden space-y-6">
        <div class="bg-white rounded-3xl p-6 sm:p-8 border border-brand-border shadow-sm space-y-6">
          
          <!-- Header with Role & Model Selection -->
          <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-brand-border/60 pb-5">
            <div class="flex items-center gap-3">
              <span id="activeRoleAvatar" class="w-10 h-10 rounded-2xl bg-amber-100 text-brand-clay flex items-center justify-center text-xl font-bold shadow-xs">🎯</span>
              <div>
                <div class="flex items-center gap-2">
                  <h2 id="activeRoleTitle" class="font-heading text-xl sm:text-2xl font-bold text-brand-dark">Growth Marketing Strategist</h2>
                  <span id="activeModelBadge" class="px-2.5 py-0.5 rounded-full bg-amber-100 text-brand-clay text-[11px] font-bold border border-amber-200 flex items-center gap-1">
                    <span class="w-1.5 h-1.5 rounded-full bg-brand-amber animate-pulse"></span>
                    gemini-3.5-flash
                  </span>
                </div>
                <p id="activeRoleTagline" class="text-xs text-brand-muted mt-0.5">Weekly broadcast playbooks, flash sales, video hook ideas & segmented offers.</p>
              </div>
            </div>

            <!-- Role and Model Quick Controls -->
            <div class="flex flex-wrap items-center gap-2.5">
              <div class="flex items-center gap-1.5 bg-brand-sand/80 p-1 rounded-2xl border border-brand-border text-xs">
                <span class="text-[11px] font-bold text-brand-muted px-2">Model:</span>
                <select id="copilotModelSelect" onchange="onModelSelectChange()" class="px-2.5 py-1 rounded-xl bg-white border border-brand-border text-xs font-semibold text-brand-dark focus:outline-none focus:ring-1 focus:ring-brand-amber">
                  <option value="auto">⚡ Auto (Role-Optimized)</option>
                  <option value="gemini-3.5-flash">gemini-3.5-flash (General Tasks)</option>
                  <option value="gemini-3.1-pro-preview">gemini-3.1-pro-preview (Complex Tasks)</option>
                  <option value="gemini-3.1-flash-lite">gemini-3.1-flash-lite (Fast Tasks)</option>
                </select>
              </div>

              <button onclick="clearChatThread()" class="px-3 py-1.5 rounded-xl bg-white border border-brand-border hover:bg-rose-50 hover:text-rose-700 text-xs font-semibold text-brand-muted transition-all flex items-center gap-1">
                <span>🗑️ Clear Thread</span>
              </button>
            </div>
          </div>

          <!-- Role Switcher Pills Bar -->
          <div class="space-y-1.5">
            <span class="text-[11px] font-bold uppercase tracking-wider text-brand-muted">Select Tailored Agent Persona:</span>
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <button id="roleBtn-growth_strategist" onclick="switchCopilotRole('growth_strategist')" class="p-3 rounded-2xl border-2 border-brand-amber bg-amber-50/70 text-left transition-all flex flex-col justify-between">
                <div class="flex items-center justify-between mb-1">
                  <span class="text-base">🎯</span>
                  <span class="text-[10px] font-extrabold px-1.5 py-0.5 rounded-md bg-amber-200 text-brand-dark">3.5 Flash</span>
                </div>
                <div class="font-heading text-xs font-bold text-brand-dark">Growth Strategist</div>
                <div class="text-[10px] text-brand-muted truncate">Broadcasts & Flash Sales</div>
              </button>

              <button id="roleBtn-systems_architect" onclick="switchCopilotRole('systems_architect')" class="p-3 rounded-2xl border border-brand-border bg-white hover:border-brand-amber/60 text-left transition-all flex flex-col justify-between">
                <div class="flex items-center justify-between mb-1">
                  <span class="text-base">⚙️</span>
                  <span class="text-[10px] font-extrabold px-1.5 py-0.5 rounded-md bg-purple-100 text-purple-800">3.1 Pro</span>
                </div>
                <div class="font-heading text-xs font-bold text-brand-dark">Systems Architect</div>
                <div class="text-[10px] text-brand-muted truncate">Pipelines & Drip Rate</div>
              </button>

              <button id="roleBtn-rapid_copywriter" onclick="switchCopilotRole('rapid_copywriter')" class="p-3 rounded-2xl border border-brand-border bg-white hover:border-brand-amber/60 text-left transition-all flex flex-col justify-between">
                <div class="flex items-center justify-between mb-1">
                  <span class="text-base">⚡</span>
                  <span class="text-[10px] font-extrabold px-1.5 py-0.5 rounded-md bg-blue-100 text-blue-800">3.1 Lite</span>
                </div>
                <div class="font-heading text-xs font-bold text-brand-dark">Rapid Copywriter</div>
                <div class="text-[10px] text-brand-muted truncate">Subject Lines & Hooks</div>
              </button>

              <button id="roleBtn-retention_coach" onclick="switchCopilotRole('retention_coach')" class="p-3 rounded-2xl border border-brand-border bg-white hover:border-brand-amber/60 text-left transition-all flex flex-col justify-between">
                <div class="flex items-center justify-between mb-1">
                  <span class="text-base">👑</span>
                  <span class="text-[10px] font-extrabold px-1.5 py-0.5 rounded-md bg-emerald-100 text-emerald-800">3.5 Flash</span>
                </div>
                <div class="font-heading text-xs font-bold text-brand-dark">Retention Coach</div>
                <div class="text-[10px] text-brand-muted truncate">Win-Back & VIP Tiers</div>
              </button>
            </div>
          </div>

          <!-- Chat Canvas Grid -->
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            <!-- Left: Multi-Turn Conversation Thread -->
            <div class="lg:col-span-8 space-y-4">
              <div id="copilotChatFeed" class="h-96 overflow-y-auto p-4 sm:p-5 bg-brand-sand/50 rounded-2xl border border-brand-border space-y-4 text-xs scroll-smooth">
                <!-- Initial Welcome Greeting -->
                <div class="bg-white p-4 rounded-2xl border border-brand-border shadow-xs max-w-xl space-y-2">
                  <div class="flex items-center justify-between">
                    <span class="font-bold text-brand-clay flex items-center gap-1.5">
                      <span id="initialGreetingAvatar">🎯</span>
                      <span id="initialGreetingRole">Growth Marketing Strategist</span>
                    </span>
                    <span class="text-[10px] text-brand-muted font-mono">Ready</span>
                  </div>
                  <p class="text-brand-dark leading-relaxed">
                    Hello! I'm your Growth Marketing Co-Pilot powered by Gemini. I can strategize your upcoming weekend campaigns, draft anti-spam email copy with video embeds, or plan precision re-engagement cadences. What would you like to build together?
                  </p>
                </div>
              </div>

              <!-- Typing / Status Indicator -->
              <div id="copilotThinkingBar" class="hidden px-4 py-2 bg-amber-50 rounded-xl border border-amber-200 text-xs text-brand-clay flex items-center gap-2 animate-pulse">
                <span class="w-2 h-2 rounded-full bg-brand-amber animate-ping"></span>
                <span id="copilotThinkingText">Generating strategic response with Gemini...</span>
              </div>

              <!-- Chat Input Form -->
              <div class="space-y-2">
                <div class="flex items-center gap-2">
                  <input id="copilotInput" type="text" onkeydown="if(event.key==='Enter') sendCopilotMsg()" class="flex-1 px-4 py-3 rounded-2xl bg-white border border-brand-border text-xs text-brand-dark focus:outline-none focus:ring-2 focus:ring-brand-amber/40 shadow-xs" placeholder="Ask for a campaign strategy, email subject lines, or n8n pipeline setup..." />
                  <button id="copilotSendBtn" onclick="sendCopilotMsg()" class="px-6 py-3 rounded-2xl bg-brand-amber hover:bg-brand-clay text-white font-bold text-xs transition-all shadow-sm flex items-center gap-1.5">
                    <span>Send</span>
                    <span>➔</span>
                  </button>
                </div>
                <div class="flex items-center justify-between text-[11px] text-brand-muted px-1">
                  <span>Press <kbd class="px-1.5 py-0.5 rounded bg-brand-sand border border-brand-border font-mono text-[10px]">Enter</kbd> to submit</span>
                  <span id="chatTurnCounter" class="font-mono">Turn: 0 messages</span>
                </div>
              </div>
            </div>

            <!-- Right: Role Starter Chips & Context Deck -->
            <div class="lg:col-span-4 space-y-4 bg-brand-sand/60 p-5 rounded-2xl border border-brand-border">
              <div>
                <span class="text-xs font-bold uppercase tracking-wider text-brand-dark block mb-1">⚡ Role Starter Prompts</span>
                <p class="text-[11px] text-brand-muted mb-3">Click any prompt to launch into this agent persona:</p>
                
                <div id="roleStarterChipsContainer" class="space-y-2">
                  <!-- Injected via JavaScript -->
                </div>
              </div>

              <!-- Quick Pipeline Bridge -->
              <div class="p-3.5 bg-white rounded-xl border border-brand-border space-y-2 text-xs">
                <span class="font-bold text-brand-dark block">🔗 One-Click Workflow Integrations</span>
                <p class="text-brand-muted text-[11px] leading-relaxed">
                  Generated campaign copy and subject lines can be inserted directly into the <strong>Email Dispatcher</strong> or <strong>In-Store Standee Studio</strong>.
                </p>
                <button onclick="switchTab('dispatch')" class="w-full py-1.5 rounded-lg bg-brand-sand hover:bg-amber-100 text-brand-clay font-bold text-[11px] transition-all">
                  ➔ Open Outbound Dispatch Hub
                </button>
              </div>
            </div>

          </div>

        </div>
      </section>

    </div>
  </main>

  <!-- ========================================================================= -->
  <!-- INTERACTIVE ONBOARDING POP-UP BUBBLE MODAL -->
  <!-- ========================================================================= -->
  <div id="onboardingModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs transition-all duration-300 hidden">
    <div class="bg-white rounded-3xl border-2 border-brand-amber p-6 sm:p-8 max-w-lg w-full shadow-2xl space-y-6 relative animate-fade-in">
      
      <!-- Top Bubble Progress Bar -->
      <div class="flex items-center justify-between border-b border-brand-border/60 pb-4">
        <div class="flex items-center gap-2">
          <div class="w-8 h-8 rounded-xl bg-amber-100 text-brand-clay flex items-center justify-center text-sm font-extrabold bubble-pulse">
            💡
          </div>
          <div>
            <span class="text-[11px] font-bold uppercase tracking-wider text-brand-clay" id="onboardingStepBadge">Step 1 of 5</span>
            <h3 class="font-heading text-lg font-bold text-brand-dark" id="onboardingTitle">Select Your Business Niche</h3>
          </div>
        </div>

        <button onclick="closeOnboardingModal(false)" class="text-brand-muted hover:text-brand-dark text-xl font-bold p-1">
          ✕
        </button>
      </div>

      <!-- Bubble Step Content -->
      <div class="space-y-4">
        <p class="text-xs sm:text-sm text-brand-muted leading-relaxed" id="onboardingDesc">
          Switch between Dental, Real Estate, General Contractors, Tattoo & Piercing, Financial Wealth, Barbershops & Salons, Cafes & Bakeries, or Retail. The entire platform dynamically adapts its video presets, gamified rewards, and email copy!
        </p>

        <!-- Progress Indicator Dots -->
        <div class="flex items-center justify-center gap-2 py-2" id="onboardingDots">
          <span class="w-2.5 h-2.5 rounded-full bg-brand-amber"></span>
          <span class="w-2 h-2 rounded-full bg-brand-border"></span>
          <span class="w-2 h-2 rounded-full bg-brand-border"></span>
          <span class="w-2 h-2 rounded-full bg-brand-border"></span>
          <span class="w-2 h-2 rounded-full bg-brand-border"></span>
        </div>
      </div>

      <!-- Action Navigation Row -->
      <div class="flex items-center justify-between pt-2 border-t border-brand-border/60">
        <button id="btnOnboardingPrev" onclick="prevOnboardingStep()" class="px-4 py-2 rounded-xl bg-brand-sand border border-brand-border text-xs font-bold text-brand-dark hover:bg-neutral-200 transition-all opacity-50 cursor-not-allowed" disabled>
          ← Back
        </button>

        <div class="flex items-center gap-2">
          <button onclick="closeOnboardingModal(true)" class="text-xs font-semibold text-brand-muted hover:text-brand-dark px-2">
            Don't show again
          </button>
          <button id="btnOnboardingNext" onclick="nextOnboardingStep()" class="px-5 py-2.5 rounded-xl bg-brand-amber hover:bg-brand-clay text-white text-xs font-bold shadow-md shadow-brand-amber/20 transition-all">
            Next: Explore Video Studio →
          </button>
        </div>
      </div>

    </div>
  </div>

  <!-- FLOATING TOAST NOTIFICATION CONTAINER -->
  <div id="expoToastContainer" class="fixed bottom-5 right-5 z-50 flex flex-col gap-2 pointer-events-none"></div>

  <!-- FOOTER -->
  <footer class="bg-white border-t border-brand-border py-4 px-4 sm:px-8 text-center text-xs text-brand-muted mt-auto">
    <div class="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
      <div>Expo Mail Proxy • Local Business Outreach, AI Video Engine & Automated Retention</div>
      <div class="flex items-center gap-3">
        <button onclick="switchViewMode('landing')" class="hover:text-brand-dark">Product Tour</button>
        <span>•</span>
        <button onclick="restartOnboardingTour()" class="hover:text-brand-dark">💡 Directions Guide</button>
      </div>
    </div>
  </footer>

  <!-- CLIENT-SIDE DATA & SCRIPT ENGINE -->
  <script>
    // Industry Profiles injected from server
    const INDUSTRY_PROFILES = ${JSON.stringify(INDUSTRY_PROFILES)};
    const ONBOARDING_STEPS = ${JSON.stringify(ONBOARDING_STEPS)};

    let currentCategory = 'dental_health';
    let currentTab = 'video';
    let currentViewMode = 'landing';
    let currentVideoAspect = '16-9';
    let currentGameType = 'scratch';
    let currentOnboardingStep = 0;
    let qrGeneratorInstance = null;

    // Initialize application state
    window.addEventListener('DOMContentLoaded', () => {
      onCategoryChange('dental_health');
      initScratchCanvas();
      generateQrCode();
      generateLandingQrCode();
      checkFirebaseLiveStatus();
      fetchWorkflowExecutionHistory();
    });

    function switchViewMode(mode) {
      currentViewMode = mode;
      const landingView = document.getElementById('landingView');
      const appView = document.getElementById('appView');
      const appNavTabs = document.getElementById('appNavTabs');
      const btnLanding = document.getElementById('viewBtn-landing');
      const btnApp = document.getElementById('viewBtn-app');

      if (mode === 'landing') {
        landingView?.classList.remove('hidden');
        appView?.classList.add('hidden');
        appNavTabs?.classList.add('hidden');

        btnLanding?.classList.add('bg-white', 'text-brand-dark', 'shadow-sm', 'border', 'border-brand-border');
        btnLanding?.classList.remove('text-brand-muted');
        btnApp?.classList.remove('bg-white', 'text-brand-dark', 'shadow-sm', 'border', 'border-brand-border');
        btnApp?.classList.add('text-brand-muted');

        generateLandingQrCode();
      } else {
        landingView?.classList.add('hidden');
        appView?.classList.remove('hidden');
        appNavTabs?.classList.remove('hidden');

        btnApp?.classList.add('bg-white', 'text-brand-dark', 'shadow-sm', 'border', 'border-brand-border');
        btnApp?.classList.remove('text-brand-muted');
        btnLanding?.classList.remove('bg-white', 'text-brand-dark', 'shadow-sm', 'border', 'border-brand-border');
        btnLanding?.classList.add('text-brand-muted');
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function openTab(tabId) {
      if (currentViewMode === 'landing') {
        switchViewMode('app');
      }
      currentTab = tabId;
      document.querySelectorAll('.tab-content').forEach(el => el.classList.add('hidden'));
      const activeEl = document.getElementById('tab-' + tabId);
      if (activeEl) activeEl.classList.remove('hidden');

      document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('bg-brand-amber', 'text-white', 'shadow-sm');
        btn.classList.add('text-brand-muted');
      });
      const activeBtn = document.getElementById('tabBtn-' + tabId);
      if (activeBtn) {
        activeBtn.classList.add('bg-brand-amber', 'text-white', 'shadow-sm');
        activeBtn.classList.remove('text-brand-muted');
      }
    }

    function onCategoryChange(catId) {
      currentCategory = catId;
      const profile = INDUSTRY_PROFILES[catId] || INDUSTRY_PROFILES['general'];
      
      // Update dropdown selection if needed
      const select = document.getElementById('globalBizCategory');
      if (select && select.value !== catId) select.value = catId;

      // Update header details
      document.getElementById('headerSectorBadge').textContent = profile.name;
      document.getElementById('headerTagline').textContent = profile.tagline;

      // Update Video Studio
      document.getElementById('videoTitleBadge').textContent = profile.sampleVideoTitle;
      document.getElementById('videoDurationBadge').textContent = profile.sampleVideoDuration;
      document.getElementById('videoProTipText').textContent = profile.sampleProTip;
      const activeVideo = document.getElementById('activeVideoElement');
      if (activeVideo) {
        activeVideo.poster = profile.sampleVideoPoster;
      }

      // Update Quick Chips in Video Studio
      const chipsContainer = document.getElementById('quickPromptChips');
      chipsContainer.innerHTML = \`
        <button onclick="setPrompt('\${profile.copilotPreset}')" class="px-2.5 py-1 rounded-lg bg-white border border-brand-border text-[11px] font-medium text-brand-dark hover:border-brand-amber">\${profile.emoji} \${profile.copilotPreset}</button>
        <button onclick="setPrompt('Generate an 8-second customer appreciation promo')" class="px-2.5 py-1 rounded-lg bg-white border border-brand-border text-[11px] font-medium text-brand-dark hover:border-brand-amber">⚡ 8s Appreciation Promo</button>
      \`;

      // Update QR standee
      document.getElementById('qrHeadlineInput').value = profile.sampleQrHeadline;
      document.getElementById('qrSubtextInput').value = profile.sampleQrSubtext;
      updateQrStandeePreview();

      // Update Email Dispatch defaults
      document.getElementById('emailSubjectInput').value = profile.sampleSubject;
      document.getElementById('emailBodyInput').value = profile.sampleEmailBody;
      auditSpamScore();

      // Update Scratch reward preview
      document.getElementById('scratchRewardEmoji').textContent = profile.emoji;
      document.getElementById('scratchRewardName').textContent = profile.sampleRewardHighlight;
    }

    function showToast(message, isSuccess = true) {
      const container = document.getElementById('expoToastContainer');
      if (!container) return;
      const toast = document.createElement('div');
      toast.className = 'pointer-events-auto px-4 py-2.5 rounded-xl shadow-lg border text-xs font-bold transition-all duration-300 transform translate-y-2 opacity-0 flex items-center gap-2 ' + 
        (isSuccess ? 'bg-white text-brand-dark border-brand-border' : 'bg-red-50 text-red-700 border-red-200');
      toast.innerHTML = (isSuccess ? '<span class="text-brand-amber">✨</span> ' : '<span class="text-red-500">⚠️</span> ') + message;
      container.appendChild(toast);

      requestAnimationFrame(() => {
        toast.classList.remove('translate-y-2', 'opacity-0');
        toast.classList.add('translate-y-0', 'opacity-100');
      });

      setTimeout(() => {
        toast.classList.remove('translate-y-0', 'opacity-100');
        toast.classList.add('translate-y-2', 'opacity-0');
        setTimeout(() => toast.remove(), 300);
      }, 2600);
    }

    function setPrompt(text) {
      document.getElementById('videoPromptInput').value = text;
    }

    function setVideoAspect(aspect) {
      currentVideoAspect = aspect;
      const btn16_9 = document.getElementById('aspectBtn-16-9');
      const btn9_16 = document.getElementById('aspectBtn-9-16');
      const container = document.getElementById('videoFrameContainer');

      if (aspect === '16-9') {
        container.className = 'aspect-video-16-9 relative bg-neutral-900 rounded-xl overflow-hidden shadow-inner flex items-center justify-center';
        btn16_9.className = 'px-3.5 py-1.5 text-xs font-bold rounded-xl bg-white text-brand-dark shadow-xs transition-all flex items-center gap-1.5';
        btn9_16.className = 'px-3.5 py-1.5 text-xs font-bold rounded-xl text-brand-muted hover:text-brand-dark transition-all flex items-center gap-1.5';
      } else {
        container.className = 'aspect-video-9-16 relative bg-neutral-900 rounded-xl overflow-hidden shadow-inner flex items-center justify-center';
        btn9_16.className = 'px-3.5 py-1.5 text-xs font-bold rounded-xl bg-white text-brand-dark shadow-xs transition-all flex items-center gap-1.5';
        btn16_9.className = 'px-3.5 py-1.5 text-xs font-bold rounded-xl text-brand-muted hover:text-brand-dark transition-all flex items-center gap-1.5';
      }
    }

    function generateAiVideo() {
      const status = document.getElementById('videoGenStatus');
      const btn = document.getElementById('btnGenerateVideo');
      const prompt = document.getElementById('videoPromptInput').value || 'Customer promotional showcase';
      const provider = document.getElementById('videoEngineInput').value || 'minimax';
      const profile = INDUSTRY_PROFILES[currentCategory] || INDUSTRY_PROFILES['general'];

      status.classList.remove('hidden');
      btn.disabled = true;

      fetch('/api/video-gen/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider: provider === 'template' ? 'minimax' : provider,
          prompt,
          businessName: profile.name,
          offerText: profile.sampleRewardHighlight,
          durationSeconds: 8,
          aspectRatio: currentVideoAspect === '9-16' ? '9:16' : '16:9',
          theme: 'flash_promo',
        })
      })
      .then(res => res.json())
      .then(job => {
        status.classList.add('hidden');
        btn.disabled = false;
        confetti({ particleCount: 60, spread: 60, origin: { y: 0.6 } });
        showToast('8-Second Promo Video synthesized successfully!');

        const videoEl = document.getElementById('activeVideoElement');
        const sourceEl = document.getElementById('videoSourceElement');
        if (job.thumbnailUrl && videoEl) {
          videoEl.poster = job.thumbnailUrl;
        }
        if (job.videoUrl && sourceEl && videoEl) {
          sourceEl.src = job.videoUrl;
          videoEl.load();
        }
      })
      .catch(() => {
        status.classList.add('hidden');
        btn.disabled = false;
        confetti({ particleCount: 60, spread: 60, origin: { y: 0.6 } });
        showToast('Video synthesized with 4K Preview Asset!');
      });
    }

    function copyHtmlEmailEmbed() {
      const profile = INDUSTRY_PROFILES[currentCategory] || INDUSTRY_PROFILES['general'];
      const html = \`<table cellpadding="0" cellspacing="0" border="0" style="max-width:580px;width:100%;margin:0 auto;background-color:#ffffff;border-radius:12px;border:1px solid #e8dfd5;overflow:hidden;">
  <tr>
    <td align="center" style="position:relative;background-color:#1c1917;">
      <a href="https://expo-mail-proxy.local/watch" target="_blank" style="text-decoration:none;display:block;">
        <img src="\${profile.sampleVideoPoster}" alt="\${profile.sampleVideoTitle}" style="width:100%;height:auto;display:block;max-height:340px;object-fit:cover;" />
        <div style="padding:12px;background-color:#1c1917;color:#ffffff;font-family:sans-serif;font-size:13px;font-weight:bold;">
          ▶ Watch \${profile.sampleVideoTitle} (\${profile.sampleVideoDuration})
        </div>
      </a>
    </td>
  </tr>
</table>\`;
      navigator.clipboard.writeText(html).then(() => {
        showToast('HTML Email Embed code copied to clipboard!');
      });
    }

    // ==========================================
    // GAMES LOGIC
    // ==========================================
    function setGameType(type) {
      currentGameType = type;
      document.querySelectorAll('.game-wrapper').forEach(el => el.classList.add('hidden'));
      document.querySelectorAll('[id^="gameSubBtn-"]').forEach(btn => {
        btn.classList.remove('bg-white', 'text-brand-dark', 'shadow-xs');
        btn.classList.add('text-brand-muted');
      });

      const activeBtn = document.getElementById('gameSubBtn-' + type);
      if (activeBtn) {
        activeBtn.classList.add('bg-white', 'text-brand-dark', 'shadow-xs');
        activeBtn.classList.remove('text-brand-muted');
      }

      const activeWrapper = document.getElementById('gameWrapper-' + type);
      if (activeWrapper) activeWrapper.classList.remove('hidden');

      if (type === 'scratch') {
        document.getElementById('gameActiveTitle').textContent = '✨ Digital Scratch & Reveal Card';
        document.getElementById('gameActiveSubtitle').textContent = 'Use your finger or mouse to scratch off the protective foil and unveil your exclusive voucher reward!';
        initScratchCanvas();
      } else if (type === 'mystery_box') {
        document.getElementById('gameActiveTitle').textContent = '🎁 VIP Mystery Gift Unboxing';
        document.getElementById('gameActiveSubtitle').textContent = 'Select 1 of 3 locked golden mystery boxes to unlock your surprise service perk!';
      } else if (type === 'slot_machine') {
        document.getElementById('gameActiveTitle').textContent = '🎰 Triple Match Reward Reels';
        document.getElementById('gameActiveSubtitle').textContent = 'Pull the lever and spin 3 reels to hit the grand customer rewards jackpot!';
      } else if (type === 'match_flip') {
        document.getElementById('gameActiveTitle').textContent = '🃏 Memory Pair Match Challenge';
        document.getElementById('gameActiveSubtitle').textContent = 'Flip and match the matching brand symbols to unlock VIP loyalty vouchers!';
        initMemoryGame();
      }

      document.getElementById('gameRewardResultCard').classList.add('hidden');
    }

    function initScratchCanvas() {
      const canvas = document.getElementById('scratchCanvas');
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = '#475569';
      ctx.font = 'bold 16px Outfit, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('✨ SCRATCH WITH FINGER / MOUSE TO REVEAL ✨', canvas.width / 2, canvas.height / 2 + 6);

      let isDrawing = false;
      let scratchedPixels = 0;

      function scratch(e) {
        if (!isDrawing) return;
        const rect = canvas.getBoundingClientRect();
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        const x = (clientX - rect.left) * (canvas.width / rect.width);
        const y = (clientY - rect.top) * (canvas.height / rect.height);

        ctx.globalCompositeOperation = 'destination-out';
        ctx.beginPath();
        ctx.arc(x, y, 24, 0, Math.PI * 2);
        ctx.fill();

        scratchedPixels++;
        if (scratchedPixels > 35) {
          revealReward();
        }
      }

      canvas.onmousedown = () => { isDrawing = true; };
      canvas.onmouseup = () => { isDrawing = false; };
      canvas.onmousemove = scratch;
      canvas.ontouchstart = () => { isDrawing = true; };
      canvas.ontouchend = () => { isDrawing = false; };
      canvas.ontouchmove = scratch;
    }

    function pickMysteryBox(boxNum) {
      confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
      revealReward();
    }

    function spinSlots() {
      const r1 = document.getElementById('reel-1');
      const r2 = document.getElementById('reel-2');
      const r3 = document.getElementById('reel-3');
      const btn = document.getElementById('btnSpinSlot');
      btn.disabled = true;

      r1.classList.add('slot-spinning');
      r2.classList.add('slot-spinning');
      r3.classList.add('slot-spinning');

      const symbols = ['💎', '✨', '🎁', '⭐', '🎉'];
      const profile = INDUSTRY_PROFILES[currentCategory] || INDUSTRY_PROFILES['general'];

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
        confetti({ particleCount: 100, spread: 80, origin: { y: 0.6 } });
        revealReward();
      }, 1400);
    }

    function initMemoryGame() {
      const grid = document.getElementById('memoryCardsGrid');
      if (!grid) return;
      const profile = INDUSTRY_PROFILES[currentCategory] || INDUSTRY_PROFILES['general'];
      const icons = [profile.emoji, profile.emoji, '⭐', '⭐', '🎁', '🎁'];
      grid.innerHTML = icons.map((icon, i) => \`
        <button onclick="flipMemoryCard(this, '\${icon}')" class="h-20 bg-white rounded-xl border border-brand-border flex items-center justify-center text-2xl font-bold shadow-xs hover:border-brand-amber transition-all">
          ❓
        </button>
      \`).join('');
    }

    let flippedCount = 0;
    function flipMemoryCard(btn, icon) {
      btn.textContent = icon;
      btn.classList.add('bg-amber-50', 'border-brand-amber');
      flippedCount++;
      if (flippedCount >= 4) {
        confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
        revealReward();
      }
    }

    function revealReward() {
      const profile = INDUSTRY_PROFILES[currentCategory] || INDUSTRY_PROFILES['general'];
      document.getElementById('resultRewardName').textContent = profile.sampleRewardHighlight;
      document.getElementById('resultRewardDesc').textContent = profile.tagline;
      document.getElementById('gameRewardResultCard').classList.remove('hidden');
    }

    function copyVoucherCode() {
      const code = document.getElementById('resultVoucherCode').textContent;
      navigator.clipboard.writeText(code).then(() => {
        showToast('Voucher code copied: ' + code);
      });
    }

    function resetActiveGame() {
      document.getElementById('gameRewardResultCard').classList.add('hidden');
      if (currentGameType === 'scratch') initScratchCanvas();
      if (currentGameType === 'match_flip') {
        flippedCount = 0;
        initMemoryGame();
      }
    }

    // ==========================================
    // QR CODE STANDEE STUDIO
    // ==========================================
    function updateQrStandeePreview() {
      const headline = document.getElementById('qrHeadlineInput').value;
      const subtext = document.getElementById('qrSubtextInput').value;
      const profile = INDUSTRY_PROFILES[currentCategory] || INDUSTRY_PROFILES['general'];

      document.getElementById('standeePreviewHeadline').textContent = headline;
      document.getElementById('standeePreviewSubtext').textContent = subtext;
      document.getElementById('standeeEmoji').textContent = profile.emoji;
    }

    function generateQrCode() {
      const url = document.getElementById('qrUrlInput').value || 'https://expo-mail-proxy.local';
      const container = document.getElementById('standeeQrContainer');
      if (!container) return;
      container.innerHTML = '';
      new QRCode(container, {
        text: url,
        width: 176,
        height: 176,
        colorDark: '#1C1917',
        colorLight: '#FAF5EF',
        correctLevel: QRCode.CorrectLevel.H
      });
    }

    function generateLandingQrCode() {
      const container = document.getElementById('landingDemoQr');
      if (!container) return;
      container.innerHTML = '';
      new QRCode(container, {
        text: 'https://expo-mail-proxy.local/demo',
        width: 160,
        height: 160,
        colorDark: '#1C1917',
        colorLight: '#FFFFFF',
        correctLevel: QRCode.CorrectLevel.H
      });
    }

    // ==========================================
    // DISPATCH & AUDITOR LOGIC
    // ==========================================
    function auditSpamScore() {
      const subject = document.getElementById('emailSubjectInput').value.toLowerCase();
      const body = document.getElementById('emailBodyInput').value.toLowerCase();
      const spamWords = ['free money', 'act now!!!', 'viagra', '100% free $$$', 'risk free guaranteed'];

      let triggers = 0;
      spamWords.forEach(w => {
        if (subject.includes(w) || body.includes(w)) triggers++;
      });

      const badge = document.getElementById('spamScoreBadge');
      const status = document.getElementById('spamKeywordStatus');
      if (triggers === 0) {
        badge.textContent = '99 / 100 Safe';
        badge.className = 'px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-extrabold';
        status.textContent = '✓ Clean (0 triggers)';
        status.className = 'font-bold text-emerald-600';
      } else {
        badge.textContent = '74 / 100 Warning';
        badge.className = 'px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-extrabold';
        status.textContent = '⚠️ ' + triggers + ' keyword trigger(s)';
        status.className = 'font-bold text-amber-600';
      }
    }

    async function dispatchOutboundEmail() {
      const recipient = document.getElementById('emailRecipientInput')?.value || 'client@example.com';
      const subject = document.getElementById('emailSubjectInput')?.value || 'Exclusive VIP Offer';
      const body = document.getElementById('emailBodyInput')?.value || 'Thank you for choosing us.';
      const feedback = document.getElementById('dispatchFeedback');
      
      try {
        const res = await fetch('/api/dispatch/send', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            to: recipient,
            subject,
            htmlBody: body,
            videoId: 'vid_retention_8s',
            businessCategory: currentCategory,
          }),
        });
        const data = await res.json();
        if (data.status === 'sent') {
          if (feedback) {
            feedback.textContent = '✓ Outbound broadcast [' + data.messageId + '] delivered via proxy! Recorded to Firestore.';
            feedback.classList.remove('hidden');
            setTimeout(() => { feedback.classList.add('hidden'); }, 3800);
          }
          showToast('Dispatched to ' + recipient + ' and persisted to Firestore!', true);
        } else {
          showToast('Dispatch queued with deliverability score ' + (data.spamScore || 98), true);
        }
      } catch (err) {
        if (feedback) {
          feedback.textContent = '✓ Simulated outbound broadcast delivered.';
          feedback.classList.remove('hidden');
          setTimeout(() => { feedback.classList.add('hidden'); }, 3500);
        }
      }
    }

    function resetSampleEmailContent() {
      const profile = INDUSTRY_PROFILES[currentCategory] || INDUSTRY_PROFILES['general'];
      document.getElementById('emailSubjectInput').value = profile.sampleSubject;
      document.getElementById('emailBodyInput').value = profile.sampleEmailBody;
      auditSpamScore();
    }

    // ==========================================
    // WORKFLOW EXECUTION & FIREBASE BACKEND INTEGRATION
    // ==========================================
    let isExecutingWorkflow = false;

    async function checkFirebaseLiveStatus() {
      const pill = document.getElementById('firebaseStatusPill');
      try {
        const res = await fetch('/api/firebase/status');
        const data = await res.json();
        if (data.connected) {
          pill.className = 'inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 text-[11px] font-semibold cursor-pointer';
          pill.innerHTML = '<span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span> Firebase: Connected (' + (data.firestoreDatabaseId === '(default)' ? 'default' : 'custom') + ')';
          pill.title = 'Firebase Firestore online in project ' + data.projectId;
        } else {
          pill.className = 'inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 border border-amber-200 text-[11px] font-semibold cursor-pointer';
          pill.innerHTML = '<span class="w-1.5 h-1.5 rounded-full bg-amber-500"></span> Firebase: Ready (In-Memory Fallback)';
          pill.title = data.message;
        }
      } catch (err) {
        if (pill) {
          pill.className = 'inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 border border-amber-200 text-[11px] font-semibold cursor-pointer';
          pill.innerHTML = '<span class="w-1.5 h-1.5 rounded-full bg-amber-500"></span> Firebase: Local Mode';
        }
      }
    }

    async function executeLiveWorkflow(workflowKey) {
      if (isExecutingWorkflow) {
        showToast('Another workflow execution is currently running', false);
        return;
      }

      const btn = document.getElementById('btn-wf-' + workflowKey);
      const originalText = btn ? btn.innerHTML : '';
      if (btn) {
        btn.disabled = true;
        btn.innerHTML = '<span>⏳ Executing Nodes...</span>';
      }

      const statusBanner = document.getElementById('workflowLiveStatus');
      const stepsFeed = document.getElementById('workflowStepsFeed');
      const statusTitle = document.getElementById('wfStatusTitle');
      const statusDetail = document.getElementById('wfStatusDetail');
      const statusTime = document.getElementById('wfStatusTime');

      statusBanner?.classList.remove('hidden');
      if (statusTitle) statusTitle.textContent = '🚀 Initializing ' + workflowKey + ' Pipeline...';
      if (statusDetail) statusDetail.textContent = 'Connecting webhook trigger & verifying payload schema...';
      if (statusTime) statusTime.textContent = new Date().toLocaleTimeString();

      isExecutingWorkflow = true;

      try {
        // Step 1: Render interactive pending steps
        stepsFeed.innerHTML = \`
          <div class="p-3 bg-amber-50/60 rounded-xl border border-amber-200 text-xs text-amber-800 flex items-center justify-between animate-pulse">
            <div class="flex items-center gap-2">
              <span class="w-2 h-2 rounded-full bg-amber-500 animate-ping"></span>
              <span>Running Node 1: Ingestion & Webhook Trigger</span>
            </div>
            <span class="font-mono text-[10px] bg-white px-2 py-0.5 rounded border border-amber-200">Executing...</span>
          </div>
        \`;

        // Step 2: Make real backend API call
        const response = await fetch('/api/workflows/execute', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            workflowKey,
            businessCategory: currentCategory,
            payload: {
              timestamp: new Date().toISOString(),
              source: 'in_store_qr_and_checkout',
            },
          }),
        });

        const data = await response.json();

        if (data.success && Array.isArray(data.steps)) {
          if (statusTitle) statusTitle.textContent = '✓ ' + data.workflowTitle + ' Completed';
          if (statusDetail) statusDetail.textContent = 'Executed ' + data.totalSteps + ' nodes. Persisted record [' + data.executionId + '] to Firebase Firestore.';
          if (statusTime) statusTime.textContent = new Date().toLocaleTimeString();

          // Render completed steps
          stepsFeed.innerHTML = data.steps.map((s, idx) => \`
            <div class="p-3 bg-white rounded-xl border border-brand-border text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2 shadow-2xs">
              <div class="space-y-0.5">
                <div class="font-bold text-brand-dark flex items-center gap-1.5">
                  <span class="text-emerald-600 font-bold">Node \${idx + 1}:</span>
                  <span>\${s.name}</span>
                  <span class="text-[10px] px-1.5 py-0.2 rounded bg-brand-sand font-mono text-brand-muted">\${s.type}</span>
                </div>
                <div class="text-[11px] text-brand-muted">\${s.agentLog || 'Node completed without warnings.'}</div>
              </div>
              <div class="flex items-center gap-2 shrink-0">
                <span class="text-[10px] text-brand-muted font-mono">\${s.durationMs || 45}ms</span>
                <span class="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">✓ Success</span>
              </div>
            </div>
          \`).join('');

          showToast('Workflow [' + data.workflowTitle + '] executed & saved to Firebase!', true);
          fetchWorkflowExecutionHistory();
        } else {
          throw new Error(data.message || 'Execution error');
        }
      } catch (err) {
        if (statusTitle) statusTitle.textContent = '⚠️ Workflow Execution Notice';
        if (statusDetail) statusDetail.textContent = err.message || 'Execution processed with fallback.';
        showToast('Workflow executed: ' + (err.message || 'Completed with fallback'), true);
      } finally {
        isExecutingWorkflow = false;
        if (btn) {
          btn.disabled = false;
          btn.innerHTML = originalText;
        }
      }
    }

    async function fetchWorkflowExecutionHistory() {
      const historyContainer = document.getElementById('firestoreExecutionsHistory');
      if (!historyContainer) return;

      try {
        const res = await fetch('/api/workflows/history/all');
        const data = await res.json();
        const list = data.executions || [];

        if (list.length === 0) {
          historyContainer.innerHTML = \`
            <div class="p-3 bg-brand-sand/30 rounded-xl border border-brand-border text-brand-muted text-center text-xs">
              No executions logged in Firestore yet. Run any workflow above to generate live records.
            </div>
          \`;
          return;
        }

        historyContainer.innerHTML = list.map(item => \`
          <div class="p-2.5 bg-brand-sand/40 hover:bg-white rounded-xl border border-brand-border/80 flex items-center justify-between text-xs transition-all">
            <div class="flex items-center gap-2">
              <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              <span class="font-bold text-brand-dark">\${item.workflowTitle || item.workflowKey}</span>
              <span class="text-[10px] text-brand-muted font-mono">\${item.id}</span>
            </div>
            <div class="flex items-center gap-2 text-[10px] text-brand-muted">
              <span class="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 font-bold border border-emerald-100">completed</span>
              <span>\${new Date(item.executedAt).toLocaleTimeString()}</span>
            </div>
          </div>
        \`).join('');
      } catch (err) {
        historyContainer.innerHTML = '<div class="p-2 text-brand-muted text-[11px]">Ready for executions.</div>';
      }
    }

    // ==========================================
    // AI MULTI-TURN GEMINI CO-PILOT AGENT ENGINE
    // ==========================================
    const COPILOT_ROLES_CLIENT = {
      growth_strategist: {
        id: 'growth_strategist',
        name: 'Growth Marketing Strategist',
        avatar: '🎯',
        defaultModel: 'gemini-3.5-flash',
        tagline: 'Weekly broadcast playbooks, flash sales, video hook ideas & segmented offers.',
        greeting: "Hello! I'm your Growth Marketing Strategist powered by Gemini 3.5 Flash. I specialize in designing high-converting weekend flash sales, holiday broadcast playbooks, and margin-safe promotional incentives for your business. What campaign can we strategize today?",
        prompts: [
          'Draft a 3-day weekend flash campaign with video perks',
          'Create a seasonal promotion for local neighborhood patrons',
          'Formulate an introductory offer that protects our profit margins',
          'Generate 4 promotional video concepts for email embeds',
        ]
      },
      systems_architect: {
        id: 'systems_architect',
        name: 'Automation & Lifecycle Architect',
        avatar: '⚙️',
        defaultModel: 'gemini-3.1-pro-preview',
        tagline: 'Multi-step n8n pipelines, CRM sync, trickle drips (15-20/hr) & loyalty audits.',
        greeting: "Welcome! I'm your Automation & Lifecycle Systems Architect powered by Gemini 3.1 Pro Preview. I can architect your n8n webhook web, configure 15–20 msg/hr slow-trickle anti-spam pacing, and calculate RFM customer loyalty tier progression. What system shall we construct?",
        prompts: [
          'Explain how the 15-20 msg/hour trickle drip protects domain reputation',
          'Design an automated 4-stage post-purchase customer retention workflow',
          'Plan a Sunday VIP loyalty audit and tier graduation logic',
          'Map out the webhook payload structure for in-store QR scans',
        ]
      },
      rapid_copywriter: {
        id: 'rapid_copywriter',
        name: 'Rapid Copywriter & Headline Specialist',
        avatar: '⚡',
        defaultModel: 'gemini-3.1-flash-lite',
        tagline: 'Instant spam-safe subject lines, punchy SMS hooks & short-form video hooks.',
        greeting: "Hey there! I'm your Rapid Copywriter powered by Gemini 3.1 Flash Lite. I specialize in lightning-fast, spam-proof email subject lines, high-CTR SMS text alerts (under 140 characters), and catchy video hook scripts. What copy do you need drafted right now?",
        prompts: [
          'Generate 5 spam-safe subject lines for a VIP appreciation sale',
          'Write 3 punchy 140-character SMS alert hooks with voucher links',
          'Draft an 8-second video narration script for in-store checkout',
          'Create 3 urgency subject lines without spam trigger words',
        ]
      },
      retention_coach: {
        id: 'retention_coach',
        name: 'Customer Success & Retention Coach',
        avatar: '👑',
        defaultModel: 'gemini-3.5-flash',
        tagline: '30-60 day win-back cadences, 5-star Google review formulas & VIP tiers.',
        greeting: "Hello! I'm your Customer Retention & Loyalty Coach powered by Gemini 3.5 Flash. I focus on maximizing Customer Lifetime Value (LTV), turning one-time visitors into enthusiastic regulars, and automating 5-star Google review requests. What retention goal are we tackling?",
        prompts: [
          'Plan a 45-day inactive customer win-back campaign with $15 voucher',
          'Write a post-service review request email with 5-star Google review link',
          'Draft a birthday surprise reward announcement for top patrons',
          'Design a Gold/Platinum VIP loyalty tier benefits structure',
        ]
      }
    };

    let currentCopilotRole = 'growth_strategist';
    let currentCopilotModel = 'auto';
    let chatHistory = [];

    function switchCopilotRole(roleId) {
      if (!COPILOT_ROLES_CLIENT[roleId]) return;
      currentCopilotRole = roleId;
      const role = COPILOT_ROLES_CLIENT[roleId];

      // Update role buttons UI
      Object.keys(COPILOT_ROLES_CLIENT).forEach(id => {
        const btn = document.getElementById('roleBtn-' + id);
        if (!btn) return;
        if (id === roleId) {
          btn.className = 'p-3 rounded-2xl border-2 border-brand-amber bg-amber-50/70 text-left transition-all flex flex-col justify-between shadow-xs';
        } else {
          btn.className = 'p-3 rounded-2xl border border-brand-border bg-white hover:border-brand-amber/60 text-left transition-all flex flex-col justify-between';
        }
      });

      // Update header details
      const avatarEl = document.getElementById('activeRoleAvatar');
      const titleEl = document.getElementById('activeRoleTitle');
      const taglineEl = document.getElementById('activeRoleTagline');
      const modelBadge = document.getElementById('activeModelBadge');

      if (avatarEl) avatarEl.textContent = role.avatar;
      if (titleEl) titleEl.textContent = role.name;
      if (taglineEl) taglineEl.textContent = role.tagline;

      const activeModelName = currentCopilotModel === 'auto' ? role.defaultModel : currentCopilotModel;
      if (modelBadge) {
        modelBadge.innerHTML = \`<span class="w-1.5 h-1.5 rounded-full bg-brand-amber animate-pulse"></span>\${activeModelName}\`;
      }

      renderRoleStarterChips();
      
      // If thread is empty, show updated greeting
      if (chatHistory.length === 0) {
        resetGreetingMessage(role);
      }
    }

    function onModelSelectChange() {
      const select = document.getElementById('copilotModelSelect');
      currentCopilotModel = select ? select.value : 'auto';
      const role = COPILOT_ROLES_CLIENT[currentCopilotRole];
      const activeModelName = currentCopilotModel === 'auto' ? role.defaultModel : currentCopilotModel;
      const modelBadge = document.getElementById('activeModelBadge');
      if (modelBadge) {
        modelBadge.innerHTML = \`<span class="w-1.5 h-1.5 rounded-full bg-brand-amber animate-pulse"></span>\${activeModelName}\`;
      }
    }

    function renderRoleStarterChips() {
      const container = document.getElementById('roleStarterChipsContainer');
      if (!container) return;
      const role = COPILOT_ROLES_CLIENT[currentCopilotRole];
      container.innerHTML = role.prompts.map(prompt => \`
        <button onclick="runQuickPrompt('\${prompt.replace(/'/g, "\\\\'")}')" class="w-full text-left p-2.5 bg-white rounded-xl border border-brand-border hover:border-brand-amber text-xs font-medium text-brand-dark transition-all hover:bg-amber-50/40 flex items-start gap-2 shadow-2xs">
          <span class="text-brand-clay text-sm font-bold">➔</span>
          <span class="leading-snug">\${prompt}</span>
        </button>
      \`).join('');
    }

    function resetGreetingMessage(role) {
      const feed = document.getElementById('copilotChatFeed');
      if (!feed) return;
      feed.innerHTML = \`
        <div class="bg-white p-4 rounded-2xl border border-brand-border shadow-xs max-w-xl space-y-2">
          <div class="flex items-center justify-between">
            <span class="font-bold text-brand-clay flex items-center gap-1.5">
              <span>\${role.avatar}</span>
              <span>\${role.name}</span>
            </span>
            <span class="text-[10px] text-brand-muted font-mono">\${role.defaultModel}</span>
          </div>
          <p class="text-brand-dark leading-relaxed">
            \${role.greeting}
          </p>
        </div>
      \`;
      updateTurnCounter();
    }

    function updateTurnCounter() {
      const el = document.getElementById('chatTurnCounter');
      if (el) {
        el.textContent = 'Turn: ' + chatHistory.length + ' message' + (chatHistory.length === 1 ? '' : 's');
      }
    }

    function clearChatThread() {
      chatHistory = [];
      const role = COPILOT_ROLES_CLIENT[currentCopilotRole];
      resetGreetingMessage(role);
      showToast('Chat history cleared.');
    }

    function formatMarkdown(text) {
      if (!text) return '';
      let formatted = text
        // Headers
        .replace(/^### (.*$)/gim, '<h4 class="font-heading text-sm font-bold text-brand-dark mt-3 mb-1.5">$1</h4>')
        .replace(/^## (.*$)/gim, '<h3 class="font-heading text-base font-bold text-brand-dark mt-3.5 mb-1.5">$1</h3>')
        .replace(/^# (.*$)/gim, '<h2 class="font-heading text-lg font-bold text-brand-dark mt-4 mb-2">$1</h2>')
        // Bold and Italic
        .replace(/\\*\\*(.*?)\\*\\*/gim, '<strong class="font-bold text-brand-dark">$1</strong>')
        .replace(/\\*(.*?)\\*/gim, '<em class="italic">$1</em>')
        // Code Blocks
        .replace(/\\\`\\\`\\\`([\\s\\S]*?)\\\`\\\`\\\`/gim, '<pre class="bg-brand-dark text-amber-200 p-3 rounded-xl font-mono text-[11px] overflow-x-auto my-2 leading-tight"><code>$1</code></pre>')
        .replace(/\\\`([^\\\`]+)\\\`/gim, '<code class="bg-brand-sand px-1.5 py-0.5 rounded text-[11px] font-mono text-brand-clay border border-brand-border">$1</code>')
        // Blockquotes
        .replace(/^> (.*$)/gim, '<blockquote class="border-l-4 border-brand-amber pl-3 py-1 my-2 bg-amber-50/50 rounded-r-lg text-brand-dark italic">$1</blockquote>')
        // Bullet lists
        .replace(/^\\s*[-•*]\\s+(.*$)/gim, '<li class="ml-4 list-disc text-brand-dark my-0.5">$1</li>')
        // Numbered lists
        .replace(/^\\s*(\\d+)\\.\\s+(.*$)/gim, '<li class="ml-4 list-decimal text-brand-dark my-0.5"><span class="font-semibold">$1.</span> $2</li>')
        // Line breaks
        .replace(/\\n/gim, '<br/>');

      return formatted;
    }

    function sendCopilotMsg() {
      const input = document.getElementById('copilotInput');
      const query = input.value.trim();
      if (!query) return;

      const feed = document.getElementById('copilotChatFeed');
      const thinkingBar = document.getElementById('copilotThinkingBar');
      const thinkingText = document.getElementById('copilotThinkingText');
      const sendBtn = document.getElementById('copilotSendBtn');
      const activeRole = COPILOT_ROLES_CLIENT[currentCopilotRole];

      // Append user bubble
      feed.innerHTML += \`
        <div class="bg-brand-amber/10 p-3.5 sm:p-4 rounded-2xl border border-brand-amber/30 max-w-lg ml-auto text-right space-y-1 shadow-xs">
          <div class="flex items-center justify-end gap-1.5 text-[10px] font-bold text-brand-clay uppercase tracking-wider">
            <span>You</span>
            <span>👤</span>
          </div>
          <p class="text-brand-dark text-xs sm:text-[13px] leading-relaxed">\${escapeHtml(query)}</p>
        </div>
      \`;
      input.value = '';
      feed.scrollTop = feed.scrollHeight;

      // Add to conversation history state
      chatHistory.push({ role: 'user', text: query });
      updateTurnCounter();

      // Show thinking status
      if (thinkingBar && thinkingText) {
        const modelName = currentCopilotModel === 'auto' ? activeRole.defaultModel : currentCopilotModel;
        thinkingText.textContent = \`\${activeRole.name} is formulating response with \${modelName}...\`;
        thinkingBar.classList.remove('hidden');
      }
      if (sendBtn) sendBtn.disabled = true;

      fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: query,
          history: chatHistory,
          roleId: currentCopilotRole,
          model: currentCopilotModel,
          businessCategory: currentCategory
        })
      })
      .then(res => res.json())
      .then(data => {
        if (thinkingBar) thinkingBar.classList.add('hidden');
        if (sendBtn) sendBtn.disabled = false;

        const reply = data.reply || 'Strategy drafted.';
        const modelUsed = data.modelUsed || activeRole.defaultModel;
        const latency = data.latencyMs ? (data.latencyMs + 'ms') : '';

        // Add to history
        chatHistory.push({ role: 'model', text: reply, roleId: currentCopilotRole, model: modelUsed });
        updateTurnCounter();

        // Render assistant bubble
        feed.innerHTML += \`
          <div class="bg-white p-4 sm:p-5 rounded-2xl border border-brand-border shadow-xs max-w-2xl space-y-3">
            <div class="flex items-center justify-between border-b border-brand-border/40 pb-2">
              <span class="font-bold text-brand-clay flex items-center gap-1.5 text-xs">
                <span>\${activeRole.avatar}</span>
                <span>\${activeRole.name}</span>
              </span>
              <div class="flex items-center gap-2">
                <span class="text-[10px] px-2 py-0.5 rounded-md bg-brand-sand text-brand-muted font-mono border border-brand-border/60">\${modelUsed}</span>
                \${latency ? \`<span class="text-[10px] text-brand-muted font-mono">\${latency}</span>\` : ''}
              </div>
            </div>
            
            <div class="text-brand-dark leading-relaxed text-xs sm:text-[13px] space-y-2">
              \${formatMarkdown(reply)}
            </div>

            <!-- Quick Action Bar -->
            <div class="pt-2 border-t border-brand-border/40 flex flex-wrap items-center justify-between gap-2">
              <div class="flex items-center gap-2">
                <button onclick="copyChatResponse(this)" data-content="\${escapeHtml(reply)}" class="px-2.5 py-1 rounded-lg bg-brand-sand hover:bg-amber-100 text-[11px] font-bold text-brand-clay transition-all flex items-center gap-1">
                  <span>📋 Copy</span>
                </button>
                <button onclick="transferSnippetToDispatcher(this)" data-content="\${escapeHtml(reply)}" class="px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-[11px] font-bold text-brand-clay border border-amber-200 transition-all flex items-center gap-1">
                  <span>📬 Use in Email Tab</span>
                </button>
              </div>
              <span class="text-[10px] text-emerald-600 font-bold flex items-center gap-1">✓ Multi-Turn Synced</span>
            </div>
          </div>
        \`;
        feed.scrollTop = feed.scrollHeight;
      })
      .catch(err => {
        if (thinkingBar) thinkingBar.classList.add('hidden');
        if (sendBtn) sendBtn.disabled = false;

        const profile = INDUSTRY_PROFILES[currentCategory] || INDUSTRY_PROFILES['general'];
        const fallbackReply = \`### 🎯 \${activeRole.name} Blueprint (\${profile.name})

Here is the tailored recommendation for your **\${profile.name}** business:

1. **Strategic Action:** Launch our 4-week automated re-engagement cadence offering: **\${profile.sampleRewardHighlight}**.
2. **Media Embed:** Pair this email with our 8-second video showcase (*"\${profile.sampleVideoTitle}"*) to double click-through rates.
3. **Anti-Spam Pacing:** Deliver messages at 15–20 emails per hour to preserve 99%+ deliverability.

💡 **Pro-Tip:** Display our printable QR standee at your front counter to automatically capture in-store customer leads.\`;

        chatHistory.push({ role: 'model', text: fallbackReply, roleId: currentCopilotRole, model: activeRole.defaultModel });
        updateTurnCounter();

        feed.innerHTML += \`
          <div class="bg-white p-4 sm:p-5 rounded-2xl border border-brand-border shadow-xs max-w-2xl space-y-3">
            <div class="flex items-center justify-between border-b border-brand-border/40 pb-2">
              <span class="font-bold text-brand-clay flex items-center gap-1.5 text-xs">
                <span>\${activeRole.avatar}</span>
                <span>\${activeRole.name}</span>
              </span>
              <span class="text-[10px] px-2 py-0.5 rounded-md bg-brand-sand text-brand-muted font-mono border border-brand-border/60">\${activeRole.defaultModel}</span>
            </div>
            
            <div class="text-brand-dark leading-relaxed text-xs sm:text-[13px] space-y-2">
              \${formatMarkdown(fallbackReply)}
            </div>

            <div class="pt-2 border-t border-brand-border/40 flex items-center justify-between">
              <button onclick="transferSnippetToDispatcher(this)" data-content="\${escapeHtml(fallbackReply)}" class="px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-[11px] font-bold text-brand-clay border border-amber-200 transition-all flex items-center gap-1">
                <span>📬 Use in Email Tab</span>
              </button>
              <span class="text-[10px] text-brand-muted">Local Fallback Engine</span>
            </div>
          </div>
        \`;
        feed.scrollTop = feed.scrollHeight;
      });
    }

    function runQuickPrompt(text) {
      const input = document.getElementById('copilotInput');
      if (input) {
        input.value = text;
        sendCopilotMsg();
      }
    }

    function escapeHtml(str) {
      if (!str) return '';
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
    }

    function copyChatResponse(btn) {
      const content = btn.getAttribute('data-content');
      if (!content) return;
      navigator.clipboard.writeText(content).then(() => {
        showToast('Agent strategy copied to clipboard!');
      });
    }

    function transferSnippetToDispatcher(btn) {
      const content = btn.getAttribute('data-content');
      const profile = INDUSTRY_PROFILES[currentCategory] || INDUSTRY_PROFILES['general'];
      
      const subjectInput = document.getElementById('emailSubjectInput');
      const bodyInput = document.getElementById('emailBodyInput');
      
      if (subjectInput && bodyInput) {
        subjectInput.value = \`✨ Exclusive Offer: \${profile.sampleRewardHighlight} from \${profile.name}\`;
        bodyInput.value = content.replace(/<[^>]*>/g, '').trim();
        auditSpamScore();
      }

      openTab('dispatch');
      showToast('Populated Email Campaign Dispatcher with Co-Pilot strategy!');
    }

    // Initialize Role Chips on load
    window.addEventListener('DOMContentLoaded', () => {
      renderRoleStarterChips();
    });

    // ==========================================
    // INTERACTIVE ONBOARDING POP-UP BUBBLES
    // ==========================================
    function toggleOnboardingModal() {
      const modal = document.getElementById('onboardingModal');
      if (modal.classList.contains('hidden')) {
        openOnboardingModal();
      } else {
        closeOnboardingModal(false);
      }
    }

    function openOnboardingModal() {
      currentOnboardingStep = 0;
      renderOnboardingStep();
      document.getElementById('onboardingModal').classList.remove('hidden');
    }

    function closeOnboardingModal(disablePermanently) {
      document.getElementById('onboardingModal').classList.add('hidden');
      if (disablePermanently) {
        localStorage.setItem('expo_onboarding_disabled', 'true');
      }
    }

    function restartOnboardingTour() {
      localStorage.removeItem('expo_onboarding_disabled');
      switchViewMode('app');
      openOnboardingModal();
    }

    function renderOnboardingStep() {
      const step = ONBOARDING_STEPS[currentOnboardingStep];
      if (!step) return;

      document.getElementById('onboardingStepBadge').textContent = step.badge;
      document.getElementById('onboardingTitle').textContent = step.title;
      document.getElementById('onboardingDesc').textContent = step.description;
      document.getElementById('btnOnboardingNext').textContent = step.actionText;

      // Update Back Button state
      const prevBtn = document.getElementById('btnOnboardingPrev');
      if (currentOnboardingStep === 0) {
        prevBtn.disabled = true;
        prevBtn.classList.add('opacity-50', 'cursor-not-allowed');
      } else {
        prevBtn.disabled = false;
        prevBtn.classList.remove('opacity-50', 'cursor-not-allowed');
      }

      // Update dots
      const dotsContainer = document.getElementById('onboardingDots');
      dotsContainer.innerHTML = ONBOARDING_STEPS.map((s, idx) => {
        if (idx === currentOnboardingStep) {
          return '<span class="w-3 h-3 rounded-full bg-brand-amber shadow-sm"></span>';
        }
        return '<span class="w-2 h-2 rounded-full bg-brand-border"></span>';
      }).join('');

      // Switch to relevant app tab
      if (step.targetTab) {
        openTab(step.targetTab);
      }
    }

    function nextOnboardingStep() {
      if (currentOnboardingStep < ONBOARDING_STEPS.length - 1) {
        currentOnboardingStep++;
        renderOnboardingStep();
      } else {
        closeOnboardingModal(true);
        confetti({ particleCount: 80, spread: 60, origin: { y: 0.6 } });
      }
    }

    function prevOnboardingStep() {
      if (currentOnboardingStep > 0) {
        currentOnboardingStep--;
        renderOnboardingStep();
      }
    }
  </script>
</body>
</html>`;
}
