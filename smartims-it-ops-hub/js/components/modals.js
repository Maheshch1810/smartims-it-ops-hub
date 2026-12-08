// ============================================================================
// SmartIMS IT Operations Hub — Modals (Drill-Down, KB, Morning Brief, Pins, SSO)
// ============================================================================
(function (Hub) {
const { ENTERPRISE_URLS, DEFAULT_QUICK_ACCESS_TILES, RBAC_ROLES, renderDonutChart, buildMorningSummaryText } = Hub;

Hub.showModal = function showModal({ title, bodyHtml, footerHtml = '', onMount = null }) {
  const backdrop = document.getElementById('modal-backdrop');
  const titleEl = document.getElementById('modal-title');
  const bodyEl = document.getElementById('modal-body');
  const footerEl = document.getElementById('modal-footer');

  titleEl.textContent = title;
  bodyEl.innerHTML = bodyHtml;
  footerEl.innerHTML = footerHtml || `<button class="fluent-btn" id="modal-close-default">Close</button>`;

  backdrop.classList.add('open');

  const close = () => backdrop.classList.remove('open');
  const defBtn = footerEl.querySelector('#modal-close-default');
  if (defBtn) defBtn.addEventListener('click', close);

  if (onMount) onMount({ bodyEl, footerEl, close });
}

Hub.openIncidentDrilldownModal = function openIncidentDrilldownModal(title, incidents) {
  Hub.showModal({
    title: `${title} (${incidents.length})`,
    bodyHtml: `
      <div class="widget-filter-bar">
        <input class="fluent-input" id="modal-inc-search" type="search" placeholder="Filter incidents by ID, description, assignee, priority...">
      </div>
      <div class="table-wrap">
        <table class="fluent-table">
          <thead>
            <tr>
              <th>Incident ID</th>
              <th>Priority</th>
              <th>State</th>
              <th>Category</th>
              <th>Short Description</th>
              <th>Assigned To</th>
              <th>SLA Status</th>
            </tr>
          </thead>
          <tbody id="modal-inc-tbody"></tbody>
        </table>
      </div>
    `,
    footerHtml: `
      <a class="fluent-btn fluent-btn-primary" href="${ENTERPRISE_URLS.serviceNow}" target="_blank" rel="noopener">Open ServiceNow Portal</a>
      <button class="fluent-btn" id="modal-close-default">Close</button>
    `,
    onMount({ bodyEl }) {
      const tbody = bodyEl.querySelector('#modal-inc-tbody');
      const search = bodyEl.querySelector('#modal-inc-search');

      function draw(q = '') {
        const term = q.toLowerCase().trim();
        const list = incidents.filter((i) =>
          !term ||
          `${i.id} ${i.shortDescription} ${i.priority} ${i.state} ${i.category} ${i.assignedTo} ${i.slaStatus}`.toLowerCase().includes(term)
        );
        tbody.innerHTML = list.length
          ? list
              .map(
                (i) => `
            <tr>
              <td><a href="${ENTERPRISE_URLS.serviceNow}" target="_blank" rel="noopener"><strong>${i.id}</strong></a></td>
              <td><span class="badge ${i.priority.startsWith('P1') ? 'badge-danger' : i.priority.startsWith('P2') ? 'badge-warning' : 'badge-info'}">${i.priority}</span></td>
              <td>${i.state}</td>
              <td>${i.category}</td>
              <td style="white-space:normal;min-width:240px;">${i.shortDescription}</td>
              <td>${i.assignedTo}</td>
              <td><span class="badge ${i.overdue || i.slaStatus.includes('Breach') ? 'badge-danger' : i.slaStatus.includes('Risk') ? 'badge-warning' : 'badge-success'}">${i.slaStatus}</span></td>
            </tr>
          `
              )
              .join('')
          : `<tr><td colspan="7" style="text-align:center;color:var(--color-text-tertiary);">No incidents match your filter.</td></tr>`;
      }

      search.addEventListener('input', (e) => draw(e.target.value));
      draw();
    }
  });
}

Hub.openKbArticleModal = function openKbArticleModal(article) {
  Hub.showModal({
    title: `${article.id}: ${article.title}`,
    bodyHtml: `
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
        <span class="badge badge-info">${article.type}</span>
        <span class="badge badge-purple">${article.category}</span>
        <span class="badge badge-neutral">Author: ${article.author}</span>
        <span class="badge badge-neutral">Updated: ${article.updated}</span>
        <span class="badge badge-neutral">Views: ${article.views}</span>
      </div>
      <div style="background:var(--color-bg-surface-secondary);border:1px solid var(--color-border-subtle);border-radius:var(--radius-md);padding:16px;white-space:pre-line;line-height:1.65;font-size:13.5px;">
${article.content}
      </div>
    `
  });
}

Hub.openAssetInventoryModal = function openAssetInventoryModal(items) {
  Hub.showModal({
    title: 'SmartIMS Asset Inventory (Snipe-IT & SharePoint Sync)',
    bodyHtml: `
      <div class="widget-filter-bar">
        <input class="fluent-input" id="modal-asset-search" type="search" placeholder="Search asset tag, model, serial, assignee, location...">
      </div>
      <div class="table-wrap">
        <table class="fluent-table">
          <thead>
            <tr><th>Asset Tag</th><th>Model</th><th>Serial</th><th>Assignee</th><th>Location</th><th>Status</th><th>Warranty End</th></tr>
          </thead>
          <tbody id="modal-asset-tbody"></tbody>
        </table>
      </div>
    `,
    footerHtml: `
      <a class="fluent-btn fluent-btn-primary" href="${ENTERPRISE_URLS.snipeIt}" target="_blank" rel="noopener">Open Snipe-IT Tool</a>
      <button class="fluent-btn" id="modal-close-default">Close</button>
    `,
    onMount({ bodyEl }) {
      const tbody = bodyEl.querySelector('#modal-asset-tbody');
      const input = bodyEl.querySelector('#modal-asset-search');
      const draw = (q = '') => {
        const term = q.toLowerCase().trim();
        const rows = items.filter((a) => !term || `${a.tag} ${a.model} ${a.serial} ${a.assignee} ${a.location} ${a.status}`.toLowerCase().includes(term));
        tbody.innerHTML = rows
          .map(
            (a) => `
          <tr>
            <td><strong>${a.tag}</strong></td>
            <td>${a.model}</td>
            <td><code>${a.serial}</code></td>
            <td>${a.assignee}</td>
            <td>${a.location}</td>
            <td><span class="badge ${a.status === 'Available' ? 'badge-warning' : 'badge-success'}">${a.status}</span></td>
            <td>${a.warrantyEnd}</td>
          </tr>
        `
          )
          .join('');
      };
      input.addEventListener('input', (e) => draw(e.target.value));
      draw();
    }
  });
}

Hub.openMorningBriefModal = function openMorningBriefModal(data, user, onToast) {
  const m = buildMorningSummaryText(data, user);
  Hub.showModal({
    title: `Morning Executive IT Operations Summary — ${m.engineer}`,
    bodyHtml: `
      <div class="kpi-grid">
        <div class="kpi-card tone-success"><span class="kpi-label">1. Yesterday Resolved</span><div class="kpi-value-row"><span class="kpi-value">${m.yesterdayResolved}</span></div></div>
        <div class="kpi-card tone-brand"><span class="kpi-label">2. Yesterday Worked</span><div class="kpi-value-row"><span class="kpi-value">${m.yesterdayWorked}</span></div></div>
        <div class="kpi-card tone-brand"><span class="kpi-label">3. Current WIP</span><div class="kpi-value-row"><span class="kpi-value">${m.currentWip}</span></div></div>
        <div class="kpi-card tone-warning"><span class="kpi-label">4. Current On-Hold</span><div class="kpi-value-row"><span class="kpi-value">${m.currentOnHold}</span></div></div>
        <div class="kpi-card tone-danger"><span class="kpi-label">5. Open P1/P2</span><div class="kpi-value-row"><span class="kpi-value">${m.openP1P2.length}</span></div></div>
        <div class="kpi-card tone-danger"><span class="kpi-label">6. SLA Breaches</span><div class="kpi-value-row"><span class="kpi-value">${m.slaBreaches}</span></div></div>
      </div>

      <div class="charts-row">
        <div class="chart-panel">
          <div class="chart-panel-header"><span class="chart-panel-title">Incident Load Snapshot</span></div>
          <div class="chart-container" id="morning-brief-chart"></div>
        </div>
        <div class="summary-box">
          <h4>7. Today's Planned Activities</h4>
          <ul class="ai-rec-list">${m.plannedActivities.map((x) => `<li>${x}</li>`).join('')}</ul>
          <h4 style="margin-top:10px;">8. Pending Follow-Ups</h4>
          <ul class="ai-rec-list">${m.pendingFollowUps.map((x) => `<li>${x}</li>`).join('')}</ul>
        </div>
      </div>

      <div class="summary-cols">
        <div class="summary-box">
          <h4>9. Pending Approvals</h4>
          <ul class="ai-rec-list">${m.pendingApprovals.map((x) => `<li>${x}</li>`).join('')}</ul>
        </div>
        <div class="summary-highlight-banner">
          <strong>10. Recommended Actions for Today</strong>
          <ul class="ai-rec-list">${m.recommendedActions.map((x) => `<li>${x}</li>`).join('')}</ul>
        </div>
      </div>
    `,
    footerHtml: `
      <button class="fluent-btn fluent-btn-primary" id="btn-copy-morning-brief">Copy Markdown Summary</button>
      <button class="fluent-btn" id="modal-close-default">Close</button>
    `,
    onMount({ bodyEl, footerEl }) {
      renderDonutChart(
        bodyEl.querySelector('#morning-brief-chart'),
        [
          { label: 'Yesterday Resolved', value: m.yesterdayResolved, color: 'var(--chart-5)' },
          { label: 'Work In Progress', value: m.currentWip, color: 'var(--chart-1)' },
          { label: 'On Hold', value: m.currentOnHold, color: 'var(--chart-4)' },
          { label: 'SLA Breaches', value: m.slaBreaches, color: 'var(--chart-6)' }
        ],
        { centerLabel: 'Ops' }
      );

      footerEl.querySelector('#btn-copy-morning-brief').addEventListener('click', () => {
        const md = [
          `# Daily IT Operations Summary — ${m.engineer}`,
          `1. Yesterday resolved incidents: ${m.yesterdayResolved}`,
          `2. Yesterday worked incidents: ${m.yesterdayWorked}`,
          `3. Current Work-In-Progress: ${m.currentWip}`,
          `4. Current On-Hold: ${m.currentOnHold}`,
          `5. Open P1/P2 incidents: ${m.openP1P2.length} (${m.openP1P2.map((i) => i.id).join(', ')})`,
          `6. SLA breaches: ${m.slaBreaches}`,
          `7. Today's planned activities:\n   - ${m.plannedActivities.join('\n   - ')}`,
          `8. Pending follow-ups:\n   - ${m.pendingFollowUps.join('\n   - ')}`,
          `9. Pending approvals:\n   - ${m.pendingApprovals.join('\n   - ')}`,
          `10. Recommended actions:\n   - ${m.recommendedActions.join('\n   - ')}`
        ].join('\n');
        navigator.clipboard?.writeText(md);
        onToast('Copied 10-point Morning Summary to clipboard');
      });
    }
  });
}

Hub.openPinEditorModal = function openPinEditorModal(pinnedLinks, onSave) {
  let draft = [...pinnedLinks];
  Hub.showModal({
    title: 'Customize Quick Access Pinned Links',
    bodyHtml: `
      <div class="form-grid" style="align-items:end;">
        <div class="form-field"><label>Link Name</label><input class="fluent-input" id="pin-new-title" placeholder="e.g. Grafana Monitor"></div>
        <div class="form-field"><label>URL</label><input class="fluent-input" id="pin-new-url" placeholder="https://..."></div>
        <div class="form-field"><label>Subtitle</label><input class="fluent-input" id="pin-new-sub" placeholder="Infra Metrics"></div>
        <button class="fluent-btn fluent-btn-primary" id="pin-add-btn">Add Pinned Tile</button>
      </div>
      <div id="pin-list-wrap" style="display:flex;flex-direction:column;gap:8px;"></div>
    `,
    footerHtml: `
      <button class="fluent-btn" id="pin-reset-btn">Reset Defaults</button>
      <button class="fluent-btn fluent-btn-primary" id="pin-save-btn">Save Changes</button>
    `,
    onMount({ bodyEl, footerEl, close }) {
      const listWrap = bodyEl.querySelector('#pin-list-wrap');
      const renderList = () => {
        listWrap.innerHTML = draft
          .map(
            (item, idx) => `
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 12px;border:1px solid var(--color-border-subtle);border-radius:var(--radius-md);background:var(--color-bg-surface-secondary);">
            <div><strong>${item.title}</strong> <span style="font-size:11.5px;color:var(--color-text-tertiary);">(${item.url})</span></div>
            <button class="fluent-btn fluent-btn-sm" data-rm-pin="${idx}">Remove</button>
          </div>
        `
          )
          .join('');
        listWrap.querySelectorAll('[data-rm-pin]').forEach((btn) => {
          btn.addEventListener('click', () => {
            draft.splice(Number(btn.dataset.rmPin), 1);
            renderList();
          });
        });
      };

      bodyEl.querySelector('#pin-add-btn').addEventListener('click', () => {
        const title = bodyEl.querySelector('#pin-new-title').value.trim();
        const url = bodyEl.querySelector('#pin-new-url').value.trim();
        const sub = bodyEl.querySelector('#pin-new-sub').value.trim() || 'Custom Link';
        if (!title || !url) return;
        draft.push({
          id: `custom-${Date.now()}`,
          title,
          url: url.startsWith('http') ? url : `https://${url}`,
          sub,
          short: title.slice(0, 2).toUpperCase(),
          color: '#0f6cbd'
        });
        bodyEl.querySelector('#pin-new-title').value = '';
        bodyEl.querySelector('#pin-new-url').value = '';
        bodyEl.querySelector('#pin-new-sub').value = '';
        renderList();
      });

      footerEl.querySelector('#pin-reset-btn').addEventListener('click', () => {
        draft = [...DEFAULT_QUICK_ACCESS_TILES];
        renderList();
      });
      footerEl.querySelector('#pin-save-btn').addEventListener('click', () => {
        onSave(draft);
        close();
      });
      renderList();
    }
  });
}

Hub.openSettingsModal = function openSettingsModal({ user, integrations, weatherCity, showWeather, onSave }) {
  Hub.showModal({
    title: 'M365 SSO, RBAC & Enterprise Data Source Integrations',
    bodyHtml: `
      <div class="form-grid">
        <div class="form-field">
          <label>Logged-in Engineer Name (M365 SSO)</label>
          <input class="fluent-input" id="cfg-user-name" value="${user.displayName}">
        </div>
        <div class="form-field">
          <label>M365 UPN / Email</label>
          <input class="fluent-input" id="cfg-user-email" value="${user.email}">
        </div>
        <div class="form-field">
          <label>RBAC Role</label>
          <select class="fluent-select" id="cfg-user-role">
            ${Object.keys(RBAC_ROLES)
              .map((r) => `<option value="${r}" ${user.role === r ? 'selected' : ''}>${r}</option>`)
              .join('')}
          </select>
        </div>
        <div class="form-field">
          <label>Weather Widget</label>
          <select class="fluent-select" id="cfg-weather-mode">
            <option value="on-Hyderabad, IN" ${showWeather && weatherCity.includes('Hyderabad') ? 'selected' : ''}>Show — Hyderabad, IN</option>
            <option value="on-Singapore" ${showWeather && weatherCity.includes('Singapore') ? 'selected' : ''}>Show — Singapore</option>
            <option value="off" ${!showWeather ? 'selected' : ''}>Hidden</option>
          </select>
        </div>
      </div>

      <hr style="border:none;border-top:1px solid var(--color-border-subtle);width:100%;">
      <div style="font-weight:700;font-size:13px;">Live API Connectors (Optional — Hybrid fallback active when blank)</div>
      <div class="form-grid">
        <div class="form-field">
          <label>Entra ID / MSAL Client ID</label>
          <input class="fluent-input" id="cfg-msal-client" value="${integrations.msalClientId || ''}" placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx">
        </div>
        <div class="form-field">
          <label>Entra Tenant ID</label>
          <input class="fluent-input" id="cfg-msal-tenant" value="${integrations.msalTenantId || ''}">
        </div>
        <div class="form-field">
          <label>ServiceNow Instance URL</label>
          <input class="fluent-input" id="cfg-snow-url" value="${integrations.serviceNowUrl || ''}">
        </div>
        <div class="form-field">
          <label>ServiceNow Bearer Token</label>
          <input class="fluent-input" id="cfg-snow-token" type="password" value="${integrations.serviceNowToken || ''}" placeholder="Optional OAuth token">
        </div>
        <div class="form-field">
          <label>JumpCloud API Key</label>
          <input class="fluent-input" id="cfg-jc-key" type="password" value="${integrations.jumpCloudApiKey || ''}" placeholder="Optional x-api-key">
        </div>
        <div class="form-field">
          <label>Snipe-IT API Token</label>
          <input class="fluent-input" id="cfg-snipe-token" type="password" value="${integrations.snipeItToken || ''}" placeholder="Optional Personal Access Token">
        </div>
      </div>
    `,
    footerHtml: `
      <button class="fluent-btn" id="modal-close-default">Cancel</button>
      <button class="fluent-btn fluent-btn-primary" id="cfg-save-btn">Save & Refresh Hub</button>
    `,
    onMount({ bodyEl, footerEl, close }) {
      footerEl.querySelector('#cfg-save-btn').addEventListener('click', () => {
        const name = bodyEl.querySelector('#cfg-user-name').value.trim() || user.displayName;
        const email = bodyEl.querySelector('#cfg-user-email').value.trim() || user.email;
        const role = bodyEl.querySelector('#cfg-user-role').value;
        const wVal = bodyEl.querySelector('#cfg-weather-mode').value;
        const initials = name
          .split(/\s+/)
          .map((p) => p[0])
          .join('')
          .slice(0, 2)
          .toUpperCase();

        onSave({
          user: { ...user, displayName: name, email, role, initials },
          showWeather: wVal !== 'off',
          weatherCity: wVal.startsWith('on-') ? wVal.slice(3) : weatherCity,
          integrations: {
            ...integrations,
            msalClientId: bodyEl.querySelector('#cfg-msal-client').value.trim(),
            msalTenantId: bodyEl.querySelector('#cfg-msal-tenant').value.trim(),
            serviceNowUrl: bodyEl.querySelector('#cfg-snow-url').value.trim(),
            serviceNowToken: bodyEl.querySelector('#cfg-snow-token').value.trim(),
            jumpCloudApiKey: bodyEl.querySelector('#cfg-jc-key').value.trim(),
            snipeItToken: bodyEl.querySelector('#cfg-snipe-token').value.trim()
          }
        });
        close();
      });
    }
  });
};
})(window.SmartIMSHub = window.SmartIMSHub || {});
