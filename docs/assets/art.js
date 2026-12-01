/* Exposed — illustrations and job icons, drawn as inline SVG so they take the site's colors.
   Loaded before site.js. Exposes window.ART (scene name -> SVG markup) and adds job icons
   (#j-office, #j-calc, …) to the page's icon sprite. */
(() => {
  'use strict';
  const JOB_ICONS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <symbol id="j-office" viewBox="0 0 24 24"><path d="M7 3h8l4 4v14H7z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M15 3v4h4M10 12h6M10 16h6M4 7v15h11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></symbol>
  <symbol id="j-calc" viewBox="0 0 24 24"><rect x="5" y="3" width="14" height="18" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 7h8M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 15.5h.01M12 15.5h.01M15.5 15.5h.01M8.5 19h.01M12 19h3.5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></symbol>
  <symbol id="j-laptop" viewBox="0 0 24 24"><rect x="4" y="5" width="16" height="11" rx="1.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M2 19h20M10 9l-2 2 2 2M14 9l2 2-2 2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></symbol>
  <symbol id="j-gear" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3.2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="12" r="7" fill="none" stroke="currentColor" stroke-width="2"/></symbol>
  <symbol id="j-tag" viewBox="0 0 24 24"><path d="M3 12V4h8l10 10-8 8z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="7.5" cy="8.5" r="1.6" fill="currentColor"/></symbol>
  <symbol id="j-gavel" viewBox="0 0 24 24"><path d="M13 4l7 7M10 7l7 7M11.5 5.5l-4 4 7 7 4-4M9 12l-6 6 2 2 6-6M4 21h9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></symbol>
  <symbol id="j-health" viewBox="0 0 24 24"><path d="M12 20s-8-4.6-8-10.2A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 8 2.8C20 15.4 12 20 12 20z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M12 10.5v5M9.5 13h5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></symbol>
  <symbol id="j-book" viewBox="0 0 24 24"><path d="M3 5c3-1 6-1 9 1 3-2 6-2 9-1v14c-3-1-6-1-9 1-3-2-6-2-9-1zM12 6v14" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></symbol>
  <symbol id="j-speech" viewBox="0 0 24 24"><path d="M4 5h11v8H9l-4 3v-3H4zM15 9h5v8h-1v3l-4-3h-4v-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></symbol>
  <symbol id="j-brief" viewBox="0 0 24 24"><rect x="3" y="7" width="18" height="13" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M9 7V5h6v2M3 12h18" fill="none" stroke="currentColor" stroke-width="2"/></symbol>
  <symbol id="j-factory" viewBox="0 0 24 24"><path d="M3 20V10l6 3V10l6 3V6h3l1 14z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M7 17h2M12 17h2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></symbol>
  <symbol id="j-wrench" viewBox="0 0 24 24"><path d="M14.5 4a5 5 0 0 0 5.6 6.6L11 19.7a2 2 0 0 1-2.8-2.8l9.1-9.1A5 5 0 0 1 14.5 4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></symbol>
  <symbol id="j-truck" viewBox="0 0 24 24"><path d="M2 6h12v10H2zM14 10h4l3 3v3h-7" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="6" cy="18" r="2" fill="#fff" stroke="currentColor" stroke-width="2"/><circle cx="17" cy="18" r="2" fill="#fff" stroke="currentColor" stroke-width="2"/></symbol>
  <symbol id="j-food" viewBox="0 0 24 24"><path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M17 3c-2 2-3 5-3 8h3v10" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></symbol>
  <symbol id="j-shield" viewBox="0 0 24 24"><path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></symbol>
  <symbol id="j-leaf" viewBox="0 0 24 24"><path d="M5 19c0-9 6-14 15-14 0 9-5 15-14 15M5 19l7-7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></symbol>
  <symbol id="j-flask" viewBox="0 0 24 24"><path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></symbol>
  <symbol id="j-art" viewBox="0 0 24 24"><path d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 2-2s-1-2 0-3 3 0 4-.5A5 5 0 0 0 21 11c0-4.4-4-8-9-8z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="8" cy="10" r="1.3" fill="currentColor"/><circle cx="12" cy="7" r="1.3" fill="currentColor"/><circle cx="16" cy="10" r="1.3" fill="currentColor"/></symbol>
  <symbol id="j-hammer" viewBox="0 0 24 24"><path d="M14 4l6 6-3 3-6-6zM11 7l-8 8 2 4 4 2 8-8" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></symbol>
  <symbol id="i-grid" viewBox="0 0 24 24"><rect x="3" y="3" width="7.5" height="7.5" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2" fill="none" stroke="currentColor" stroke-width="2"/></symbol>
  <symbol id="i-quiz" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M9.3 9.3a2.8 2.8 0 1 1 3.9 2.6c-.8.4-1.2 1-1.2 1.8v.6M12 17.2v.01" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></symbol>
  <symbol id="i-play" viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z"/></symbol>
  <symbol id="i-sparkle" viewBox="0 0 24 24"><path d="M12 2l2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2z"/></symbol>
  </svg>`;
  document.addEventListener('DOMContentLoaded', () => document.body.insertAdjacentHTML('afterbegin', JOB_ICONS));

  // Census 2018 occupation code (from the unit id, e.g. "b5740") -> SOC major group label and icon.
  const MAJORS = [
    [10, 440, 'Management', 'j-brief'], [500, 960, 'Business and financial', 'j-calc'], [1005, 1240, 'Computer and mathematical', 'j-laptop'],
    [1305, 1560, 'Architecture and engineering', 'j-gear'], [1600, 1980, 'Science', 'j-flask'], [2001, 2060, 'Community and social service', 'j-speech'],
    [2100, 2180, 'Legal', 'j-gavel'], [2205, 2555, 'Education and library', 'j-book'], [2600, 2920, 'Arts, media and communication', 'j-art'],
    [3000, 3655, 'Healthcare', 'j-health'], [3700, 3960, 'Protective service', 'j-shield'], [4000, 4160, 'Food preparation and serving', 'j-food'],
    [4200, 4255, 'Building and grounds', 'j-leaf'], [4330, 4655, 'Personal care and service', 'j-health'], [4700, 4965, 'Sales', 'j-tag'],
    [5000, 5940, 'Office and administrative support', 'j-office'], [6005, 6130, 'Farming, fishing and forestry', 'j-leaf'],
    [6200, 6950, 'Construction and extraction', 'j-hammer'], [7000, 7640, 'Installation and repair', 'j-wrench'], [7700, 8990, 'Production', 'j-factory'],
    [9005, 9760, 'Transportation', 'j-truck'],
  ];
  function major(unit) {
    const code = parseInt(String(unit).replace(/\D/g, ''), 10);
    const m = MAJORS.find(([a, b]) => code >= a && code <= b);
    return m ? { name: m[2], icon: m[3] } : { name: 'Other', icon: 'j-brief' };
  }

  const fig = (id, x, y, s, cls) => `<use href="#${id}" x="${x}" y="${y}" width="${24 * s}" height="${32 * s}" class="${cls}"/>`;
  const chip = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-13" y="-13" width="26" height="26" rx="5" class="a-ink"/><path d="M-8-17v4M0-17v4M8-17v4M-8 13v4M0 13v4M8 13v4M-17-8h4M-17 0h4M-17 8h4M13-8h4M13 0h4M13 8h4" class="a-st-ink" stroke-width="2.4" stroke-linecap="round"/><text x="0" y="4.5" text-anchor="middle" class="a-chip-t">AI</text></g>`;
  const spark = (x, y, s, cls) => `<use href="#i-sparkle" x="${x}" y="${y}" width="${s}" height="${s}" class="${cls || 'a-f'} a-twinkle"/>`;

  const ART = {
    hero: () => `<svg viewBox="0 0 400 300" role="img" aria-label="Illustration: a woman and a man at office desks, with an AI chip connected to both screens">
      <rect width="400" height="300" class="a-band"/>
      <rect x="0" y="222" width="400" height="78" class="a-sand"/>
      <g class="a-st-line" stroke-width="2" fill="none"><rect x="28" y="26" width="110" height="80" rx="6"/><path d="M83 26v80M28 66h110"/><rect x="262" y="26" width="110" height="80" rx="6"/><path d="M317 26v80M262 66h110"/></g>
      <path d="M118 110 C 160 70, 240 70, 282 110" class="a-st-ink a-dash" stroke-width="2.2" fill="none"/>
      ${chip(200, 70, 1.25)}
      ${spark(232, 34, 18, 'a-f')}${spark(160, 40, 12, 'a-m')}${spark(250, 90, 10, 'a-ink')}
      <rect x="40" y="186" width="150" height="10" rx="3" class="a-ink"/><rect x="52" y="196" width="8" height="40" class="a-ink"/><rect x="170" y="196" width="8" height="40" class="a-ink"/>
      <rect x="92" y="122" width="78" height="54" rx="5" class="a-ink"/><rect x="97" y="127" width="68" height="44" rx="2" class="a-w"/>
      <polyline points="101,163 115,155 128,158 142,147 160,141" class="a-st-f" stroke-width="3" fill="none" stroke-linecap="round"/>
      <rect x="126" y="176" width="10" height="10" class="a-ink"/>
      <rect x="58" y="172" width="26" height="14" rx="2" class="a-fs"/><rect x="61" y="168" width="22" height="5" rx="1" class="a-w a-st-line"/>
      ${fig('i-woman', 42, 128, 1.95, 'a-f')}
      <rect x="216" y="186" width="150" height="10" rx="3" class="a-ink"/><rect x="228" y="196" width="8" height="40" class="a-ink"/><rect x="346" y="196" width="8" height="40" class="a-ink"/>
      <rect x="232" y="122" width="78" height="54" rx="5" class="a-ink"/><rect x="237" y="127" width="68" height="44" rx="2" class="a-w"/>
      <polyline points="241,150 255,146 268,151 282,156 300,161" class="a-st-m" stroke-width="3" fill="none" stroke-linecap="round"/>
      <rect x="266" y="176" width="10" height="10" class="a-ink"/>
      ${fig('i-man', 318, 128, 1.95, 'a-m')}
      <circle cx="200" cy="262" r="18" class="a-w"/><text x="200" y="267" text-anchor="middle" class="a-num">2025</text>
    </svg>`,
    study: () => `<svg viewBox="0 0 400 300" role="img" aria-label="Illustration: a magnifying glass over a table of employment data and a bar chart">
      <rect width="400" height="300" class="a-band"/>
      <rect x="40" y="40" width="200" height="220" rx="12" class="a-w a-st-line" stroke-width="2"/>
      <rect x="40" y="40" width="200" height="34" rx="12" class="a-car"/><rect x="40" y="62" width="200" height="12" class="a-car"/>
      <text x="56" y="62" class="a-head-t">CPS TABLE 11</text>
      ${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="56" y="${90 + i * 26}" width="${60 + (i * 37) % 50}" height="9" rx="4" class="a-sand"/><rect x="168" y="${90 + i * 26}" width="52" height="9" rx="4" class="${i % 2 ? 'a-ms' : 'a-fs'}"/>`).join('')}
      <g transform="translate(250 120)"><rect x="0" y="80" width="22" height="50" rx="3" class="a-f"/><rect x="30" y="50" width="22" height="80" rx="3" class="a-m"/><rect x="60" y="66" width="22" height="64" rx="3" class="a-f a-o6"/><rect x="90" y="30" width="22" height="100" rx="3" class="a-m a-o6"/></g>
      <g class="a-float"><circle cx="196" cy="150" r="52" class="a-w a-o8"/><circle cx="196" cy="150" r="52" class="a-st-ink" stroke-width="9" fill="none"/><path d="M233 187l44 44" class="a-st-ink" stroke-width="14" stroke-linecap="round"/>${chip(196, 150, 1.1)}</g>
    </svg>`,
    results: () => `<svg viewBox="0 0 400 300" role="img" aria-label="Illustration: a dashboard with a red line and a green line, and a dot chart with intervals">
      <rect width="400" height="300" class="a-band"/>
      <rect x="28" y="30" width="250" height="160" rx="14" class="a-w a-sh"/>
      <g class="a-st-line" stroke-width="1.5">${[0, 1, 2, 3].map((i) => `<path d="M50 ${70 + i * 30}h208"/>`).join('')}</g>
      <rect x="196" y="48" width="62" height="122" class="a-sand a-o8"/>
      <polyline points="50,80 90,92 130,100 170,128 200,130 230,126 258,124" class="a-st-f" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <polyline points="50,160 90,152 130,140 170,104 200,96 230,92 258,100" class="a-st-m" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <text x="227" y="62" text-anchor="middle" class="a-small">ChatGPT</text>
      <rect x="216" y="150" width="160" height="120" rx="14" class="a-w a-sh"/>
      <path d="M296 166v92" class="a-st-ink" stroke-width="2" stroke-dasharray="3 3"/>
      ${[[0, 300, 352, 326], [1, 270, 330, 304], [2, 286, 360, 318], [3, 256, 312, 282]].map(([i, a, b, c]) => `<path d="M${a} ${178 + i * 24}H${b}" class="a-st-f a-o5" stroke-width="5" stroke-linecap="round"/><circle cx="${c}" cy="${178 + i * 24}" r="6.5" class="${i ? 'a-f' : 'a-car'}"/>`).join('')}
      <g class="a-float">${chip(84, 232, 1)}</g>
    </svg>`,
    sim: () => `<svg viewBox="0 0 400 300" role="img" aria-label="Illustration: a woman standing where a path splits three ways: stay in her job, a new job, or out of work">
      <rect width="400" height="300" class="a-band"/>
      <path d="M200 300 L200 205 Q200 170 120 120 M200 205 L200 95 M200 205 Q200 170 280 120" class="a-st-sand" stroke-width="34" fill="none" stroke-linecap="round"/>
      <path d="M200 300 L200 205 Q200 170 120 120 M200 205 L200 95 M200 205 Q200 170 280 120" class="a-st-w a-dash" stroke-width="3" fill="none"/>
      <g transform="translate(70 62)"><rect width="96" height="34" rx="8" class="a-ink"/><text x="48" y="22" text-anchor="middle" class="a-sign">With AI</text></g>
      <g transform="translate(152 40)"><rect width="96" height="34" rx="8" class="a-m"/><text x="48" y="22" text-anchor="middle" class="a-sign">New job</text></g>
      <g transform="translate(236 62)"><rect width="96" height="34" rx="8" class="a-w a-st-mut" stroke-width="2" stroke-dasharray="4 3"/><text x="48" y="22" text-anchor="middle" class="a-sign a-sign-d">Out</text></g>
      <g class="a-bob">${fig('i-woman', 176, 192, 2, 'a-f')}</g>
      ${chip(332, 196, 1.1)}${spark(300, 160, 16, 'a-f')}${spark(60, 180, 12, 'a-m')}
    </svg>`,
    about: () => `<svg viewBox="0 0 400 300" role="img" aria-label="Illustration: an open notebook, a code window and a shield with a check mark">
      <rect width="400" height="300" class="a-band"/>
      <path d="M60 90c40-14 80-14 110 6 30-20 70-20 110-6v150c-40-14-80-14-110 6-30-20-70-20-110-6z" class="a-w a-st-ink" stroke-width="3" stroke-linejoin="round"/>
      <path d="M170 96v150" class="a-st-ink" stroke-width="3"/>
      ${[0, 1, 2, 3, 4].map((i) => `<rect x="78" y="${118 + i * 20}" width="${70 - (i % 2) * 18}" height="7" rx="3" class="a-sand"/><rect x="188" y="${118 + i * 20}" width="${68 - (i % 3) * 14}" height="7" rx="3" class="${i === 2 ? 'a-fs' : 'a-sand'}"/>`).join('')}
      <rect x="236" y="34" width="132" height="86" rx="10" class="a-ink"/><circle cx="252" cy="48" r="4" class="a-f"/><circle cx="266" cy="48" r="4" class="a-mb"/>
      <text x="250" y="78" class="a-code">Rscript R/00_run_all.R</text><text x="250" y="100" class="a-code a-code-d">All scripts finished.</text>
      <g class="a-float" transform="translate(300 170)"><path d="M0-40l34 12v26c0 20-14 36-34 40-20-4-34-20-34-40v-26z" class="a-m"/><path d="M-14 0l10 10 18-20" class="a-st-w" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>
    </svg>`,
    jobs: () => `<svg viewBox="0 0 400 300" role="img" aria-label="Illustration: a grid of job cards with icons">
      <rect width="400" height="300" class="a-band"/>
      ${['j-office', 'j-laptop', 'j-calc', 'j-gavel', 'j-gear', 'j-health', 'j-tag', 'j-book', 'j-speech'].map((ic, i) => {
        const x = 40 + (i % 3) * 112, y = 26 + Math.floor(i / 3) * 86, f = [0, 2, 3, 5, 7, 8].includes(i);
        return `<g class="${i === 4 ? 'a-float' : ''}"><rect x="${x}" y="${y}" width="98" height="72" rx="12" class="a-w a-sh"/><rect x="${x}" y="${y}" width="6" height="72" rx="3" class="${f ? 'a-f' : 'a-m'}"/><use href="#${ic}" x="${x + 16}" y="${y + 14}" width="26" height="26" class="${f ? 'a-c-f' : 'a-c-m'}"/><rect x="${x + 16}" y="${y + 50}" width="${40 + (i * 13) % 30}" height="7" rx="3" class="a-sand"/></g>`;
      }).join('')}
    </svg>`,
    quiz: () => `<svg viewBox="0 0 400 300" role="img" aria-label="Illustration: two job cards facing off, with a question mark">
      <rect width="400" height="300" class="a-band"/>
      <g transform="rotate(-6 120 150)"><rect x="52" y="64" width="136" height="172" rx="16" class="a-w a-sh"/><use href="#j-office" x="92" y="96" width="56" height="56" class="a-c-f"/><rect x="76" y="172" width="88" height="10" rx="5" class="a-fs"/><rect x="88" y="192" width="64" height="10" rx="5" class="a-sand"/></g>
      <g transform="rotate(6 280 150)"><rect x="212" y="64" width="136" height="172" rx="16" class="a-w a-sh"/><use href="#j-laptop" x="252" y="96" width="56" height="56" class="a-c-m"/><rect x="236" y="172" width="88" height="10" rx="5" class="a-ms"/><rect x="248" y="192" width="64" height="10" rx="5" class="a-sand"/></g>
      <g class="a-bob"><circle cx="200" cy="150" r="34" class="a-car"/><text x="200" y="163" text-anchor="middle" class="a-vs">VS</text></g>
      ${spark(70, 40, 20, 'a-f')}${spark(320, 230, 16, 'a-m')}${spark(330, 40, 12, 'a-ink')}
    </svg>`,
  };
  window.ART = ART;
  window.JOBMAJOR = major;
})();
