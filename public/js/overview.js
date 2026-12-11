/**
 * overview.js — Home Screen Overview Controller & Hero D3 Revenue Sparkline
 *
 * Fetches live week-over-week retention revenue metrics from /api/metrics/retention
 * and renders an interactive D3 v7 sparkline inside the Hero Banner, falling back
 * to clearly labeled sector-calibrated example curves when fewer than 2 weeks of
 * POS transactions are stored in the workspace.
 */

const SECTOR_EXAMPLE_SERIES = {
  dental_health: {
    revenues: [11240, 11890, 11520, 12680, 13410, 13950, 14720, 16180],
    retention: [58.2, 60.4, 59.8, 62.5, 64.1, 66.0, 67.8, 71.2],
    repeatCounts: [31, 34, 33, 37, 40, 42, 45, 49],
  },
  salon_barber: {
    revenues: [6420, 6850, 6710, 7290, 7840, 8120, 8690, 9480],
    retention: [61.0, 62.8, 62.1, 64.9, 67.2, 68.5, 70.4, 73.6],
    repeatCounts: [54, 58, 56, 62, 67, 70, 75, 82],
  },
  cafe_bakery: {
    revenues: [4980, 5210, 5430, 5360, 5890, 6180, 6540, 7120],
    retention: [64.5, 65.8, 67.0, 66.4, 68.9, 70.5, 72.1, 74.8],
    repeatCounts: [128, 134, 141, 139, 152, 160, 169, 184],
  },
  boutique_fitness: {
    revenues: [8150, 8420, 8790, 8640, 9320, 9860, 10240, 11190],
    retention: [66.2, 67.4, 68.8, 68.1, 70.6, 72.3, 73.9, 76.4],
    repeatCounts: [68, 71, 74, 73, 79, 84, 88, 96],
  },
  auto_detailing: {
    revenues: [9340, 9780, 9520, 10460, 11120, 11680, 12350, 13490],
    retention: [49.5, 51.2, 50.8, 53.6, 55.9, 57.4, 59.8, 62.7],
    repeatCounts: [22, 24, 23, 26, 28, 30, 32, 35],
  },
  real_estate: {
    revenues: [14800, 15200, 16100, 15900, 17400, 18250, 19100, 21200],
    retention: [44.0, 46.5, 48.2, 47.8, 50.4, 52.1, 54.6, 57.9],
    repeatCounts: [9, 10, 11, 11, 13, 14, 15, 17],
  },
  tattoo_studio: {
    revenues: [5860, 6140, 6020, 6590, 7120, 7480, 7920, 8640],
    retention: [53.4, 55.1, 54.6, 57.8, 60.2, 61.9, 64.0, 66.8],
    repeatCounts: [19, 21, 20, 23, 25, 27, 29, 32],
  },
  general: {
    revenues: [7240, 7590, 7480, 8120, 8650, 9040, 9580, 10420],
    retention: [56.8, 58.3, 57.9, 60.6, 62.8, 64.5, 66.7, 69.5],
    repeatCounts: [46, 49, 48, 53, 57, 60, 64, 70],
  },
};

const SPARKLINE_THEME_STORAGE_KEY = 'echolink_sparkline_theme';

const SPARKLINE_THEMES = {
  amber: {
    id: 'amber',
    label: 'Amber',
    stroke: '#D97706',
    fill: '#F59E0B',
    halo: '#F59E0B',
    bgClass: 'bg-amber-500',
    activeRingClass: 'ring-2 ring-amber-600 ring-offset-2',
  },
  emerald: {
    id: 'emerald',
    label: 'Emerald',
    stroke: '#059669',
    fill: '#10B981',
    halo: '#10B981',
    bgClass: 'bg-emerald-500',
    activeRingClass: 'ring-2 ring-emerald-600 ring-offset-2',
  },
  indigo: {
    id: 'indigo',
    label: 'Indigo',
    stroke: '#4F46E5',
    fill: '#6366F1',
    halo: '#6366F1',
    bgClass: 'bg-indigo-500',
    activeRingClass: 'ring-2 ring-indigo-600 ring-offset-2',
  },
};

