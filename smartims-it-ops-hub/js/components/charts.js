// ============================================================================
// SmartIMS IT Operations Hub — Interactive Fluent SVG Chart Library
// ============================================================================

(function (Hub) {
let tooltipEl = null;

function ensureTooltip() {
  if (!tooltipEl) {
    tooltipEl = document.getElementById('chart-tooltip');
    if (!tooltipEl) {
      tooltipEl = document.createElement('div');
      tooltipEl.id = 'chart-tooltip';
      tooltipEl.className = 'chart-tooltip';
      document.body.appendChild(tooltipEl);
    }
  }
  return tooltipEl;
}

function showTooltip(e, html) {
  const tip = ensureTooltip();
  tip.innerHTML = html;
  tip.style.display = 'block';
  tip.style.left = `${Math.min(e.clientX + 12, window.innerWidth - 190)}px`;
  tip.style.top = `${Math.max(e.clientY - 34, 8)}px`;
}

function hideTooltip() {
  const tip = ensureTooltip();
  tip.style.display = 'none';
}

function polarToCartesian(cx, cy, r, angleDeg) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad)
  };
}

function describeArcSlice(cx, cy, rOuter, rInner, startAngle, endAngle) {
  const largeArc = endAngle - startAngle > 180 ? 1 : 0;
  const p1 = polarToCartesian(cx, cy, rOuter, endAngle);
  const p2 = polarToCartesian(cx, cy, rOuter, startAngle);
  const p3 = polarToCartesian(cx, cy, rInner, startAngle);
  const p4 = polarToCartesian(cx, cy, rInner, endAngle);
  return [
    `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`,
    `A ${rOuter} ${rOuter} 0 ${largeArc} 0 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`,
    `L ${p3.x.toFixed(2)} ${p3.y.toFixed(2)}`,
    `A ${rInner} ${rInner} 0 ${largeArc} 1 ${p4.x.toFixed(2)} ${p4.y.toFixed(2)}`,
    'Z'
  ].join(' ');
}

/**
 * Renders an interactive Pie/Donut Chart with legend and optional click drill-down.
 */
