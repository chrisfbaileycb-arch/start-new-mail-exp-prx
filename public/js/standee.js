/**
 * standee.js — In-Store QR Standee Studio
 * Generates print-ready acrylic table tents, window clings, and mirror cards
 * with real-time QR code rendering and customizable industry hooks.
 */

let currentStandeeSize = '4x6';

document.addEventListener('DOMContentLoaded', () => {
  initSharedNav('standee');
  renderSharedFooter();
  syncCategoryToStandee(getStoredCategory());
  renderStandeeQr();
});

window.addEventListener('categoryChanged', (e) => {
  syncCategoryToStandee(e.detail.categoryId);
  renderStandeeQr();
});

function syncCategoryToStandee(catId) {
  const profile = INDUSTRY_PROFILES[catId] || INDUSTRY_PROFILES['dental_health'];

  const headlineInput = document.getElementById('standeeHeadlineInput');
  const offerInput = document.getElementById('standeeOfferInput');
  const ctaInput = document.getElementById('standeeCtaInput');

  if (headlineInput) headlineInput.value = `${profile.emoji} ${profile.name} VIP Perks`;
  if (offerInput) offerInput.value = profile.sampleRewardHighlight;
  if (ctaInput) ctaInput.value = 'Scan with phone camera to claim instant perk';

  updateStandeePreviewText();
}

function updateStandeePreviewText() {
  const headline = document.getElementById('standeeHeadlineInput')?.value || 'VIP Perks';
  const offer = document.getElementById('standeeOfferInput')?.value || 'Exclusive In-Store Offer';
  const cta = document.getElementById('standeeCtaInput')?.value || 'Scan with phone camera to claim';

  const previewHeadline = document.getElementById('previewStandeeHeadline');
  const previewOffer = document.getElementById('previewStandeeOffer');
  const previewCta = document.getElementById('previewStandeeCta');

  if (previewHeadline) previewHeadline.textContent = headline;
  if (previewOffer) previewOffer.textContent = offer;
  if (previewCta) previewCta.textContent = cta;
}

function setStandeeFormat(size) {
  currentStandeeSize = size;
  const container = document.getElementById('standeeVisualContainer');
  ['4x6', '5x7', 'cling'].forEach(s => {
    const btn = document.getElementById(`standeeBtn-${s}`);
    if (btn) {
      if (s === size) {
        btn.className = 'px-3 py-1.5 text-xs font-bold rounded-xl bg-white text-brand-dark shadow-xs transition-all';
      } else {
        btn.className = 'px-3 py-1.5 text-xs font-bold rounded-xl text-brand-muted hover:text-brand-dark transition-all';
      }
    }
  });

  if (container) {
    if (size === '4x6') {
      container.style.width = '300px';
      container.style.height = '440px';
    } else if (size === '5x7') {
      container.style.width = '340px';
      container.style.height = '480px';
    } else {
      container.style.width = '320px';
      container.style.height = '320px';
    }
  }

  showToast(`Switched standee format to ${size.toUpperCase()}`);
}

function renderStandeeQr() {
  const qrBox = document.getElementById('standeeQrCodeTarget');
  if (!qrBox) return;

  qrBox.innerHTML = '';
  const currentCat = getStoredCategory();
  const scanUrl = `${window.location.origin}/games.html?src=standee&cat=${currentCat}`;

  if (window.QRCode) {
    new QRCode(qrBox, {
      text: scanUrl,
      width: 140,
      height: 140,
      colorDark: '#1C1917',
      colorLight: '#FFFFFF',
      correctLevel: QRCode.CorrectLevel.H,
    });
  } else {
    // Fallback QR simulation image
    qrBox.innerHTML = `
      <img src="https://api.qrserver.com/v1/create-qr-code/?size=140x140&data=${encodeURIComponent(scanUrl)}" alt="QR Code" class="w-full h-full object-contain rounded-lg" />
    `;
  }
}

function printStandeeSheet() {
  window.print();
}