function getStoredSparklineTheme() {
  try {
    const saved = localStorage.getItem(SPARKLINE_THEME_STORAGE_KEY);
    if (saved && SPARKLINE_THEMES[saved]) return saved;
  } catch {
    // Ignore storage access restrictions
  }
  return 'amber';
}

const SPARKLINE_RANGE_STORAGE_KEY = 'echolink_sparkline_range';
const VALID_SPARKLINE_RANGES = [4, 8, 12, 24];

function getStoredSparklineRange() {
  try {
    const saved = Number(localStorage.getItem(SPARKLINE_RANGE_STORAGE_KEY));
    if (VALID_SPARKLINE_RANGES.includes(saved)) return saved;
  } catch {
    // Ignore storage access restrictions
  }
  return 8;
}

const heroSparklineState = {
  metricMode: 'revenue', // 'revenue' | 'retention'
  theme: getStoredSparklineTheme(),
  rangeWeeks: getStoredSparklineRange(),
  source: 'example',
  weeks: [],
  liveSummary: null,
  activeIndex: null,
  resizeObserver: null,
};

document.addEventListener('DOMContentLoaded', () => {
  initSharedNav('overview');
  renderSharedFooter();
  const initialCategory = getStoredCategory();
  updateOverviewSectorPreview(initialCategory);
  initHeroSparkline();
});

window.addEventListener('categoryChanged', (e) => {
  const nextCat = e.detail.categoryId;
  updateOverviewSectorPreview(nextCat);
  if (heroSparklineState.source !== 'live') {
    heroSparklineState.weeks = buildExampleWeeks(nextCat, heroSparklineState.rangeWeeks);
    heroSparklineState.activeIndex = heroSparklineState.weeks.length - 1;
    renderHeroSparkline(true);
  }
});

function updateOverviewSectorPreview(catId) {
  const profile = INDUSTRY_PROFILES[catId] || INDUSTRY_PROFILES['dental_health'];
  const sectorSelect = document.getElementById('overviewSectorSelect');
  const vTitle = document.getElementById('overviewVideoTitle');
  const sOffer = document.getElementById('overviewStandeeOffer');
  const pTip = document.getElementById('overviewProTip');

  if (sectorSelect && sectorSelect.value !== profile.id) {
    sectorSelect.value = profile.id;
  }
  if (vTitle) vTitle.textContent = profile.sampleVideoTitle;
  if (sOffer) sOffer.textContent = profile.sampleRewardHighlight;
  if (pTip) pTip.textContent = profile.sampleProTip;
}

