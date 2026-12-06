const CURRENCY_SYMBOLS = {
  PKR: 'Rs ', USD: '$', EUR: '€', GBP: '£', INR: '₹', AED: 'AED ', SAR: 'SAR '
};

const ACCENT_THEMES = {
  blue:   { primary: '#3b82f6', hover: '#2563eb', glow: 'rgba(59, 130, 246, 0.28)' },
  emerald:{ primary: '#10b981', hover: '#059669', glow: 'rgba(16, 185, 129, 0.28)' },
  amber:  { primary: '#f59e0b', hover: '#d97706', glow: 'rgba(245, 158, 11, 0.28)' },
  purple: { primary: '#8b5cf6', hover: '#7c3aed', glow: 'rgba(139, 92, 246, 0.28)' },
  cyan:   { primary: '#06b6d4', hover: '#0891b2', glow: 'rgba(6, 182, 212, 0.28)' }
};

const CHART_PALETTE = ['#3b82f6', '#f59e0b', '#10b981', '#8b5cf6', '#ec4899', '#06b6d4', '#f97316'];

const TAB_META = {
  bill: {
    title: 'Electricity Bill, Slab Tariff & Appliance Estimator',
    subtitle: 'Interactive Donut Chart, progressive slab tiers, auto-save & downloadable CSV/PDF report'
  },
  ohms: {
    title: "Ohm's Law & 3-Phase Electrical Power Solver",
    subtitle: 'Compute Voltage, Current, Resistance, kVA/kW Power & MCB Breaker protection'
  },
  solar: {
    title: 'Solar PV, Net-Metering & Battery Backup Sizing',
    subtitle: 'Design hybrid/off-grid solar arrays, inverter sizing, battery Ah & monthly savings'
  },
  wire: {
    title: 'Wire Gauge & Voltage Drop Analyzer',
    subtitle: 'Check IEC/NEC voltage drop compliance, end-of-line voltage & cable power loss'
  },
  pf: {
    title: 'Power Factor (kVAR) & Capacitor Bank Sizing',
    subtitle: 'Calculate required capacitor bank kVAR to improve Power Factor and eliminate penalties'
  },
  finance: {
    title: 'Loan, Solar Financing & EMI Calculator',
    subtitle: 'Calculate monthly installments, total interest, and principal-to-interest breakdown'
  },
  health: {
    title: 'BMI & Daily Calorie (TDEE) Calculator',
    subtitle: 'Estimate Body Mass Index, Basal Metabolic Rate, and daily calorie targets'
  },
  units: {
    title: 'Universal Engineering & Daily Unit Converter',
    subtitle: 'Instant high-precision conversion across power, energy, length, temperature & data'
  },
  scientific: {
    title: 'Scientific Calculator with Tape History',
    subtitle: 'Supports keyboard typing, trigonometric/log functions & clickable calculation history'
  }
};

// Web Audio subtle click feedback
let soundEnabled = localStorage.getItem('volthub_sound') !== 'off';
function playClickSound() {
  if (!soundEnabled) return;
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(620, ctx.currentTime);
    gain.gain.setValueAtTime(0.03, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.04);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.04);
  } catch {}
}

document.addEventListener('click', (e) => {
  if (e.target.closest('button')) playClickSound();
});

function getCurrency() {
  return CURRENCY_SYMBOLS[document.getElementById('currencySelect').value] || 'Rs ';
}

