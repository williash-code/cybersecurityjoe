/**
 * CYBERSECURITY JOE — Cyber History Timeline Engine (Vanilla ES6)
 * Powers interactive visual timeline graphic, milestone filters, and detailed incident cards.
 */

document.addEventListener('DOMContentLoaded', () => {
  const timelineContainer = document.getElementById('history-timeline-root');
  const graphicContainer = document.getElementById('history-timeline-graphic');
  if (!timelineContainer) return;

  if (typeof CS_HISTORY_DATA === 'undefined') {
    console.error('CS_HISTORY_DATA is missing. Ensure history-data.js is loaded first.');
    return;
  }

  const eraButtons = document.querySelectorAll('.era-btn');
  const searchInput = document.getElementById('history-search-input');

  const ERA_META = {
    dawn: { label: 'Dawn & ARPANET', span: '1969–1988', color: '#38bdf8', desc: 'Trust-first networks & first worms' },
    web: { label: 'Web Outbreaks', span: '1993–2000', color: '#f59e0b', desc: 'Mass email macros & early botnets' },
    nation: { label: 'State & Cloud', span: '2007–2020', color: '#10b981', desc: 'Kinetic cyberweapons & supply chains' },
    ai: { label: 'Cloud & AI Frontier', span: '2021–2026', color: '#a855f7', desc: 'Agentic warfare & post-quantum defense' }
  };

  let activeEra = 'all';
  let searchTerm = '';

  function getFilteredMilestones() {
    return CS_HISTORY_DATA.filter(item => {
      const matchesEra = activeEra === 'all' || item.era === activeEra;
      const hay = `${item.year} ${item.exactDate || ''} ${item.title} ${item.summary} ${item.deepDive || ''} ${item.category} ${item.keyActors || ''} ${item.attackVector || ''}`.toLowerCase();
      const matchesSearch = !searchTerm || hay.includes(searchTerm);
      return matchesEra && matchesSearch;
    });
  }

  function renderTimelineGraphic(filtered) {
    if (!graphicContainer) return;

    const activeYears = new Set(filtered.map(m => m.year));
    const minYear = 1969;
    const maxYear = 2026;

    const eraLegendHtml = Object.entries(ERA_META).map(([key, meta]) => {
      const isSelected = activeEra === key;
      const isDimmed = activeEra !== 'all' && !isSelected;
      return `
        <button type="button" class="tg-era-pill ${isSelected ? 'active' : ''} ${isDimmed ? 'dimmed' : ''}" data-graphic-era="${key}" style="--era-color: ${meta.color};">
          <span class="tg-era-dot"></span>
          <span class="tg-era-text">
            <strong>${meta.label}</strong>
            <small>${meta.span} • ${meta.desc}</small>
          </span>
        </button>
      `;
    }).join('');

    const nodesHtml = CS_HISTORY_DATA.map((m, idx) => {
      const meta = ERA_META[m.era] || ERA_META.dawn;
      const isMatch = activeYears.has(m.year);
      const yNum = parseInt(m.year, 10) || minYear;
      const rawPct = ((yNum - minYear) / (maxYear - minYear)) * 100;
      const posClass = idx % 2 === 0 ? 'top' : 'bottom';
      const targetId = m.id || m.year;
      return `
        <button
          type="button"
          class="tg-node ${posClass} ${isMatch ? 'active' : 'dimmed'}"
          data-scroll-year="${escapeHtml(targetId)}"
          style="--era-color: ${meta.color}; --node-pct: ${rawPct.toFixed(1)}%;"
          title="${escapeHtml(m.year)}: ${escapeHtml(m.title)}"
          aria-label="Jump to ${escapeHtml(m.year)}: ${escapeHtml(m.title)}"
        >
          <span class="tg-node-label">${escapeHtml(m.year)}</span>
          <span class="tg-node-dot"></span>
          <span class="tg-node-title">${escapeHtml(m.badge)}</span>
        </button>
      `;
    }).join('');

    graphicContainer.innerHTML = `
      <div class="tg-header">
        <div>
          <span class="badge badge-blue" style="margin-bottom: 0.4rem;">Interactive Visual Map</span>
          <h2 style="font-size: 1.35rem; margin: 0; color: #fff;">57 Years of Cyber Evolution (1969–2026)</h2>
          <p style="font-size: 0.9rem; color: var(--color-text-muted); margin: 0.25rem 0 0;">
            Click any era pill to filter, or click a milestone node on the track to jump straight to its full dossier below. Showing <strong>${filtered.length}</strong> of <strong>${CS_HISTORY_DATA.length}</strong> milestones.
          </p>
        </div>
      </div>

      <div class="tg-era-legend">
        ${eraLegendHtml}
      </div>

      <div class="tg-track-scroll">
        <div class="tg-track-canvas">
          <svg class="tg-track-svg" viewBox="0 0 1000 12" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id="tg-axis-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#38bdf8" />
                <stop offset="35%" stop-color="#f59e0b" />
                <stop offset="72%" stop-color="#10b981" />
                <stop offset="100%" stop-color="#a855f7" />
              </linearGradient>
            </defs>
            <rect x="0" y="4" width="1000" height="4" rx="2" fill="url(#tg-axis-grad)" opacity="0.75" />
          </svg>
          <div class="tg-nodes-row">
            ${nodesHtml}
          </div>
        </div>
      </div>
    `;

    graphicContainer.querySelectorAll('[data-scroll-year]').forEach(btn => {
      btn.addEventListener('click', () => {
        const year = btn.dataset.scrollYear;
        const target = document.getElementById(year);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          target.classList.remove('timeline-highlight');
          void target.offsetWidth;
          target.classList.add('timeline-highlight');
        }
      });
    });

    graphicContainer.querySelectorAll('[data-graphic-era]').forEach(btn => {
      btn.addEventListener('click', () => {
        const clickedEra = btn.dataset.graphicEra;
        activeEra = activeEra === clickedEra ? 'all' : clickedEra;
        eraButtons.forEach(b => b.classList.toggle('active', b.dataset.era === activeEra));
        renderTimeline();
      });
    });
  }

  function renderTimeline() {
    const filtered = getFilteredMilestones();
    renderTimelineGraphic(filtered);
    timelineContainer.innerHTML = '';

    if (filtered.length === 0) {
      timelineContainer.innerHTML = `
        <div style="padding: 3rem; text-align: center; color: var(--color-text-dim);">
          <p style="font-size: 1.2rem;">No historical milestones match your filter.</p>
          <button class="btn btn-secondary btn-sm" id="reset-history-filter" style="margin-top: 1rem;">View All Eras</button>
        </div>
      `;
      const reset = document.getElementById('reset-history-filter');
      if (reset) {
        reset.addEventListener('click', () => {
          activeEra = 'all';
          searchTerm = '';
          if (searchInput) searchInput.value = '';
          eraButtons.forEach(b => b.classList.toggle('active', b.dataset.era === 'all'));
          renderTimeline();
        });
      }
      return;
    }

    filtered.forEach(milestone => {
      const meta = ERA_META[milestone.era] || ERA_META.dawn;
      const itemEl = document.createElement('div');
      itemEl.className = 'timeline-item';
      itemEl.id = milestone.id || milestone.year;

      itemEl.innerHTML = `
        <div class="timeline-node" style="border-color: ${meta.color};" aria-hidden="true"></div>
        <div class="timeline-card">
          <div class="timeline-header">
            <div style="display: flex; align-items: baseline; gap: 0.75rem; flex-wrap: wrap;">
              <span class="timeline-year" style="color: ${meta.color};">${escapeHtml(milestone.year)}</span>
              ${milestone.exactDate ? `<span class="timeline-exact-date">${escapeHtml(milestone.exactDate)}</span>` : ''}
            </div>
            <div style="display: flex; gap: 0.5rem; align-items: center; flex-wrap: wrap;">
              <span class="badge badge-amber">${escapeHtml(milestone.badge)}</span>
              <span class="badge badge-blue">${escapeHtml(milestone.category)}</span>
            </div>
          </div>

          <h3 style="font-size: 1.45rem; color: #ffffff; margin-bottom: 0.75rem;">${escapeHtml(milestone.title)}</h3>

          <p style="font-size: 1.02rem; line-height: 1.65; color: var(--color-text-main); margin-bottom: 0.9rem;">
            ${escapeHtml(milestone.summary)}
          </p>

          ${milestone.deepDive ? `
            <p class="timeline-deep-dive">
              ${escapeHtml(milestone.deepDive)}
            </p>
          ` : ''}

          <div class="timeline-facts-grid">
            ${milestone.keyActors ? `
              <div class="timeline-fact">
                <span class="timeline-fact-label">Key Actors</span>
                <span class="timeline-fact-value">${escapeHtml(milestone.keyActors)}</span>
              </div>
            ` : ''}
            ${milestone.attackVector ? `
              <div class="timeline-fact">
                <span class="timeline-fact-label">Mechanism / Vector</span>
                <span class="timeline-fact-value">${escapeHtml(milestone.attackVector)}</span>
              </div>
            ` : ''}
            ${milestone.scale ? `
              <div class="timeline-fact">
                <span class="timeline-fact-label">Scale &amp; Blast Radius</span>
                <span class="timeline-fact-value">${escapeHtml(milestone.scale)}</span>
              </div>
            ` : ''}
          </div>

          <div class="timeline-callout">
            <strong>Historical Significance &amp; Defenses Born:</strong>
            <p style="font-size: 0.94rem; margin-bottom: 0.45rem; color: #bae6fd;">${escapeHtml(milestone.impact)}</p>
            ${milestone.defensesBorn ? `
              <p style="font-size: 0.9rem; margin-bottom: 0.45rem; color: #cbd5e1;">
                <span style="color: #34d399; font-weight: 600;">What Changed:</span> ${escapeHtml(milestone.defensesBorn)}
              </p>
            ` : ''}
            <div style="font-size: 0.86rem; color: var(--color-text-muted); font-style: italic;">
              Key takeaway for everyday users: ${escapeHtml(milestone.takeaway)}
            </div>
          </div>
        </div>
      `;

      timelineContainer.appendChild(itemEl);
    });

    if (window.location.hash) {
      const target = document.querySelector(window.location.hash);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    }
  }

  eraButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      eraButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeEra = btn.dataset.era;
      renderTimeline();
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchTerm = e.target.value.trim().toLowerCase();
      renderTimeline();
    });
  }

  renderTimeline();
});