function buildExampleWeeks(catId, rangeWeeks = 8) {
  const preset = SECTOR_EXAMPLE_SERIES[catId] || SECTOR_EXAMPLE_SERIES.dental_health;
  const totalWeeks = VALID_SPARKLINE_RANGES.includes(Number(rangeWeeks)) ? Number(rangeWeeks) : 8;
  const baseLen = preset.revenues.length; // 8 anchor weeks
  const fullRevenues = [...preset.revenues];
  const fullRetention = [...preset.retention];
  const fullRepeats = [...preset.repeatCounts];

  // Deterministically extend backwards when 12w or 24w is requested so recent 8 weeks remain identical
  if (totalWeeks > baseLen) {
    const extraCount = totalWeeks - baseLen;
    const revStep = (preset.revenues[baseLen - 1] - preset.revenues[0]) / Math.max(1, baseLen - 1);
    const retStep = (preset.retention[baseLen - 1] - preset.retention[0]) / Math.max(1, baseLen - 1);
    const repStep = (preset.repeatCounts[baseLen - 1] - preset.repeatCounts[0]) / Math.max(1, baseLen - 1);

    for (let k = 1; k <= extraCount; k++) {
      // Gentle deterministic seasonal wave + gradual historical growth trajectory
      const wave = Math.sin(k * 1.15) * 0.035 + Math.cos(k * 0.55) * 0.02;
      const anchorRev = Math.max(preset.revenues[0] * 0.45, preset.revenues[0] - k * revStep * 0.62);
      const revVal = Math.round((anchorRev * (1 + wave)) / 10) * 10;

      const anchorRet = Math.max(24, preset.retention[0] - k * retStep * 0.55);
      const retVal = Math.round((anchorRet + Math.sin(k * 1.1) * 1.2) * 10) / 10;

      const anchorRep = Math.max(4, Math.round(preset.repeatCounts[0] - k * repStep * 0.58 + Math.sin(k * 1.1) * 1.5));

      fullRevenues.unshift(revVal);
      fullRetention.unshift(Math.min(95, Math.max(15, retVal)));
      fullRepeats.unshift(anchorRep);
    }
  }

  const slicedRevenues = fullRevenues.slice(-totalWeeks);
  const slicedRetention = fullRetention.slice(-totalWeeks);
  const slicedRepeats = fullRepeats.slice(-totalWeeks);
  const now = new Date();

  return slicedRevenues.map((rev, idx) => {
    const weeksAgo = totalWeeks - 1 - idx;
    const d = new Date(now.getTime() - weeksAgo * 7 * 24 * 60 * 60 * 1000);
    const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const weekKey = d.toISOString().slice(0, 10);
    return {
      index: idx + 1,
      weekKey,
      label,
      revenue: rev,
      retentionRate: slicedRetention[idx],
      repeatCustomers: slicedRepeats[idx],
    };
  });
}

function formatCurrency(val) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(Number(val || 0));
}

function setHeroSparklineMode(mode) {
  if (mode !== 'revenue' && mode !== 'retention') return;
  heroSparklineState.metricMode = mode;

  const revBtn = document.getElementById('sparklineModeRevenue');
  const retBtn = document.getElementById('sparklineModeRetention');
  if (revBtn && retBtn) {
    const activeCls = 'px-2.5 py-1 rounded-md text-[11px] font-semibold bg-white text-brand-dark shadow-xs transition-colors whitespace-nowrap';
    const inactiveCls = 'px-2.5 py-1 rounded-md text-[11px] font-semibold text-brand-muted hover:text-brand-dark transition-colors whitespace-nowrap';
    revBtn.className = mode === 'revenue' ? activeCls : inactiveCls;
    retBtn.className = mode === 'retention' ? activeCls : inactiveCls;
    revBtn.setAttribute('aria-pressed', String(mode === 'revenue'));
    retBtn.setAttribute('aria-pressed', String(mode === 'retention'));
  }

  renderHeroSparkline(true);
}

function syncSparklineRangeSelect() {
  const select = document.getElementById('sparklineTimeRange');
  if (select && Number(select.value) !== heroSparklineState.rangeWeeks) {
    select.value = String(heroSparklineState.rangeWeeks);
  }
}

async function setHeroSparklineRange(rawWeeks) {
  const nextWeeks = Number(rawWeeks);
  if (!VALID_SPARKLINE_RANGES.includes(nextWeeks)) return;
  heroSparklineState.rangeWeeks = nextWeeks;
  try {
    localStorage.setItem(SPARKLINE_RANGE_STORAGE_KEY, String(nextWeeks));
  } catch {
    // Ignore storage access restrictions
  }
  syncSparklineRangeSelect();
  await loadHeroSparklineData(true);
}

function syncSparklineThemeButtons() {
  Object.values(SPARKLINE_THEMES).forEach((theme) => {
    const btn = document.getElementById(`sparklineTheme-${theme.id}`);
    if (!btn) return;
    const isActive = theme.id === heroSparklineState.theme;
    btn.setAttribute('aria-checked', String(isActive));
    btn.className = isActive
      ? `w-4 h-4 rounded-full ${theme.bgClass} ${theme.activeRingClass} ring-offset-brand-card transition-transform hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-dark`
      : `w-4 h-4 rounded-full ${theme.bgClass} ring-1 ring-black/10 ring-offset-brand-card opacity-75 hover:opacity-100 transition-transform hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-dark`;
  });
}