function formatMoney(num) {
  return getCurrency() + num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

// Accent Color Switcher
function applyAccent(key) {
  const theme = ACCENT_THEMES[key] || ACCENT_THEMES.blue;
  document.documentElement.style.setProperty('--accent-primary', theme.primary);
  document.documentElement.style.setProperty('--accent-hover', theme.hover);
  document.documentElement.style.setProperty('--accent-glow', theme.glow);
  localStorage.setItem('volthub_accent', key);
  document.querySelectorAll('.swatch').forEach(s => {
    s.classList.toggle('active', s.dataset.accent === key);
  });
}

document.querySelectorAll('.swatch').forEach(btn => {
  btn.addEventListener('click', () => applyAccent(btn.dataset.accent));
});
applyAccent(localStorage.getItem('volthub_accent') || 'blue');

// Pin / Favorites Management
let pinnedTabs = JSON.parse(localStorage.getItem('volthub_pins') || '[]');
function syncPinsUI() {
  const pinnedGroup = document.getElementById('pinnedGroup');
  const pinnedContainer = document.getElementById('pinnedNavItems');
  pinnedContainer.innerHTML = '';

  document.querySelectorAll('.pin-btn').forEach(btn => {
    const tab = btn.dataset.pin;
    const isPinned = pinnedTabs.includes(tab);
    btn.classList.toggle('pinned', isPinned);
    btn.title = isPinned ? 'Unpin from Favorites' : 'Pin to Top';
  });

  if (pinnedTabs.length === 0) {
    pinnedGroup.classList.add('hidden');
    return;
  }
  pinnedGroup.classList.remove('hidden');
  pinnedTabs.forEach(tab => {
    const origBtn = document.querySelector(`.nav-item[data-tab="${tab}"]`);
    if (!origBtn) return;
    const clone = origBtn.cloneNode(true);
    clone.addEventListener('click', () => activateTab(tab));
    pinnedContainer.appendChild(clone);
  });
}

document.querySelectorAll('.pin-btn').forEach(btn => {
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    const tab = btn.dataset.pin;
    if (pinnedTabs.includes(tab)) {
      pinnedTabs = pinnedTabs.filter(t => t !== tab);
    } else {
      pinnedTabs.push(tab);
    }
    localStorage.setItem('volthub_pins', JSON.stringify(pinnedTabs));
    syncPinsUI();
  });
});

function activateTab(tab) {
  document.querySelectorAll('.nav-item').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
  document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
  document.getElementById(`panel-${tab}`).classList.add('active');
  document.getElementById('pageTitle').textContent = TAB_META[tab].title;
  document.getElementById('pageSubtitle').textContent = TAB_META[tab].subtitle;
  document.getElementById('sidebar').classList.remove('open');
}

document.querySelectorAll('.nav-item').forEach(btn => {
  btn.addEventListener('click', () => activateTab(btn.dataset.tab));
});

document.getElementById('mobileMenuBtn').addEventListener('click', () => {
  document.getElementById('sidebar').classList.toggle('open');
});

// Theme & Sound Toggles
const savedTheme = localStorage.getItem('volthub_theme') || 'dark';
document.documentElement.setAttribute('data-theme', savedTheme);
function syncThemeUI() {
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  document.getElementById('themeIcon').textContent = isDark ? '☀️' : '🌙';
  document.getElementById('themeLabel').textContent = isDark ? 'Light Mode' : 'Dark Mode';
}
syncThemeUI();

document.getElementById('themeToggle').addEventListener('click', () => {
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const next = isDark ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('volthub_theme', next);
  syncThemeUI();
});

const soundToggleBtn = document.getElementById('soundToggle');
function syncSoundUI() {
  soundToggleBtn.textContent = soundEnabled ? '🔊 Sound: ON' : '🔇 Sound: OFF';
}
syncSoundUI();
soundToggleBtn.addEventListener('click', () => {
  soundEnabled = !soundEnabled;
  localStorage.setItem('volthub_sound', soundEnabled ? 'on' : 'off');
  syncSoundUI();
});

document.getElementById('currencySelect').addEventListener('change', () => {
  localStorage.setItem('volthub_currency', document.getElementById('currencySelect').value);
  renderAppliances();
  calculateLoan();
  calculateSolar();
});
if (localStorage.getItem('volthub_currency')) {
  document.getElementById('currencySelect').value = localStorage.getItem('volthub_currency');
}

// 1. ELECTRICITY BILL & INTERACTIVE SVG DONUT CHART
const DEFAULT_APPLIANCES = [
  { name: 'Inverter AC 1.5 Ton', watts: 1500, qty: 1, hours: 6 },
  { name: 'Ceiling Fan', watts: 75, qty: 4, hours: 14 },
  { name: 'Refrigerator', watts: 250, qty: 1, hours: 12 },
  { name: 'LED Bulbs', watts: 12, qty: 8, hours: 7 }
];

let appliances = JSON.parse(localStorage.getItem('volthub_appliances') || 'null') || DEFAULT_APPLIANCES;

function saveAppliances() {
  localStorage.setItem('volthub_appliances', JSON.stringify(appliances));
}

document.getElementById('appQuickSelect').addEventListener('change', (e) => {
  if (!e.target.value) return;
  const [name, watts] = e.target.value.split('|');
  document.getElementById('appName').value = name;
  document.getElementById('appWatts').value = watts;
});

