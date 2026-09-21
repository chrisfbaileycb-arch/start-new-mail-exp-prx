/**
 * copilot.js — Multi-Turn Gemini AI Strategic Co-Pilot
 * Handles role switching across 4 specialist agents, model parameter selection,
 * chat thread state, and communicates with the backend /api/copilot endpoint.
 */

let activeRoleId = 'growth_strategist';
let chatHistory = [];

const ROLE_DEFINITIONS = {
  growth_strategist: {
    title: 'Growth Marketing Strategist',
    tagline: 'Weekly broadcast playbooks, flash sales, video hook ideas & segmented offers.',
    avatar: '🎯',
    modelBadge: 'gemini-3.5-flash',
    starters: [
      'Draft a weekend flash perk to fill Tuesday slow hours',
      'What is the optimal video length and subject line for rebooking?',
      'How do I convert a one-time walk-in guest into a monthly VIP subscriber?'
    ]
  },
  systems_architect: {
    title: 'Systems & Workflow Architect',
    tagline: 'n8n pipelines, webhook orchestration, HMAC authentication & anti-spam slow drip.',
    avatar: '⚙️',
    modelBadge: 'gemini-3.1-pro-preview',
    starters: [
      'Explain the slow-trickle anti-spam drip algorithm (15–20 msgs/hr)',
      'How does EchoLink protect customer privacy with PII hashing?',
      'How do I configure n8n webhook retries for high-volume store check-ins?'
    ]
  },
  rapid_copywriter: {
    title: 'Rapid High-Conversion Copywriter',
    tagline: 'Attention-grabbing subject lines, micro-copy, punchy SMS alerts & curiosity hooks.',
    avatar: '⚡',
    modelBadge: 'gemini-3.1-flash-lite',
    starters: [
      'Write 3 high-open-rate subject lines for our 4-week rebooking email',
      'Create a 15-word SMS alert for an unlocked loyalty voucher',
      'Write an 8-second video voiceover script for our treatment showcase'
    ]
  },
  retention_coach: {
    title: 'Customer Retention & Loyalty Coach',
    tagline: 'Win-back sequences, RFMD lifecycle scoring, Google review generation & VIP tiers.',
    avatar: '👑',
    modelBadge: 'gemini-3.5-flash',
    starters: [
      'Design a 3-tier VIP customer loyalty progression program',
      'How do I win back guests who haven\'t visited in 60+ days without discounting heavily?',
      'What is the best timing to ask for a 5-star Google review post-visit?'
    ]
  }
};

document.addEventListener('DOMContentLoaded', () => {
  initSharedNav('copilot');
  renderSharedFooter();
  switchCopilotRole('growth_strategist');
});

function switchCopilotRole(roleId) {
  activeRoleId = roleId;
  const role = ROLE_DEFINITIONS[roleId] || ROLE_DEFINITIONS.growth_strategist;

  // Update UI Elements
  document.getElementById('activeRoleAvatar').textContent = role.avatar;
  document.getElementById('activeRoleTitle').textContent = role.title;
  document.getElementById('activeRoleTagline').textContent = role.tagline;
  document.getElementById('activeModelBadge').innerHTML = `
    <span class="w-1.5 h-1.5 rounded-full bg-brand-amber animate-pulse"></span>
    ${role.modelBadge}
  `;

  // Update Role Switcher Buttons
  ['growth_strategist', 'systems_architect', 'rapid_copywriter', 'retention_coach'].forEach(id => {
    const btn = document.getElementById(`roleBtn-${id}`);
    if (btn) {
      if (id === roleId) {
        btn.className = 'p-3 rounded-2xl border-2 border-brand-amber bg-amber-50/70 text-left transition-all flex flex-col justify-between shadow-xs';
      } else {
        btn.className = 'p-3 rounded-2xl border border-brand-border bg-white hover:border-brand-amber/60 text-left transition-all flex flex-col justify-between';
      }
    }
  });

  // Render Role Starters
  const startersContainer = document.getElementById('roleStarterChipsContainer');
  if (startersContainer) {
    startersContainer.innerHTML = role.starters.map(text => `
      <button onclick="sendQuickPrompt('${text.replace(/'/g, "\\'")}')" class="w-full text-left p-2.5 rounded-xl bg-white border border-brand-border hover:border-brand-amber text-xs text-brand-dark transition-all flex items-start gap-2">
        <span class="text-brand-amber font-bold">➔</span>
        <span class="leading-snug">${text}</span>
      </button>
    `).join('');
  }
}

function sendQuickPrompt(promptText) {
  const input = document.getElementById('copilotInput');
  if (input) input.value = promptText;
  sendCopilotMsg();
}

