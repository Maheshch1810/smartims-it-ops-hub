// ============================================================================
// SmartIMS IT Operations Hub — Enterprise Operational Dataset (Fallback / Live Seed)
// ============================================================================
(function (Hub) {
  const { ENTERPRISE_URLS } = Hub;

  Hub.buildEnterpriseSnapshot = function buildEnterpriseSnapshot(loggedInUserName = 'Mahesh Chalimadugu') {
  const incidents = [
    {
      id: 'INC0041892',
      shortDescription: 'VPN SSL Gateway Intermittent Drops for Singapore Finance Team',
      state: 'Work in Progress',
      priority: 'P1 - Critical',
      category: 'VPN',
      assignedTo: loggedInUserName,
      assignedToMe: true,
      openedAt: '2026-12-08 08:15',
      updatedAt: '2026-12-08 18:40',
      slaStatus: 'At Risk (42m left)',
      overdue: false,
      month: '2026-12',
      requester: 'Wei Ling Tan (SG)'
    },
    {
      id: 'INC0041884',
      shortDescription: 'Exchange Online Shared Mailbox Permission Sync Delay',
      state: 'Work in Progress',
      priority: 'P2 - High',
      category: 'Microsoft 365',
      assignedTo: loggedInUserName,
      assignedToMe: true,
      openedAt: '2026-12-07 14:20',
      updatedAt: '2026-12-08 17:10',
      slaStatus: 'Breached',
      overdue: true,
      month: '2026-12',
      requester: 'Priya Nair'
    },
    {
      id: 'INC0041879',
      shortDescription: 'JumpCloud ConnX MFA Token Reset Failure for New Onboarding Batch',
      state: 'Work in Progress',
      priority: 'P2 - High',
      category: 'JumpCloud',
      assignedTo: 'Karthik Reddy',
      assignedToMe: false,
      openedAt: '2026-12-07 11:05',
      updatedAt: '2026-12-08 15:50',
      slaStatus: 'On Track',
      overdue: false,
      month: '2026-12',
      requester: 'HR Onboarding Desk'
    },
    {
      id: 'INC0041865',
      shortDescription: 'Azure Virtual Desktop Host Pool High CPU Spike in EastUS2',
      state: 'Work in Progress',
      priority: 'P2 - High',
      category: 'Azure',
      assignedTo: loggedInUserName,
      assignedToMe: true,
      openedAt: '2026-12-06 16:40',
      updatedAt: '2026-12-08 12:30',
      slaStatus: 'Breached',
      overdue: true,
      month: '2026-12',
      requester: 'Azure Monitor Alert'
    },
    {
      id: 'INC0041852',
      shortDescription: 'SharePoint RIMSC Library External Sharing Policy Exception Request',
      state: 'On Hold',
      priority: 'P3 - Moderate',
      category: 'SharePoint',
      assignedTo: loggedInUserName,
      assignedToMe: true,
      openedAt: '2026-12-05 10:15',
      updatedAt: '2026-12-07 16:00',
      slaStatus: 'Paused (Awaiting Security Approval)',
      overdue: false,
      month: '2026-12',
      requester: 'Suresh Babu'
    },
    {
      id: 'INC0041840',
      shortDescription: 'Windows 11 24H2 BitLocker Recovery Prompt After BIOS Update',
      state: 'On Hold',
      priority: 'P3 - Moderate',
      category: 'Windows',
      assignedTo: 'Ananya Sharma',
      assignedToMe: false,
      openedAt: '2026-12-04 09:30',
      updatedAt: '2026-12-06 11:45',
      slaStatus: 'Breached',
      overdue: true,
      month: '2026-12',
      requester: 'Rohan Kulkarni'
    },
    {
      id: 'INC0041831',
      shortDescription: 'Defender for Endpoint Flagged Unsigned Internal PowerShell Script',
      state: 'Work in Progress',
      priority: 'P2 - High',
      category: 'Security',
      assignedTo: 'Vikram Desai',
      assignedToMe: false,
      openedAt: '2026-12-08 09:50',
      updatedAt: '2026-12-08 18:15',
      slaStatus: 'On Track',
      overdue: false,
      month: '2026-12',
      requester: 'SOC Watch'
    },
    {
      id: 'INC0041825',
      shortDescription: 'Snipe-IT Asset Check-out Barcode Scanner Driver Issue at Hyd Desk',
      state: 'On Hold',
      priority: 'P4 - Low',
      category: 'Hardware / Assets',
      assignedTo: 'Deepak Verma',
      assignedToMe: false,
      openedAt: '2026-12-03 13:10',
      updatedAt: '2026-12-05 14:00',
      slaStatus: 'Paused (Awaiting Vendor)',
      overdue: false,
      month: '2026-12',
      requester: 'IT Store Desk'
    },
    {
      id: 'INC0041819',
      shortDescription: 'Teams Rooms Meeting Audio Echo in Hyderabad Conf Room 4B',
      state: 'Work in Progress',
      priority: 'P3 - Moderate',
      category: 'Microsoft 365',
      assignedTo: loggedInUserName,
      assignedToMe: true,
      openedAt: '2026-12-08 11:20',
      updatedAt: '2026-12-08 16:40',
      slaStatus: 'On Track',
      overdue: false,
      month: '2026-12',
      requester: 'Facilities Hyd'
    },
    {
      id: 'INC0041803',
      shortDescription: 'ServiceNow Mid-Server Discovery Credential Renewal Failure',
      state: 'New',
      priority: 'P2 - High',
      category: 'ServiceNow',
      assignedTo: 'Karthik Reddy',
      assignedToMe: false,
      openedAt: '2026-12-08 17:05',
      updatedAt: '2026-12-08 18:25',
      slaStatus: 'On Track',
      overdue: false,
      month: '2026-12',
      requester: 'Platform Automation'
    },
    {
      id: 'INC0041790',
      shortDescription: 'Entra ID Conditional Access Blocking Legacy IMAP Script',
      state: 'Resolved',
      priority: 'P2 - High',
      category: 'Security',
      assignedTo: loggedInUserName,
      assignedToMe: true,
      openedAt: '2026-12-06 09:00',
      updatedAt: '2026-12-07 18:10',
      resolvedYesterday: true,
      slaStatus: 'Met',
      overdue: false,
      month: '2026-12',
      requester: 'ERP Ops'
    },
    {
      id: 'INC0041784',
      shortDescription: 'VPN Account Locked After Repeated Credential Failures (US Remote)',
      state: 'Resolved',
      priority: 'P3 - Moderate',
      category: 'VPN',
      assignedTo: loggedInUserName,
      assignedToMe: true,
      openedAt: '2026-12-07 10:15',
      updatedAt: '2026-12-07 12:05',
      resolvedYesterday: true,
      slaStatus: 'Met',
      overdue: false,
      month: '2026-12',
      requester: 'Mark Jenkins'
    },
    {
      id: 'INC0041778',
      shortDescription: 'O365 E3 License Assignment for 6 New Contractors',
      state: 'Resolved',
      priority: 'P3 - Moderate',
      category: 'Microsoft 365',
      assignedTo: loggedInUserName,
      assignedToMe: true,
      openedAt: '2026-12-07 08:40',
      updatedAt: '2026-12-07 11:30',
      resolvedYesterday: true,
      slaStatus: 'Met',
      overdue: false,
      month: '2026-12',
      requester: 'Talent Ops'
    },
    {
      id: 'INC0041761',
      shortDescription: 'Laptop Docking Station USB-C Display Drop on Dell Latitude 5440',
      state: 'Resolved',
      priority: 'P3 - Moderate',
      category: 'Hardware / Assets',
      assignedTo: 'Ananya Sharma',
      assignedToMe: false,
      openedAt: '2026-12-05 15:10',
      updatedAt: '2026-12-07 16:45',
      resolvedYesterday: true,
      slaStatus: 'Met',
      overdue: false,
      month: '2026-12',
      requester: 'Neha Gupta'
    },
    {
      id: 'INC0041750',
      shortDescription: 'SharePoint RIMSC Permission Inheritance Broken on Q4 Audit Folder',
      state: 'Resolved',
      priority: 'P2 - High',
      category: 'SharePoint',
      assignedTo: loggedInUserName,
      assignedToMe: true,
      openedAt: '2026-12-02 11:00',
      updatedAt: '2026-12-04 17:20',
      resolvedYesterday: false,
      slaStatus: 'Met',
      overdue: false,
      month: '2026-12',
      requester: 'Compliance Team'
    },
    {
      id: 'INC0041738',
      shortDescription: 'JumpCloud Agent Offline on macOS Sequoia Workstations (5 Devices)',
      state: 'Closed',
      priority: 'P3 - Moderate',
      category: 'JumpCloud',
      assignedTo: 'Vikram Desai',
      assignedToMe: false,
      openedAt: '2026-12-01 09:20',
      updatedAt: '2026-12-03 14:50',
      resolvedYesterday: false,
      slaStatus: 'Met',
      overdue: false,
      month: '2026-12',
      requester: 'Design Studio'
    }
  ];

  // Aggregate KPI counts (realistic enterprise scale + drill-down list)
  const serviceNow = {
    kpis: {
      workInProgress: 42,
      onHold: 18,
      assignedToMe: 9,
      assignedThisMonth: 134,
      resolvedThisMonth: 108,
      overdue: 6
    },
    statusDistribution: [
      { label: 'Work in Progress', value: 42, color: 'var(--chart-1)', filter: { state: 'Work in Progress' } },
      { label: 'Resolved', value: 108, color: 'var(--chart-5)', filter: { state: 'Resolved' } },
      { label: 'On Hold', value: 18, color: 'var(--chart-4)', filter: { state: 'On Hold' } },
      { label: 'New / Unassigned', value: 14, color: 'var(--chart-3)', filter: { state: 'New' } },
      { label: 'Closed', value: 64, color: 'var(--chart-2)', filter: { state: 'Closed' } }
    ],
    monthlyResolved: [
      { label: 'Jul', value: 142 },
      { label: 'Aug', value: 158 },
      { label: 'Sep', value: 136 },
      { label: 'Oct', value: 171 },
      { label: 'Nov', value: 164 },
      { label: 'Dec', value: 108 }
    ],
    trend30Days: Array.from({ length: 30 }, (_, idx) => {
      const dayNum = idx + 1;
      const opened = 8 + ((idx * 5 + 3) % 11);
      const resolved = 7 + ((idx * 3 + 5) % 10);
      return {
        label: `D-${30 - dayNum}`,
        shortLabel: idx % 5 === 0 ? `D${dayNum}` : '',
        opened,
        resolved
      };
    }),
    topCategories: [
      { label: 'Microsoft 365', value: 58, color: 'var(--chart-1)' },
      { label: 'VPN', value: 44, color: 'var(--chart-4)' },
      { label: 'Windows', value: 39, color: 'var(--chart-2)' },
      { label: 'JumpCloud', value: 31, color: 'var(--chart-3)' },
      { label: 'Azure', value: 26, color: 'var(--chart-7)' },
      { label: 'Security', value: 22, color: 'var(--chart-6)' }
    ],
    incidents
  };

  const knowledgeBase = [
    {
      id: 'KB-1042',
      type: 'Runbook',
      category: 'VPN',
      title: 'SSL VPN Split-Tunnel Drop & Gateway Failover Procedure (SG / HYD)',
      author: 'Mahesh Chalimadugu',
      updated: '2026-12-05',
      views: 412,
      content: `1. Verify primary VPN concentrator health in VPN Portal.\n2. Check RADIUS / Entra MFA latency (< 400ms).\n3. If Singapore gateway latency exceeds 180ms, shift secondary route policy SG-ALT-02.\n4. Clear stale user sessions and instruct user to reconnect AnyConnect / Fortinet client.`
    },
    {
      id: 'KB-1039',
      type: 'KB Article',
      category: 'Microsoft 365',
      title: 'Exchange Online Shared Mailbox Auto-Mapping & Sync Delay Fix',
      author: 'Karthik Reddy',
      updated: '2026-12-04',
      views: 389,
      content: `1. Connect to Exchange Online PowerShell (Connect-ExchangeOnline).\n2. Verify permissions: Get-MailboxPermission -Identity <mailbox>.\n3. Remove and re-add FullAccess with -AutoMapping $true.\n4. Allow 15-30 minutes for Autodiscover profile refresh in Outlook.`
    },
    {
      id: 'KB-1031',
      type: 'SOP Document',
      category: 'JumpCloud',
      title: 'ConnX JumpCloud User Provisioning, MFA Reset & Suspension SOP',
      author: 'Ananya Sharma',
      updated: '2026-12-02',
      views: 520,
      content: `1. Confirm approved HR ticket in ServiceNow.\n2. Create or locate user in JumpCloud Admin Console -> Users.\n3. Assign ConnX-Standard or ConnX-Privileged group.\n4. Enforce TOTP MFA enrollment and verify SSO binding.`
    },
    {
      id: 'KB-1028',
      type: 'Troubleshooting Guide',
      category: 'Azure',
      title: 'Azure Virtual Desktop (AVD) FSLogix Profile Lock & CPU Spike Recovery',
      author: 'Mahesh Chalimadugu',
      updated: '2026-11-29',
      views: 274,
      content: `1. Identify affected session host in Azure Portal -> AVD Host Pools.\n2. Drain new sessions on overloaded host.\n3. Check Azure Files handle locks on profile VHDX and close orphaned SMB handles.\n4. Restart host VM if CPU remains > 95% for 10 minutes.`
    },
    {
      id: 'KB-1022',
      type: 'Troubleshooting Guide',
      category: 'Windows',
      title: 'Windows 11 BitLocker Recovery Key Retrieval via Entra ID & Intune',
      author: 'Vikram Desai',
      updated: '2026-11-27',
      views: 641,
      content: `1. Ask user for the 8-character Key ID displayed on the BitLocker screen.\n2. Open Entra ID -> Devices -> All Devices -> BitLocker Keys.\n3. Match Key ID and read 48-digit recovery key after verifying employee identity via Teams video/callback.\n4. Suspend BitLocker once before pending BIOS updates.`
    },
    {
      id: 'KB-1017',
      type: 'SOP Document',
      category: 'SharePoint',
      title: 'RIMSC SharePoint External Sharing Governance & Audit Checklist',
      author: 'Suresh Babu',
      updated: '2026-11-24',
      views: 198,
      content: `1. External sharing is restricted to Authenticated Guests with Security approval.\n2. Never enable "Anyone with the link" on RIMSC Asset or HR folders.\n3. Log approved exceptions in ServiceNow Change/Request record.`
    },
    {
      id: 'KB-1012',
      type: 'Runbook',
      category: 'Security',
      title: 'Microsoft Defender for Endpoint P1/P2 Containment & Triage Playbook',
      author: 'Vikram Desai',
      updated: '2026-12-01',
      views: 330,
      content: `1. Open Defender Portal -> Incidents & Alerts.\n2. Verify process tree and SHA-256 hash reputation.\n3. For confirmed malicious binary, click "Isolate Device" immediately.\n4. Escalate to SOC Lead and document containment timestamp in ServiceNow.`
    },
    {
      id: 'KB-1005',
      type: 'KB Article',
      category: 'ServiceNow',
      title: 'ServiceNow SLA Pause Rules, Priority Matrix & Escalation Paths',
      author: 'Deepak Verma',
      updated: '2026-11-19',
      views: 455,
      content: `P1 Critical: 15m response / 4h resolution.\nP2 High: 30m response / 8h resolution.\nOn Hold state pauses SLA ONLY when Reason = Awaiting Caller or Awaiting Vendor.`
    }
  ];

  const m365Admin = {
    metrics: {
      totalUsers: 1248,
      activeUsers: 1142,
      licensedUsers: 1118,
      disabledUsers: 106,
      newUsers30d: 34
    },
    licenses: [
      { name: 'Microsoft 365 E3', assigned: 685, total: 720, color: 'var(--chart-1)' },
      { name: 'Microsoft 365 E5', assigned: 192, total: 210, color: 'var(--chart-3)' },
      { name: 'Microsoft 365 Business Premium', assigned: 241, total: 260, color: 'var(--chart-2)' },
      { name: 'Microsoft Defender Plan 2', assigned: 890, total: 950, color: 'var(--chart-5)' },
      { name: 'Teams Rooms Pro', assigned: 18, total: 20, color: 'var(--chart-4)' }
    ],
    recentUsers: [
      { name: 'Riya Deshmukh', upn: 'riya.deshmukh@smartims.com', status: 'Active', license: 'M365 E3', location: 'Hyderabad' },
      { name: 'Tan Wei Jie', upn: 'weijie.tan@smartims.com', status: 'Active', license: 'M365 E5', location: 'Singapore' },
      { name: 'Arjun Menon', upn: 'arjun.menon@smartims.com', status: 'New (3d)', license: 'M365 E3', location: 'Hyderabad' },
      { name: 'Elena Vance', upn: 'elena.vance@smartims.com', status: 'Disabled', license: 'Unassigned', location: 'US Remote' }
    ]
  };

  const assets = {
    kpis: {
      totalAssets: 1640,
      activeAssets: 1492,
      assignedAssets: 1326,
      availableAssets: 166
    },
    typeDistribution: [
      { label: 'Laptops', value: 985, color: 'var(--chart-1)' },
      { label: 'Monitors', value: 380, color: 'var(--chart-2)' },
      { label: 'Docking Stations', value: 145, color: 'var(--chart-3)' },
      { label: 'Network / Firewalls', value: 78, color: 'var(--chart-4)' },
      { label: 'Mobile / Tablets', value: 52, color: 'var(--chart-5)' }
    ],
    byLocation: [
      { label: 'Hyderabad HQ', value: 912, color: 'var(--chart-1)' },
      { label: 'Singapore', value: 284, color: 'var(--chart-2)' },
      { label: 'US Remote', value: 268, color: 'var(--chart-3)' },
      { label: 'Bangalore', value: 118, color: 'var(--chart-5)' },
      { label: 'UK / EMEA', value: 58, color: 'var(--chart-4)' }
    ],
    warrantyStatus: [
      { label: 'Healthy (>90d)', value: 1218, color: 'var(--chart-5)' },
      { label: 'Expiring <90d', value: 196, color: 'var(--chart-4)' },
      { label: 'Expiring <30d', value: 84, color: 'var(--chart-6)' },
      { label: 'Out of Warranty', value: 142, color: 'var(--chart-3)' }
    ],
    inventoryItems: [
      { tag: 'SIMS-LPT-0942', model: 'Dell Latitude 5440 i7', serial: 'DL5440-8812A', assignee: 'Mahesh Chalimadugu', location: 'Hyderabad HQ', status: 'Assigned', warrantyEnd: '2027-06-15' },
      { tag: 'SIMS-LPT-1088', model: 'Lenovo ThinkPad T14 G5', serial: 'PF49X21K', assignee: 'Wei Ling Tan', location: 'Singapore', status: 'Assigned', warrantyEnd: '2026-12-28' },
      { tag: 'SIMS-LPT-1104', model: 'MacBook Pro 14 M3 Pro', serial: 'C02YM41Q', assignee: 'IT Stock (Available)', location: 'Hyderabad HQ', status: 'Available', warrantyEnd: '2027-09-10' },
      { tag: 'SIMS-NET-0041', model: 'FortiGate 100F HA Pair', serial: 'FG100F-SG02', assignee: 'SG Core Rack', location: 'Singapore', status: 'Active', warrantyEnd: '2027-03-01' },
      { tag: 'SIMS-LPT-0721', model: 'Dell Latitude 5420', serial: 'DL5420-1190C', assignee: 'Karthik Reddy', location: 'Hyderabad HQ', status: 'Assigned', warrantyEnd: '2026-12-20' }
    ]
  };

  const sharepoint = {
    cards: [
      {
        title: 'Monthly Reports SharePoint',
        subtitle: 'Monthly Wise Laptop Allocation.xlsx',
        badge: 'RIMSC Excel',
        url: ENTERPRISE_URLS.monthlyLaptopAllocation,
        color: '#107c10'
      },
      {
        title: 'O365 User Creation List',
        subtitle: 'O365_User_Creation_List.xlsx',
        badge: 'Identity Tracker',
        url: ENTERPRISE_URLS.o365UserCreationList,
        color: '#0f6cbd'
      },
      {
        title: 'Asset Inventory Library',
        subtitle: 'RIMSC Shared Asset Registers',
        badge: 'Document Library',
        url: ENTERPRISE_URLS.sharepointAssetLibrary,
        color: '#038387'
      },
      {
        title: 'Singapore User Information',
        subtitle: 'Singapore Asset and user information_2025.xlsx',
        badge: 'SG Operations',
        url: ENTERPRISE_URLS.singaporeAssetAndUsers,
        color: '#8764b8'
      },
      {
        title: 'Project Documents',
        subtitle: 'RIMSC Ops & Migration Projects',
        badge: 'SharePoint Site',
        url: ENTERPRISE_URLS.sharepointProjectDocs,
        color: '#ca5010'
      }
    ],
    recentFiles: [
      {
        name: 'December Shift Schedule.xlsx',
        library: 'RIMSC / Shift Rosters',
        modifiedBy: 'Mahesh Chalimadugu',
        modifiedAt: 'Today, 10:15 AM',
        url: ENTERPRISE_URLS.decemberShiftSchedule
      },
      {
        name: 'Monthly Wise Laptop Allocation.xlsx',
        library: 'RIMSC / Asset Reports',
        modifiedBy: 'Deepak Verma',
        modifiedAt: 'Yesterday, 6:40 PM',
        url: ENTERPRISE_URLS.monthlyLaptopAllocation
      },
      {
        name: 'O365_User_Creation_List.xlsx',
        library: 'RIMSC / M365 Provisioning',
        modifiedBy: 'Ananya Sharma',
        modifiedAt: 'Yesterday, 4:10 PM',
        url: ENTERPRISE_URLS.o365UserCreationList
      },
      {
        name: 'Singapore Asset and user information_2025.xlsx',
        library: 'RIMSC / Singapore Ops',
        modifiedBy: 'Wei Ling Tan',
        modifiedAt: 'Dec 06, 2:25 PM',
        url: ENTERPRISE_URLS.singaporeAssetAndUsers
      }
    ]
  };

  const shifts = {
    scheduleUrl: ENTERPRISE_URLS.decemberShiftSchedule,
    today: [
      {
        id: 'morning',
        name: 'Morning Shift',
        timeLabel: '06:00 – 14:30 IST',
        startHour: 6,
        endHour: 14.5,
        lead: 'Ananya Sharma',
        engineers: ['Ananya Sharma', 'Deepak Verma', 'Rohan Kulkarni'],
        color: '#0f6cbd'
      },
      {
        id: 'afternoon',
        name: 'Afternoon Shift',
        timeLabel: '14:00 – 22:30 IST',
        startHour: 14,
        endHour: 22.5,
        lead: loggedInUserName,
        engineers: [loggedInUserName, 'Karthik Reddy', 'Neha Gupta'],
        color: '#038387'
      },
      {
        id: 'night',
        name: 'Night Shift',
        timeLabel: '22:00 – 06:30 IST',
        startHour: 22,
        endHour: 6.5,
        lead: 'Vikram Desai',
        engineers: ['Vikram Desai', 'Suresh Babu'],
        color: '#5b5fc7'
      }
    ],
    weeklyRoster: [
      { day: 'Mon', morning: 'Ananya (Lead), Deepak', afternoon: `${loggedInUserName} (Lead), Karthik`, night: 'Vikram (Lead), Suresh' },
      { day: 'Tue', morning: 'Ananya (Lead), Rohan', afternoon: `${loggedInUserName} (Lead), Neha`, night: 'Vikram (Lead), Suresh' },
      { day: 'Wed', morning: 'Deepak (Lead), Rohan', afternoon: 'Karthik (Lead), Neha', night: 'Suresh (Lead), Vikram' },
      { day: 'Thu', morning: 'Ananya (Lead), Deepak', afternoon: `${loggedInUserName} (Lead), Karthik`, night: 'Vikram (Lead), Suresh' },
      { day: 'Fri', morning: 'Ananya (Lead), Rohan', afternoon: `${loggedInUserName} (Lead), Neha`, night: 'Vikram (Lead), Suresh' },
      { day: 'Sat', morning: 'Deepak (Lead), Ananya', afternoon: 'Karthik (Lead)', night: 'Suresh (Lead)' },
      { day: 'Sun', morning: 'Rohan (Lead)', afternoon: `${loggedInUserName} (Lead)`, night: 'Vikram (Lead)' }
    ]
  };

  const connx = {
    kpis: {
      activeUsers: 684,
      suspendedUsers: 29,
      newUsers30d: 47
    },
    growth: [
      { label: 'Jul', value: 572 },
      { label: 'Aug', value: 594 },
      { label: 'Sep', value: 618 },
      { label: 'Oct', value: 639 },
      { label: 'Nov', value: 665 },
      { label: 'Dec', value: 684 }
    ],
    statusDistribution: [
      { label: 'Active', value: 684, color: 'var(--chart-5)' },
      { label: 'Suspended', value: 29, color: 'var(--chart-4)' },
      { label: 'Pending Activation', value: 16, color: 'var(--chart-2)' },
      { label: 'Locked (MFA)', value: 9, color: 'var(--chart-6)' }
    ]
  };

  const vpn = {
    kpis: {
      active: 412,
      inactive: 68,
      locked: 7,
      newUsers: 19
    },
    users: [
      { username: 'mahesh.chalimadugu', fullName: 'Mahesh Chalimadugu', department: 'IT Ops (RIMSC)', gateway: 'HYD-GW-01', lastLogin: '2026-12-08 18:10', status: 'Active' },
      { username: 'weiling.tan', fullName: 'Wei Ling Tan', department: 'SG Finance', gateway: 'SG-GW-01', lastLogin: '2026-12-08 18:35', status: 'Active' },
      { username: 'mark.jenkins', fullName: 'Mark Jenkins', department: 'US Delivery', gateway: 'US-EAST-GW', lastLogin: '2026-12-08 16:45', status: 'Locked' },
      { username: 'priya.nair', fullName: 'Priya Nair', department: 'HR Shared Svcs', gateway: 'HYD-GW-02', lastLogin: '2026-12-08 14:22', status: 'Active' },
      { username: 'arjun.menon', fullName: 'Arjun Menon', department: 'Cloud Engg', gateway: 'HYD-GW-01', lastLogin: '2026-12-08 09:15', status: 'New' },
      { username: 'elena.vance', fullName: 'Elena Vance', department: 'Consulting', gateway: 'US-EAST-GW', lastLogin: '2026-10-19 11:02', status: 'Inactive' },
      { username: 'rohan.kulkarni', fullName: 'Rohan Kulkarni', department: 'IT Ops (RIMSC)', gateway: 'HYD-GW-01', lastLogin: '2026-12-08 13:50', status: 'Active' },
      { username: 'sanjay.patel', fullName: 'Sanjay Patel', department: 'SAP Practice', gateway: 'HYD-GW-02', lastLogin: '2026-12-07 21:08', status: 'Locked' }
    ]
  };

  const softwareCatalog = [
    { name: 'Microsoft 365 Apps', version: '2411 (Click-to-Run)', owner: 'IT Workplace Team', vendor: 'Microsoft', status: 'Approved', updated: '2026-12-02' },
    { name: 'FortiClient VPN', version: '7.2.4', owner: 'Network Security', vendor: 'Fortinet', status: 'Approved', updated: '2026-11-28' },
    { name: 'JumpCloud Agent', version: '1.148.0', owner: 'Identity Ops', vendor: 'JumpCloud', status: 'Approved', updated: '2026-12-01' },
    { name: 'Visual Studio Code', version: '1.95.3', owner: 'Engineering Tools', vendor: 'Microsoft', status: 'Approved', updated: '2026-11-25' },
    { name: 'Google Chrome Enterprise', version: '131.0.6778', owner: 'Endpoint Mgmt', vendor: 'Google', status: 'Approved', updated: '2026-12-06' },
    { name: '7-Zip', version: '24.08', owner: 'Endpoint Mgmt', vendor: 'Igor Pavlov', status: 'Approved', updated: '2026-10-14' },
    { name: 'AnyDesk Unmanaged', version: '8.0.x', owner: 'Security Review', vendor: 'AnyDesk', status: 'Not Approved', updated: '2026-12-04' },
    { name: 'uTorrent Client', version: '3.6', owner: 'SOC Policy', vendor: 'BitTorrent', status: 'Not Approved', updated: '2026-11-18' },
    { name: 'Postman Personal Free', version: '11.x', owner: 'InfoSec Review', vendor: 'Postman', status: 'Not Approved', updated: '2026-11-30' },
    { name: 'CCleaner Portable', version: '6.28', owner: 'Endpoint Mgmt', vendor: 'Piriform', status: 'Not Approved', updated: '2026-11-10' }
  ];

  const dailySummary = {
    yesterday: {
      totalWorked: 14,
      resolved: 9,
      pending: 5,
      onHold: 2,
      slaBreaches: 2
    },
    today: {
      highPriorityTickets: [
        'INC0041892 (P1) — VPN SSL Gateway Drops for SG Finance',
        'INC0041884 (P2) — Exchange Shared Mailbox Sync Delay (SLA Breached)',
        'INC0041865 (P2) — Azure AVD Host Pool High CPU Spike (SLA Breached)'
      ],
      followUps: [
        'Confirm Security sign-off on INC0041852 (SharePoint External Sharing)',
        'Verify JumpCloud MFA token enrollment for 6 new Hyderabad hires',
        'Follow up with Singapore desk on laptop warranty renewal (SIMS-LPT-1088)'
      ],
      scheduledChanges: [
        'CHG0019204 — FortiGate SG Secondary Route Failover Test (20:30 IST)',
        'CHG0019211 — Intune Windows 11 24H2 Pilot Ring Rollout (21:00 IST)'
      ],
      pendingApprovals: [
        'APP-441 — Postman Enterprise License Request (12 seats)',
        'APP-446 — RIMSC SharePoint External Guest Access (Audit Partner)'
      ],
      aiRecommendations: [
        'Prioritize INC0041892 (P1 SG VPN) immediately — SLA has 42m remaining; apply KB-1042 failover route SG-ALT-02.',
        'Clear 2 breached P2 incidents (INC0041884, INC0041865) before 20:30 IST change window.',
        'Unlock 2 locked VPN accounts (mark.jenkins, sanjay.patel) after verifying Entra ID sign-in logs.',
        'Trigger renewal quote for 84 assets whose warranty expires within 30 days in Snipe-IT.'
      ]
    }
  };

  const notifications = [
    {
      id: 'n1',
      severity: 'danger',
      title: 'P1 Incident SLA Warning — INC0041892',
      detail: 'VPN SSL Gateway Drops (SG Finance) has 42 minutes remaining before SLA breach.',
      time: '8m ago',
      unread: true
    },
    {
      id: 'n2',
      severity: 'warning',
      title: '7 VPN Accounts Currently Locked',
      detail: 'Repeated auth failures detected on mark.jenkins and sanjay.patel.',
      time: '24m ago',
      unread: true
    },
    {
      id: 'n3',
      severity: 'warning',
      title: '84 Assets Expiring Warranty Within 30 Days',
      detail: 'Review Hyderabad & Singapore laptop batch in Snipe-IT.',
      time: '1h ago',
      unread: true
    },
    {
      id: 'n4',
      severity: 'info',
      title: 'Afternoon Shift Active (14:00 – 22:30 IST)',
      detail: `${loggedInUserName} is designated Shift Lead for Afternoon Shift.`,
      time: '5h ago',
      unread: false
    }
  ];

  return {
    serviceNow,
    knowledgeBase,
    m365Admin,
    assets,
    sharepoint,
    shifts,
    connx,
    vpn,
    softwareCatalog,
    dailySummary,
    notifications
  };
};
})(window.SmartIMSHub = window.SmartIMSHub || {});