function computeProgressiveSlabCost(units, baseRate) {
  if (units <= 100) return units * (baseRate * 0.55);
  if (units <= 200) return (100 * baseRate * 0.55) + ((units - 100) * baseRate * 0.75);
  if (units <= 300) return (100 * baseRate * 0.55) + (100 * baseRate * 0.75) + ((units - 200) * baseRate * 0.90);
  return (100 * baseRate * 0.55) + (100 * baseRate * 0.75) + (100 * baseRate * 0.90) + ((units - 300) * baseRate);
}

function renderDonutChart(items, totalMonthlyKwh) {
  const container = document.getElementById('donutChartContainer');
  if (!items.length || totalMonthlyKwh <= 0) {
    container.innerHTML = '<p class="helper-text" style="margin:0;">Add appliances to visualize consumption distribution.</p>';
    return;
  }

  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;
  let circlesHtml = '';
  let legendHtml = '';

  items.forEach((item, idx) => {
    const color = CHART_PALETTE[idx % CHART_PALETTE.length];
    const fraction = item.monthlyKwh / totalMonthlyKwh;
    const strokeLen = fraction * circumference;
    const pct = (fraction * 100).toFixed(1);

    circlesHtml += `
      <circle cx="70" cy="70" r="${radius}" fill="transparent"
        stroke="${color}" stroke-width="18"
        stroke-dasharray="${strokeLen} ${circumference}"
        stroke-dashoffset="${-offset}"
        transform="rotate(-90 70 70)">
        <title>${item.name}: ${item.monthlyKwh.toFixed(1)} kWh (${pct}%)</title>
      </circle>
    `;
    offset += strokeLen;

    legendHtml += `
      <div class="legend-item">
        <div class="legend-left">
          <span class="legend-dot" style="background:${color}"></span>
          <span>${item.name}</span>
        </div>
        <strong class="mono">${pct}%</strong>
      </div>
    `;
  });

  container.innerHTML = `
    <div class="donut-flex">
      <svg width="140" height="140" viewBox="0 0 140 140" style="flex-shrink:0;">
        <circle cx="70" cy="70" r="${radius}" fill="transparent" stroke="rgba(148,163,184,0.15)" stroke-width="18"></circle>
        ${circlesHtml}
        <text x="70" y="67" text-anchor="middle" fill="var(--text-primary)" font-size="14" font-weight="700" font-family="JetBrains Mono, monospace">${Math.round(totalMonthlyKwh)}</text>
        <text x="70" y="83" text-anchor="middle" fill="var(--text-secondary)" font-size="10">kWh/mo</text>
      </svg>
      <div class="donut-legend">${legendHtml}</div>
    </div>
  `;
}

