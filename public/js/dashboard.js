/**
 * dashboard.js — AI Video Studio Page Logic
 * Handles 7–10s promotional video generation, aspect ratio toggling,
 * email HTML embed generation, and sector preset synchronization.
 */

let currentAspect = '16-9';

document.addEventListener('DOMContentLoaded', () => {
  initSharedNav('dashboard');
  renderSharedFooter();
  syncCategoryToDashboard(getStoredCategory());
});

window.addEventListener('categoryChanged', (e) => {
  syncCategoryToDashboard(e.detail.categoryId);
});

function syncCategoryToDashboard(catId) {
  const profile = INDUSTRY_PROFILES[catId] || INDUSTRY_PROFILES['dental_health'];

  // Update Title & Badges
  const titleBadge = document.getElementById('videoTitleBadge');
  const durBadge = document.getElementById('videoDurationBadge');
  const proTip = document.getElementById('videoProTipText');
  const activeVideo = document.getElementById('activeVideoElement');

  if (titleBadge) titleBadge.textContent = profile.sampleVideoTitle;
  if (durBadge) durBadge.textContent = profile.sampleVideoDuration;
  if (proTip) proTip.textContent = profile.sampleProTip;
  if (activeVideo && profile.sampleVideoPoster) {
    activeVideo.poster = profile.sampleVideoPoster;
  }

  // Update Prompt Input Placeholder
  const promptInput = document.getElementById('videoPromptInput');
  if (promptInput) {
    promptInput.value = profile.copilotPreset;
  }

  // Update Quick Chips
  const chipsContainer = document.getElementById('quickPromptChips');
  if (chipsContainer) {
    chipsContainer.innerHTML = `
      <button onclick="setPrompt('${profile.copilotPreset}')" class="px-2.5 py-1 rounded-lg bg-white border border-brand-border text-[11px] font-medium text-brand-dark hover:border-brand-amber transition-all">
        ${profile.emoji} ${profile.copilotPreset}
      </button>
      <button onclick="setPrompt('Generate an 8-second customer appreciation promotional clip')" class="px-2.5 py-1 rounded-lg bg-white border border-brand-border text-[11px] font-medium text-brand-dark hover:border-brand-amber transition-all">
        ⚡ 8s Appreciation Promo
      </button>
      <button onclick="setPrompt('Seasonal limited-time perk announcement with vibrant colors')" class="px-2.5 py-1 rounded-lg bg-white border border-brand-border text-[11px] font-medium text-brand-dark hover:border-brand-amber transition-all">
        ✨ Seasonal Perk Reel
      </button>
    `;
  }
}

function setPrompt(text) {
  const input = document.getElementById('videoPromptInput');
  if (input) {
    input.value = text;
    input.focus();
  }
}

function setVideoAspect(aspect) {
  currentAspect = aspect;
  const btn169 = document.getElementById('aspectBtn-16-9');
  const btn916 = document.getElementById('aspectBtn-9-16');
  const frameContainer = document.getElementById('videoFrameContainer');

  if (aspect === '16-9') {
    btn169.className = 'px-3.5 py-1.5 text-xs font-bold rounded-xl bg-white text-brand-dark shadow-xs transition-all flex items-center gap-1.5';
    btn916.className = 'px-3.5 py-1.5 text-xs font-bold rounded-xl text-brand-muted hover:text-brand-dark transition-all flex items-center gap-1.5';
    frameContainer.className = 'aspect-video-16-9 relative bg-neutral-900 rounded-xl overflow-hidden shadow-inner flex items-center justify-center transition-all duration-300';
  } else {
    btn916.className = 'px-3.5 py-1.5 text-xs font-bold rounded-xl bg-white text-brand-dark shadow-xs transition-all flex items-center gap-1.5';
    btn169.className = 'px-3.5 py-1.5 text-xs font-bold rounded-xl text-brand-muted hover:text-brand-dark transition-all flex items-center gap-1.5';
    frameContainer.className = 'aspect-video-9-16 relative bg-neutral-900 rounded-xl overflow-hidden shadow-inner flex items-center justify-center transition-all duration-300';
  }
  showToast(`Switched canvas to ${aspect === '16-9' ? '16:9 Widescreen' : '9:16 Vertical Reel'}`);
}

async function generateAiVideo() {
  const prompt = document.getElementById('videoPromptInput').value || 'Promotional clip';
  const duration = document.getElementById('videoDurationInput').value || '8s';
  const engine = document.getElementById('videoEngineInput').value || 'minimax';
  const btn = document.getElementById('btnGenerateVideo');
  const status = document.getElementById('videoGenStatus');

  btn.disabled = true;
  btn.classList.add('opacity-50');
  status.classList.remove('hidden');

  try {
    const res = await fetch('/api/video-gen/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt,
        aspectRatio: currentAspect,
        duration: duration === '7s' ? 7 : duration === '8s' ? 8 : duration === '9s' ? 9 : 10,
        engine,
        businessCategory: getStoredCategory(),
      }),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message || data.error || 'Request failed.');
    setTimeout(() => {
      btn.disabled = false;
      btn.classList.remove('opacity-50');
      status.classList.add('hidden');

      const videoElement = document.getElementById('activeVideoElement');
      const titleBadge = document.getElementById('videoTitleBadge');
      const durBadge = document.getElementById('videoDurationBadge');

      if (videoElement && data.videoUrl) {
        videoElement.src = data.videoUrl;
        videoElement.poster = data.posterUrl || videoElement.poster;
        videoElement.load();
      }
      if (titleBadge) titleBadge.textContent = prompt.slice(0, 50) + (prompt.length > 50 ? '...' : '');
      if (durBadge) durBadge.textContent = `0:0${duration.replace('s','')}`;

      showToast('✨ Short-form video synthesized successfully!');
    }, 1500);

  } catch (err) {
    btn.disabled = false;
    btn.classList.remove('opacity-50');
    status.classList.add('hidden');
    showToast(err.message || 'Video generation is not connected.', false);
  }
}

function copyHtmlEmailEmbed() {
  const profile = INDUSTRY_PROFILES[getStoredCategory()] || INDUSTRY_PROFILES['dental_health'];
  const embedHtml = `
<!-- EchoLink 8s Micro-Video Email Embed -->
<table cellpadding="0" cellspacing="0" border="0" style="max-width:560px;margin:16px auto;background:#1C1917;border-radius:12px;overflow:hidden;font-family:sans-serif;">
  <tr>
    <td align="center" style="position:relative;">
      <a href="https://expo-mail-proxy.local/video?cat=${profile.id}" target="_blank" style="text-decoration:none;display:block;">
        <img src="${profile.sampleVideoPoster}" alt="${profile.sampleVideoTitle}" style="width:100%;height:auto;display:block;" />
        <div style="background:rgba(0,0,0,0.65);color:#fff;padding:8px 12px;font-size:12px;font-weight:bold;text-align:center;">
          ▶ Click to Play 8-Second Care Video (${profile.sampleVideoDuration})
        </div>
      </a>
    </td>
  </tr>
</table>
  `.trim();

  copyToClipboard(embedHtml, 'HTML Email Embed copied to clipboard!');
}
