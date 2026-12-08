// ============================================================================
// SmartIMS IT Operations Hub — Extensible Widget Registry & All 11 Widgets
// ============================================================================
(function (Hub) {
const {
  icon,
  renderDonutChart,
  renderBarChart,
  renderHorizontalBarChart,
  renderLineChart,
  ENTERPRISE_URLS,
  M365_ADMIN_TILES,
  RBAC_ROLES
} = Hub;

// Extensible Widget Registry: supports future widget additions via registerWidget()
const WidgetRegistry = (Hub.WidgetRegistry = []);

function registerWidget(widgetDef) {
  const existingIdx = WidgetRegistry.findIndex((w) => w.id === widgetDef.id);
  if (existingIdx >= 0) {
    WidgetRegistry[existingIdx] = widgetDef;
  } else {
    WidgetRegistry.push(widgetDef);
  }
}
Hub.registerWidget = registerWidget;

function createWidgetShell({ id, title, subtitle, iconName, spanClass, badgeHtml = '', actionsHtml = '' }) {
  const card = document.createElement('section');
  card.className = `widget-card ${spanClass || 'col-span-6'}`;
  card.dataset.widgetId = id;
  card.innerHTML = `
    <div class="widget-header">
      <div class="widget-title-wrap">
        <div class="widget-icon-box">${icon(iconName)}</div>
        <div>
          <h2 class="widget-title">${title}</h2>
          ${subtitle ? `<div class="widget-subtitle">${subtitle}</div>` : ''}
        </div>
      </div>
      <div class="widget-actions">
        ${badgeHtml}
        ${actionsHtml}
      </div>
    </div>
    <div class="widget-body" id="widget-body-${id}"></div>
  `;
  return card;
}

function statusBadge(text) {
  const lower = String(text).toLowerCase();
  if (lower.includes('critical') || lower.includes('p1') || lower.includes('breach') || lower.includes('locked') || lower.includes('not approved') || lower.includes('disabled')) {
    return `<span class="badge badge-danger">${text}</span>`;
  }
  if (lower.includes('high') || lower.includes('p2') || lower.includes('hold') || lower.includes('risk') || lower.includes('suspended') || lower.includes('inactive')) {
    return `<span class="badge badge-warning">${text}</span>`;
  }
  if (lower.includes('resolved') || lower.includes('active') || lower.includes('approved') || lower.includes('met') || lower.includes('healthy')) {
    return `<span class="badge badge-success">${text}</span>`;
  }
  return `<span class="badge badge-info">${text}</span>`;
}

// ============================================================================
// WIDGET 1: ServiceNow Incident Dashboard
// ============================================================================
registerWidget({
  id: 'servicenow',
  category: 'incidents',
  title: 'ServiceNow Incident Dashboard',
  subtitle: 'Live ITSM KPIs, distributions, 30-day trends & ticket drill-down',
  iconName: 'incident',
  spanClass: 'col-span-12',
  render(ctx) {
    const { data, actions, sourceStatus } = ctx;
    const sn = data.serviceNow;
    const card = createWidgetShell({
      id: 'servicenow',
      title: 'ServiceNow Incident Dashboard',
      subtitle: 'Click any KPI card, slice, or bar to drill down into tickets',
      iconName: 'incident',
      spanClass: 'col-span-12',
      badgeHtml: `<span class="badge ${sourceStatus.servicenow.live ? 'badge-success' : 'badge-info'}">${sourceStatus.servicenow.status}</span>`,
      actionsHtml: `
        <button class="fluent-btn fluent-btn-sm" data-snow-drill="all">View All Tickets</button>
        <a class="fluent-btn fluent-btn-sm" href="${ENTERPRISE_URLS.serviceNow}" target="_blank" rel="noopener">Open ServiceNow ${icon('external')}</a>
      `
    });

    const body = card.querySelector('.widget-body');
    const kpiHtml = `
      <div class="kpi-grid kpi-grid-6">
        <div class="kpi-card clickable tone-brand" data-drill-filter="wip">
          <span class="kpi-label">Work In Progress (Overall)</span>
          <div class="kpi-value-row"><span class="kpi-value">${sn.kpis.workInProgress}</span><span class="kpi-trend badge badge-info">Active</span></div>
        </div>
        <div class="kpi-card clickable tone-warning" data-drill-filter="hold">
          <span class="kpi-label">On Hold (Overall)</span>
          <div class="kpi-value-row"><span class="kpi-value">${sn.kpis.onHold}</span><span class="kpi-trend badge badge-warning">Paused</span></div>
        </div>
        <div class="kpi-card clickable tone-purple" data-drill-filter="mine">
          <span class="kpi-label">Assigned To Me</span>
          <div class="kpi-value-row"><span class="kpi-value">${sn.kpis.assignedToMe}</span><span class="kpi-trend badge badge-purple">My Queue</span></div>
        </div>
        <div class="kpi-card clickable tone-brand" data-drill-filter="monthAssigned">
          <span class="kpi-label">Assigned (This Month)</span>
          <div class="kpi-value-row"><span class="kpi-value">${sn.kpis.assignedThisMonth}</span><span class="kpi-trend">Dec MTD</span></div>
        </div>
        <div class="kpi-card clickable tone-success" data-drill-filter="monthResolved">
          <span class="kpi-label">Resolved (This Month)</span>
          <div class="kpi-value-row"><span class="kpi-value">${sn.kpis.resolvedThisMonth}</span><span class="kpi-trend badge badge-success">80.6%</span></div>
        </div>
        <div class="kpi-card clickable tone-danger" data-drill-filter="overdue">
          <span class="kpi-label">Overdue Incidents</span>
          <div class="kpi-value-row"><span class="kpi-value">${sn.kpis.overdue}</span><span class="kpi-trend badge badge-danger">SLA Alert</span></div>
        </div>
      </div>

      <div class="charts-row">
        <div class="chart-panel">
          <div class="chart-panel-header">
            <span class="chart-panel-title">Incident Status Distribution</span>
            <span class="chart-panel-hint">Click slice to drill down</span>
          </div>
          <div class="chart-container" id="snow-pie"></div>
        </div>
        <div class="chart-panel">
          <div class="chart-panel-header">
            <span class="chart-panel-title">Monthly Resolved Incidents</span>
            <span class="chart-panel-hint">Last 6 months</span>
          </div>
          <div class="chart-container" id="snow-monthly-bar"></div>
        </div>
        <div class="chart-panel">
          <div class="chart-panel-header">
            <span class="chart-panel-title">Incident Trend (Last 30 Days)</span>
            <span class="chart-panel-hint">Opened vs Resolved</span>
          </div>
          <div class="chart-container" id="snow-trend-line"></div>
        </div>
        <div class="chart-panel">
          <div class="chart-panel-header">
            <span class="chart-panel-title">Top Categories</span>
            <span class="chart-panel-hint">Click category to filter</span>
          </div>
          <div class="chart-container" id="snow-top-cats"></div>
        </div>
      </div>
    `;
    body.innerHTML = kpiHtml;

    // Bind KPI & header drilldowns
    body.querySelectorAll('[data-drill-filter]').forEach((el) => {
      el.addEventListener('click', () => {
        const key = el.dataset.drillFilter;
        const map = {
          wip: { title: 'Work In Progress Incidents', fn: (i) => i.state === 'Work in Progress' },
          hold: { title: 'On Hold Incidents', fn: (i) => i.state === 'On Hold' },
          mine: { title: `Assigned To ${ctx.user.displayName}`, fn: (i) => i.assignedToMe },
          monthAssigned: { title: 'Assigned Incidents (This Month)', fn: () => true },
          monthResolved: { title: 'Resolved Incidents (This Month)', fn: (i) => i.state === 'Resolved' || i.state === 'Closed' },
          overdue: { title: 'Overdue / SLA Breached Incidents', fn: (i) => i.overdue }
        };
        const rule = map[key] || { title: 'All Incidents', fn: () => true };
        actions.openIncidentDrilldown(rule.title, sn.incidents.filter(rule.fn));
      });
    });

    card.querySelector('[data-snow-drill="all"]').addEventListener('click', () => {
      actions.openIncidentDrilldown('All ServiceNow Incidents', sn.incidents);
    });

    // Render 4 Charts
    renderDonutChart(body.querySelector('#snow-pie'), sn.statusDistribution, {
      centerLabel: 'Tickets',
      onSliceClick: (item) => {
        const filtered = sn.incidents.filter((i) => !item.filter?.state || i.state === item.filter.state);
        actions.openIncidentDrilldown(`Status: ${item.label}`, filtered.length ? filtered : sn.incidents);
      }
    });

    renderBarChart(body.querySelector('#snow-monthly-bar'), sn.monthlyResolved, {
      color: 'var(--chart-1)',
      onBarClick: (item) => {
        actions.openIncidentDrilldown(`Resolved in ${item.label} 2026`, sn.incidents.filter((i) => i.state === 'Resolved' || i.state === 'Closed'));
      }
    });

    renderLineChart(body.querySelector('#snow-trend-line'), sn.trend30Days, [
      { key: 'opened', label: 'Opened', color: 'var(--chart-4)', area: true },
      { key: 'resolved', label: 'Resolved', color: 'var(--chart-5)', area: false }
    ]);

    renderHorizontalBarChart(body.querySelector('#snow-top-cats'), sn.topCategories, {
      onBarClick: (item) => {
        const filtered = sn.incidents.filter((i) => i.category.toLowerCase() === item.label.toLowerCase());
        actions.openIncidentDrilldown(`Category: ${item.label}`, filtered.length ? filtered : sn.incidents);
      }
    });

    return card;
  }
});

// ============================================================================
// WIDGET 2: Knowledge Center
// ============================================================================
registerWidget({
  id: 'knowledge',
  category: 'knowledge',
  title: 'Knowledge Center',
  subtitle: 'KB Articles, Runbooks, SOP Documents & Troubleshooting Guides',
  iconName: 'book',
  spanClass: 'col-span-6',
  render(ctx) {
    const { data, state, actions } = ctx;
    const categories = ['All', 'Microsoft 365', 'Azure', 'Windows', 'VPN', 'ServiceNow', 'Security', 'SharePoint', 'JumpCloud'];

    const card = createWidgetShell({
      id: 'knowledge',
      title: 'Knowledge Center',
      subtitle: 'KB Articles, Runbooks, SOPs & Troubleshooting Guides',
      iconName: 'book',
      spanClass: 'col-span-6',
      badgeHtml: `<span class="badge badge-info">${data.knowledgeBase.length} Docs</span>`
    });

    const body = card.querySelector('.widget-body');
    body.innerHTML = `
      <div class="widget-filter-bar">
        <input class="fluent-input" id="kb-search" type="search" placeholder="Search KB, Runbooks, SOPs..." value="${state.kbSearch || ''}">
        <select class="fluent-select" id="kb-category">
          ${categories.map((c) => `<option value="${c}" ${state.kbCategory === c ? 'selected' : ''}>${c}</option>`).join('')}
        </select>
      </div>
      <div class="kb-layout">
        <div class="kb-list" id="kb-results"></div>
        <div class="kb-side-box">
          <div class="mini-list-card">
            <div class="mini-list-title">★ Favorite Articles</div>
            <div id="kb-favorites"></div>
          </div>
          <div class="mini-list-card">
            <div class="mini-list-title">🕒 Recently Viewed</div>
            <div id="kb-recent"></div>
          </div>
        </div>
      </div>
    `;

    const resultsEl = body.querySelector('#kb-results');
    const favEl = body.querySelector('#kb-favorites');
    const recEl = body.querySelector('#kb-recent');
    const searchInput = body.querySelector('#kb-search');
    const catSelect = body.querySelector('#kb-category');

    function renderKbLists() {
      const q = (state.kbSearch || '').toLowerCase().trim();
      const cat = state.kbCategory || 'All';

      const filtered = data.knowledgeBase.filter((kb) => {
        const matchCat = cat === 'All' || kb.category === cat;
        const matchQ =
          !q ||
          kb.title.toLowerCase().includes(q) ||
          kb.type.toLowerCase().includes(q) ||
          kb.category.toLowerCase().includes(q) ||
          kb.id.toLowerCase().includes(q);
        return matchCat && matchQ;
      });

      resultsEl.innerHTML = filtered.length
        ? ''
        : `<div style="color:var(--color-text-tertiary);padding:14px;">No matching KB articles or SOPs found.</div>`;

      filtered.forEach((kb) => {
        const isFav = state.kbFavorites.includes(kb.id);
        const item = document.createElement('div');
        item.className = 'kb-item';
        item.innerHTML = `
          <div class="kb-item-top">
            <span class="kb-title">${kb.title}</span>
            <button class="star-btn ${isFav ? 'starred' : ''}" title="Toggle Favorite">${isFav ? '★' : '☆'}</button>
          </div>
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:11.5px;color:var(--color-text-tertiary);">
            <span class="badge badge-neutral">${kb.id}</span>
            <span class="badge badge-info">${kb.type}</span>
            <span class="badge badge-purple">${kb.category}</span>
            <span>Updated ${kb.updated}</span>
          </div>
        `;
        item.querySelector('.star-btn').addEventListener('click', (e) => {
          e.stopPropagation();
          actions.toggleKbFavorite(kb.id);
          renderKbLists();
        });
        item.addEventListener('click', () => {
          actions.openKbArticle(kb);
          renderKbLists();
        });
        resultsEl.appendChild(item);
      });

      const favItems = data.knowledgeBase.filter((k) => state.kbFavorites.includes(k.id));
      favEl.innerHTML = favItems.length ? '' : `<div style="font-size:12px;color:var(--color-text-tertiary);">Click ☆ to pin favorites.</div>`;
      favItems.forEach((k) => {
        const r = document.createElement('div');
        r.className = 'mini-link-row';
        r.innerHTML = `<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${k.title}</span><span class="badge badge-neutral">${k.category}</span>`;
        r.addEventListener('click', () => actions.openKbArticle(k));
        favEl.appendChild(r);
      });

      const recItems = state.kbRecent
        .map((id) => data.knowledgeBase.find((k) => k.id === id))
        .filter(Boolean);
      recEl.innerHTML = recItems.length ? '' : `<div style="font-size:12px;color:var(--color-text-tertiary);">No articles opened yet.</div>`;
      recItems.forEach((k) => {
        const r = document.createElement('div');
        r.className = 'mini-link-row';
        r.innerHTML = `<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${k.title}</span><span class="badge badge-neutral">${k.id}</span>`;
        r.addEventListener('click', () => actions.openKbArticle(k));
        recEl.appendChild(r);
      });
    }

    searchInput.addEventListener('input', (e) => {
      state.kbSearch = e.target.value;
      renderKbLists();
    });
    catSelect.addEventListener('change', (e) => {
      state.kbCategory = e.target.value;
      renderKbLists();
    });

    renderKbLists();
    return card;
  }
});

// ============================================================================
// WIDGET 3: M365 & Azure Admin Center
// ============================================================================
registerWidget({
  id: 'm365-admin',
  category: 'identity',
  title: 'M365 & Azure Admin Center',
  subtitle: 'Microsoft 365 Portals, SmartIMS Directory Health & License Usage',
  iconName: 'cloud',
  spanClass: 'col-span-6',
  render(ctx) {
    const { data, sourceStatus } = ctx;
    const m = data.m365Admin;
    const card = createWidgetShell({
      id: 'm365-admin',
      title: 'M365 & Azure Admin Center',
      subtitle: 'Quick launch admin portals & Entra ID / License overview',
      iconName: 'cloud',
      spanClass: 'col-span-6',
      badgeHtml: `<span class="badge badge-info">${sourceStatus.graph.status}</span>`
    });

    const body = card.querySelector('.widget-body');
    body.innerHTML = `
      <div class="kpi-grid">
        <div class="kpi-card tone-brand">
          <span class="kpi-label">Total Users</span>
          <div class="kpi-value-row"><span class="kpi-value">${m.metrics.totalUsers}</span><span class="kpi-trend badge badge-info">+${m.metrics.newUsers30d} New</span></div>
        </div>
        <div class="kpi-card tone-success">
          <span class="kpi-label">Active Users</span>
          <div class="kpi-value-row"><span class="kpi-value">${m.metrics.activeUsers}</span><span class="kpi-trend badge badge-success">SmartIMS</span></div>
        </div>
        <div class="kpi-card tone-purple">
          <span class="kpi-label">Licensed Users</span>
          <div class="kpi-value-row"><span class="kpi-value">${m.metrics.licensedUsers}</span><span class="kpi-trend">89.6%</span></div>
        </div>
        <div class="kpi-card tone-danger">
          <span class="kpi-label">Disabled Users</span>
          <div class="kpi-value-row"><span class="kpi-value">${m.metrics.disabledUsers}</span><span class="kpi-trend badge badge-danger">Offboarded</span></div>
        </div>
      </div>

      <div>
        <div class="mini-list-title">Admin Center Quick Launch</div>
        <div class="tile-grid">
          ${M365_ADMIN_TILES.map(
            (t) => `
            <a class="fluent-tile" href="${t.url}" target="_blank" rel="noopener">
              <span class="tile-icon" style="background:${t.color};">${t.short}</span>
              <span class="tile-text">
                <span class="tile-title">${t.title}</span>
                <span class="tile-sub">Open Portal</span>
              </span>
            </a>
          `
          ).join('')}
        </div>
      </div>

      <div class="chart-panel">
        <div class="chart-panel-header">
          <span class="chart-panel-title">Microsoft 365 License Overview</span>
          <span class="chart-panel-hint">Assigned / Purchased Seats</span>
        </div>
        <div class="progress-list">
          ${m.licenses
            .map((lic) => {
              const pct = Math.round((lic.assigned / lic.total) * 100);
              return `
                <div class="progress-row">
                  <div class="progress-meta">
                    <span style="font-weight:600;">${lic.name}</span>
                    <span style="color:var(--color-text-secondary);">${lic.assigned} / ${lic.total} (${pct}%)</span>
                  </div>
                  <div class="progress-track">
                    <div class="progress-fill" style="width:${pct}%;background:${lic.color};"></div>
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>
      </div>
    `;
    return card;
  }
});

// ============================================================================
// WIDGET 4: Asset Management Center
// ============================================================================
registerWidget({
  id: 'assets',
  category: 'assets',
  title: 'Asset Management Center',
  subtitle: 'Snipe-IT Inventory, Regional Allocation & Warranty Expiry',
  iconName: 'laptop',
  spanClass: 'col-span-7',
  render(ctx) {
    const { data, actions, sourceStatus } = ctx;
    const a = data.assets;
    const card = createWidgetShell({
      id: 'assets',
      title: 'Asset Management Center',
      subtitle: 'Snipe-IT, SharePoint Asset Registers & Warranty Tracking',
      iconName: 'laptop',
      spanClass: 'col-span-7',
      badgeHtml: `<span class="badge ${sourceStatus.snipeit.live ? 'badge-success' : 'badge-info'}">${sourceStatus.snipeit.status}</span>`,
      actionsHtml: `<button class="fluent-btn fluent-btn-sm" id="btn-asset-lookup">Browse Asset Inventory</button>`
    });

    const body = card.querySelector('.widget-body');
    body.innerHTML = `
      <div class="quick-launch-items">
        <a class="quick-pill" href="${ENTERPRISE_URLS.snipeIt}" target="_blank" rel="noopener">🏷️ Snipe-IT ${icon('external')}</a>
        <button class="quick-pill" style="cursor:pointer;" id="pill-asset-inv">📦 Asset Inventory</button>
        <a class="quick-pill" href="${ENTERPRISE_URLS.monthlyLaptopAllocation}" target="_blank" rel="noopener">📊 SharePoint Asset Register ${icon('external')}</a>
        <a class="quick-pill" href="${ENTERPRISE_URLS.o365UserCreationList}" target="_blank" rel="noopener">👤 User Creation Tracker ${icon('external')}</a>
        <a class="quick-pill" href="${ENTERPRISE_URLS.singaporeAssetAndUsers}" target="_blank" rel="noopener">🇸🇬 Singapore Asset & User Info ${icon('external')}</a>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card tone-brand clickable" data-asset-modal="all">
          <span class="kpi-label">Total Assets</span>
          <div class="kpi-value-row"><span class="kpi-value">${a.kpis.totalAssets}</span></div>
        </div>
        <div class="kpi-card tone-success clickable" data-asset-modal="Active">
          <span class="kpi-label">Active Assets</span>
          <div class="kpi-value-row"><span class="kpi-value">${a.kpis.activeAssets}</span></div>
        </div>
        <div class="kpi-card tone-purple clickable" data-asset-modal="Assigned">
          <span class="kpi-label">Assigned Assets</span>
          <div class="kpi-value-row"><span class="kpi-value">${a.kpis.assignedAssets}</span></div>
        </div>
        <div class="kpi-card tone-warning clickable" data-asset-modal="Available">
          <span class="kpi-label">Available Assets</span>
          <div class="kpi-value-row"><span class="kpi-value">${a.kpis.availableAssets}</span></div>
        </div>
      </div>

      <div class="charts-row">
        <div class="chart-panel">
          <div class="chart-panel-header"><span class="chart-panel-title">Asset Type Distribution</span></div>
          <div class="chart-container" id="asset-type-chart"></div>
        </div>
        <div class="chart-panel">
          <div class="chart-panel-header"><span class="chart-panel-title">Assets By Location</span></div>
          <div class="chart-container" id="asset-loc-chart"></div>
        </div>
        <div class="chart-panel">
          <div class="chart-panel-header"><span class="chart-panel-title">Warranty Expiry Dashboard</span></div>
          <div class="chart-container" id="asset-warranty-chart"></div>
        </div>
      </div>
    `;

    const openAssets = () => actions.openAssetModal(a.inventoryItems);
    card.querySelector('#btn-asset-lookup').addEventListener('click', openAssets);
    body.querySelector('#pill-asset-inv').addEventListener('click', openAssets);
    body.querySelectorAll('[data-asset-modal]').forEach((el) => el.addEventListener('click', openAssets));

    renderDonutChart(body.querySelector('#asset-type-chart'), a.typeDistribution, { centerLabel: 'Assets' });
    renderHorizontalBarChart(body.querySelector('#asset-loc-chart'), a.byLocation);
    renderDonutChart(body.querySelector('#asset-warranty-chart'), a.warrantyStatus, { centerLabel: 'Warranty' });

    return card;
  }
});

// ============================================================================
// WIDGET 5: SharePoint Quick Access
// ============================================================================
registerWidget({
  id: 'sharepoint',
  category: 'assets',
  title: 'SharePoint Quick Access',
  subtitle: 'RIMSC Libraries, Trackers & Recent Operational Files',
  iconName: 'folder',
  spanClass: 'col-span-5',
  render(ctx) {
    const { data } = ctx;
    const sp = data.sharepoint;
    const card = createWidgetShell({
      id: 'sharepoint',
      title: 'SharePoint Quick Access',
      subtitle: 'Direct links to SmartIMS RIMSC SharePoint workspaces',
      iconName: 'folder',
      spanClass: 'col-span-5',
      actionsHtml: `<a class="fluent-btn fluent-btn-sm" href="${ENTERPRISE_URLS.sharepointRimscSite}" target="_blank" rel="noopener">Open RIMSC ${icon('external')}</a>`
    });

    const body = card.querySelector('.widget-body');
    body.innerHTML = `
      <div class="tile-grid" style="grid-template-columns:repeat(auto-fill,minmax(195px,1fr));">
        ${sp.cards
          .map(
            (c) => `
          <a class="fluent-tile" href="${c.url}" target="_blank" rel="noopener">
            <span class="tile-icon" style="background:${c.color};">SP</span>
            <span class="tile-text">
              <span class="tile-title">${c.title}</span>
              <span class="tile-sub">${c.subtitle}</span>
            </span>
          </a>
        `
          )
          .join('')}
      </div>

      <div class="mini-list-card">
        <div class="mini-list-title">Recent SharePoint Files</div>
        ${sp.recentFiles
          .map(
            (f) => `
          <a class="mini-link-row" href="${f.url}" target="_blank" rel="noopener" style="color:inherit;text-decoration:none;">
            <div style="min-width:0;">
              <div style="font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">📄 ${f.name}</div>
              <div style="font-size:11px;color:var(--color-text-tertiary);">${f.library} · Modified by ${f.modifiedBy}</div>
            </div>
            <span class="badge badge-neutral">${f.modifiedAt}</span>
          </a>
        `
          )
          .join('')}
      </div>
    `;
    return card;
  }
});

// ============================================================================
// WIDGET 6: Shift Roster Dashboard
// ============================================================================
function getActiveShift(shifts, now = new Date()) {
  const hour = now.getHours() + now.getMinutes() / 60;
  // Morning 06:00-14:30, Afternoon 14:00-22:30, Night 22:00-06:30
  if (hour >= 6 && hour < 14) return shifts[0];
  if (hour >= 14 && hour < 22) return shifts[1];
  return shifts[2];
}
Hub.getActiveShift = getActiveShift;

registerWidget({
  id: 'shifts',
  category: 'knowledge',
  title: 'Shift Roster Dashboard',
  subtitle: 'Today’s Shifts, Active Timeline & Weekly Roster (Dec 2026)',
  iconName: 'clock',
  spanClass: 'col-span-6',
  render(ctx) {
    const { data } = ctx;
    const shifts = data.shifts;
    const now = new Date();
    const activeShift = getActiveShift(shifts.today, now);
    const nowPct = ((now.getHours() * 60 + now.getMinutes()) / 1440) * 100;

    const card = createWidgetShell({
      id: 'shifts',
      title: 'Shift Roster Dashboard',
      subtitle: 'Live shift status, lead assignments & December 2026 roster',
      iconName: 'clock',
      spanClass: 'col-span-6',
      badgeHtml: `<span class="badge badge-success">Active: ${activeShift.name}</span>`,
      actionsHtml: `
        <div class="sub-tabs" id="shift-tabs">
          <button class="sub-tab active" data-shift-tab="today">Today</button>
          <button class="sub-tab" data-shift-tab="weekly">Weekly Roster</button>
        </div>
        <a class="fluent-btn fluent-btn-sm" href="${shifts.scheduleUrl}" target="_blank" rel="noopener">Dec Schedule ${icon('external')}</a>
      `
    });

    const body = card.querySelector('.widget-body');
    body.innerHTML = `
      <div id="shift-pane-today" style="display:flex;flex-direction:column;gap:12px;">
        <div class="shift-cards">
          ${shifts.today
            .map((s) => {
              const isActive = s.id === activeShift.id;
              return `
                <div class="shift-card ${isActive ? 'active-shift' : ''}">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                    <strong style="font-size:13px;">${s.name}</strong>
                    ${isActive ? '<span class="badge badge-success">Active Now</span>' : ''}
                  </div>
                  <div style="font-size:12px;color:var(--color-text-secondary);font-weight:600;">${s.timeLabel}</div>
                  <div style="font-size:11.5px;">Lead: <span class="badge badge-info">${s.lead}</span></div>
                  <div style="font-size:11.5px;color:var(--color-text-secondary);">Engineers: ${s.engineers.join(', ')}</div>
                </div>
              `;
            })
            .join('')}
        </div>

        <div class="shift-timeline-wrap">
          <div style="display:flex;justify-content:space-between;font-size:11.5px;color:var(--color-text-secondary);">
            <strong>24-Hour Visual Shift Timeline (IST)</strong>
            <span>Current Time: ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
          </div>
          <div class="timeline-track">
            <div class="timeline-seg" style="width:25%;background:#5b5fc7;">Night (00–06)</div>
            <div class="timeline-seg" style="width:33.3%;background:#0f6cbd;">Morning (06–14)</div>
            <div class="timeline-seg" style="width:33.3%;background:#038387;">Afternoon (14–22)</div>
            <div class="timeline-seg" style="width:8.4%;background:#5b5fc7;">Night</div>
            <div class="timeline-now-marker" style="left:${nowPct.toFixed(1)}%;" title="Current Time"></div>
          </div>
        </div>
      </div>

      <div id="shift-pane-weekly" class="hidden">
        <div class="table-wrap">
          <table class="fluent-table">
            <thead>
              <tr><th>Day</th><th>Morning (06:00–14:30)</th><th>Afternoon (14:00–22:30)</th><th>Night (22:00–06:30)</th></tr>
            </thead>
            <tbody>
              ${shifts.weeklyRoster
                .map(
                  (r) => `
                <tr>
                  <td><strong>${r.day}</strong></td>
                  <td>${r.morning}</td>
                  <td>${r.afternoon}</td>
                  <td>${r.night}</td>
                </tr>
              `
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    const todayPane = body.querySelector('#shift-pane-today');
    const weeklyPane = body.querySelector('#shift-pane-weekly');
    card.querySelectorAll('[data-shift-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        card.querySelectorAll('[data-shift-tab]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        const tab = btn.dataset.shiftTab;
        todayPane.classList.toggle('hidden', tab !== 'today');
        weeklyPane.classList.toggle('hidden', tab !== 'weekly');
      });
    });

    return card;
  }
});

// ============================================================================
// WIDGET 7: ConnX Operations
// ============================================================================
registerWidget({
  id: 'connx',
  category: 'identity',
  title: 'ConnX Operations',
  subtitle: 'JumpCloud Directory, ConnX User Growth & Status',
  iconName: 'users',
  spanClass: 'col-span-6',
  render(ctx) {
    const { data, sourceStatus } = ctx;
    const c = data.connx;
    const card = createWidgetShell({
      id: 'connx',
      title: 'ConnX Operations',
      subtitle: 'JumpCloud identity sync, growth & account distribution',
      iconName: 'users',
      spanClass: 'col-span-6',
      badgeHtml: `<span class="badge ${sourceStatus.jumpcloud.live ? 'badge-success' : 'badge-info'}">${sourceStatus.jumpcloud.status}</span>`
    });

    const body = card.querySelector('.widget-body');
    body.innerHTML = `
      <div class="quick-launch-items">
        <a class="quick-pill" href="${ENTERPRISE_URLS.jumpCloudAdmin}" target="_blank" rel="noopener">🔐 JumpCloud Admin Portal ${icon('external')}</a>
        <a class="quick-pill" href="${ENTERPRISE_URLS.connxDocs}" target="_blank" rel="noopener">📘 ConnX Documentation ${icon('external')}</a>
        <a class="quick-pill" href="${ENTERPRISE_URLS.connxSharePoint}" target="_blank" rel="noopener">📂 ConnX SharePoint ${icon('external')}</a>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card tone-success">
          <span class="kpi-label">Active ConnX Users</span>
          <div class="kpi-value-row"><span class="kpi-value">${c.kpis.activeUsers}</span></div>
        </div>
        <div class="kpi-card tone-warning">
          <span class="kpi-label">Suspended Users</span>
          <div class="kpi-value-row"><span class="kpi-value">${c.kpis.suspendedUsers}</span></div>
        </div>
        <div class="kpi-card tone-brand">
          <span class="kpi-label">New Users (30 Days)</span>
          <div class="kpi-value-row"><span class="kpi-value">+${c.kpis.newUsers30d}</span></div>
        </div>
      </div>

      <div class="charts-row">
        <div class="chart-panel">
          <div class="chart-panel-header"><span class="chart-panel-title">User Growth (6 Months)</span></div>
          <div class="chart-container" id="connx-growth"></div>
        </div>
        <div class="chart-panel">
          <div class="chart-panel-header"><span class="chart-panel-title">User Status Distribution</span></div>
          <div class="chart-container" id="connx-status"></div>
        </div>
      </div>
    `;

    renderLineChart(body.querySelector('#connx-growth'), c.growth, [
      { key: 'value', label: 'Active ConnX Users', color: 'var(--chart-1)', area: true }
    ]);
    renderDonutChart(body.querySelector('#connx-status'), c.statusDistribution, { centerLabel: 'ConnX' });

    return card;
  }
});

// ============================================================================
// WIDGET 8: VPN User Management
// ============================================================================
registerWidget({
  id: 'vpn',
  category: 'identity',
  title: 'VPN User Management',
  subtitle: 'Active/Locked Accounts, Last Login Info & CSV Export',
  iconName: 'shield',
  spanClass: 'col-span-7',
  render(ctx) {
    const { data, state, user, actions } = ctx;
    const vpn = data.vpn;
    const rolePolicy = RBAC_ROLES[user.role] || RBAC_ROLES.Engineer;

    const card = createWidgetShell({
      id: 'vpn',
      title: 'VPN User Management',
      subtitle: 'Search VPN accounts, inspect last logins & export user list',
      iconName: 'shield',
      spanClass: 'col-span-7',
      actionsHtml: `<button class="fluent-btn fluent-btn-sm" id="btn-export-vpn">${icon('download')} Export CSV</button>`
    });

    const body = card.querySelector('.widget-body');
    body.innerHTML = `
      <div class="kpi-grid">
        <div class="kpi-card tone-success"><span class="kpi-label">Active VPN Users</span><div class="kpi-value-row"><span class="kpi-value">${vpn.kpis.active}</span></div></div>
        <div class="kpi-card tone-warning"><span class="kpi-label">Inactive VPN Users</span><div class="kpi-value-row"><span class="kpi-value">${vpn.kpis.inactive}</span></div></div>
        <div class="kpi-card tone-danger"><span class="kpi-label">Locked Accounts</span><div class="kpi-value-row"><span class="kpi-value">${vpn.kpis.locked}</span></div></div>
        <div class="kpi-card tone-brand"><span class="kpi-label">New VPN Users</span><div class="kpi-value-row"><span class="kpi-value">${vpn.kpis.newUsers}</span></div></div>
      </div>

      <div class="widget-filter-bar">
        <input class="fluent-input" id="vpn-search" type="search" placeholder="Search username, full name, gateway..." value="${state.vpnSearch || ''}">
        <select class="fluent-select" id="vpn-status">
          ${['All', 'Active', 'Inactive', 'Locked', 'New'].map((s) => `<option value="${s}" ${state.vpnStatus === s ? 'selected' : ''}>${s}</option>`).join('')}
        </select>
      </div>

      <div class="table-wrap">
        <table class="fluent-table">
          <thead>
            <tr>
              <th>User</th>
              <th>Department</th>
              <th>Gateway</th>
              <th>Last Login</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody id="vpn-tbody"></tbody>
        </table>
      </div>
    `;

    const tbody = body.querySelector('#vpn-tbody');
    const getFiltered = () => {
      const q = (state.vpnSearch || '').toLowerCase().trim();
      const st = state.vpnStatus || 'All';
      return vpn.users.filter((u) => {
        const matchSt = st === 'All' || u.status === st;
        const matchQ =
          !q ||
          u.username.toLowerCase().includes(q) ||
          u.fullName.toLowerCase().includes(q) ||
          u.gateway.toLowerCase().includes(q) ||
          u.department.toLowerCase().includes(q);
        return matchSt && matchQ;
      });
    };

    function renderRows() {
      const rows = getFiltered();
      tbody.innerHTML = rows.length
        ? ''
        : `<tr><td colspan="6" style="text-align:center;color:var(--color-text-tertiary);">No VPN users match your filter.</td></tr>`;

      rows.forEach((u) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td><strong>${u.fullName}</strong><br><span style="font-size:11px;color:var(--color-text-tertiary);">${u.username}</span></td>
          <td>${u.department}</td>
          <td><code>${u.gateway}</code></td>
          <td>${u.lastLogin}</td>
          <td>${statusBadge(u.status)}</td>
          <td></td>
        `;
        const actionCell = tr.lastElementChild;
        if (u.status === 'Locked') {
          const btn = document.createElement('button');
          btn.className = 'fluent-btn fluent-btn-sm';
          btn.textContent = rolePolicy.canUnlockVpn ? 'Unlock' : 'L2+ Required';
          btn.disabled = !rolePolicy.canUnlockVpn;
          btn.addEventListener('click', () => {
            u.status = 'Active';
            vpn.kpis.locked = Math.max(0, vpn.kpis.locked - 1);
            vpn.kpis.active += 1;
            actions.toast(`Unlocked VPN account ${u.username}`);
            actions.rerenderWidget('vpn');
          });
          actionCell.appendChild(btn);
        } else {
          actionCell.innerHTML = `<span style="font-size:11.5px;color:var(--color-text-tertiary);">Verified</span>`;
        }
        tbody.appendChild(tr);
      });
    }

    body.querySelector('#vpn-search').addEventListener('input', (e) => {
      state.vpnSearch = e.target.value;
      renderRows();
    });
    body.querySelector('#vpn-status').addEventListener('change', (e) => {
      state.vpnStatus = e.target.value;
      renderRows();
    });
    card.querySelector('#btn-export-vpn').addEventListener('click', () => {
      const rows = getFiltered();
      const csv = ['Username,Full Name,Department,Gateway,Last Login,Status']
        .concat(rows.map((r) => `"${r.username}","${r.fullName}","${r.department}","${r.gateway}","${r.lastLogin}","${r.status}"`))
        .join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `smartims-vpn-users-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      actions.toast(`Exported ${rows.length} VPN user records to CSV`);
    });

    renderRows();
    return card;
  }
});

// ============================================================================
// WIDGET 9: Software Catalog
// ============================================================================
registerWidget({
  id: 'software',
  category: 'assets',
  title: 'Software Catalog',
  subtitle: 'Approved & Not Approved Enterprise Software Inventory',
  iconName: 'apps',
  spanClass: 'col-span-5',
  render(ctx) {
    const { data, state } = ctx;
    const list = data.softwareCatalog;
    const approvedCount = list.filter((s) => s.status === 'Approved').length;
    const notApprovedCount = list.filter((s) => s.status === 'Not Approved').length;

    const vendorMap = {};
    list.forEach((s) => {
      vendorMap[s.vendor] = (vendorMap[s.vendor] || 0) + 1;
    });
    const vendorData = Object.entries(vendorMap).map(([label, value], i) => ({
      label,
      value,
      color: `var(--chart-${(i % 6) + 1})`
    }));

    const card = createWidgetShell({
      id: 'software',
      title: 'Software Catalog',
      subtitle: 'Approval status, version governance & vendor mix',
      iconName: 'apps',
      spanClass: 'col-span-5',
      actionsHtml: `
        <div class="sub-tabs" id="sw-tabs">
          <button class="sub-tab ${state.softwareTab !== 'Not Approved' ? 'active' : ''}" data-sw-tab="Approved">Approved (${approvedCount})</button>
          <button class="sub-tab ${state.softwareTab === 'Not Approved' ? 'active' : ''}" data-sw-tab="Not Approved">Not Approved (${notApprovedCount})</button>
        </div>
      `
    });

    const body = card.querySelector('.widget-body');
    body.innerHTML = `
      <div class="table-wrap">
        <table class="fluent-table">
          <thead>
            <tr>
              <th>Software Name</th>
              <th>Version</th>
              <th>Owner</th>
              <th>Vendor</th>
              <th>Approval Status</th>
              <th>Last Updated</th>
            </tr>
          </thead>
          <tbody id="sw-tbody"></tbody>
        </table>
      </div>
      <div class="charts-row">
        <div class="chart-panel">
          <div class="chart-panel-header"><span class="chart-panel-title">Approved vs Not Approved</span></div>
          <div class="chart-container" id="sw-approval-chart"></div>
        </div>
        <div class="chart-panel">
          <div class="chart-panel-header"><span class="chart-panel-title">Vendor Distribution</span></div>
          <div class="chart-container" id="sw-vendor-chart"></div>
        </div>
      </div>
    `;

    const tbody = body.querySelector('#sw-tbody');
    function renderSwRows() {
      const targetStatus = state.softwareTab || 'Approved';
      const rows = list.filter((s) => s.status === targetStatus);
      tbody.innerHTML = rows
        .map(
          (s) => `
        <tr>
          <td><strong>${s.name}</strong></td>
          <td><code>${s.version}</code></td>
          <td>${s.owner}</td>
          <td>${s.vendor}</td>
          <td>${statusBadge(s.status)}</td>
          <td>${s.updated}</td>
        </tr>
      `
        )
        .join('');
    }

    card.querySelectorAll('[data-sw-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.softwareTab = btn.dataset.swTab;
        card.querySelectorAll('[data-sw-tab]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        renderSwRows();
      });
    });

    renderSwRows();
    renderDonutChart(
      body.querySelector('#sw-approval-chart'),
      [
        { label: 'Approved', value: approvedCount, color: 'var(--chart-5)' },
        { label: 'Not Approved', value: notApprovedCount, color: 'var(--chart-6)' }
      ],
      { centerLabel: 'Apps' }
    );
    renderHorizontalBarChart(body.querySelector('#sw-vendor-chart'), vendorData);

    return card;
  }
});