function renderAppliances() {
  const tbody = document.getElementById('applianceTableBody');
  const unitRate = parseFloat(document.getElementById('unitRate').value) || 0;
  const taxPercent = parseFloat(document.getElementById('taxPercent').value) || 0;
  const tariffMode = document.getElementById('tariffMode').value;

  tbody.innerHTML = '';
  let totalWatts = 0;
  let totalDailyKwh = 0;

  const computed = appliances.map((item, index) => {
    const loadW = item.watts * item.qty;
    const dailyKwh = (loadW * item.hours) / 1000;
    const monthlyKwh = dailyKwh * 30;
    totalWatts += loadW;
    totalDailyKwh += dailyKwh;
    return { ...item, index, loadW, dailyKwh, monthlyKwh };
  });

  const totalMonthlyKwh = totalDailyKwh * 30;
  const rawEnergyCost = tariffMode === 'slab'
    ? computeProgressiveSlabCost(totalMonthlyKwh, unitRate)
    : totalMonthlyKwh * unitRate;
  const estimatedBill = rawEnergyCost * (1 + taxPercent / 100);
  const effectiveRate = totalMonthlyKwh > 0 ? (estimatedBill / totalMonthlyKwh) : unitRate * (1 + taxPercent / 100);

  computed.forEach(item => {
    const itemCost = item.monthlyKwh * effectiveRate;
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><strong>${item.name}</strong> <span style="color:var(--text-muted)">(×${item.qty})</span></td>
      <td class="mono">${item.loadW} W</td>
      <td class="mono">${item.hours}h</td>
      <td class="mono">${item.monthlyKwh.toFixed(1)}</td>
      <td class="mono">${formatMoney(itemCost)}</td>
      <td><button class="del-row-btn" data-idx="${item.index}" title="Remove">✕</button></td>
    `;
    tbody.appendChild(tr);
  });

  renderDonutChart(computed, totalMonthlyKwh);

  document.querySelectorAll('.del-row-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      appliances.splice(parseInt(btn.dataset.idx, 10), 1);
      saveAppliances();
      renderAppliances();
    });
  });

  document.getElementById('totalLoadKw').textContent = `${(totalWatts / 1000).toFixed(2)} kW`;
  document.getElementById('dailyKwh').textContent = `${totalDailyKwh.toFixed(2)} kWh`;
  document.getElementById('monthlyKwh').textContent = `${totalMonthlyKwh.toFixed(2)} kWh`;
  document.getElementById('estimatedBill').textContent = formatMoney(estimatedBill);
}

document.getElementById('addApplianceBtn').addEventListener('click', () => {
  const name = document.getElementById('appName').value.trim() || 'Custom Appliance';
  const watts = parseFloat(document.getElementById('appWatts').value);
  const qty = parseInt(document.getElementById('appQty').value, 10) || 1;
  const hours = parseFloat(document.getElementById('appHours').value) || 1;

  if (!watts || watts <= 0) {
    alert('Please enter a valid wattage greater than 0.');
    return;
  }

  appliances.push({ name, watts, qty, hours: Math.min(24, Math.max(0.1, hours)) });
  saveAppliances();
  document.getElementById('appName').value = '';
  document.getElementById('appWatts').value = '';
  document.getElementById('appQuickSelect').value = '';
  renderAppliances();
});

document.getElementById('clearAppliancesBtn').addEventListener('click', () => {
  appliances = [];
  saveAppliances();
  renderAppliances();
});

document.getElementById('loadSampleAppliances').addEventListener('click', () => {
  appliances = [...DEFAULT_APPLIANCES];
  saveAppliances();
  renderAppliances();
});

document.getElementById('exportCsvBtn').addEventListener('click', () => {
  const unitRate = parseFloat(document.getElementById('unitRate').value) || 0;
  const taxPercent = parseFloat(document.getElementById('taxPercent').value) || 0;
  let csv = 'Appliance,Watts,Quantity,Hours/Day,Monthly kWh,Estimated Monthly Cost\n';
  appliances.forEach(a => {
    const mKwh = (a.watts * a.qty * a.hours * 30) / 1000;
    const cost = mKwh * unitRate * (1 + taxPercent / 100);
    csv += `"${a.name}",${a.watts},${a.qty},${a.hours},${mKwh.toFixed(2)},${cost.toFixed(2)}\n`;
  });
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'VoltHub-Ultra-Report.csv';
  link.click();
});

['unitRate', 'taxPercent', 'tariffMode'].forEach(id => {
  document.getElementById(id).addEventListener('input', renderAppliances);
});

// 2. OHM'S LAW
document.getElementById('calcOhmsBtn').addEventListener('click', () => {
  const vIn = parseFloat(document.getElementById('ohmVoltage').value);
  const iIn = parseFloat(document.getElementById('ohmCurrent').value);
  const rIn = parseFloat(document.getElementById('ohmResistance').value);
  const pIn = parseFloat(document.getElementById('ohmPower').value);
  const phase = document.getElementById('ohmPhase').value;
  const pf = phase === 'dc' ? 1 : (parseFloat(document.getElementById('ohmPf').value) || 1);
  const mult = phase === 'ac3' ? Math.sqrt(3) : 1;

  const errEl = document.getElementById('ohmError');
  errEl.classList.add('hidden');

  const known = [!isNaN(vIn), !isNaN(iIn), !isNaN(rIn), !isNaN(pIn)].filter(Boolean).length;
  if (known < 2) {
    errEl.textContent = 'Please enter at least TWO known electrical values to solve.';
    errEl.classList.remove('hidden');
    return;
  }

  let V = vIn, I = iIn, R = rIn, P = pIn;
  if (!isNaN(V) && !isNaN(I)) { R = V / I; P = mult * V * I * pf; }
  else if (!isNaN(V) && !isNaN(R)) { I = V / R; P = mult * V * I * pf; }
  else if (!isNaN(V) && !isNaN(P)) { I = P / (mult * V * pf); R = V / I; }
  else if (!isNaN(I) && !isNaN(R)) { V = I * R; P = mult * V * I * pf; }
  else if (!isNaN(I) && !isNaN(P)) { V = P / (mult * I * pf); R = V / I; }
  else if (!isNaN(R) && !isNaN(P)) { I = Math.sqrt(P / (mult * R * pf)); V = I * R; }

  const kva = (mult * V * I) / 1000;
  document.getElementById('resVoltage').textContent = `${V.toFixed(2)} V`;
  document.getElementById('resCurrent').textContent = `${I.toFixed(2)} A`;
  document.getElementById('resResistance').textContent = `${R.toFixed(2)} Ω`;
  document.getElementById('resPower').textContent = P >= 1000 ? `${(P / 1000).toFixed(2)} kW (${kva.toFixed(2)} kVA)` : `${P.toFixed(2)} W`;

  const standardBreakers = [6, 10, 16, 20, 25, 32, 40, 50, 63, 80, 100, 125, 160, 200];
  const minBreaker = I * 1.25;
  const recBreaker = standardBreakers.find(b => b >= minBreaker) || Math.ceil(minBreaker);
  document.getElementById('breakerRecommendation').innerHTML =
    `<strong>Recommended MCB Breaker Size:</strong> <span class="mono" style="color:var(--electric-amber);font-weight:700;">${recBreaker}A</span> (based on ${I.toFixed(2)}A load × 1.25 safety factor).`;
});

document.getElementById('resetOhmsBtn').addEventListener('click', () => {
  ['ohmVoltage', 'ohmCurrent', 'ohmResistance', 'ohmPower'].forEach(id => document.getElementById(id).value = '');
  document.getElementById('ohmError').classList.add('hidden');
});

// 3. SOLAR
function calculateSolar() {
  const dailyKwh = parseFloat(document.getElementById('solarDailyKwh').value) || 0;
  const peakSun = parseFloat(document.getElementById('solarPeakSun').value) || 5;
  const panelWatt = parseFloat(document.getElementById('solarPanelWatt').value) || 585;
  const efficiency = (parseFloat(document.getElementById('solarEfficiency').value) || 80) / 100;
  const backupHours = parseFloat(document.getElementById('backupHours').value) || 5;
  const batteryVolt = parseFloat(document.getElementById('batteryVolt').value) || 48;
  const batteryDod = (parseFloat(document.getElementById('batteryDod').value) || 80) / 100;
  const unitRate = parseFloat(document.getElementById('unitRate').value) || 45;

  const requiredArrayKw = dailyKwh / (peakSun * efficiency);
  const panelCount = Math.ceil((requiredArrayKw * 1000) / panelWatt);
  const actualArrayKw = (panelCount * panelWatt) / 1000;
  const recommendedInverterKw = Math.ceil(actualArrayKw * 1.15);

  const avgHourlyLoadWatts = (dailyKwh * 1000) / 24;
  const requiredBatteryWh = (avgHourlyLoadWatts * backupHours) / (batteryDod * 0.9);
  const requiredBatteryAh = Math.ceil(requiredBatteryWh / batteryVolt);
  const monthlySavings = dailyKwh * 30 * unitRate;

  document.getElementById('resSolarKw').textContent = `${actualArrayKw.toFixed(2)} kW`;
  document.getElementById('resPanelCount').textContent = `${panelCount} × ${panelWatt}W`;
  document.getElementById('resInverterSize').textContent = `${recommendedInverterKw} kW`;
  document.getElementById('resBatteryAh').textContent = `${requiredBatteryAh} Ah @ ${batteryVolt}V`;
  document.getElementById('solarSummaryNote').innerHTML =
    `<strong>Estimated Monthly Grid Savings:</strong> <span class="mono" style="color:var(--success);font-weight:700;">${formatMoney(monthlySavings)}/mo</span> (~${(dailyKwh * 30).toFixed(0)} kWh generated/month).`;
}
document.getElementById('calcSolarBtn').addEventListener('click', calculateSolar);

// 4. WIRE GAUGE
function calculateWire() {
  const mat = document.getElementById('wireMaterial').value;
  const rho = mat === 'copper' ? 0.0172 : 0.0282;
  const phaseFactor = parseFloat(document.getElementById('wirePhase').value);
  const V = parseFloat(document.getElementById('wireVoltage').value) || 230;
  const I = parseFloat(document.getElementById('wireCurrent').value) || 0;
  const L = parseFloat(document.getElementById('wireLength').value) || 0;
  const area = parseFloat(document.getElementById('wireSize').value) || 4;

  const vDrop = (phaseFactor * rho * L * I) / area;
  const dropPct = (vDrop / V) * 100;
  const endV = Math.max(0, V - vDrop);
  const lossW = vDrop * I;

  document.getElementById('resDropVolts').textContent = `${vDrop.toFixed(2)} V`;
  document.getElementById('resDropPercent').textContent = `${dropPct.toFixed(2)} %`;
  document.getElementById('resEndVoltage').textContent = `${endV.toFixed(2)} V`;
  document.getElementById('resCableLoss').textContent = `${lossW.toFixed(1)} W`;

  const note = document.getElementById('wireStatusNote');
  if (dropPct <= 3) {
    note.innerHTML = `<strong style="color:var(--success);">✔ Optimal Cable Size:</strong> Voltage drop (${dropPct.toFixed(2)}%) is within the strict 3% IEC/NEC branch circuit limit.`;
  } else if (dropPct <= 5) {
    note.innerHTML = `<strong style="color:var(--electric-amber);">⚠ Acceptable for Feeders:</strong> Drop is ${dropPct.toFixed(2)}% (under 5% total limit), consider stepping up one cable size.`;
  } else {
    note.innerHTML = `<strong style="color:var(--danger);">✖ Excessive Voltage Drop:</strong> ${dropPct.toFixed(2)}% exceeds 5%. Increase conductor cross-section (mm²) to prevent overheating.`;
  }
}
document.getElementById('calcWireBtn').addEventListener('click', calculateWire);

// 5. POWER FACTOR
function calculatePf() {
  const kw = parseFloat(document.getElementById('pfLoadKw').value) || 0;
  const currentPf = Math.min(0.99, Math.max(0.1, parseFloat(document.getElementById('pfCurrent').value) || 0.72));
  const targetPf = Math.min(1.0, Math.max(currentPf, parseFloat(document.getElementById('pfTarget').value) || 0.95));

  const phi1 = Math.acos(currentPf);
  const phi2 = Math.acos(targetPf);
  const requiredKvar = kw * (Math.tan(phi1) - Math.tan(phi2));
  const oldKva = kw / currentPf;
  const newKva = kw / targetPf;
  const kvaSaved = oldKva - newKva;

  document.getElementById('resKvar').textContent = `${requiredKvar.toFixed(2)} kVAR`;
  document.getElementById('resOldKva').textContent = `${oldKva.toFixed(2)} kVA`;
  document.getElementById('resNewKva').textContent = `${newKva.toFixed(2)} kVA`;
  document.getElementById('resKvaSaved').textContent = `${kvaSaved.toFixed(2)} kVA`;
}
document.getElementById('calcPfBtn').addEventListener('click', calculatePf);

// 6. LOAN & EMI
function calculateLoan() {
  const P = parseFloat(document.getElementById('loanAmount').value) || 0;
  const annualRate = parseFloat(document.getElementById('loanRate').value) || 0;
  const years = parseFloat(document.getElementById('loanYears').value) || 1;
  const r = annualRate / 12 / 100;
  const n = years * 12;

  const emi = r === 0 ? P / n : (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
  const totalPay = emi * n;
  const totalInt = totalPay - P;
  const principalPct = totalPay > 0 ? (P / totalPay) * 100 : 100;

  document.getElementById('resEmi').textContent = formatMoney(emi);
  document.getElementById('resTotalInterest').textContent = formatMoney(totalInt);
  document.getElementById('resTotalPayment').textContent = formatMoney(totalPay);
  document.getElementById('resInterestRatio').textContent = `${P > 0 ? ((totalInt / P) * 100).toFixed(1) : 0}%`;
  document.getElementById('loanRatioBar').style.width = `${principalPct}%`;
}
document.getElementById('calcLoanBtn').addEventListener('click', calculateLoan);

// 7. HEALTH
function calculateHealth() {
  const gender = document.getElementById('healthGender').value;
  const age = parseFloat(document.getElementById('healthAge').value) || 25;
  const weight = parseFloat(document.getElementById('healthWeight').value) || 70;
  const heightCm = parseFloat(document.getElementById('healthHeight').value) || 170;
  const activity = parseFloat(document.getElementById('healthActivity').value) || 1.55;

  const heightM = heightCm / 100;
  const bmi = weight / (heightM * heightM);
  let category = 'Normal Weight';
  if (bmi < 18.5) category = 'Underweight';
  else if (bmi >= 25 && bmi < 30) category = 'Overweight';
  else if (bmi >= 30) category = 'Obese';

  const bmr = (10 * weight) + (6.25 * heightCm) - (5 * age) + (gender === 'male' ? 5 : -161);
  const tdee = bmr * activity;

  document.getElementById('resBmi').textContent = bmi.toFixed(1);
  document.getElementById('resBmiCat').textContent = category;
  document.getElementById('resBmr').textContent = `${Math.round(bmr).toLocaleString()} kcal`;
  document.getElementById('resTdee').textContent = `${Math.round(tdee).toLocaleString()} kcal`;
}
document.getElementById('calcHealthBtn').addEventListener('click', calculateHealth);

// 8. UNIT CONVERTER
const UNIT_DEFS = {
  power: {
    units: { 'Watts (W)': 1, 'Kilowatts (kW)': 1000, 'Megawatts (MW)': 1e6, 'Horsepower (HP)': 745.699872, 'BTU/hour': 0.29307107 }
  },
  energy: {
    units: { 'Watt-hours (Wh)': 1, 'Kilowatt-hours (kWh)': 1000, 'Megawatt-hours (MWh)': 1e6, 'Joules (J)': 1 / 3600, 'Kilocalories (kcal)': 1.16222, 'BTU': 0.293071 }
  },
  length: {
    units: { 'Millimeters (mm)': 0.001, 'Centimeters (cm)': 0.01, 'Meters (m)': 1, 'Kilometers (km)': 1000, 'Inches (in)': 0.0254, 'Feet (ft)': 0.3048, 'Yards (yd)': 0.9144, 'Miles (mi)': 1609.344 }
  },
  data: {
    units: { 'Bytes (B)': 1, 'Kilobytes (KB)': 1024, 'Megabytes (MB)': 1024 ** 2, 'Gigabytes (GB)': 1024 ** 3, 'Terabytes (TB)': 1024 ** 4 }
  },
  temperature: {
    units: { 'Celsius (°C)': 'C', 'Fahrenheit (°F)': 'F', 'Kelvin (K)': 'K' }
  }
};

function populateUnits() {
  const cat = document.getElementById('unitCategory').value;
  const fromSel = document.getElementById('unitFrom');
  const toSel = document.getElementById('unitTo');
  const keys = Object.keys(UNIT_DEFS[cat].units);
  fromSel.innerHTML = keys.map(k => `<option value="${k}">${k}</option>`).join('');
  toSel.innerHTML = keys.map((k, idx) => `<option value="${k}" ${idx === 1 ? 'selected' : ''}>${k}</option>`).join('');
  convertUnits();
}

function convertUnits() {
  const cat = document.getElementById('unitCategory').value;
  const val = parseFloat(document.getElementById('unitInputVal').value);
  const fromUnit = document.getElementById('unitFrom').value;
  const toUnit = document.getElementById('unitTo').value;
  const outEl = document.getElementById('unitOutputVal');
  if (isNaN(val)) { outEl.value = ''; return; }

  if (cat === 'temperature') {
    let celsius = val;
    if (fromUnit.includes('°F')) celsius = (val - 32) * (5 / 9);
    else if (fromUnit.includes('K')) celsius = val - 273.15;
    let res = celsius;
    if (toUnit.includes('°F')) res = (celsius * 9) / 5 + 32;
    else if (toUnit.includes('K')) res = celsius + 273.15;
    outEl.value = res.toFixed(4).replace(/\.?0+$/, '');
    return;
  }

  const map = UNIT_DEFS[cat].units;
  const result = (val * map[fromUnit]) / map[toUnit];
  outEl.value = Number(result.toPrecision(8)).toString();
}

document.getElementById('unitCategory').addEventListener('change', populateUnits);
document.getElementById('unitInputVal').addEventListener('input', convertUnits);
document.getElementById('unitFrom').addEventListener('change', convertUnits);
document.getElementById('unitTo').addEventListener('change', convertUnits);
document.getElementById('swapUnitsBtn').addEventListener('click', () => {
  const f = document.getElementById('unitFrom');
  const t = document.getElementById('unitTo');
  const temp = f.value; f.value = t.value; t.value = temp;
  convertUnits();
});

// 9. SCIENTIFIC CALCULATOR
let sciExpr = '';
let sciTape = [];
const sciScreen = document.getElementById('sciScreen');
const sciHistory = document.getElementById('sciHistory');

function renderSciTape() {
  const list = document.getElementById('sciTapeList');
  if (!sciTape.length) {
    list.innerHTML = '<p class="helper-text">No calculations yet. Click any result to reuse it.</p>';
    return;
  }
  list.innerHTML = sciTape.map(item => `
    <div class="history-item" data-res="${item.res}">
      <small>${item.expr}</small>
      <strong>= ${item.res}</strong>
    </div>
  `).join('');
  list.querySelectorAll('.history-item').forEach(el => {
    el.addEventListener('click', () => {
      sciExpr += el.dataset.res;
      sciScreen.value = sciExpr;
    });
  });
}

function evaluateSci() {
  if (!sciExpr) return;
  try {
    const sanitized = sciExpr
      .replace(/sin\(/g, 'Math.sin(Math.PI/180*')
      .replace(/cos\(/g, 'Math.cos(Math.PI/180*')
      .replace(/tan\(/g, 'Math.tan(Math.PI/180*')
      .replace(/log\(/g, 'Math.log10(')
      .replace(/ln\(/g, 'Math.log(')
      .replace(/sqrt\(/g, 'Math.sqrt(')
      .replace(/PI/g, 'Math.PI')
      .replace(/E/g, 'Math.E')
      .replace(/\^/g, '**');
    const result = Function(`"use strict"; return (${sanitized})`)();
    const formatted = Number(result.toPrecision(10)).toString();
    sciTape.unshift({ expr: sciExpr, res: formatted });
    if (sciTape.length > 15) sciTape.pop();
    renderSciTape();
    sciHistory.textContent = `${sciExpr} =`;
    sciExpr = formatted;
    sciScreen.value = sciExpr;
  } catch {
    sciScreen.value = 'Syntax Error';
    sciExpr = '';
  }
}

document.querySelectorAll('.sci-keypad .key').forEach(btn => {
  btn.addEventListener('click', () => {
    const val = btn.dataset.val;
    const action = btn.dataset.action;
    if (action === 'clear') { sciExpr = ''; sciScreen.value = '0'; sciHistory.textContent = ''; }
    else if (action === 'back') { sciExpr = sciExpr.slice(0, -1); sciScreen.value = sciExpr || '0'; }
    else if (action === 'eval') { evaluateSci(); }
    else if (val) { sciExpr += val; sciScreen.value = sciExpr; }
  });
});

document.addEventListener('keydown', (e) => {
  if (!document.getElementById('panel-scientific').classList.contains('active')) return;
  if ('0123456789+-*/().^%'.includes(e.key)) {
    sciExpr += e.key;
    sciScreen.value = sciExpr;
  } else if (e.key === 'Enter') {
    e.preventDefault();
    evaluateSci();
  } else if (e.key === 'Backspace') {
    sciExpr = sciExpr.slice(0, -1);
    sciScreen.value = sciExpr || '0';
  } else if (e.key === 'Escape') {
    sciExpr = '';
    sciScreen.value = '0';
  }
});

syncPinsUI();
renderAppliances();
calculateSolar();
calculateWire();
calculatePf();
calculateLoan();
calculateHealth();
populateUnits();
renderSciTape();


// PWA Service Worker & Install Prompt Handler
if ('serviceWorker' in navigator && (window.location.protocol === 'https:' || window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

let deferredInstallPrompt = null;
const installAppBtn = document.getElementById('installAppBtn');

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
  installAppBtn.classList.remove('hidden');
});

installAppBtn.addEventListener('click', async () => {
  if (!deferredInstallPrompt) return;
  deferredInstallPrompt.prompt();
  const { outcome } = await deferredInstallPrompt.userChoice;
  if (outcome === 'accepted') {
    installAppBtn.classList.add('hidden');
  }
  deferredInstallPrompt = null;
});

window.addEventListener('appinstalled', () => {
  installAppBtn.classList.add('hidden');
  deferredInstallPrompt = null;
});
