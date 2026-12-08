// ============================================================================
// SmartIMS IT Operations Hub — Main Application Controller
// ============================================================================
(function (Hub) {
  const {
    APP_CONFIG,
    DEFAULT_QUICK_ACCESS_TILES,
    M365_ADMIN_TILES,
    WidgetRegistry,
    getActiveShift,
    fetchDashboardData,
    fetchWeatherSummary,
    getIntegrationConfig,
    saveIntegrationConfig,
    getCurrentSsoUser,
    saveCurrentSsoUser,
    queryCopilot,
    openIncidentDrilldownModal,
    openKbArticleModal,
    openAssetInventoryModal,
    openMorningBriefModal,
    openPinEditorModal,
    openSettingsModal,
    icon
  } = Hub;

  const STORAGE_KEYS = {
    theme: 'smartims_ops_theme_v1',
    pins: 'smartims_ops_pins_v1',
    kbFavs: 'smartims_ops_kb_favs_v1',
    kbRecent: 'smartims_ops_kb_recent_v1',
    weatherCfg: 'smartims_ops_weather_v1'
  };

  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  const weatherSaved = loadJson(STORAGE_KEYS.weatherCfg, {
    show: true,
    city: APP_CONFIG.defaultWeatherLocation
  });

  const state = {
    theme: localStorage.getItem(STORAGE_KEYS.theme) || APP_CONFIG.defaultTheme,
    categoryFilter: 'all',
    kbSearch: '',
    kbCategory: 'All',
    kbFavorites: loadJson(STORAGE_KEYS.kbFavs, ['KB-1042', 'KB-1022']),
    kbRecent: loadJson(STORAGE_KEYS.kbRecent, ['KB-1042', 'KB-1039']),
    vpnSearch: '',
    vpnStatus: 'All',
    softwareTab: 'Approved',
    pinnedLinks: loadJson(STORAGE_KEYS.pins, DEFAULT_QUICK_ACCESS_TILES),
    showWeather: weatherSaved.show,
    weatherCity: weatherSaved.city,
    weatherData: null,
    data: null,
    sourceStatus: null,
    refreshedAt: null,
    refreshSecondsLeft: APP_CONFIG.autoRefreshMinutes * 60
  };

  function applyTheme(theme) {
    state.theme = theme;
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(STORAGE_KEYS.theme, theme);
    const btn = document.getElementById('btn-theme-toggle');
    if (btn) {
      btn.innerHTML = theme === 'dark' ? icon('sun') : icon('moon');
      btn.title = theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode';
    }
  }

  function showToast(msg) {
    const el = document.getElementById('toast-banner');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(el._timer);
    el._timer = setTimeout(() => el.classList.remove('show'), 3200);
  }

  function updateHeaderContext() {
    const user = getCurrentSsoUser();
    const now = new Date();
    const hr = now.getHours();
    const greeting = hr < 12 ? 'Good Morning' : hr < 17 ? 'Good Afternoon' : 'Good Evening';

    document.getElementById('welcome-greeting').textContent = `${greeting}, ${user.displayName}`;
    document.getElementById('header-user-name').textContent = user.displayName;
    document.getElementById('header-user-role').textContent = `${user.role} · M365 SSO`;
    document.getElementById('header-user-avatar').textContent = user.initials;

    document.getElementById('header-datetime').textContent = now.toLocaleString([], {
      weekday: 'short',
      month: 'short',
      day: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });

    if (state.data?.shifts?.today) {
      const active = getActiveShift(state.data.shifts.today, now);
      const shiftChip = document.getElementById('header-shift-chip');
      shiftChip.textContent = `🕒 ${active.name} (${active.timeLabel}) · Lead: ${active.lead}`;
    }

    const min = String(Math.floor(state.refreshSecondsLeft / 60)).padStart(2, '0');
    const sec = String(state.refreshSecondsLeft % 60).padStart(2, '0');
    document.getElementById('refresh-countdown').textContent = `Auto-refresh in ${min}:${sec}`;
  }

  function renderQuickLaunchBar() {
    const host = document.getElementById('quick-launch-items');
    if (!host) return;
    host.innerHTML = state.pinnedLinks
      .slice(0, 9)
      .map(
        (t) => `<a class="quick-pill" href="${t.url}" target="_blank" rel="noopener">${t.title} ${icon('external')}</a>`
      )
      .join('');
  }

  function renderWeatherChip() {
    const chip = document.getElementById('header-weather-chip');
    if (!chip) return;
    if (!state.showWeather) {
      chip.classList.add('hidden');
      return;
    }
    chip.classList.remove('hidden');
    const w = state.weatherData || { city: state.weatherCity, temp: '24°C', cond: 'Clear' };
    chip.textContent = `⛅ ${w.city}: ${w.temp} · ${w.cond}`;
  }

  function renderNotifications() {
    const list = state.data?.notifications || [];
    const unread = list.filter((n) => n.unread).length;
    const badge = document.getElementById('notif-unread-badge');
    badge.textContent = unread;
    badge.classList.toggle('hidden', unread === 0);

    const body = document.getElementById('notif-drawer-body');
    body.innerHTML = list
      .map(
        (n) => `
      <div class="notif-item ${n.unread ? 'unread' : ''}" data-notif-id="${n.id}">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <strong style="font-size:13px;">${n.title}</strong>
          <span style="font-size:11px;color:var(--color-text-tertiary);">${n.time}</span>
        </div>
        <div style="font-size:12.5px;color:var(--color-text-secondary);">${n.detail}</div>
      </div>
    `
      )
      .join('');

    body.querySelectorAll('[data-notif-id]').forEach((el) => {
      el.addEventListener('click', () => {
        const item = list.find((n) => n.id === el.dataset.notifId);
        if (item) {
          item.unread = false;
          renderNotifications();
        }
      });
    });
  }

  function getWidgetContext() {
    const user = getCurrentSsoUser();
    return {
      data: state.data,
      sourceStatus: state.sourceStatus,
      state,
      user,
      actions: {
        toast: showToast,
        rerenderWidget,
        openIncidentDrilldown: (title, list) => openIncidentDrilldownModal(title, list),
        openKbArticle: (article) => {
          state.kbRecent = [article.id, ...state.kbRecent.filter((id) => id !== article.id)].slice(0, 5);
          localStorage.setItem(STORAGE_KEYS.kbRecent, JSON.stringify(state.kbRecent));
          openKbArticleModal(article);
        },
        toggleKbFavorite: (id) => {
          if (state.kbFavorites.includes(id)) {
            state.kbFavorites = state.kbFavorites.filter((x) => x !== id);
          } else {
            state.kbFavorites = [id, ...state.kbFavorites];
          }
          localStorage.setItem(STORAGE_KEYS.kbFavs, JSON.stringify(state.kbFavorites));
        },
        openAssetModal: (items) => openAssetInventoryModal(items),
        openMorningBriefModal: () => openMorningBriefModal(state.data, user, showToast),
        openPinEditor: () =>
          openPinEditorModal(state.pinnedLinks, (updated) => {
            state.pinnedLinks = updated;
            localStorage.setItem(STORAGE_KEYS.pins, JSON.stringify(updated));
            renderQuickLaunchBar();
            rerenderWidget('quick-access');
            showToast('Updated Quick Access pinned links');
          }),
        triggerCopilotPrompt: (promptText) => {
          openDrawer('copilot');
          submitCopilotPrompt(promptText);
        }
      }
    };
  }

  function renderWidgets() {
    const grid = document.getElementById('dashboard-grid');
    if (!grid || !state.data) return;
    grid.innerHTML = '';
    const ctx = getWidgetContext();

    WidgetRegistry.forEach((w) => {
      if (state.categoryFilter !== 'all' && w.category !== state.categoryFilter) return;
      grid.appendChild(w.render(ctx));
    });
  }

  function rerenderWidget(widgetId) {
    const def = WidgetRegistry.find((w) => w.id === widgetId);
    const existing = document.querySelector(`[data-widget-id="${widgetId}"]`);
    if (def && existing) {
      existing.replaceWith(def.render(getWidgetContext()));
    }
  }

  async function refreshAll(manual = false) {
    const res = await fetchDashboardData();
    state.data = res.snapshot;
    state.sourceStatus = res.sourceStatus;
    state.refreshedAt = res.refreshedAt;
    state.refreshSecondsLeft = APP_CONFIG.autoRefreshMinutes * 60;

    document.getElementById('last-refreshed-time').textContent = `Updated ${res.refreshedAt.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit'
    })}`;

    renderQuickLaunchBar();
    renderWidgets();
    renderNotifications();
    updateHeaderContext();

    if (state.showWeather) {
      state.weatherData = await fetchWeatherSummary(state.weatherCity);
      renderWeatherChip();
    }

    if (manual) showToast('Dashboard refreshed across enterprise connectors');
  }

  // Global Quick Search
  function setupGlobalSearch() {
    const input = document.getElementById('global-search-input');
    const panel = document.getElementById('global-search-results');

    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        input.focus();
      } else if (e.key === 'Escape') {
        panel.classList.remove('open');
        document.getElementById('modal-backdrop').classList.remove('open');
        closeDrawers();
      }
    });

    input.addEventListener('input', () => {
      const q = input.value.toLowerCase().trim();
      if (!q || !state.data) {
        panel.classList.remove('open');
        return;
      }

      const items = [];
      state.data.serviceNow.incidents
        .filter((i) => `${i.id} ${i.shortDescription} ${i.category}`.toLowerCase().includes(q))
        .slice(0, 4)
        .forEach((i) =>
          items.push({
            group: 'ServiceNow Incidents',
            title: `${i.id} — ${i.shortDescription}`,
            meta: `${i.priority} · ${i.state}`,
            onSelect: () => openIncidentDrilldownModal(`Search: ${i.id}`, [i])
          })
        );

      state.data.knowledgeBase
        .filter((k) => `${k.id} ${k.title} ${k.category} ${k.type}`.toLowerCase().includes(q))
        .slice(0, 4)
        .forEach((k) =>
          items.push({
            group: 'Knowledge Center',
            title: `${k.id} — ${k.title}`,
            meta: `${k.category} · ${k.type}`,
            onSelect: () => openKbArticleModal(k)
          })
        );

      state.data.vpn.users
        .filter((u) => `${u.fullName} ${u.username} ${u.gateway} ${u.status}`.toLowerCase().includes(q))
        .slice(0, 3)
        .forEach((u) =>
          items.push({
            group: 'VPN & Directory Users',
            title: `${u.fullName} (${u.username})`,
            meta: `${u.status} · ${u.gateway}`,
            onSelect: () => {
              state.vpnSearch = u.username;
              rerenderWidget('vpn');
              document.querySelector('[data-widget-id="vpn"]')?.scrollIntoView({ behavior: 'smooth' });
            }
          })
        );

      state.data.assets.inventoryItems
        .filter((a) => `${a.tag} ${a.model} ${a.assignee} ${a.location}`.toLowerCase().includes(q))
        .slice(0, 3)
        .forEach((a) =>
          items.push({
            group: 'Asset Inventory',
            title: `${a.tag} — ${a.model}`,
            meta: `${a.location} · ${a.assignee}`,
            onSelect: () => openAssetInventoryModal(state.data.assets.inventoryItems)
          })
        );

      [...state.pinnedLinks, ...M365_ADMIN_TILES]
        .filter((p) => p.title.toLowerCase().includes(q))
        .slice(0, 4)
        .forEach((p) =>
          items.push({
            group: 'Portals & Quick Links',
            title: p.title,
            meta: p.url,
            onSelect: () => window.open(p.url, '_blank', 'noopener')
          })
        );

      if (!items.length) {
        panel.innerHTML = `<div style="padding:12px;color:var(--color-text-tertiary);font-size:12.5px;">No results for "${input.value}"</div>`;
      } else {
        panel.innerHTML = '';
        let lastGroup = '';
        items.forEach((it) => {
          if (it.group !== lastGroup) {
            const g = document.createElement('div');
            g.className = 'search-result-group';
            g.textContent = it.group;
            panel.appendChild(g);
            lastGroup = it.group;
          }
          const row = document.createElement('div');
          row.className = 'search-result-item';
          row.innerHTML = `
            <div class="search-result-main">
              <span class="search-result-title">${it.title}</span>
              <span class="search-result-meta">${it.meta}</span>
            </div>
            <span class="badge badge-neutral">Jump</span>
          `;
          row.addEventListener('click', () => {
            panel.classList.remove('open');
            it.onSelect();
          });
          panel.appendChild(row);
        });
      }
      panel.classList.add('open');
    });

    document.addEventListener('click', (e) => {
      if (!e.target.closest('.global-search-wrap')) {
        panel.classList.remove('open');
      }
    });
  }

  // Drawers
  function openDrawer(which) {
    closeDrawers();
    document.getElementById('drawer-backdrop').classList.add('open');
    document.getElementById(`${which}-drawer`).classList.add('open');
  }

  function closeDrawers() {
    document.getElementById('drawer-backdrop').classList.remove('open');
    document.getElementById('notif-drawer').classList.remove('open');
    document.getElementById('copilot-drawer').classList.remove('open');
  }

  // Copilot Chat
  function appendChatBubble(role, title, html, action = null) {
    const feed = document.getElementById('copilot-messages');
    const bubble = document.createElement('div');
    bubble.className = `chat-bubble ${role}`;
    bubble.innerHTML = role === 'user' ? html : `<div style="font-weight:700;margin-bottom:4px;">${title}</div><div>${html}</div>`;

    if (action) {
      const btn = document.createElement('button');
      btn.className = 'fluent-btn fluent-btn-sm fluent-btn-primary';
      btn.style.marginTop = '8px';
      btn.textContent = action.label;
      btn.addEventListener('click', () => {
        if (action.type === 'morningBrief') openMorningBriefModal(state.data, getCurrentSsoUser(), showToast);
        if (action.type === 'incidents') openIncidentDrilldownModal('Copilot Incident Results', action.payload);
        if (action.type === 'kb') openKbArticleModal(action.payload);
        if (action.type === 'assets') openAssetInventoryModal(state.data.assets.inventoryItems);
      });
      bubble.appendChild(btn);
    }

    feed.appendChild(bubble);
    feed.scrollTop = feed.scrollHeight;
  }

  function submitCopilotPrompt(text) {
    const clean = text.trim();
    if (!clean || !state.data) return;
    appendChatBubble('user', '', clean);
    const reply = queryCopilot(clean, { data: state.data, user: getCurrentSsoUser() });
    appendChatBubble('assistant', reply.title, reply.html, reply.action);
  }

  // Initialization
  async function init() {
    applyTheme(state.theme);

    // Inject static header icons
    document.getElementById('search-icon-slot').innerHTML = icon('search');
    document.getElementById('btn-refresh-now').innerHTML = `${icon('refresh')} Refresh`;
    document.getElementById('btn-copilot-toggle').innerHTML = `${icon('copilot')} IT Copilot`;
    document.getElementById('btn-notif-toggle').insertAdjacentHTML('afterbegin', icon('bell'));
    document.getElementById('btn-settings').innerHTML = icon('settings');

    // Events
    document.getElementById('btn-theme-toggle').addEventListener('click', () => {
      applyTheme(state.theme === 'dark' ? 'light' : 'dark');
    });
    document.getElementById('btn-refresh-now').addEventListener('click', () => refreshAll(true));
    document.getElementById('btn-notif-toggle').addEventListener('click', () => openDrawer('notif'));
    document.getElementById('btn-copilot-toggle').addEventListener('click', () => openDrawer('copilot'));
    document.getElementById('drawer-backdrop').addEventListener('click', closeDrawers);
    document.querySelectorAll('[data-close-drawer]').forEach((b) => b.addEventListener('click', closeDrawers));
    document.getElementById('modal-close-x').addEventListener('click', () => {
      document.getElementById('modal-backdrop').classList.remove('open');
    });

    document.getElementById('btn-mark-all-read').addEventListener('click', () => {
      state.data?.notifications?.forEach((n) => (n.unread = false));
      renderNotifications();
    });

    const openSettings = () => {
      openSettingsModal({
        user: getCurrentSsoUser(),
        integrations: getIntegrationConfig(),
        weatherCity: state.weatherCity,
        showWeather: state.showWeather,
        onSave: ({ user, integrations, showWeather, weatherCity }) => {
          saveCurrentSsoUser(user);
          saveIntegrationConfig(integrations);
          state.showWeather = showWeather;
          state.weatherCity = weatherCity;
          localStorage.setItem(STORAGE_KEYS.weatherCfg, JSON.stringify({ show: showWeather, city: weatherCity }));
          refreshAll(true);
        }
      });
    };

    document.getElementById('btn-settings').addEventListener('click', openSettings);
    document.getElementById('sso-user-pill').addEventListener('click', openSettings);
    document.getElementById('header-weather-chip').addEventListener('click', openSettings);

    document.getElementById('btn-morning-summary-top').addEventListener('click', () => {
      if (state.data) openMorningBriefModal(state.data, getCurrentSsoUser(), showToast);
    });

    // Category Tabs
    document.querySelectorAll('[data-cat-tab]').forEach((tab) => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('[data-cat-tab]').forEach((t) => t.classList.remove('active'));
        tab.classList.add('active');
        state.categoryFilter = tab.dataset.catTab;
        renderWidgets();
      });
    });

    // Copilot input & quick chips
    const copilotInput = document.getElementById('copilot-input');
    document.getElementById('copilot-send-btn').addEventListener('click', () => {
      submitCopilotPrompt(copilotInput.value);
      copilotInput.value = '';
    });
    copilotInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        submitCopilotPrompt(copilotInput.value);
        copilotInput.value = '';
      }
    });
    document.querySelectorAll('[data-copilot-chip]').forEach((chip) => {
      chip.addEventListener('click', () => submitCopilotPrompt(chip.dataset.copilotChip));
    });

    setupGlobalSearch();
    await refreshAll(false);

    // Welcome Copilot greeting
    appendChatBubble(
      'assistant',
      `Hello ${getCurrentSsoUser().displayName}`,
      'I am ready to help you find ServiceNow incidents, search KB runbooks, look up users or Snipe-IT assets, and generate your 10-point Morning Summary.'
    );

    // 1-second clock + 15-minute auto-refresh countdown loop
    setInterval(() => {
      state.refreshSecondsLeft -= 1;
      if (state.refreshSecondsLeft <= 0) {
        refreshAll(false);
      } else {
        updateHeaderContext();
      }
    }, 1000);
  }

  document.addEventListener('DOMContentLoaded', init);
})(window.SmartIMSHub = window.SmartIMSHub || {});