// ============================================================================
// WIDGET 10: Quick Access Panel
// ============================================================================
registerWidget({
  id: 'quick-access',
  category: 'incidents',
  title: 'Quick Access Panel',
  subtitle: 'Customizable Pinned Enterprise Portals',
  iconName: 'pin',
  spanClass: 'col-span-5',
  render(ctx) {
    const { state, actions } = ctx;
    const card = createWidgetShell({
      id: 'quick-access',
      title: 'Quick Access Panel',
      subtitle: 'Pinned daily IT portals (customizable per engineer)',
      iconName: 'pin',
      spanClass: 'col-span-5',
      actionsHtml: `<button class="fluent-btn fluent-btn-sm" id="btn-customize-pins">Customize Links</button>`
    });

    const body = card.querySelector('.widget-body');
    body.innerHTML = `
      <div class="tile-grid">
        ${state.pinnedLinks
          .map(
            (t) => `
          <a class="fluent-tile" href="${t.url}" target="_blank" rel="noopener">
            <span class="tile-icon" style="background:${t.color || '#0f6cbd'};">${t.short || t.title.slice(0, 2).toUpperCase()}</span>
            <span class="tile-text">
              <span class="tile-title">${t.title}</span>
              <span class="tile-sub">${t.sub || 'Pinned Link'}</span>
            </span>
          </a>
        `
          )
          .join('')}
      </div>
    `;

    card.querySelector('#btn-customize-pins').addEventListener('click', () => actions.openPinEditor());
    return card;
  }
});

