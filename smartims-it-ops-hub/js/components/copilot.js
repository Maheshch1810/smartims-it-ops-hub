// ============================================================================
// SmartIMS IT Operations Hub — Copilot-Style AI Operations Assistant
// ============================================================================

(function (Hub) {
Hub.buildMorningSummaryText = function buildMorningSummaryText(data, user) {
  const ds = data.dailySummary;
  const sn = data.serviceNow;
  const p1p2 = sn.incidents.filter((i) => (i.priority.startsWith('P1') || i.priority.startsWith('P2')) && i.state !== 'Resolved' && i.state !== 'Closed');

  return {
    engineer: user.displayName,
    yesterdayResolved: ds.yesterday.resolved,
    yesterdayWorked: ds.yesterday.totalWorked,
    currentWip: sn.kpis.workInProgress,
    currentOnHold: sn.kpis.onHold,
    openP1P2: p1p2,
    slaBreaches: ds.yesterday.slaBreaches,
    plannedActivities: ds.today.scheduledChanges,
    pendingFollowUps: ds.today.followUps,
    pendingApprovals: ds.today.pendingApprovals,
    recommendedActions: ds.today.aiRecommendations
  };
}

Hub.queryCopilot = function queryCopilot(promptText, ctx) {
  const q = promptText.toLowerCase().trim();
  const { data, user } = ctx;
  const sn = data.serviceNow;

  // 1. Morning / Daily Summary
  if (q.includes('summary') || q.includes('morning') || q.includes('brief')) {
    const m = Hub.buildMorningSummaryText(data, user);
    return {
      title: `Daily IT Operations Summary — ${m.engineer}`,
      html: `
        <div><strong>Engineer:</strong> ${m.engineer} (${user.role})</div>
        <ol style="margin:8px 0;padding-left:18px;display:flex;flex-direction:column;gap:4px;">
          <li><strong>Yesterday resolved incidents:</strong> ${m.yesterdayResolved}</li>
          <li><strong>Yesterday worked incidents:</strong> ${m.yesterdayWorked}</li>
          <li><strong>Current Work-In-Progress:</strong> ${m.currentWip}</li>
          <li><strong>Current On-Hold:</strong> ${m.currentOnHold}</li>
          <li><strong>Open P1/P2 incidents:</strong> ${m.openP1P2.length} (${m.openP1P2.map((i) => i.id).join(', ')})</li>
          <li><strong>SLA breaches:</strong> ${m.slaBreaches}</li>
          <li><strong>Today's planned activities:</strong> ${m.plannedActivities.join(' | ')}</li>
          <li><strong>Pending follow-ups:</strong> ${m.pendingFollowUps.join(' | ')}</li>
          <li><strong>Pending approvals:</strong> ${m.pendingApprovals.join(' | ')}</li>
          <li><strong>Recommended actions:</strong> ${m.recommendedActions[0]}</li>
        </ol>
      `,
      action: { label: 'Open Executive Morning Summary View', type: 'morningBrief' }
    };
  }

  // 2. Today's Tasks
  if (q.includes('task') || q.includes('today') || q.includes('plan')) {
    const t = data.dailySummary.today;
    return {
      title: `Today's Priorities for ${user.displayName}`,
      html: `
        <strong>High Priority Tickets:</strong>
        <ul style="margin:4px 0 8px;padding-left:18px;">${t.highPriorityTickets.map((x) => `<li>${x}</li>`).join('')}</ul>
        <strong>Scheduled Changes:</strong>
        <ul style="margin:4px 0 0;padding-left:18px;">${t.scheduledChanges.map((x) => `<li>${x}</li>`).join('')}</ul>
      `
    };
  }

  // 3. Pending Tickets / Incidents
  if (q.includes('pending') || q.includes('incident') || q.includes('ticket') || q.includes('inc') || q.includes('p1') || q.includes('overdue')) {
    let matches = sn.incidents.filter((i) => i.state !== 'Resolved' && i.state !== 'Closed');
    if (q.includes('p1')) matches = matches.filter((i) => i.priority.startsWith('P1'));
    else if (q.includes('overdue') || q.includes('breach')) matches = sn.incidents.filter((i) => i.overdue);
    else if (q.includes('inc00')) {
      const term = q.match(/inc\d+/i)?.[0] || '';
      matches = sn.incidents.filter((i) => i.id.toLowerCase().includes(term));
    } else if (q.includes('mine') || q.includes('my ')) {
      matches = matches.filter((i) => i.assignedToMe);
    }
    return {
      title: `Found ${matches.length} Matching ServiceNow Incidents`,
      html: matches.length
        ? `<ul style="margin:4px 0;padding-left:18px;">${matches
            .slice(0, 6)
            .map((i) => `<li><strong>${i.id}</strong> [${i.priority}] — ${i.shortDescription} <em>(${i.state})</em></li>`)
            .join('')}</ul>`
        : 'No matching open incidents found.',
      action: matches.length ? { label: 'Open in Incident Drill-Down', type: 'incidents', payload: matches } : null
    };
  }

  // 4. Knowledge Base Search
  if (q.includes('kb') || q.includes('runbook') || q.includes('sop') || q.includes('how to') || q.includes('fix') || q.includes('bitlocker') || q.includes('failover')) {
    const terms = q.replace(/\b(kb|search|find|runbook|sop|article|for|about)\b/g, '').trim().split(/\s+/).filter(Boolean);
    const kbs = data.knowledgeBase.filter((k) => {
      if (!terms.length) return true;
      const hay = `${k.title} ${k.category} ${k.type} ${k.content}`.toLowerCase();
      return terms.some((t) => hay.includes(t));
    });
    return {
      title: `Knowledge Center Matches (${kbs.length})`,
      html: kbs.length
        ? `<ul style="margin:4px 0;padding-left:18px;">${kbs
            .slice(0, 5)
            .map((k) => `<li><strong>${k.id}</strong> [${k.category} · ${k.type}] — ${k.title}</li>`)
            .join('')}</ul>`
        : 'No matching KB articles found.',
      action: kbs.length ? { label: `Open ${kbs[0].id}`, type: 'kb', payload: kbs[0] } : null
    };
  }

  // 5. Asset Lookup
  if (q.includes('asset') || q.includes('laptop') || q.includes('snipe') || q.includes('sims-') || q.includes('warranty')) {
    const terms = q.replace(/\b(asset|lookup|find|check|snipe)\b/g, '').trim().split(/\s+/).filter(Boolean);
    const items = data.assets.inventoryItems.filter((a) => {
      if (!terms.length) return true;
      const hay = `${a.tag} ${a.model} ${a.serial} ${a.assignee} ${a.location} ${a.status}`.toLowerCase();
      return terms.some((t) => hay.includes(t));
    });
    return {
      title: `Asset Inventory Lookup (${items.length} matches)`,
      html: `<ul style="margin:4px 0;padding-left:18px;">${(items.length ? items : data.assets.inventoryItems)
        .slice(0, 5)
        .map((a) => `<li><strong>${a.tag}</strong> — ${a.model} (${a.location}, ${a.status}, Assigned: ${a.assignee})</li>`)
        .join('')}</ul>`,
      action: { label: 'Open Full Asset Inventory', type: 'assets' }
    };
  }

  // 6. User Lookup (M365 + VPN)
  if (q.includes('user') || q.includes('vpn') || q.includes('who') || q.includes('locked') || q.includes('tan') || q.includes('mark') || q.includes('riya')) {
    const terms = q.replace(/\b(find|user|info|information|about|vpn|account)\b/g, '').trim().split(/\s+/).filter(Boolean);
    const vpnMatches = data.vpn.users.filter((u) => {
      if (!terms.length) return u.status === 'Locked' || u.status === 'New';
      const hay = `${u.username} ${u.fullName} ${u.department} ${u.status} ${u.gateway}`.toLowerCase();
      return terms.some((t) => hay.includes(t));
    });
    const m365Matches = data.m365Admin.recentUsers.filter((u) => {
      if (!terms.length) return true;
      const hay = `${u.name} ${u.upn} ${u.location} ${u.status}`.toLowerCase();
      return terms.some((t) => hay.includes(t));
    });

    return {
      title: 'Directory & VPN User Lookup',
      html: `
        <div><strong>VPN Matches (${vpnMatches.length}):</strong></div>
        <ul style="margin:4px 0 8px;padding-left:18px;">${vpnMatches
          .slice(0, 4)
          .map((u) => `<li>${u.fullName} (<code>${u.username}</code>) — ${u.status} @ ${u.gateway}</li>`)
          .join('') || '<li>No VPN match</li>'}</ul>
        <div><strong>M365 / Entra ID Matches (${m365Matches.length}):</strong></div>
        <ul style="margin:4px 0 0;padding-left:18px;">${m365Matches
          .slice(0, 4)
          .map((u) => `<li>${u.name} (${u.upn}) — ${u.license}, ${u.status}</li>`)
          .join('') || '<li>No M365 match</li>'}</ul>
      `
    };
  }

  // Default helpful response
  return {
    title: 'SmartIMS IT Copilot',
    html: `I can search live dashboard context for you. Try asking:<br>
      • <em>"Generate daily summary"</em><br>
      • <em>"Show pending P1/P2 incidents"</em><br>
      • <em>"Search KBs for VPN failover"</em><br>
      • <em>"Find user mark.jenkins"</em><br>
      • <em>"Asset lookup Singapore"</em>`
  };
};
})(window.SmartIMSHub = window.SmartIMSHub || {});
