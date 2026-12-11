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

const STANDEE_EXPORT_SPECS = {
  '4x6': { width: 1200, height: 1800, label: '4" × 6" · 300 DPI print-ready', qrSize: 640 },
  '5x7': { width: 1500, height: 2100, label: '5" × 7" · 300 DPI print-ready', qrSize: 760 },
  cling: { width: 1200, height: 1200, label: '4" × 4" Window Cling · 300 DPI', qrSize: 520 },
};

function getStandeeScanUrl() {
  const currentCat = getStoredCategory();
  return `${window.location.origin}/games.html?src=standee&cat=${encodeURIComponent(currentCat)}`;
}

function updateResolutionMeta() {
  const meta = document.getElementById('standeeResolutionMeta');
  const spec = STANDEE_EXPORT_SPECS[currentStandeeSize] || STANDEE_EXPORT_SPECS['4x6'];
  if (meta) {
    meta.textContent = `PNG export: ${spec.width} × ${spec.height} px · ${spec.label}`;
  }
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

  updateResolutionMeta();
  showToast(`Switched standee format to ${size.toUpperCase()}`);
}

function renderStandeeQr() {
  const qrBox = document.getElementById('standeeQrCodeTarget');
  if (!qrBox) return;

  qrBox.innerHTML = '';
  const scanUrl = getStandeeScanUrl();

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
    qrBox.innerHTML = `
      <img src="https://api.qrserver.com/v1/create-qr-code/?size=140x140&data=${encodeURIComponent(scanUrl)}" alt="QR Code" class="w-full h-full object-contain rounded-lg" />
    `;
  }

  updateResolutionMeta();
}

function buildHighResQrCanvas(url, size) {
  return new Promise((resolve, reject) => {
    if (window.QRCode) {
      const host = document.createElement('div');
      host.style.position = 'fixed';
      host.style.left = '-99999px';
      host.style.top = '-99999px';
      host.style.visibility = 'hidden';
      document.body.appendChild(host);

      try {
        new QRCode(host, {
          text: url,
          width: size,
          height: size,
          colorDark: '#1C1917',
          colorLight: '#FFFFFF',
          correctLevel: QRCode.CorrectLevel.H,
        });

        const canvas = host.querySelector('canvas');
        if (canvas) {
          const copy = document.createElement('canvas');
          copy.width = canvas.width;
          copy.height = canvas.height;
          const copyCtx = copy.getContext('2d');
          copyCtx.imageSmoothingEnabled = false;
          copyCtx.drawImage(canvas, 0, 0);
          host.remove();
          resolve(copy);
          return;
        }

        const img = host.querySelector('img');
        if (img) {
          const finishFromImg = () => {
            const copy = document.createElement('canvas');
            copy.width = size;
            copy.height = size;
            const copyCtx = copy.getContext('2d');
            copyCtx.imageSmoothingEnabled = false;
            copyCtx.drawImage(img, 0, 0, size, size);
            host.remove();
            resolve(copy);
          };
          if (img.complete && img.naturalWidth > 0) {
            finishFromImg();
          } else {
            img.onload = finishFromImg;
            img.onerror = () => {
              host.remove();
              reject(new Error('QR image failed to render'));
            };
          }
          return;
        }

        host.remove();
        reject(new Error('QR canvas not available'));
      } catch (err) {
        host.remove();
        reject(err);
      }
      return;
    }

    const fallbackImg = new Image();
    fallbackImg.crossOrigin = 'anonymous';
    fallbackImg.onload = () => {
      const copy = document.createElement('canvas');
      copy.width = size;
      copy.height = size;
      const copyCtx = copy.getContext('2d');
      copyCtx.imageSmoothingEnabled = false;
      copyCtx.drawImage(fallbackImg, 0, 0, size, size);
      resolve(copy);
    };
    fallbackImg.onerror = () => reject(new Error('QR library unavailable'));
    fallbackImg.src = `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(url)}`;
  });
}

function drawRoundedRectPath(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

function wrapCanvasLines(ctx, text, maxWidth, maxLines) {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines = [];
  let current = words[0];

  for (let i = 1; i < words.length; i++) {
    const candidate = `${current} ${words[i]}`;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      lines.push(current);
      current = words[i];
      if (maxLines && lines.length >= maxLines - 1) {
        const remaining = [current, ...words.slice(i + 1)].join(' ');
        let clipped = remaining;
        while (clipped.length > 1 && ctx.measureText(`${clipped}…`).width > maxWidth) {
          clipped = clipped.slice(0, -1);
        }
        lines.push(ctx.measureText(remaining).width <= maxWidth ? remaining : `${clipped}…`);
        return lines;
      }
    }
  }
  lines.push(current);
  return lines;
}