Hub.renderDonutChart = function renderDonutChart(container, data, options = {}) {
  const { centerLabel = 'Total', innerRatio = 0.56, onSliceClick = null } = options;
  const total = data.reduce((s, d) => s + (d.value || 0), 0) || 1;
  const size = 160;
  const cx = size / 2;
  const cy = size / 2;
  const rOuter = 70;
  const rInner = rOuter * innerRatio;

  let currentAngle = 0;
  const svgNS = 'http://www.w3.org/2000/svg';
  const wrap = document.createElement('div');
  wrap.style.cssText = 'display:flex;align-items:center;gap:14px;width:100%;flex-wrap:wrap;justify-content:center;';

  const svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${size} ${size}`);
  svg.setAttribute('width', '156');
  svg.setAttribute('height', '156');
  svg.style.flexShrink = '0';

  data.forEach((item) => {
    const val = item.value || 0;
    if (val <= 0) return;
    const sweep = (val / total) * 360;
    const safeSweep = sweep >= 359.9 ? 359.5 : sweep;
    const path = document.createElementNS(svgNS, 'path');
    path.setAttribute('d', describeArcSlice(cx, cy, rOuter, rInner, currentAngle, currentAngle + safeSweep));
    path.setAttribute('fill', item.color || 'var(--chart-1)');
    path.setAttribute('stroke', 'var(--color-bg-surface-secondary)');
    path.setAttribute('stroke-width', '1.8');
    path.style.cursor = onSliceClick ? 'pointer' : 'default';
    path.style.transition = 'opacity 0.15s ease, transform 0.15s ease';
    path.style.transformOrigin = `${cx}px ${cy}px`;

    const pct = Math.round((val / total) * 100);
    path.addEventListener('mousemove', (e) => {
      path.style.opacity = '0.88';
      path.style.transform = 'scale(1.03)';
      showTooltip(e, `<strong>${item.label}</strong><br>${val} (${pct}%)`);
    });
    path.addEventListener('mouseleave', () => {
      path.style.opacity = '1';
      path.style.transform = 'scale(1)';
      hideTooltip();
    });
    if (onSliceClick) {
      path.addEventListener('click', () => onSliceClick(item));
    }

    svg.appendChild(path);
    currentAngle += sweep;
  });

  if (innerRatio > 0) {
    const txtVal = document.createElementNS(svgNS, 'text');
    txtVal.setAttribute('x', cx);
    txtVal.setAttribute('y', cy - 2);
    txtVal.setAttribute('text-anchor', 'middle');
    txtVal.setAttribute('fill', 'var(--color-text-primary)');
    txtVal.setAttribute('font-size', '18');
    txtVal.setAttribute('font-weight', '700');
    txtVal.textContent = total;
    svg.appendChild(txtVal);

    const txtLbl = document.createElementNS(svgNS, 'text');
    txtLbl.setAttribute('x', cx);
    txtLbl.setAttribute('y', cy + 14);
    txtLbl.setAttribute('text-anchor', 'middle');
    txtLbl.setAttribute('fill', 'var(--color-text-tertiary)');
    txtLbl.setAttribute('font-size', '10');
    txtLbl.textContent = centerLabel;
    svg.appendChild(txtLbl);
  }

  const legend = document.createElement('div');
  legend.className = 'chart-legend';
  legend.style.flex = '1 1 120px';
  legend.style.flexDirection = 'column';
  legend.style.gap = '6px';

  data.forEach((item) => {
    const pct = Math.round(((item.value || 0) / total) * 100);
    const row = document.createElement('div');
    row.className = 'legend-item';
    row.style.justifyContent = 'space-between';
    row.innerHTML = `
      <span style="display:inline-flex;align-items:center;gap:6px;">
        <span class="legend-swatch" style="background:${item.color || 'var(--chart-1)'}"></span>
        <span>${item.label}</span>
      </span>
      <strong>${item.value} <span style="color:var(--color-text-tertiary);font-weight:400;">(${pct}%)</span></strong>
    `;
    if (onSliceClick) {
      row.addEventListener('click', () => onSliceClick(item));
    }
    legend.appendChild(row);
  });

  wrap.appendChild(svg);
  wrap.appendChild(legend);
  container.innerHTML = '';
  container.appendChild(wrap);
};

/**
 * Renders an interactive Vertical Bar Chart.
 */
Hub.renderBarChart = function renderBarChart(container, data, options = {}) {
  const { color = 'var(--chart-1)', onBarClick = null, height = 175 } = options;
  const svgNS = 'http://www.w3.org/2000/svg';
  const width = 340;
  const pad = { top: 18, right: 12, bottom: 26, left: 30 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;
  const maxVal = Math.max(...data.map((d) => d.value || 0), 1);

  const svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
  svg.style.width = '100%';
  svg.style.height = `${height}px`;

  // Horizontal grid lines
  for (let i = 0; i <= 4; i++) {
    const y = pad.top + (plotH / 4) * i;
    const val = Math.round(maxVal * (1 - i / 4));
    const line = document.createElementNS(svgNS, 'line');
    line.setAttribute('x1', pad.left);
    line.setAttribute('x2', width - pad.right);
    line.setAttribute('y1', y);
    line.setAttribute('y2', y);
    line.setAttribute('stroke', 'var(--chart-grid)');
    svg.appendChild(line);

    const lbl = document.createElementNS(svgNS, 'text');
    lbl.setAttribute('x', pad.left - 5);
    lbl.setAttribute('y', y + 3);
    lbl.setAttribute('text-anchor', 'end');
    lbl.setAttribute('fill', 'var(--color-text-tertiary)');
    lbl.setAttribute('font-size', '9.5');
    lbl.textContent = val;
    svg.appendChild(lbl);
  }

  const slotW = plotW / Math.max(data.length, 1);
  const barW = Math.min(28, slotW * 0.56);

  data.forEach((item, idx) => {
    const barH = ((item.value || 0) / maxVal) * plotH;
    const x = pad.left + idx * slotW + (slotW - barW) / 2;
    const y = pad.top + plotH - barH;

    const rect = document.createElementNS(svgNS, 'rect');
    rect.setAttribute('x', x);
    rect.setAttribute('y', y);
    rect.setAttribute('width', barW);
    rect.setAttribute('height', Math.max(barH, 2));
    rect.setAttribute('rx', '4');
    rect.setAttribute('fill', item.color || color);
    rect.style.cursor = onBarClick ? 'pointer' : 'default';
    rect.style.transition = 'opacity 0.14s ease';

    rect.addEventListener('mousemove', (e) => {
      rect.style.opacity = '0.82';
      showTooltip(e, `<strong>${item.label}</strong>: ${item.value}`);
    });
    rect.addEventListener('mouseleave', () => {
      rect.style.opacity = '1';
      hideTooltip();
    });
    if (onBarClick) {
      rect.addEventListener('click', () => onBarClick(item));
    }
    svg.appendChild(rect);

    const valTxt = document.createElementNS(svgNS, 'text');
    valTxt.setAttribute('x', x + barW / 2);
    valTxt.setAttribute('y', y - 4);
    valTxt.setAttribute('text-anchor', 'middle');
    valTxt.setAttribute('fill', 'var(--color-text-secondary)');
    valTxt.setAttribute('font-size', '9.5');
    valTxt.setAttribute('font-weight', '600');
    valTxt.textContent = item.value;
    svg.appendChild(valTxt);

    const xTxt = document.createElementNS(svgNS, 'text');
    xTxt.setAttribute('x', x + barW / 2);
    xTxt.setAttribute('y', height - 8);
    xTxt.setAttribute('text-anchor', 'middle');
    xTxt.setAttribute('fill', 'var(--color-text-tertiary)');
    xTxt.setAttribute('font-size', '10');
    xTxt.textContent = item.label;
    svg.appendChild(xTxt);
  });

  container.innerHTML = '';
  container.appendChild(svg);
}

/**
 * Renders an interactive Horizontal Bar Chart (great for Top Categories & Locations).
 */
Hub.renderHorizontalBarChart = function renderHorizontalBarChart(container, data, options = {}) {
  const { onBarClick = null } = options;
  const maxVal = Math.max(...data.map((d) => d.value || 0), 1);

  const list = document.createElement('div');
  list.style.cssText = 'display:flex;flex-direction:column;gap:9px;width:100%;';

  data.forEach((item) => {
    const pct = Math.round(((item.value || 0) / maxVal) * 100);
    const row = document.createElement('div');
    row.style.cssText = `display:flex;flex-direction:column;gap:3px;${onBarClick ? 'cursor:pointer;' : ''}`;
    row.innerHTML = `
      <div style="display:flex;justify-content:space-between;font-size:12px;">
        <span style="font-weight:600;color:var(--color-text-primary);">${item.label}</span>
        <span style="font-weight:700;color:var(--color-text-secondary);">${item.value}</span>
      </div>
      <div class="progress-track">
        <div class="progress-fill" style="width:${pct}%;background:${item.color || 'var(--chart-1)'};transition:width 0.3s ease;"></div>
      </div>
    `;
    row.addEventListener('mousemove', (e) => showTooltip(e, `<strong>${item.label}</strong>: ${item.value}`));
    row.addEventListener('mouseleave', hideTooltip);
    if (onBarClick) {
      row.addEventListener('click', () => onBarClick(item));
    }
    list.appendChild(row);
  });

  container.innerHTML = '';
  container.appendChild(list);
}

/**
 * Renders an interactive Multi/Single Series Line + Area Trend Chart.
 */
Hub.renderLineChart = function renderLineChart(container, data, seriesConfig, options = {}) {
  const { height = 175 } = options;
  const svgNS = 'http://www.w3.org/2000/svg';
  const width = 380;
  const pad = { top: 14, right: 14, bottom: 24, left: 28 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const allValues = [];
  data.forEach((d) => {
    seriesConfig.forEach((s) => allValues.push(d[s.key] || 0));
  });
  const maxVal = Math.max(...allValues, 1);
  const minVal = 0;

  const wrap = document.createElement('div');
  wrap.style.cssText = 'display:flex;flex-direction:column;gap:8px;width:100%;';

  const svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
  svg.style.width = '100%';
  svg.style.height = `${height}px`;

  for (let i = 0; i <= 4; i++) {
    const y = pad.top + (plotH / 4) * i;
    const val = Math.round(maxVal * (1 - i / 4));
    const line = document.createElementNS(svgNS, 'line');
    line.setAttribute('x1', pad.left);
    line.setAttribute('x2', width - pad.right);
    line.setAttribute('y1', y);
    line.setAttribute('y2', y);
    line.setAttribute('stroke', 'var(--chart-grid)');
    svg.appendChild(line);

    const lbl = document.createElementNS(svgNS, 'text');
    lbl.setAttribute('x', pad.left - 5);
    lbl.setAttribute('y', y + 3);
    lbl.setAttribute('text-anchor', 'end');
    lbl.setAttribute('fill', 'var(--color-text-tertiary)');
    lbl.setAttribute('font-size', '9.5');
    lbl.textContent = val;
    svg.appendChild(lbl);
  }

  const stepX = data.length > 1 ? plotW / (data.length - 1) : plotW;

  seriesConfig.forEach((s) => {
    const pts = data.map((d, idx) => {
      const x = pad.left + idx * stepX;
      const y = pad.top + plotH - (((d[s.key] || 0) - minVal) / (maxVal - minVal || 1)) * plotH;
      return { x, y, raw: d[s.key] || 0, label: d.label };
    });

    if (s.area) {
      const areaPath = document.createElementNS(svgNS, 'path');
      const dStr =
        `M ${pts[0].x.toFixed(1)} ${(pad.top + plotH).toFixed(1)} ` +
        pts.map((p) => `L ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ') +
        ` L ${pts[pts.length - 1].x.toFixed(1)} ${(pad.top + plotH).toFixed(1)} Z`;
      areaPath.setAttribute('d', dStr);
      areaPath.setAttribute('fill', s.color);
      areaPath.setAttribute('opacity', '0.14');
      svg.appendChild(areaPath);
    }

    const poly = document.createElementNS(svgNS, 'polyline');
    poly.setAttribute('fill', 'none');
    poly.setAttribute('stroke', s.color);
    poly.setAttribute('stroke-width', '2.2');
    poly.setAttribute('stroke-linejoin', 'round');
    poly.setAttribute('stroke-linecap', 'round');
    poly.setAttribute('points', pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' '));
    svg.appendChild(poly);

    pts.forEach((p) => {
      const dot = document.createElementNS(svgNS, 'circle');
      dot.setAttribute('cx', p.x);
      dot.setAttribute('cy', p.y);
      dot.setAttribute('r', data.length > 15 ? '2.5' : '3.5');
      dot.setAttribute('fill', s.color);
      dot.style.cursor = 'pointer';
      dot.addEventListener('mousemove', (e) => {
        dot.setAttribute('r', '5');
        showTooltip(e, `<strong>${p.label}</strong><br>${s.label}: ${p.raw}`);
      });
      dot.addEventListener('mouseleave', () => {
        dot.setAttribute('r', data.length > 15 ? '2.5' : '3.5');
        hideTooltip();
      });
      svg.appendChild(dot);
    });
  });

  // X Labels
  data.forEach((d, idx) => {
    const labelText = d.shortLabel !== undefined ? d.shortLabel : d.label;
    if (!labelText) return;
    const x = pad.left + idx * stepX;
    const txt = document.createElementNS(svgNS, 'text');
    txt.setAttribute('x', x);
    txt.setAttribute('y', height - 6);
    txt.setAttribute('text-anchor', 'middle');
    txt.setAttribute('fill', 'var(--color-text-tertiary)');
    txt.setAttribute('font-size', '9.5');
    txt.textContent = labelText;
    svg.appendChild(txt);
  });

  const legend = document.createElement('div');
  legend.className = 'chart-legend';
  seriesConfig.forEach((s) => {
    const item = document.createElement('span');
    item.className = 'legend-item';
    item.innerHTML = `<span class="legend-swatch" style="background:${s.color}"></span><span>${s.label}</span>`;
    legend.appendChild(item);
  });

  wrap.appendChild(svg);
  wrap.appendChild(legend);
  container.innerHTML = '';
  container.appendChild(wrap);
};
})(window.SmartIMSHub = window.SmartIMSHub || {});