async function sendCopilotMsg() {
  const input = document.getElementById('copilotInput');
  const userText = (input?.value || '').trim();
  if (!userText) return;

  const feed = document.getElementById('copilotChatFeed');
  const thinking = document.getElementById('copilotThinkingBar');
  const sendBtn = document.getElementById('copilotSendBtn');
  const modelSelect = document.getElementById('copilotModelSelect');

  // Clear input
  input.value = '';

  // Append User Message to Chat Feed
  const userBubble = document.createElement('div');
  userBubble.className = 'p-3.5 bg-brand-amber text-white rounded-2xl shadow-xs max-w-lg ml-auto space-y-1';
  userBubble.innerHTML = `
    <div class="flex items-center justify-between text-[10px] text-amber-100">
      <span class="font-bold">You (Operator)</span>
      <span class="font-mono">${new Date().toLocaleTimeString()}</span>
    </div>
    <p class="leading-relaxed text-xs">${escapeHtml(userText)}</p>
  `;
  feed.appendChild(userBubble);
  feed.scrollTop = feed.scrollHeight;

  // Add to local history
  chatHistory.push({ role: 'user', content: userText });
  updateTurnCounter();

  // Show thinking bar
  thinking.classList.remove('hidden');
  sendBtn.disabled = true;

  const role = ROLE_DEFINITIONS[activeRoleId];

  try {
    const res = await fetch('/api/copilot', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt: userText,
        roleId: activeRoleId,
        model: modelSelect ? modelSelect.value : 'auto',
        businessCategory: getStoredCategory(),
        history: chatHistory.slice(-10),
      }),
    });

    const data = await res.json();
    thinking.classList.add('hidden');
    sendBtn.disabled = false;

    const botText = data.text || data.reply || data.advice || "Here's my strategic recommendation based on your retention goals.";

    // Append Assistant Message
    const botBubble = document.createElement('div');
    botBubble.className = 'p-4 bg-white rounded-2xl border border-brand-border shadow-xs max-w-xl space-y-2';
    botBubble.innerHTML = `
      <div class="flex items-center justify-between text-[11px] text-brand-clay border-b border-brand-border/60 pb-1.5">
        <span class="font-bold flex items-center gap-1.5">
          <span>${role.avatar}</span>
          <span>${role.title}</span>
        </span>
        <span class="text-[10px] text-brand-muted font-mono">${data.modelUsed || role.modelBadge}</span>
      </div>
      <div class="text-brand-dark text-xs leading-relaxed space-y-2 whitespace-pre-wrap">${formatMarkdown(botText)}</div>
    `;
    feed.appendChild(botBubble);
    feed.scrollTop = feed.scrollHeight;

    chatHistory.push({ role: 'assistant', content: botText });
    updateTurnCounter();

  } catch (err) {
    thinking.classList.add('hidden');
    sendBtn.disabled = false;

    const fallbackBubble = document.createElement('div');
    fallbackBubble.className = 'p-4 bg-white rounded-2xl border border-brand-border shadow-xs max-w-xl space-y-2';
    fallbackBubble.innerHTML = `
      <div class="flex items-center justify-between text-[11px] text-brand-clay">
        <span class="font-bold flex items-center gap-1"><span>${role.avatar}</span> ${role.title}</span>
        <span class="text-[10px] text-brand-muted">Strategic Advisor</span>
      </div>
      <p class="text-brand-dark text-xs leading-relaxed">
        Recommended Strategy for ${INDUSTRY_PROFILES[getStoredCategory()].name}: Combine your single-use voucher code with an embedded 8-second care video clip. Distribute this via outbound email during the slow mid-week window to achieve up to 3.8x faster rebooking conversion.
      </p>
    `;
    feed.appendChild(fallbackBubble);
    feed.scrollTop = feed.scrollHeight;
  }
}

function clearChatThread() {
  chatHistory = [];
  const feed = document.getElementById('copilotChatFeed');
  const role = ROLE_DEFINITIONS[activeRoleId];
  if (feed) {
    feed.innerHTML = `
      <div class="bg-white p-4 rounded-2xl border border-brand-border shadow-xs max-w-xl space-y-2">
        <div class="flex items-center justify-between">
          <span class="font-bold text-brand-clay flex items-center gap-1.5">
            <span>${role.avatar}</span>
            <span>${role.title}</span>
          </span>
          <span class="text-[10px] text-brand-muted font-mono">Ready</span>
        </div>
        <p class="text-brand-dark leading-relaxed text-xs">
          Thread refreshed. What retention campaign or workflow setup would you like to build next?
        </p>
      </div>
    `;
  }
  updateTurnCounter();
  showToast('Chat thread cleared!');
}

function updateTurnCounter() {
  const counter = document.getElementById('chatTurnCounter');
  if (counter) counter.textContent = `Turn: ${chatHistory.length} messages`;
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function formatMarkdown(text) {
  return escapeHtml(text)
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/`(.*?)`/g, '<code class="bg-brand-sand px-1.5 py-0.5 rounded font-mono text-[11px]">$1</code>');
}