function setHeroSparklineTheme(themeKey) {
  if (!SPARKLINE_THEMES[themeKey]) return;
  heroSparklineState.theme = themeKey;
  try {
    localStorage.setItem(SPARKLINE_THEME_STORAGE_KEY, themeKey);
  } catch {
    // Ignore storage access restrictions
  }
  syncSparklineThemeButtons();
  renderHeroSparkline(false);
}

async function loadHeroSparklineData(animate) {
  const currentCat = getStoredCategory();
  const rangeWeeks = heroSparklineState.rangeWeeks;

  heroSparklineState.weeks = buildExampleWeeks(currentCat, rangeWeeks);
  heroSparklineState.source = 'example';
  heroSparklineState.activeIndex = heroSparklineState.weeks.length - 1;
  renderHeroSparkline(animate);

  try {
    const res = await fetch(`/api/metrics/retention?weeks=${encodeURIComponent(rangeWeeks)}`);
    if (res.ok) {
      const data = await res.json();
      heroSparklineState.liveSummary = data.summary || null;
      if (data.source === 'live' && Array.isArray(data.weeks) && data.weeks.length >= 2) {
        heroSparklineState.source = 'live';
        heroSparklineState.weeks = data.weeks;
        heroSparklineState.activeIndex = data.weeks.length - 1;
        renderHeroSparkline(animate);
      } else {
        updateSparklineSummary(heroSparklineState.weeks.length - 1);
      }
    }
  } catch {
    // Keep example curve cleanly on network or offline preview
  }
}

async function initHeroSparkline() {
  syncSparklineThemeButtons();
  syncSparklineRangeSelect();
  await loadHeroSparklineData(true);

  const container = document.getElementById('heroRetentionSparkline');
  if (container && typeof ResizeObserver !== 'undefined') {
    heroSparklineState.resizeObserver = new ResizeObserver(() => {
      renderHeroSparkline(false);
    });
    heroSparklineState.resizeObserver.observe(container);
  }
}

function updateSparklineSummary(focusIdx) {
  const weeks = heroSparklineState.weeks;
  if (!weeks || weeks.length === 0) return;

  const idx = Math.max(0, Math.min(weeks.length - 1, focusIdx ?? weeks.length - 1));
  const curr = weeks[idx];
  const prev = idx > 0 ? weeks[idx - 1] : null;
  const isRevenue = heroSparklineState.metricMode === 'revenue';

  const primaryEl = document.getElementById('sparklinePrimaryValue');
  const deltaEl = document.getElementById('sparklineWowDelta');
  const secondaryEl = document.getElementById('sparklineSecondaryMetric');
  const metaSourceEl = document.getElementById('sparklineSourceMeta');
  const hoverReadoutEl = document.getElementById('sparklineHoverReadout');
  const rangeStartEl = document.getElementById('sparklineRangeStart');
  const rangeEndEl = document.getElementById('sparklineRangeEnd');

  if (primaryEl) {
    primaryEl.textContent = isRevenue
      ? formatCurrency(curr.revenue)
      : `${curr.retentionRate.toFixed(1)}%`;
  }

  if (deltaEl) {
    if (!prev) {
      deltaEl.textContent = 'Baseline week';
      deltaEl.className = 'text-xs font-semibold text-brand-muted tabular-nums';
    } else if (isRevenue) {
      const pct = prev.revenue > 0 ? ((curr.revenue - prev.revenue) / prev.revenue) * 100 : 0;
      const sign = pct >= 0 ? '+' : '';
      const arrow = pct >= 0 ? '↑' : '↓';
      deltaEl.textContent = `${arrow} ${sign}${pct.toFixed(1)}% WoW`;
      deltaEl.className = pct >= 0
        ? 'text-xs font-bold text-emerald-700 tabular-nums'
        : 'text-xs font-bold text-rose-700 tabular-nums';
    } else {
      const diff = curr.retentionRate - prev.retentionRate;
      const sign = diff >= 0 ? '+' : '';
      const arrow = diff >= 0 ? '↑' : '↓';
      deltaEl.textContent = `${arrow} ${sign}${diff.toFixed(1)} pts WoW`;
      deltaEl.className = diff >= 0
        ? 'text-xs font-bold text-emerald-700 tabular-nums'
        : 'text-xs font-bold text-rose-700 tabular-nums';
    }
  }

  if (secondaryEl) {
    secondaryEl.textContent = isRevenue
      ? `${curr.retentionRate.toFixed(1)}% repeat rate · ${curr.repeatCustomers} returning`
      : `${formatCurrency(curr.revenue)} weekly revenue · ${curr.repeatCustomers} returning`;
  }

  if (metaSourceEl) {
    metaSourceEl.textContent = heroSparklineState.source === 'live'
      ? `${weeks.length} weeks · Live workspace`
      : `${weeks.length} weeks · Sector example`;
  }

  if (hoverReadoutEl) {
    hoverReadoutEl.textContent = `${curr.label} · ${formatCurrency(curr.revenue)} · ${curr.retentionRate.toFixed(1)}%`;
  }

  if (rangeStartEl) rangeStartEl.textContent = weeks[0].label;
  if (rangeEndEl) rangeEndEl.textContent = weeks[weeks.length - 1].label;
}