// ============================================================================
// WIDGET 11: Daily Operations Summary
// ============================================================================
registerWidget({
  id: 'daily-summary',
  category: 'incidents',
  title: 'Daily Operations Summary',
  subtitle: 'Yesterday Recap, Today’s Priority Tasks & AI Recommendations',
  iconName: 'summary',
  spanClass: 'col-span-7',
  render(ctx) {
    const { data, user, actions } = ctx;
    const ds = data.dailySummary;
    const card = createWidgetShell({
      id: 'daily-summary',
      title: 'Daily Operations Summary',
      subtitle: `Automated Morning Summary Card · Engineer: ${user.displayName}`,
      iconName: 'summary',
      spanClass: 'col-span-7',
      badgeHtml: `<span class="badge badge-purple">AI Brief Ready</span>`,
      actionsHtml: `<button class="fluent-btn fluent-btn-sm fluent-btn-primary" id="btn-open-morning-brief">Open 10-Point Morning Brief</button>`
    });

    const body = card.querySelector('.widget-body');
    body.innerHTML = `
      <div class="kpi-grid">
        <div class="kpi-card tone-brand"><span class="kpi-label">Yesterday Worked</span><div class="kpi-value-row"><span class="kpi-value">${ds.yesterday.totalWorked}</span></div></div>
        <div class="kpi-card tone-success"><span class="kpi-label">Yesterday Resolved</span><div class="kpi-value-row"><span class="kpi-value">${ds.yesterday.resolved}</span></div></div>
        <div class="kpi-card tone-purple"><span class="kpi-label">Pending Incidents</span><div class="kpi-value-row"><span class="kpi-value">${ds.yesterday.pending}</span></div></div>
        <div class="kpi-card tone-warning"><span class="kpi-label">On-Hold Incidents</span><div class="kpi-value-row"><span class="kpi-value">${ds.yesterday.onHold}</span></div></div>
        <div class="kpi-card tone-danger"><span class="kpi-label">SLA Breaches</span><div class="kpi-value-row"><span class="kpi-value">${ds.yesterday.slaBreaches}</span></div></div>
      </div>

      <div class="summary-cols">
        <div class="summary-box">
          <h4>🎯 Today's Tasks</h4>
          <div style="font-size:12px;margin-bottom:6px;"><strong>High Priority Tickets:</strong></div>
          <ul class="ai-rec-list">${ds.today.highPriorityTickets.map((t) => `<li>${t}</li>`).join('')}</ul>
          <div style="font-size:12px;margin:8px 0 4px;"><strong>Follow-Ups & Scheduled Changes:</strong></div>
          <ul class="ai-rec-list">
            ${ds.today.followUps.slice(0, 2).map((t) => `<li>${t}</li>`).join('')}
            ${ds.today.scheduledChanges.map((t) => `<li>${t}</li>`).join('')}
          </ul>
        </div>

        <div class="summary-highlight-banner">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
            <strong style="font-size:13px;">✨ AI-Generated Recommendations</strong>
            <button class="fluent-btn fluent-btn-sm" id="btn-ask-copilot-summary">Ask Copilot</button>
          </div>
          <ul class="ai-rec-list">
            ${ds.today.aiRecommendations.map((r) => `<li>${r}</li>`).join('')}
          </ul>
        </div>
      </div>
    `;

    card.querySelector('#btn-open-morning-brief').addEventListener('click', () => actions.openMorningBriefModal());
    body.querySelector('#btn-ask-copilot-summary').addEventListener('click', () => actions.triggerCopilotPrompt('Generate daily summary'));

    return card;
  }
});
})(window.SmartIMSHub = window.SmartIMSHub || {});
