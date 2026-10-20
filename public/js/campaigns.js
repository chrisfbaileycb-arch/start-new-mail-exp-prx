/**
 * campaigns.js — Outbound Email Dispatch & Anti-Spam Auditor
 * Real-time deliverability score calculation, keyword flagging,
 * industry copy population, and email dispatch transmission.
 */

const SPAM_TRIGGERS = [
  '100% free', 'make money', 'fast cash', 'act now', 'urgent',
  'risk-free', 'miracle', 'guaranteed', 'no catch', 'credit card',
  'unlimited', 'click here now', 'winner', 'congratulations',
];

document.addEventListener('DOMContentLoaded', () => {
  initSharedNav('campaigns');
  renderSharedFooter();
  syncCategoryToCampaigns(getStoredCategory());
  fetchRecentDispatches();
});

window.addEventListener('categoryChanged', (e) => {
  syncCategoryToCampaigns(e.detail.categoryId);
});

function syncCategoryToCampaigns(catId) {
  const profile = INDUSTRY_PROFILES[catId] || INDUSTRY_PROFILES['dental_health'];
  const subjectInput = document.getElementById('emailSubjectInput');
  const bodyInput = document.getElementById('emailBodyInput');

  if (subjectInput) subjectInput.value = profile.sampleSubject;
  if (bodyInput) bodyInput.value = profile.sampleEmailBody;

  auditSpamScore();
}

function auditSpamScore() {
  const subject = (document.getElementById('emailSubjectInput')?.value || '').toLowerCase();
  const body = (document.getElementById('emailBodyInput')?.value || '').toLowerCase();
  const text = `${subject} ${body}`;

  let matchedKeywords = [];
  SPAM_TRIGGERS.forEach(keyword => {
    if (text.includes(keyword)) {
      matchedKeywords.push(keyword);
    }
  });

  // Calculate score (out of 100)
  let score = 98 - (matchedKeywords.length * 15);
  if (subject.includes('!') && subject.split('!').length > 2) score -= 5;
  if (subject === subject.toUpperCase() && subject.length > 5) score -= 15;
  if (score < 30) score = 30;

  const badge = document.getElementById('spamScoreBadge');
  const kwStatus = document.getElementById('spamKeywordStatus');

  if (badge) {
    if (score >= 90) {
      badge.className = 'px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-extrabold';
      badge.textContent = `${score} / 100 Safe`;
    } else if (score >= 70) {
      badge.className = 'px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-extrabold';
      badge.textContent = `${score} / 100 Moderate`;
    } else {
      badge.className = 'px-2 py-0.5 rounded-full bg-red-100 text-red-800 text-[11px] font-extrabold';
      badge.textContent = `${score} / 100 Risky`;
    }
  }

  if (kwStatus) {
    if (matchedKeywords.length === 0) {
      kwStatus.className = 'font-bold text-emerald-600';
      kwStatus.textContent = '✓ Clean (0 triggers)';
    } else {
      kwStatus.className = 'font-bold text-red-600';
      kwStatus.textContent = `⚠️ Flagged: ${matchedKeywords.join(', ')}`;
    }
  }
}

async function dispatchOutboundEmail() {
  const subject = document.getElementById('emailSubjectInput').value;
  const body = document.getElementById('emailBodyInput').value;
  const provider = document.getElementById('dispatchProvider').value;
  const recipient = document.getElementById('recipientEmailInput')?.value || 'client@example.com';
  const feedback = document.getElementById('dispatchFeedback');

  if (!subject.trim()) {
    showToast('Please enter a subject line', false);
    return;
  }

  try {
    const res = await fetch('/api/dispatch/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        recipientEmail: recipient,
        subject,
        htmlBody: body,
        provider,
        videoEmbedAttached: true,
        businessCategory: getStoredCategory(),
      }),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message || data.error || 'Email request failed.');
    if (feedback) {
      feedback.classList.remove('hidden');
      feedback.textContent = `Status: ${data.status}. ${data.status === "simulated" ? "Preview only; no email was sent." : "Provider accepted the email; delivery is not verified."} (ID: ${data.id})`;
    }
    showToast(data.status === 'simulated' ? 'Preview only. No email was sent.' : 'Email accepted by provider. Delivery is not verified.');
    fetchRecentDispatches();
  } catch (err) {
    if (feedback) {
      feedback.classList.remove('hidden');
      feedback.textContent = err.message || 'Email request failed. No delivery was confirmed.';
    }
    showToast(err.message || 'Email request failed.', false);
  }
}

async function fetchRecentDispatches() {
  const container = document.getElementById('recentDispatchesFeed');
  if (!container) return;

  try {
    const res = await fetch('/api/dispatch/logs');
    if (!res.ok) throw new Error('Dispatch history unavailable.');
    const payload = await res.json();
    const logs = payload.logs || [];
    if (Array.isArray(logs) && logs.length > 0) {
      container.innerHTML = logs.slice(0, 5).map(log => `
        <div class="p-2.5 bg-brand-sand/40 rounded-xl border border-brand-border flex items-center justify-between text-xs">
          <div>
            <div class="font-bold text-brand-dark">${escapeHtml(log.subject || 'Retention Broadcast')}</div>
            <div class="text-[10px] text-brand-muted">To: ${escapeHtml(log.recipient || log.recipientEmail || '—')} • Provider: ${log.provider || 'sandbox'}</div>
          </div>
          <span class="px-2 py-0.5 rounded text-[10px] font-bold ${log.status === 'delivered' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-brand-clay'}">
            ${log.status || 'queued'}
          </span>
        </div>
      `).join('');
    } else {
      renderDefaultDispatchLogs(container);
    }
  } catch (e) {
    renderDefaultDispatchLogs(container);
  }
}

function renderDefaultDispatchLogs(container) {
  container.textContent = 'No dispatch history is available. Sandbox previews are never counted as delivered emails.';
}

function resetSampleEmailContent() {
  syncCategoryToCampaigns(getStoredCategory());
  showToast('Reset email copy to sector template!');
}
