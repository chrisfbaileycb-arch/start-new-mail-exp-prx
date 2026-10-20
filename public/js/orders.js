/**
 * orders.js — Orders, Leads & In-Store Check-ins Hub
 * Ingests single customer leads via /leads, parses batch CSV transactions,
 * and maintains the in-memory/Firestore verified client database table.
 */

let cachedLeads = [];

document.addEventListener('DOMContentLoaded', () => {
  initSharedNav('orders');
  renderSharedFooter();
  renderLeadsTable(cachedLeads);
  fetch('/api/leads').then(async response => {
    if (!response.ok) throw new Error('Could not load saved leads.');
    const data = await response.json();
    cachedLeads = (data.leads || []).map(lead => ({ ...lead, voucher: lead.couponCode || '—', tier: 'Unclassified', visits: 0, date: lead.createdAt || '' }));
    renderLeadsTable(cachedLeads);
  }).catch(error => showToast(error.message, false));
});

function renderLeadsTable(leads) {
  const tbody = document.getElementById('leadsTableBody');
  if (!tbody) return;

  if (leads.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="6" class="p-6 text-center text-xs text-brand-muted">No check-in leads found matching your search.</td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = leads.map(l => `
    <tr class="border-b border-brand-border/60 hover:bg-brand-sand/30 transition-colors">
      <td class="p-3.5 font-bold text-brand-dark">${escapeHtml(l.name)}</td>
      <td class="p-3.5 font-mono text-[11px] text-brand-muted">${escapeHtml(l.phone || '—')}</td>
      <td class="p-3.5 text-brand-muted">${escapeHtml(l.email || '—')}</td>
      <td class="p-3.5">
        <span class="px-2 py-0.5 rounded-md bg-brand-sand border border-brand-border text-[10px] font-bold text-brand-clay font-mono">
          ${escapeHtml(l.voucher || 'STANDARD')}
        </span>
      </td>
      <td class="p-3.5">
        <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
          l.tier === 'Platinum' ? 'bg-purple-100 text-purple-800' :
          l.tier === 'Gold VIP' ? 'bg-amber-100 text-amber-800' :
          l.tier === 'Silver' ? 'bg-blue-100 text-blue-800' : 'bg-neutral-100 text-neutral-800'
        }">
          ${escapeHtml(l.tier || 'Standard')} (${l.visits || 1}x)
        </span>
      </td>
      <td class="p-3.5 text-[11px] text-brand-muted">${escapeHtml(l.date || 'Recent')}</td>
    </tr>
  `).join('');
}

function filterLeadsTable() {
  const q = (document.getElementById('leadSearchInput')?.value || '').toLowerCase().trim();
  if (!q) {
    renderLeadsTable(cachedLeads);
    return;
  }
  const filtered = cachedLeads.filter(l => 
    l.name.toLowerCase().includes(q) ||
    (l.phone && l.phone.includes(q)) ||
    (l.email && l.email.toLowerCase().includes(q)) ||
    (l.voucher && l.voucher.toLowerCase().includes(q))
  );
  renderLeadsTable(filtered);
}

async function handleManualLeadSubmit(event) {
  event.preventDefault();
  const name = document.getElementById('manualName').value.trim();
  const phone = document.getElementById('manualPhone').value.trim();
  const email = document.getElementById('manualEmail').value.trim();
  const source = document.getElementById('manualSource').value;
  const honeypot = document.getElementById('manualHoneypot').value;

  // Honeypot protection
  if (honeypot) {
    showToast('Bot submission discarded by honeypot', false);
    return;
  }

  if (!phone && !email) {
    showToast('Please provide at least a phone number or email address', false);
    return;
  }

  try {
    const res = await fetch('/leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: name || 'Guest Client',
        phone: phone || undefined,
        email: email || undefined,
        source: source || 'reception-desk',
      }),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message || data.error || 'Request failed.');
    
    // Add to local state
    const newLead = {
      id: data.leadId || `lead-${Date.now()}`,
      name: name || 'Guest Client',
      phone: phone,
      email: email,
      source: source,
      voucher: '—',
      tier: 'Unclassified',
      visits: 0,
      date: 'Just now'
    };

    cachedLeads.unshift(newLead);
    renderLeadsTable(cachedLeads);

    // Clear form
    document.getElementById('manualName').value = '';
    document.getElementById('manualPhone').value = '';
    document.getElementById('manualEmail').value = '';

    showToast(`✓ Check-in saved! Lead ID: ${newLead.id}`);
  } catch (err) {
    showToast(err.message || 'Lead was not saved.', false);
  }
}

async function handleBatchCsvUpload() {
  const csvText = document.getElementById('csvInputArea').value.trim();
  if (!csvText) {
    showToast('Please paste CSV rows to ingest', false);
    return;
  }

  try {
    const res = await fetch('/ingest/transactions', {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain' },
      body: csvText,
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message || data.error || 'Request failed.');
    showToast(`✓ Ingested batch: ${data.ingested ?? 0} transactions normalized!`);
  } catch (err) {
    showToast(err.message || 'CSV import failed.', false);
  }
}

function loadSampleCsv() {
  const sample = `transaction_id,source_pos,business_date,timestamp,gross_sales,net_sales,discounts_applied,adjustments,taxes_collected,tips,payment_method,auth_code,customer_id,modifiers_json,postal_code,promo_code\ntx-example-1,Manual,2026-10-19,2026-10-19T14:30:00Z,125,125,0,0,0,0,Cash,N/A,example-customer,[],80537,`;
  document.getElementById('csvInputArea').value = sample;
  showToast('Loaded sample transaction CSV rows');
}
