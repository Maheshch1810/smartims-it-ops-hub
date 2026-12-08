# SmartIMS IT Operations Hub

A modern, Microsoft Fluent UI 2 single-pane-of-glass **IT Operations Dashboard** designed to run directly as an enterprise **browser startup homepage** (via `file://` or hosted on IIS / SharePoint / Azure Static Web Apps).

## Features & Widgets Included

- **Fluent UI 2 Design System**: Light & Dark mode toggle, responsive 12-column grid, mobile-friendly layout, global `Ctrl+K` search, Notification Center, live Date/Time, Shift badge, Weather chip, and 15-minute auto-refresh countdown.
- **M365 SSO & RBAC**: Displays logged-in engineer profile, supports Entra ID/MSAL client configuration, and enforces Role-Based Access Control across `Engineer`, `L2 Admin`, `Team Lead`, and `Manager`.
- **11 Core Widgets**:
  1. **ServiceNow Incident Dashboard**: 6 interactive KPI cards + Pie, Bar, 30-Day Line Trend, and Top Categories charts with ticket drill-down modal.
  2. **Knowledge Center**: Searchable KB Articles, Runbooks, SOPs, and Troubleshooting Guides across 8 categories with Favorites and Recently Viewed.
  3. **M365 & Azure Admin Center**: 8 Admin Portal quick-launch tiles, user metrics, and license utilization bars.
  4. **Asset Management Center**: Snipe-IT (`https://smartasset.smartims.local/`), SharePoint registers, KPIs, Asset Type/Location/Warranty charts, and inventory lookup.
  5. **SharePoint Quick Access**: Direct links to Monthly Laptop Allocation, O365 User Creation List, Asset Library, Singapore Asset & User Info, Project Docs, and Recent Files.
  6. **Shift Roster Dashboard**: Morning/Afternoon/Night schedule, Shift Leads, 24-hour visual timeline with active shift highlight, Weekly Roster tab, and December Shift Schedule link.
  7. **ConnX Operations**: JumpCloud Admin, ConnX Docs & SharePoint links, user metrics, User Growth & Status Distribution charts.
  8. **VPN User Management**: Active/Inactive/Locked/New KPIs, user search, status filter, RBAC-gated account unlock, and CSV export.
  9. **Software Catalog**: Approved vs Not Approved tabs, version/owner/vendor governance table, and visual charts.
  10. **Quick Access Panel**: 9 default pinned tiles with a customizable Pinned Links editor persisted in `localStorage`.
  11. **Daily Operations Summary + Morning Brief**: Automated Yesterday/Today recap, AI recommendations, and a 10-point Executive Morning Summary modal with Markdown export.
- **SmartIMS IT Copilot**: Slide-over AI assistant panel supporting incident search, KB search, pending tickets, today's tasks, user lookup, asset lookup, and 10-point daily summary generation.

## Setting as Browser Startup Homepage

### Public GitHub Pages URL (Microsoft Edge / Chrome)
- **GitHub Repository**: `https://github.com/Maheshch1810/smartims-it-ops-hub`
- **Public Startup URL**: `https://maheshch1810.github.io/smartims-it-ops-hub/`

1. Open **Microsoft Edge** → `edge://settings/startHomeNTP` (**Settings** → **Start, home, and new tabs**).
2. Under **When Edge starts**, select **Open these pages** → **Add a new page**.
3. Paste: `https://maheshch1810.github.io/smartims-it-ops-hub/` and click **Add**.
4. *(Optional)* Enable **Show home button on the toolbar** and set it to `https://maheshch1810.github.io/smartims-it-ops-hub/`.

### Local Workstation Fallback (`file://`)
1. Open **Settings** → **Start, home, and new tabs** → **Open these pages** → **Add a new page**.
2. Enter:
   `file:///C:/Users/mahesh.chalimadugu.SMARTIMSHYD/.gemini/antigravity/scratch/smartims-it-ops-hub/index.html`

> Because the dashboard uses classic deferred scripts and native SVG charts with zero build-tool or external CDN dependencies, it loads immediately from both GitHub Pages (`https://`) and `file://` without CORS issues.

## Extending with Future Widgets

Register a new widget in any script loaded after `js/components/widgets.js`:

```js
window.SmartIMSHub.registerWidget({
  id: 'custom-azure-cost',
  category: 'identity', // 'incidents' | 'identity' | 'assets' | 'knowledge'
  title: 'Azure Cost Monitor',
  subtitle: 'Monthly Cloud Spend',
  iconName: 'cloud',
  spanClass: 'col-span-6',
  render(ctx) {
    const el = document.createElement('section');
    el.className = 'widget-card col-span-6';
    el.innerHTML = `<div class="widget-body">Custom widget content</div>`;
    return el;
  }
});
```

## Live API Integration Notes

Click the **Settings** gear icon (or user profile pill) in the header to configure Entra ID / MSAL Client ID, ServiceNow instance & token, JumpCloud API key, and Snipe-IT API token. When credentials are blank or unreachable from an offline browser session, the hub operates seamlessly in hybrid fallback mode.