function renderHeroSparkline(animatePath) {
  const container = document.getElementById('heroRetentionSparkline');
  const weeks = heroSparklineState.weeks;
  if (!container || !weeks || weeks.length < 2 || typeof window.d3 === 'undefined') return;

  const d3 = window.d3;
  const rect = container.getBoundingClientRect();
  const width = Math.max(240, Math.round(rect.width || 360));
  const height = 104;
  const margin = { top: 12, right: 10, bottom: 10, left: 10 };
  const innerW = width - margin.left - margin.right;
  const innerH = height - margin.top - margin.bottom;

  const isRevenue = heroSparklineState.metricMode === 'revenue';
  const getVal = (d) => (isRevenue ? d.revenue : d.retentionRate);
  const values = weeks.map(getVal);
  const minVal = Math.min(...values);
  const maxVal = Math.max(...values);
  const pad = Math.max((maxVal - minVal) * 0.22, isRevenue ? 250 : 2.5);
  const avgVal = values.reduce((acc, v) => acc + v, 0) / values.length;

  const xScale = d3.scaleLinear().domain([0, weeks.length - 1]).range([0, innerW]);
  const yScale = d3.scaleLinear().domain([Math.max(0, minVal - pad), maxVal + pad * 0.6]).range([innerH, 0]);

  const prefersReducedMotion =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  container.innerHTML = '';

  const svg = d3
    .select(container)
    .append('svg')
    .attr('width', width)
    .attr('height', height)
    .attr('viewBox', `0 0 ${width} ${height}`)
    .attr('role', 'img')
    .attr('aria-label', isRevenue
      ? 'Week-over-week customer retention revenue sparkline'
      : 'Week-over-week repeat customer retention rate sparkline')
    .style('display', 'block')
    .style('overflow', 'visible');

  const activeTheme = SPARKLINE_THEMES[heroSparklineState.theme] || SPARKLINE_THEMES.amber;
  const defs = svg.append('defs');
  const gradId = `heroSparklineFillGrad-${activeTheme.id}`;
  const gradient = defs
    .append('linearGradient')
    .attr('id', gradId)
    .attr('x1', '0%')
    .attr('y1', '0%')
    .attr('x2', '0%')
    .attr('y2', '100%');

  gradient.append('stop').attr('offset', '0%').attr('stop-color', activeTheme.fill).attr('stop-opacity', 0.28);
  gradient.append('stop').attr('offset', '100%').attr('stop-color', activeTheme.fill).attr('stop-opacity', 0.01);

  const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

  // Subtle dashed 8-week average reference line
  g.append('line')
    .attr('x1', 0)
    .attr('x2', innerW)
    .attr('y1', yScale(avgVal))
    .attr('y2', yScale(avgVal))
    .attr('stroke', '#D6CEC4')
    .attr('stroke-width', 1)
    .attr('stroke-dasharray', '3 4');

  // Area fill under sparkline
  const area = d3
    .area()
    .x((_d, i) => xScale(i))
    .y0(innerH)
    .y1((d) => yScale(getVal(d)))
    .curve(d3.curveMonotoneX);

  const areaPath = g
    .append('path')
    .datum(weeks)
    .attr('fill', `url(#${gradId})`)
    .attr('d', area);

  if (animatePath && !prefersReducedMotion) {
    areaPath.attr('opacity', 0).transition().duration(360).ease(d3.easeCubicOut).attr('opacity', 1);
  }

  // Primary sparkline path
  const line = d3
    .line()
    .x((_d, i) => xScale(i))
    .y((d) => yScale(getVal(d)))
    .curve(d3.curveMonotoneX);

  const linePath = g
    .append('path')
    .datum(weeks)
    .attr('fill', 'none')
    .attr('stroke', activeTheme.stroke)
    .attr('stroke-width', 2.5)
    .attr('stroke-linecap', 'round')
    .attr('stroke-linejoin', 'round')
    .attr('d', line);

  if (animatePath && !prefersReducedMotion) {
    const totalLength = linePath.node()?.getTotalLength?.() || 0;
    if (totalLength > 0) {
      linePath
        .attr('stroke-dasharray', `${totalLength} ${totalLength}`)
        .attr('stroke-dashoffset', totalLength)
        .transition()
        .duration(520)
        .ease(d3.easeCubicOut)
        .attr('stroke-dashoffset', 0)
        .on('end', () => linePath.attr('stroke-dasharray', null));
    }
  }

  // Interactive focus guide & active marker
  const focusIndex = heroSparklineState.activeIndex ?? weeks.length - 1;
  const guideLine = g
    .append('line')
    .attr('y1', 0)
    .attr('y2', innerH)
    .attr('stroke', activeTheme.stroke)
    .attr('stroke-opacity', 0.35)
    .attr('stroke-width', 1)
    .attr('stroke-dasharray', '2 3');

  const outerHalo = g
    .append('circle')
    .attr('r', 8)
    .attr('fill', activeTheme.halo)
    .attr('fill-opacity', 0.2);

  const activeDot = g
    .append('circle')
    .attr('r', 4)
    .attr('fill', activeTheme.stroke)
    .attr('stroke', '#FFFFFF')
    .attr('stroke-width', 2);

  const setActivePoint = (idx) => {
    const clamped = Math.max(0, Math.min(weeks.length - 1, idx));
    heroSparklineState.activeIndex = clamped;
    const datum = weeks[clamped];
    const cx = xScale(clamped);
    const cy = yScale(getVal(datum));

    guideLine.attr('x1', cx).attr('x2', cx);
    outerHalo.attr('cx', cx).attr('cy', cy);
    activeDot.attr('cx', cx).attr('cy', cy);
    updateSparklineSummary(clamped);
  };

  setActivePoint(focusIndex);

  // Full-surface invisible scrub overlay for smooth pointer hover/touch
  g.append('rect')
    .attr('width', innerW)
    .attr('height', innerH)
    .attr('fill', 'transparent')
    .style('cursor', 'crosshair')
    .on('pointermove', (event) => {
      const [mx] = d3.pointer(event);
      const rawIdx = Math.round(xScale.invert(mx));
      setActivePoint(rawIdx);
    })
    .on('pointerleave', () => {
      setActivePoint(weeks.length - 1);
    });
}