function triggerCanvasPngDownload(canvas, filename) {
  return new Promise((resolve, reject) => {
    const downloadUrl = (href, revokeAfter) => {
      const link = document.createElement('a');
      link.href = href;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      if (revokeAfter) {
        setTimeout(() => URL.revokeObjectURL(href), 1500);
      }
      resolve();
    };

    if (typeof canvas.toBlob === 'function') {
      canvas.toBlob((blob) => {
        if (!blob) {
          reject(new Error('Could not encode PNG image'));
          return;
        }
        const url = URL.createObjectURL(blob);
        downloadUrl(url, true);
      }, 'image/png');
    } else {
      try {
        downloadUrl(canvas.toDataURL('image/png'), false);
      } catch (err) {
        reject(err);
      }
    }
  });
}

async function downloadStandeePng() {
  const btn = document.getElementById('downloadStandeePngBtn');
  const originalHtml = btn ? btn.innerHTML : '';
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = '<span>⏳ Rendering High-Res PNG...</span>';
  }

  try {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }

    const spec = STANDEE_EXPORT_SPECS[currentStandeeSize] || STANDEE_EXPORT_SPECS['4x6'];
    const { width, height, qrSize } = spec;
    const isCling = currentStandeeSize === 'cling';
    const scale = width / 1200;

    const headline = document.getElementById('standeeHeadlineInput')?.value.trim() || 'Exclusive Guest Perk';
    const offer = document.getElementById('standeeOfferInput')?.value.trim() || 'Claim Your In-Store Reward';
    const cta = document.getElementById('standeeCtaInput')?.value.trim() || 'Scan with phone camera to claim instant perk';
    const scanUrl = getStandeeScanUrl();

    const qrCanvas = await buildHighResQrCanvas(scanUrl, qrSize);

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');

    // Clean warm print canvas background
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, width, height);

    // Subtle decorative outer print border inset
    const margin = Math.round(44 * scale);
    drawRoundedRectPath(ctx, margin, margin, width - margin * 2, height - margin * 2, Math.round(40 * scale));
    ctx.fillStyle = '#FDFBF7';
    ctx.fill();
    ctx.lineWidth = Math.round(4 * scale);
    ctx.strokeStyle = '#E8DFD5';
    ctx.stroke();

    // Subtle top amber accent rule inside card
    const barW = Math.round(140 * scale);
    const barH = Math.round(8 * scale);
    drawRoundedRectPath(ctx, (width - barW) / 2, Math.round((isCling ? 84 : 112) * scale), barW, barH, barH / 2);
    ctx.fillStyle = '#D97706';
    ctx.fill();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';

    // Brand kicker
    const kickerY = Math.round((isCling ? 114 : 154) * scale);
    ctx.fillStyle = '#D97706';
    ctx.font = `800 ${Math.round((isCling ? 26 : 32) * scale)}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText('ECHO LINK VIP', width / 2, kickerY);

    // Headline
    const headlineSize = Math.round((isCling ? 50 : 66) * scale);
    const headlineLineHeight = Math.round(headlineSize * 1.18);
    ctx.fillStyle = '#1C1917';
    ctx.font = `800 ${headlineSize}px "Outfit", "Plus Jakarta Sans", sans-serif`;
    const headlineLines = wrapCanvasLines(ctx, headline, width - margin * 4, 2);
    const headlineStartY = Math.round((isCling ? 164 : 224) * scale);
    headlineLines.forEach((line, idx) => {
      ctx.fillText(line, width / 2, headlineStartY + idx * headlineLineHeight);
    });

    // Centered QR frame with crisp drop shadow & quiet zone
    const framePad = Math.round((isCling ? 34 : 48) * scale);
    const frameSize = qrSize + framePad * 2;
    const frameX = Math.round((width - frameSize) / 2);
    const frameY = Math.round((height - frameSize) / 2 + (isCling ? 6 : -10) * scale);

    ctx.save();
    ctx.shadowColor = 'rgba(28, 25, 23, 0.10)';
    ctx.shadowBlur = Math.round(36 * scale);
    ctx.shadowOffsetY = Math.round(14 * scale);
    drawRoundedRectPath(ctx, frameX, frameY, frameSize, frameSize, Math.round(38 * scale));
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.restore();

    drawRoundedRectPath(ctx, frameX, frameY, frameSize, frameSize, Math.round(38 * scale));
    ctx.lineWidth = Math.round(3 * scale);
    ctx.strokeStyle = '#E8DFD5';
    ctx.stroke();

    // Draw razor-sharp QR code without interpolation blur
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(qrCanvas, frameX + framePad, frameY + framePad, qrSize, qrSize);
    ctx.restore();

    // Offer hook below QR
    const offerSize = Math.round((isCling ? 40 : 52) * scale);
    const offerLineHeight = Math.round(offerSize * 1.2);
    ctx.fillStyle = '#B45309';
    ctx.font = `700 ${offerSize}px "Outfit", "Plus Jakarta Sans", sans-serif`;
    const offerLines = wrapCanvasLines(ctx, offer, width - margin * 4, 2);
    const offerStartY = frameY + frameSize + Math.round((isCling ? 42 : 76) * scale);
    offerLines.forEach((line, idx) => {
      ctx.fillText(line, width / 2, offerStartY + idx * offerLineHeight);
    });

    // CTA subtitle
    const ctaSize = Math.round((isCling ? 26 : 34) * scale);
    const ctaLineHeight = Math.round(ctaSize * 1.35);
    ctx.fillStyle = '#57534E';
    ctx.font = `500 ${ctaSize}px "Plus Jakarta Sans", sans-serif`;
    const ctaLines = wrapCanvasLines(ctx, cta, width - margin * 5, 2);
    const ctaStartY = offerStartY + offerLines.length * offerLineHeight + Math.round((isCling ? 18 : 28) * scale);
    ctaLines.forEach((line, idx) => {
      ctx.fillText(line, width / 2, ctaStartY + idx * ctaLineHeight);
    });

    // Bottom footer note
    ctx.fillStyle = '#A8A29E';
    ctx.font = `600 ${Math.round((isCling ? 20 : 25) * scale)}px ui-monospace, SFMono-Regular, Menlo, monospace`;
    ctx.fillText(
      'No app download required • Instant SMS/Email Pass',
      width / 2,
      height - margin - Math.round((isCling ? 52 : 74) * scale),
    );

    const catSlug = String(getStoredCategory() || 'standee').replace(/[^a-z0-9_-]+/gi, '-').toLowerCase();
    const filename = `echolink-standee-${catSlug}-${currentStandeeSize}-${width}x${height}.png`;
    await triggerCanvasPngDownload(canvas, filename);
    showToast(`Downloaded high-res standee PNG (${width} × ${height} px)`);
  } catch (err) {
    console.error('[standee] PNG export failed:', err);
    showToast('Could not generate standee PNG. Please try again.', false);
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = originalHtml;
    }
  }
}

async function downloadQrOnlyPng() {
  const btn = document.getElementById('downloadQrOnlyPngBtn');
  const originalHtml = btn ? btn.innerHTML : '';
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = '<span>⏳ Exporting...</span>';
  }

  try {
    const outputSize = 1200;
    const quietZone = 96;
    const qrInnerSize = outputSize - quietZone * 2;
    const scanUrl = getStandeeScanUrl();

    const qrCanvas = await buildHighResQrCanvas(scanUrl, qrInnerSize);

    const canvas = document.createElement('canvas');
    canvas.width = outputSize;
    canvas.height = outputSize;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, outputSize, outputSize);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(qrCanvas, quietZone, quietZone, qrInnerSize, qrInnerSize);

    const catSlug = String(getStoredCategory() || 'standee').replace(/[^a-z0-9_-]+/gi, '-').toLowerCase();
    const filename = `echolink-qr-${catSlug}-${outputSize}x${outputSize}.png`;
    await triggerCanvasPngDownload(canvas, filename);
    showToast(`Downloaded high-res QR code PNG (${outputSize} × ${outputSize} px)`);
  } catch (err) {
    console.error('[standee] QR-only PNG export failed:', err);
    showToast('Could not generate QR code PNG. Please try again.', false);
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = originalHtml;
    }
  }
}

function printStandeeSheet() {
  window.print();
}
