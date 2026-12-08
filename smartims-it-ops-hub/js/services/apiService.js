// ============================================================================
// SmartIMS IT Operations Hub — Dynamic API Connectors & MSAL SSO Adapter
// ============================================================================
(function (Hub) {
  const { DEFAULT_INTEGRATIONS, APP_CONFIG } = Hub;

  const STORAGE_KEY_INTEGRATIONS = 'smartims_ops_integrations_v1';
  const STORAGE_KEY_SSO_USER = 'smartims_ops_sso_user_v1';

  Hub.getIntegrationConfig = function getIntegrationConfig() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_INTEGRATIONS);
      return raw ? { ...DEFAULT_INTEGRATIONS, ...JSON.parse(raw) } : { ...DEFAULT_INTEGRATIONS };
    } catch {
      return { ...DEFAULT_INTEGRATIONS };
    }
  };

  Hub.saveIntegrationConfig = function saveIntegrationConfig(config) {
    localStorage.setItem(STORAGE_KEY_INTEGRATIONS, JSON.stringify(config));
  };

  Hub.getCurrentSsoUser = function getCurrentSsoUser() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_SSO_USER);
      return raw ? { ...APP_CONFIG.defaultUser, ...JSON.parse(raw) } : { ...APP_CONFIG.defaultUser };
    } catch {
      return { ...APP_CONFIG.defaultUser };
    }
  };

  Hub.saveCurrentSsoUser = function saveCurrentSsoUser(user) {
    localStorage.setItem(STORAGE_KEY_SSO_USER, JSON.stringify(user));
  };

  async function safeFetchJson(url, headers = {}, timeoutMs = 4500) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(url, { headers, signal: controller.signal });
      clearTimeout(timer);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (err) {
      clearTimeout(timer);
      return { __error: err.message || 'Unavailable' };
    }
  }

  Hub.fetchDashboardData = async function fetchDashboardData() {
    const cfg = Hub.getIntegrationConfig();
    const user = Hub.getCurrentSsoUser();
    const snapshot = Hub.buildEnterpriseSnapshot(user.displayName);

    const sourceStatus = {
      graph: { name: 'Microsoft Graph API', status: 'Demo / Cached', live: false },
      servicenow: { name: 'ServiceNow API', status: 'Demo / Cached', live: false },
      sharepoint: { name: 'SharePoint Lists', status: 'Demo / Linked', live: false },
      jumpcloud: { name: 'JumpCloud API', status: 'Demo / Cached', live: false },
      snipeit: { name: 'Snipe-IT API', status: 'Demo / Cached', live: false },
      entra: { name: 'Azure AD / Entra ID', status: 'SSO Ready', live: Boolean(cfg.msalClientId) },
      vpn: { name: 'VPN User Database', status: 'Demo / Cached', live: false }
    };

    const tasks = [];

    if (cfg.serviceNowToken && cfg.serviceNowUrl) {
      tasks.push(
        safeFetchJson(`${cfg.serviceNowUrl.replace(/\/$/, '')}/api/now/table/incident?sysparm_limit=50`, {
          Authorization: `Bearer ${cfg.serviceNowToken}`,
          Accept: 'application/json'
        }).then((res) => {
          if (res && !res.__error && Array.isArray(res.result)) {
            sourceStatus.servicenow = { name: 'ServiceNow API', status: 'Live Connected', live: true };
          }
        })
      );
    }

    if (cfg.jumpCloudApiKey && cfg.jumpCloudApiUrl) {
      tasks.push(
        safeFetchJson(`${cfg.jumpCloudApiUrl.replace(/\/$/, '')}/systemusers?limit=50`, {
          'x-api-key': cfg.jumpCloudApiKey,
          Accept: 'application/json'
        }).then((res) => {
          if (res && !res.__error && Array.isArray(res.results)) {
            snapshot.connx.kpis.activeUsers = res.results.filter((u) => !u.suspended).length;
            snapshot.connx.kpis.suspendedUsers = res.results.filter((u) => u.suspended).length;
            sourceStatus.jumpcloud = { name: 'JumpCloud API', status: 'Live Connected', live: true };
          }
        })
      );
    }

    if (cfg.snipeItToken && cfg.snipeItApiUrl) {
      tasks.push(
        safeFetchJson(`${cfg.snipeItApiUrl.replace(/\/$/, '')}/hardware?limit=50`, {
          Authorization: `Bearer ${cfg.snipeItToken}`,
          Accept: 'application/json'
        }).then((res) => {
          if (res && !res.__error && Array.isArray(res.rows)) {
            snapshot.assets.kpis.totalAssets = res.total || res.rows.length;
            sourceStatus.snipeit = { name: 'Snipe-IT API', status: 'Live Connected', live: true };
          }
        })
      );
    }

    if (tasks.length > 0) {
      await Promise.allSettled(tasks);
    }

    return {
      snapshot,
      sourceStatus,
      refreshedAt: new Date()
    };
  };

  Hub.fetchWeatherSummary = async function fetchWeatherSummary(city = 'Hyderabad, IN') {
    const coords = city.toLowerCase().includes('singapore')
      ? { lat: 1.3521, lon: 103.8198, label: 'Singapore', fallbackTemp: '30°C', fallbackCond: 'Partly Cloudy' }
      : { lat: 17.385, lon: 78.4867, label: 'Hyderabad, IN', fallbackTemp: '24°C', fallbackCond: 'Clear Evening' };

    const res = await safeFetchJson(
      `https://api.open-meteo.com/v1/forecast?latitude=${coords.lat}&longitude=${coords.lon}&current=temperature_2m,weather_code`,
      {},
      2800
    );

    if (res && !res.__error && res.current) {
      const temp = `${Math.round(res.current.temperature_2m)}°C`;
      const code = res.current.weather_code;
      const cond = code <= 1 ? 'Clear' : code <= 3 ? 'Partly Cloudy' : code < 60 ? 'Cloudy' : 'Showers';
      return { city: coords.label, temp, cond, live: true };
    }
    return { city: coords.label, temp: coords.fallbackTemp, cond: coords.fallbackCond, live: false };
  };
})(window.SmartIMSHub = window.SmartIMSHub || {});