function escapeCsvCell(value) {
  if (value === null || value === undefined) return '';
  let str = String(value);
  // Neutralize spreadsheet formula injection on non-numeric strings (keep valid signed numbers intact)
  if (typeof value === 'string' && /^[=+\-@\t\r]/.test(str) && !/^-?\d+(\.\d+)?$/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function exportHeroSparklineCsv() {
  const weeks = heroSparklineState.weeks;
  if (!Array.isArray(weeks) || weeks.length === 0) {
    showToast('No retention dataset available to export.', false);
    return;
  }

  const catId = getStoredCategory();
  const profile = INDUSTRY_PROFILES[catId] || INDUSTRY_PROFILES.dental_health;
  const sourceLabel = heroSparklineState.source === 'live' ? 'live_workspace' : 'sector_example';

  const headers = [
    'week_number',
    'week_label',
    'week_start_iso',
    'business_sector',
    'data_source',
    'retained_revenue_usd',
    'wow_revenue_change_pct',
    'retention_rate_pct',
    'wow_retention_change_pts',
    'repeat_customers',
    'total_customers',
    'transactions_count',
  ];

  const rows = [headers.map(escapeCsvCell).join(',')];

  let totalRevenue = 0;
  let totalRetentionSum = 0;
  let totalRepeats = 0;

  weeks.forEach((week, idx) => {
    const prev = idx > 0 ? weeks[idx - 1] : null;
    const rev = Number(week.revenue || 0);
    const ret = Number(week.retentionRate || 0);
    const repeats = Number(week.repeatCustomers || 0);

    totalRevenue += rev;
    totalRetentionSum += ret;
    totalRepeats += repeats;

    const wowRevPct =
      prev && Number(prev.revenue) > 0
        ? (((rev - Number(prev.revenue)) / Number(prev.revenue)) * 100).toFixed(1)
        : '';
    const wowRetPts = prev ? (ret - Number(prev.retentionRate || 0)).toFixed(1) : '';

    const rowValues = [
      week.index ?? idx + 1,
      week.label || `Week ${idx + 1}`,
      week.weekKey || '',
      profile.name,
      sourceLabel,
      rev.toFixed(2),
      wowRevPct,
      ret.toFixed(1),
      wowRetPts,
      repeats,
      week.totalCustomers ?? '',
      week.txCount ?? '',
    ];

    rows.push(rowValues.map(escapeCsvCell).join(','));
  });

  // Period summary row
  const firstWeek = weeks[0];
  const lastWeek = weeks[weeks.length - 1];
  const periodRevChangePct =
    firstWeek && Number(firstWeek.revenue) > 0
      ? (((Number(lastWeek.revenue || 0) - Number(firstWeek.revenue)) / Number(firstWeek.revenue)) * 100).toFixed(1)
      : '';
  const avgRetention = (totalRetentionSum / weeks.length).toFixed(1);
  const periodRetChangePts = firstWeek
    ? (Number(lastWeek.retentionRate || 0) - Number(firstWeek.retentionRate || 0)).toFixed(1)
    : '';

  rows.push(
    [
      'SUMMARY',
      `${weeks.length}w Period`,
      `${firstWeek.weekKey || ''} to ${lastWeek.weekKey || ''}`.trim(),
      profile.name,
      sourceLabel,
      totalRevenue.toFixed(2),
      periodRevChangePct,
      avgRetention,
      periodRetChangePts,
      totalRepeats,
      heroSparklineState.liveSummary?.totalLeads ?? '',
      heroSparklineState.liveSummary?.totalTransactions ?? '',
    ]
      .map(escapeCsvCell)
      .join(','),
  );

  // UTF-8 BOM ensures clean display in Excel & Numbers
  const csvContent = `\uFEFF${rows.join('\r\n')}\r\n`;
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const dateStamp = new Date().toISOString().slice(0, 10);
  const catSlug = String(catId || 'sector').replace(/[^a-z0-9_-]+/gi, '-').toLowerCase();
  const filename = `echolink-retention-report-${catSlug}-${weeks.length}w-${dateStamp}.csv`;

  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);

  showToast(`Downloaded ${weeks.length}-week retention CSV report`);
}

