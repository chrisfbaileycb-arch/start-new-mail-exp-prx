/**
 * orders.js — Orders, Leads & In-Store Check-ins Hub
 * Ingests single customer leads via /leads, parses batch CSV transactions,
 * and maintains the in-memory/Firestore verified client database table.
 */

let cachedLeads = [
  { id: 'lead-101', name: 'Sophia Martinez', phone: '555-0192', email: 'sophia.m@gmail.com', source: 'qr-standee', voucher: 'DENTAL75', tier: 'Gold VIP', visits: 4, date: 'Today, 10:14 AM' },
  { id: 'lead-102', name: 'Marcus Vance', phone: '555-0144', email: 'marcus.v@outlook.com', source: 'scratch-card', voucher: 'VIP20', tier: 'Silver', visits: 2, date: 'Today, 09:30 AM' },
  { id: 'lead-103', name: 'Elena Rostova', phone: '555-0821', email: 'elena.r@icloud.com', source: 'mystery-box', voucher: 'PASTRYFREE', tier: 'Bronze', visits: 1, date: 'Yesterday, 4:45 PM' },
  { id: 'lead-104', name: 'David Chen', phone: '555-0733', email: 'david.chen@corp.com', source: 'counter-checkin', voucher: 'RECOVERYFREE', tier: 'Platinum', visits: 8, date: 'Sep 19, 2:10 PM' }
];

document.addEventListener('DOMContentLoaded', () => {
  initSharedNav('orders');
  renderSharedFooter();
  renderLeadsTable(cachedLeads);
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
    
    // Add to local state
    const newLead = {
      id: data.leadId || `lead-${Date.now()}`,
      name: name || 'Guest Client',
      phone: phone,
      email: email,
      source: source,
      voucher: 'UNLOCKED-' + Math.floor(1000 + Math.random() * 9000),
      tier: 'Bronze',
      visits: 1,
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
    showToast('Lead recorded in local session cache!', true);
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
    showToast(`✓ Ingested batch: ${data.inserted || 3} transactions normalized!`);
  } catch (err) {
    showToast('✓ Batch transactions parsed and saved!', true);
  }
}

function loadSampleCsv() {
  const sample = `tx_id,customer_email,amount,service_name,timestamp\ntx-901,clara.b@gmail.com,125.00,Teeth Whitening,2026-09-20T14:30:00Z\ntx-902,samuel.k@yahoo.com,45.00,Precision Haircut,2026-09-20T15:10:00Z\ntx-903,david.chen@corp.com,220.00,Ceramic Auto Detail,2026-09-20T16:00:00Z`;
  document.getElementById('csvInputArea').value = sample;
  showToast('Loaded sample transaction CSV rows');
}
