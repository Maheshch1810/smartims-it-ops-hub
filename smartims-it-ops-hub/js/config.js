(function (Hub) {
  Hub.APP_CONFIG = {
    appName: 'SmartIMS IT Operations Hub',
    companyName: 'SmartIMS',
    publicGitHubRepo: 'https://github.com/Maheshch1810/smartims-it-ops-hub',
    publicPagesUrl: 'https://maheshch1810.github.io/smartims-it-ops-hub/',
    autoRefreshMinutes: 15,
    defaultTheme: 'light',
    defaultWeatherLocation: 'Hyderabad, IN',
    defaultUser: {
      displayName: 'Mahesh Chalimadugu',
      email: 'mahesh.chalimadugu@smartims.com',
      initials: 'MC',
      role: 'L2 Admin',
      department: 'Enterprise IT Operations (RIMSC)',
      authProvider: 'Microsoft 365 SSO (Entra ID)',
      tenantId: '6027c9ba-290d-41f0-81a6-035f3a3d1a6e'
    }
  };

  Hub.ENTERPRISE_URLS = {
    snipeIt: 'https://smartasset.smartims.local/',
    monthlyLaptopAllocation:
      'https://smartims.sharepoint.com/:x:/r/sites/RIMSC/_layouts/15/Doc.aspx?sourcedoc=%7BE578AFEE-F2D3-40CC-A405-30799D9C5CE3%7D&file=Monthly%20Wise%20Laptop%20Allocation.xlsx&action=default&mobileredirect=true&DefaultItemOpen=1',
    o365UserCreationList:
      'https://smartims.sharepoint.com/:x:/r/sites/RIMSC/_layouts/15/Doc.aspx?sourcedoc=%7BD5316123-67FE-4508-AC23-A8725165DB84%7D&file=O365_User_Creation_List.xlsx&action=default&mobileredirect=true&isSPOFile=1&ovuser=6027c9ba-290d-41f0-81a6-035f3a3d1a6e%2Cmahesh.chalimadugu%40smartims.com&clickparams=eyJBcHBOYW1lIjoiVGVhbXMtRGVza3RvcCIsIkFwcFZlcnNpb24iOiI0OS8yNTA3MDMxODgwOSIsIkhhc0ZlZGVyYXRlZFVzZXIiOmZhbHNlfQ%3D%3D',
    singaporeAssetAndUsers:
      'https://smartims.sharepoint.com/:x:/s/RIMSC/EcPKczMgarFOkwD2fEHvi44BkowLeX_eSMyz4hBLLGgiWw?e=8OlSw2&ovuser=6027c9ba-290d-41f0-81a6-035f3a3d1a6e%2Cmahesh.chalimadugu%40smartims.com&clickparams=eyJBcHBOYW1lIjoiVGVhbXMtRGVza3RvcCIsIkFwcFZlcnNpb24iOiI0OS8yNTA3MTcxNDgxMiIsIkhhc0ZlZGVyYXRlZFVzZXIiOmZhbHNlfQ%3D%3D',
    decemberShiftSchedule:
      'https://smartims.sharepoint.com/:x:/s/RIMSC/IQCS2utUi6BxT4eMEBKFALqCARQzPs-Qov9BosFFyEAWHQ0?e=JFvYRi&CID=5932C7CE-3511-4B12-A5BD-D9F06CC5EEF0',
    sharepointRimscSite: 'https://smartims.sharepoint.com/sites/RIMSC',
    sharepointAssetLibrary: 'https://smartims.sharepoint.com/sites/RIMSC/Shared%20Documents',
    sharepointProjectDocs: 'https://smartims.sharepoint.com/sites/RIMSC/SitePages/Home.aspx',
    serviceNow: 'https://smartims.service-now.com/',
    outlook: 'https://outlook.office.com/',
    teams: 'https://teams.microsoft.com/',
    jumpCloudAdmin: 'https://console.jumpcloud.com/',
    connxDocs: 'https://smartims.sharepoint.com/sites/RIMSC/SitePages/ConnX-Docs.aspx',
    connxSharePoint: 'https://smartims.sharepoint.com/sites/RIMSC/ConnX',
    vpnPortal: 'https://vpn.smartims.com/'
  };

  Hub.M365_ADMIN_TILES = [
    { id: 'm365', title: 'Microsoft 365 Admin Center', short: 'M365', color: '#0f6cbd', url: 'https://admin.microsoft.com' },
    { id: 'entra', title: 'Entra ID', short: 'ID', color: '#0078d4', url: 'https://entra.microsoft.com' },
    { id: 'azure', title: 'Azure Portal', short: 'AZ', color: '#005ba1', url: 'https://portal.azure.com' },
    { id: 'exchange', title: 'Exchange Admin Center', short: 'EX', color: '#038387', url: 'https://admin.exchange.microsoft.com' },
    { id: 'teams-admin', title: 'Teams Admin Center', short: 'TM', color: '#5b5fc7', url: 'https://admin.teams.microsoft.com' },
    { id: 'intune', title: 'Intune Admin Center', short: 'IN', color: '#2b88d8', url: 'https://intune.microsoft.com' },
    { id: 'defender', title: 'Defender Portal', short: 'DF', color: '#107c10', url: 'https://security.microsoft.com' },
    { id: 'spo-admin', title: 'SharePoint Admin Center', short: 'SP', color: '#036c70', url: 'https://smartims-admin.sharepoint.com' }
  ];

  Hub.DEFAULT_QUICK_ACCESS_TILES = [
    { id: 'qa-snow', title: 'ServiceNow', sub: 'ITSM & Incidents', short: 'SN', color: '#293e40', url: Hub.ENTERPRISE_URLS.serviceNow },
    { id: 'qa-outlook', title: 'Outlook', sub: 'M365 Webmail', short: 'OL', color: '#0078d4', url: Hub.ENTERPRISE_URLS.outlook },
    { id: 'qa-teams', title: 'Teams', sub: 'Collaboration', short: 'MT', color: '#5b5fc7', url: Hub.ENTERPRISE_URLS.teams },
    { id: 'qa-spo', title: 'SharePoint', sub: 'RIMSC Portal', short: 'SP', color: '#038387', url: Hub.ENTERPRISE_URLS.sharepointRimscSite },
    { id: 'qa-azure', title: 'Azure', sub: 'Cloud Infra', short: 'AZ', color: '#005ba1', url: 'https://portal.azure.com' },
    { id: 'qa-m365', title: 'M365 Admin', sub: 'Tenant Admin', short: 'M3', color: '#0f6cbd', url: 'https://admin.microsoft.com' },
    { id: 'qa-jc', title: 'JumpCloud', sub: 'ConnX Directory', short: 'JC', color: '#13897b', url: Hub.ENTERPRISE_URLS.jumpCloudAdmin },
    { id: 'qa-vpn', title: 'VPN Portal', sub: 'Remote Access', short: 'VP', color: '#ca5010', url: Hub.ENTERPRISE_URLS.vpnPortal },
    { id: 'qa-snipe', title: 'Snipe-IT', sub: 'Asset Tool', short: 'IT', color: '#8764b8', url: Hub.ENTERPRISE_URLS.snipeIt }
  ];

  Hub.RBAC_ROLES = {
    Engineer: {
      label: 'Engineer',
      permissions: ['view_dashboard', 'drilldown_incidents', 'search_kb', 'export_vpn', 'view_copilot'],
      canEditIntegrations: false,
      canUnlockVpn: false,
      canApproveSoftware: false
    },
    'L2 Admin': {
      label: 'L2 Admin',
      permissions: ['view_dashboard', 'drilldown_incidents', 'search_kb', 'export_vpn', 'view_copilot', 'unlock_vpn', 'manage_m365'],
      canEditIntegrations: false,
      canUnlockVpn: true,
      canApproveSoftware: false
    },
    'Team Lead': {
      label: 'Team Lead',
      permissions: ['view_dashboard', 'drilldown_incidents', 'search_kb', 'export_vpn', 'view_copilot', 'unlock_vpn', 'manage_shifts', 'edit_integrations'],
      canEditIntegrations: true,
      canUnlockVpn: true,
      canApproveSoftware: true
    },
    Manager: {
      label: 'Manager',
      permissions: ['view_dashboard', 'drilldown_incidents', 'search_kb', 'export_vpn', 'view_copilot', 'unlock_vpn', 'manage_shifts', 'edit_integrations', 'executive_reports'],
      canEditIntegrations: true,
      canUnlockVpn: true,
      canApproveSoftware: true
    }
  };

  Hub.DEFAULT_INTEGRATIONS = {
    mode: 'hybrid',
    msalClientId: '',
    msalTenantId: '6027c9ba-290d-41f0-81a6-035f3a3d1a6e',
    serviceNowUrl: 'https://smartims.service-now.com',
    serviceNowToken: '',
    graphEndpoint: 'https://graph.microsoft.com/v1.0',
    sharePointSiteUrl: 'https://smartims.sharepoint.com/sites/RIMSC',
    jumpCloudApiUrl: 'https://console.jumpcloud.com/api',
    jumpCloudApiKey: '',
    snipeItApiUrl: 'https://smartasset.smartims.local/api/v1',
    snipeItToken: '',
    vpnApiUrl: 'https://vpn.smartims.com/api/v1/users'
  };
})(window.SmartIMSHub = window.SmartIMSHub || {});
