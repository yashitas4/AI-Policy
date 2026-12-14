/* Exposed: interactive site for the AI-exposure gender-gap project.
   Every page loads this script. It builds the menu, fills numbers from docs/data/numbers.csv,
   and draws whichever charts and simulators that page contains.
   Data: docs/data/*.csv, copied from the R pipeline by R/17_site_data.R. */
(() => {
  'use strict';

  /* ---------- pages and menu ---------- */
  const PAGES = [
    { id: 'index', title: 'Home', group: 'Home', icon: 'i-ai' },
    { id: 'question', title: 'The question', group: 'The study', icon: 'i-ai', art: 'study' },
    { id: 'model', title: 'How the model works', group: 'The study', icon: 'i-link', art: 'study' },
    { id: 'data', title: 'The data', group: 'The study', icon: 'i-data', art: 'study' },
    { id: 'explorer', title: 'Explorer', group: 'Results', icon: 'i-scale', art: 'results' },
    { id: 'jobs', title: 'The 40 jobs', group: 'Results', icon: 'i-grid', art: 'jobs' },
    { id: 'breakdown', title: 'The breakdown', group: 'Results', icon: 'i-data', art: 'results' },
    { id: 'trends', title: 'Over time', group: 'Results', icon: 'i-chart', art: 'results' },
    { id: 'checks', title: 'Does it hold up?', group: 'Results', icon: 'i-shield', art: 'results' },
    { id: 'who', title: 'Which workers?', group: 'Results', icon: 'i-cap', art: 'results' },
    { id: 'pew', title: 'Why Pew differs', group: 'Results', icon: 'i-calendar', art: 'results' },
    { id: 'rebuild', title: 'The second panel', group: 'Results', icon: 'i-shield', art: 'results' },
    { id: 'her-shoes', title: 'Step into her shoes', group: 'Simulators', icon: 'i-woman', art: 'sim' },
    { id: 'quiz', title: 'Guess the job', group: 'Simulators', icon: 'i-quiz', art: 'quiz' },
    { id: 'lab', title: 'What-if lab', group: 'Simulators', icon: 'i-sim', art: 'sim' },
    { id: 'policy', title: 'What it means', group: 'About', icon: 'i-scale', art: 'about' },
    { id: 'limits', title: 'Limits', group: 'About', icon: 'i-warn', art: 'about' },
    { id: 'reproduce', title: 'Reproduce it', group: 'About', icon: 'i-code', art: 'about' },
    { id: 'sources', title: 'Sources', group: 'About', icon: 'i-link', art: 'about' },
    { id: 'ai-use', title: 'How we used AI', group: 'About', icon: 'i-people', art: 'about' },
  ];
  const file = (p) => (p.id === 'index' ? 'index.html' : p.id + '.html');
  const pageId = document.body.dataset.page || 'index';
  const page = PAGES.find((p) => p.id === pageId) || PAGES[0];

  /* ---------- icons (one sprite, used everywhere with <use href="#…">) ---------- */
  const SPRITE = `<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <symbol id="i-woman" viewBox="0 0 24 32"><circle cx="12" cy="6" r="5"/><path d="M12 12c-3.2 0-5.2 1.9-6 4.6L3 27h5.2l.8 5h6l.8-5H21l-3-10.4c-.8-2.7-2.8-4.6-6-4.6z"/></symbol>
  <symbol id="i-man" viewBox="0 0 24 32"><circle cx="12" cy="6" r="5"/><path d="M6.5 12h11a3 3 0 0 1 3 3v8h-3.3v9h-3.9v-8h-2.6v8H6.8v-9H3.5v-8a3 3 0 0 1 3-3z"/></symbol>
  <symbol id="i-ai" viewBox="0 0 32 32"><path d="M9 4v3M14 4v3M18 4v3M23 4v3M9 25v3M14 25v3M18 25v3M23 25v3M4 9h3M4 14h3M4 18h3M4 23h3M25 9h3M25 14h3M25 18h3M25 23h3" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/><rect x="7" y="7" width="18" height="18" rx="3"/><text x="16" y="20.2" text-anchor="middle" font-family="Source Sans 3, sans-serif" font-weight="900" font-size="9" style="fill:var(--chip-text,#fff)">AI</text></symbol>
  <symbol id="i-data" viewBox="0 0 24 24"><ellipse cx="12" cy="5" rx="8" ry="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" fill="none" stroke="currentColor" stroke-width="2"/></symbol>
  <symbol id="i-link" viewBox="0 0 24 24"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></symbol>
  <symbol id="i-scale" viewBox="0 0 24 24"><path d="M12 3v18M5 21h14M4 7h16M7 7l-3 7a3 3 0 0 0 6 0zM17 7l-3 7a3 3 0 0 0 6 0z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></symbol>
  <symbol id="i-chart" viewBox="0 0 24 24"><path d="M3 3v18h18M7 15l4-4 3 3 6-7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></symbol>
  <symbol id="i-shield" viewBox="0 0 24 24"><path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6zM8.5 12l2.5 2.5 4.5-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></symbol>
  <symbol id="i-sim" viewBox="0 0 24 24"><path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3M7.5 15h9" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></symbol>
  <symbol id="i-calendar" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3 10h18M8 3v4M16 3v4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></symbol>
  <symbol id="i-cap" viewBox="0 0 24 24"><path d="M2 9l10-5 10 5-10 5zM6 11v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5M22 9v6" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></symbol>
  <symbol id="i-warn" viewBox="0 0 24 24"><path d="M12 3l10 18H2zM12 10v5M12 18v.01" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></symbol>
  <symbol id="i-people" viewBox="0 0 24 24"><circle cx="8" cy="7" r="3" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17" cy="8" r="2.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M2 20c0-3.3 2.7-6 6-6s6 2.7 6 6M14 15.5c.9-.6 1.9-1 3-1 2.8 0 5 2.2 5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></symbol>
  <symbol id="i-code" viewBox="0 0 24 24"><path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></symbol>
  </svg>`;
  document.body.insertAdjacentHTML('afterbegin', SPRITE);

  function buildMenu() {
    const brand = document.querySelector('.brand');
    if (brand) brand.innerHTML = '<svg aria-hidden="true"><use href="#i-ai"/></svg><span>Exposed</span><small>AI &amp; gendered jobs</small>';
    document.querySelectorAll('.groups a').forEach((a) => {
      const g = PAGES.find((p) => file(p) === a.getAttribute('href'));
      const on = g && g.group === page.group;
      a.classList.toggle('on', !!on);
      if (on) a.setAttribute('aria-current', 'true');
    });
    const bar = document.querySelector('.bar2 .wrap');
    if (bar) {
      const sibs = PAGES.filter((p) => p.group === page.group);
      if (sibs.length > 1) {
        sibs.forEach((p) => {
          const a = document.createElement('a'); a.href = file(p);
          a.innerHTML = `<svg aria-hidden="true"><use href="#${p.icon}"/></svg>`; a.appendChild(document.createTextNode(p.title));
          if (p.id === page.id) { a.className = 'on'; a.setAttribute('aria-current', 'page'); }
          bar.appendChild(a);
        });
      } else bar.parentElement.hidden = true;
    }
    // previous / next across the whole site
    const i = PAGES.indexOf(page);
    const pager = document.createElement('nav'); pager.className = 'pager wrap'; pager.setAttribute('aria-label', 'Previous and next page');
    [[i - 1, 'prev', '← Previous'], [i + 1, 'next', 'Next →']].forEach(([j, cls, lab]) => {
      if (j < 0 || j >= PAGES.length) { pager.appendChild(document.createElement('span')); return; }
      const a = document.createElement('a'); a.href = file(PAGES[j]); a.className = cls;
      const s = document.createElement('small'); s.textContent = lab;
      const b = document.createElement('b'); b.textContent = PAGES[j].title;
      a.append(s, b); pager.appendChild(a);
    });
    document.querySelector('main').appendChild(pager);
  }
  buildMenu();

  /* ---------- helpers ---------- */
  const $ = (id) => document.getElementById(id);
  const css = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
  const C = () => ({ f: css('--f'), m: css('--m'), mb: css('--m-bright'), ai: css('--ai'), n: css('--neutral'), ink: css('--ink'), muted: css('--muted'), line: css('--line'), panel: css('--panel'), fSoft: css('--f-soft'), mSoft: css('--m-soft'), sand: css('--sand'), cardinal: css('--cardinal') });
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fmt = (v, d = 2) => (!isFinite(v) ? '—' : (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(d));
  const fmtP = (p) => (!isFinite(p) ? '—' : p < 0.001 ? '< 0.001' : p.toFixed(3));
  const fmtJobs = (k) => (k >= 1000 ? (k / 1000).toFixed(2) + 'M' : Math.round(k) + 'k');
  const cagr = (e1, e0, yrs) => 100 * (Math.pow(e1 / e0, 1 / yrs) - 1);
  const NS = 'http://www.w3.org/2000/svg';
  function icon(name, cls) {
    const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 24 32'); s.setAttribute('aria-hidden', 'true');
    if (cls) s.setAttribute('class', cls);
    const u = document.createElementNS(NS, 'use'); u.setAttribute('href', '#' + name); s.appendChild(u);
    return s;
  }

  /* ---------- tooltip ---------- */
  const tipEl = $('tip');
  function showTip(ev, title, lines) {
    if (!tipEl) return;
    tipEl.replaceChildren();
    const b = document.createElement('b'); b.textContent = title; tipEl.appendChild(b);
    lines.forEach(([k, v]) => {
      const d = document.createElement('div');
      if (k) { const s = document.createElement('span'); s.className = 'tk'; s.textContent = k + ' '; d.appendChild(s); }
      d.appendChild(document.createTextNode(v)); tipEl.appendChild(d);
    });
    tipEl.hidden = false;
    const x = ev.clientX, y = ev.clientY, w = tipEl.offsetWidth, h = tipEl.offsetHeight;
    tipEl.style.left = Math.min(window.innerWidth - w - 8, Math.max(8, x + 14)) + 'px';
    tipEl.style.top = (y - h - 12 < 8 ? y + 16 : y - h - 12) + 'px';
  }
  const hideTip = () => { if (tipEl) tipEl.hidden = true; };
  window.addEventListener('scroll', hideTip, { passive: true });

  /* ---------- statistics: t distribution for HC1 intervals and p-values ---------- */
  function betacf(a, b, x) {
    const qab = a + b, qap = a + 1, qam = a - 1; let c = 1, d = 1 - qab * x / qap;
    if (Math.abs(d) < 1e-30) d = 1e-30; d = 1 / d; let h = d;
    for (let m = 1; m <= 200; m++) {
      const m2 = 2 * m;
      let aa = m * (b - m) * x / ((qam + m2) * (a + m2));
      d = 1 + aa * d; if (Math.abs(d) < 1e-30) d = 1e-30; c = 1 + aa / c; if (Math.abs(c) < 1e-30) c = 1e-30; d = 1 / d; h *= d * c;
      aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2));
      d = 1 + aa * d; if (Math.abs(d) < 1e-30) d = 1e-30; c = 1 + aa / c; if (Math.abs(c) < 1e-30) c = 1e-30; d = 1 / d;
      const del = d * c; h *= del; if (Math.abs(del - 1) < 3e-12) break;
    }
    return h;
  }
  function lgamma(z) {
    const g = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5];
    let y = z, t = z + 5.5; t -= (z + 0.5) * Math.log(t); let s = 1.000000000190015;
    for (const c of g) s += c / ++y;
    return -t + Math.log(2.5066282746310005 * s / z);
  }
  function ibeta(x, a, b) {
    if (x <= 0) return 0; if (x >= 1) return 1;
    const bt = Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log(1 - x));
    return x < (a + 1) / (a + b + 2) ? bt * betacf(a, b, x) / a : 1 - bt * betacf(b, a, 1 - x) / b;
  }
  const tPval = (t, df) => ibeta(df / (df + t * t), df / 2, 0.5);
  const tCache = {};
  function tCrit(df) {
    if (tCache[df]) return tCache[df];
    let lo = 1.9, hi = 15;
    for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; if (tPval(mid, df) > 0.05) lo = mid; else hi = mid; }
    return (tCache[df] = (lo + hi) / 2);
  }

  /* Weighted regression of the change in growth on group dummies (F, M, mixed), HC1 errors.
     With only group dummies, coefficients are weighted group means and F - M is their
     difference; this reproduces R/02_analysis_and_checks.R exactly. */
  function gapEstimate(units) {
    const groups = d3.group(units, (u) => u.g);
    const n = units.length, k = groups.size, est = {};
    for (const [g, us] of groups) {
      const sw = d3.sum(us, (u) => u.w);
      const mean = d3.sum(us, (u) => u.w * u.d) / sw;
      est[g] = { mean, varRaw: d3.sum(us, (u) => (u.w * (u.d - mean)) ** 2) / (sw * sw), n: us.length, pre: d3.sum(us, (u) => u.w * u.pre) / sw, post: d3.sum(us, (u) => u.w * u.post) / sw };
    }
    if (!est.F || !est.M || n - k < 1) return null;
    return { gap: est.F.mean - est.M.mean, se: Math.sqrt((est.F.varRaw + est.M.varRaw) * n / (n - k)), df: n - k, est, nF: est.F.n, nM: est.M.n };
  }
  function rng(seed) { return () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  /* ---------- load data, then draw whatever this page has ---------- */
  const files = ['numbers', 'panel_units', 'annual_gap', 'annual_gap_ci', 'age_gap', 'ipums_education_gap', 'group_trends_baseline', 'hef_hem_occupations', 'sim_activities'];
  Promise.all(files.map((f) => d3.csv(`data/${f}.csv`))).then(([numbers, panel, annual, annualCi, age, deg, trends, occs, acts]) => {
    const N = {};
    numbers.forEach((r) => { N[r.name] = { v: +r.value, d: r.display }; });
    fillNumbers(N);
    const U = buildUnits(panel);
    const T = {}; trends.forEach((r) => { T[r.exposure + r.gender] = r; });
    const renders = [];
    if ($('pict-f')) renders.push(() => pictogram(T));
    if ($('f-dF')) formula(U);
    if ($('ex-form')) renders.push(explorer(U, N));
    if ($('emp-chart')) renders.push(() => empChart(annual));
    if ($('gap-chart')) renders.push(() => gapChart(annualCi));
    if ($('forest')) renders.push(() => forest(N));
    if ($('slopes')) renders.push(() => slopes(age, deg));
    if ($('pewrows')) renders.push(() => pewRows(N));
    if ($('sim-proj')) renders.push(() => simProjection(annual, T));
    if ($('sim-hist')) renders.push(() => simPower(U));
    if ($('hs-crowd')) renders.push(herShoes(occs, panel, acts));
    renders.push(banners(panel, occs, annual, N));
    renders.push(breakdown(panel, occs));
    if ($('rb-cmp') || $('rb-pew')) d3.csv('data/rebuild.csv').then((rb) => { const f = () => rebuildRows(rb); f(); window.addEventListener('resize', () => setTimeout(f, 170)); });
    if ($('jgrid')) gallery(panel, occs, acts);
    if ($('quiz')) quiz(panel, occs);
    if ($('quad-list')) quadrant(panel, occs);
    if ($('fl-out')) renders.push(follow(panel, occs, U));
    renders.forEach((f) => f());
    // toggles and sliders
    const on = (sel, fn) => document.querySelectorAll(sel).forEach((i) => i.addEventListener('change', fn));
    on('input[name=emp-mode]', () => empChart(annual));
    on('input[name=gap-mode]', () => gapChart(annualCi));
    on('input[name=fx]', () => forest(N));
    on('input[name=who-mode]', () => slopes(age, deg));
    ['s-f', 's-m', 's-r'].forEach((id) => { if ($(id)) $(id).addEventListener('input', () => simProjection(annual, T)); });
    if ($('s-d')) { let t; $('s-d').addEventListener('input', () => { $('s-d-o').value = (+$('s-d').value).toFixed(1); clearTimeout(t); t = setTimeout(() => simPower(U), 60); }); }
    let rt; window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => renders.forEach((f) => f()), 150); });
  }).catch((err) => {
    document.querySelectorAll('.chart, .forest, .slopes, .pewrows, .ex-bars, .crowd').forEach((el) => { el.textContent = 'The data files didn’t load. If you opened this page from your computer, serve the docs/ folder (python3 -m http.server --directory docs) instead of opening the file directly.'; });
    console.error(err);
  });

  function fillNumbers(N) {
    document.querySelectorAll('[data-num]').forEach((el) => {
      const r = N[el.dataset.num];
      el.textContent = r ? r.d.replace(/^-/, '−') : '—';
    });
  }
  /* ---------- home pictogram ---------- */
  function pictogram(T) {
    [['F', 'pict-f', 'i-woman', 'f'], ['M', 'pict-m', 'i-man', 'm']].forEach(([g, id, ic, cls]) => {
      const k = +T['high' + g].emp_post_end, el = $(id);
      el.classList.add(cls); el.replaceChildren();
      const units = k / 500;
      for (let i = 0; i < Math.ceil(units); i++) el.appendChild(icon(ic, i + 1 > units ? 'part' : ''));
      $(id + '-n').textContent = fmtJobs(k) + ' jobs';
    });
  }

  /* ---------- units ---------- */
  function buildUnits(panel) {
    return panel.filter((r) => r.in_sample === 'TRUE').map((r) => {
      const e = (k) => +r[k];
      return { title: r.title, pw: +r.pct_women_2022, bg: +r.beta_gpt4, bh: +r.beta_human, e2022: e('e2022'),
        pre: cagr(e('e2019'), e('e2015'), 4), post25: cagr(e('e2025'), e('e2022'), 3), post24: cagr(e('e2024'), e('e2022'), 2) };
    });
  }
  const DEF = { top: 25, f: 70, m: 30, rater: 'gpt', weight: 'emp', end: '2025' };
  function specUnits(U, s) {
    const key = s.rater === 'human' ? 'bh' : 'bg';
    const cut = d3.quantile(U.map((u) => u[key]).sort(d3.ascending), 1 - s.top / 100);
    const all = U.map((u) => {
      const post = s.end === '2024' ? u.post24 : u.post25, hi = u[key] >= cut;
      const g = u.pw > s.f ? 'F' : u.pw < s.m ? 'M' : 'N';
      return { ...u, x: u[key], hi, g, grp: hi ? (g === 'F' ? 'HEF' : g === 'M' ? 'HEM' : 'HN') : 'low', post, d: post - u.pre, w: s.weight === 'eq' ? 1 : u.e2022 };
    });
    return { cut, all, high: all.filter((u) => u.hi) };
  }
  function formula(U) {
    const r = gapEstimate(specUnits(U, DEF).high);
    $('f-dF').textContent = fmt(r.est.F.mean); $('f-dM').textContent = fmt(r.est.M.mean);
  }

  /* ---------- explorer ---------- */
  function explorer(U, N) {
    const read = () => ({
      top: +$('ex-cut').value, f: +$('ex-f').value, m: +$('ex-m').value,
      rater: document.querySelector('input[name=ex-rater]:checked').value,
      weight: document.querySelector('input[name=ex-w]:checked').value,
      end: document.querySelector('input[name=ex-end]:checked').value,
    });
    function render() {
      const s = read();
      $('ex-cut-o').value = s.top; $('ex-f-o').value = s.f; $('ex-m-o').value = s.m;
      const sp = specUnits(U, s);
      $('ex-cut-b').value = sp.cut.toFixed(3) + (s.rater === 'human' ? ' (human β)' : ' (GPT-4 β)');
      const r = gapEstimate(sp.high), v = $('ex-verdict');
      const isDef = Object.keys(DEF).every((k) => String(DEF[k]) === String(s[k]));
      if (!r) {
        ['ex-gap', 'ex-ci', 'ex-p'].forEach((id) => { $(id).textContent = '—'; });
        $('ex-nf').textContent = sp.high.filter((u) => u.g === 'F').length; $('ex-nm').textContent = sp.high.filter((u) => u.g === 'M').length;
        v.className = 'ex-verdict'; v.textContent = 'One of the groups is empty under these settings, so there is no gap to estimate.';
        $('ex-bars').replaceChildren(); scatter(sp, s); return;
      }
      const tc = tCrit(r.df), lo = r.gap - tc * r.se, hi = r.gap + tc * r.se, p = tPval(Math.abs(r.gap / r.se), r.df);
      $('ex-gap').textContent = fmt(r.gap); $('ex-gap').style.color = r.gap > 0 ? css('--f') : css('--m');
      $('ex-ci').textContent = `${fmt(lo)} to ${fmt(hi)}`; $('ex-p').textContent = fmtP(p);
      $('ex-nf').textContent = r.nF; $('ex-nm').textContent = r.nM;
      if (isDef) { v.className = 'ex-verdict match'; v.textContent = `These are the paper's settings, and the estimate matches the paper: ${N.main_gap.d}, 95% interval ${N.main_ci_lo.d.replace('-', '−')} to ${N.main_ci_hi.d}.`; }
      else if (r.nF < 5 || r.nM < 5) { v.className = 'ex-verdict'; v.textContent = `Only ${Math.min(r.nF, r.nM)} occupations in one group. Treat this estimate with caution.`; }
      else if (lo > 0) { v.className = 'ex-verdict'; v.textContent = 'The interval is above zero: under these settings, female-dominated exposed jobs did measurably better than male-dominated ones after ChatGPT.'; }
      else if (hi < 0) { v.className = 'ex-verdict'; v.textContent = 'The interval is below zero: under these settings, female-dominated exposed jobs did measurably worse than male-dominated ones after ChatGPT.'; }
      else { v.className = 'ex-verdict'; v.textContent = 'The interval includes zero: under these settings there is no clear difference between the two groups.'; }
      bars(r, s); scatter(sp, s);
    }
    function bars(r, s) {
      const el = $('ex-bars'); el.replaceChildren();
      const c = C(), W = Math.max(260, el.clientWidth - 32), H = 210, m = { t: 28, r: 8, b: 44, l: 42 };
      const data = [{ g: 'F', k: 'pre', v: r.est.F.pre }, { g: 'F', k: 'post', v: r.est.F.post }, { g: 'M', k: 'pre', v: r.est.M.pre }, { g: 'M', k: 'post', v: r.est.M.post }];
      const x0 = d3.scaleBand().domain(['F', 'M']).range([m.l, W - m.r]).padding(0.25);
      const x1 = d3.scaleBand().domain(['pre', 'post']).range([0, x0.bandwidth()]).padding(0.12);
      const ext = d3.extent(data, (d) => d.v);
      const y = d3.scaleLinear().domain([Math.min(0, ext[0]), Math.max(0, ext[1])]).nice().range([H - m.b, m.t]);
      const svg = d3.select(el).append('svg').attr('width', W).attr('height', H);
      svg.append('g').attr('class', 'grid').attr('transform', `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(5).tickSize(-(W - m.l - m.r)).tickFormat((v) => v + '%')).call((g) => g.selectAll('text').attr('class', 'lbl'));
      svg.append('line').attr('x1', m.l).attr('x2', W - m.r).attr('y1', y(0)).attr('y2', y(0)).attr('stroke', c.ink);
      const g = svg.append('g').selectAll('g').data(data).join('g').attr('transform', (d) => `translate(${x0(d.g) + x1(d.k)},0)`);
      g.append('rect').attr('width', x1.bandwidth()).attr('rx', 4).attr('y', (d) => y(Math.max(0, d.v))).attr('height', (d) => Math.abs(y(d.v) - y(0)))
        .attr('fill', (d) => (d.g === 'F' ? c.f : c.m)).attr('fill-opacity', (d) => (d.k === 'pre' ? 0.35 : 1));
      g.append('text').attr('class', 'val').attr('x', x1.bandwidth() / 2).attr('text-anchor', 'middle').attr('y', (d) => (d.v >= 0 ? y(d.v) - 6 : y(d.v) + 15)).text((d) => fmt(d.v, 1) + '%');
      g.append('text').attr('class', 'lbl').attr('x', x1.bandwidth() / 2).attr('text-anchor', 'middle').attr('y', H - m.b + 17).text((d) => (d.k === 'pre' ? '2015–19' : s.end === '2024' ? '2022–24' : '2022–25'));
      svg.selectAll('.glab').data(['F', 'M']).join('text').attr('class', 'lbl').attr('font-weight', 800).attr('x', (d) => x0(d) + x0.bandwidth() / 2).attr('y', H - 6).attr('text-anchor', 'middle').attr('fill', (d) => (d === 'F' ? c.f : c.m))
        .text((d) => (d === 'F' ? 'Female-dominated (HEF)' : 'Male-dominated (HEM)'));
      svg.append('text').attr('class', 'lbl').attr('x', m.l).attr('y', 13).text('Average yearly growth of occupations, weighted');
    }
    function scatter(sp, s) {
      const el = $('ex-scatter'); el.replaceChildren();
      const c = C(), W = Math.max(300, el.clientWidth), H = Math.max(340, Math.min(480, W * 0.55)), m = { t: 16, r: 16, b: 46, l: 50 };
      const x = d3.scaleLinear().domain([0, 1]).range([m.l, W - m.r]), y = d3.scaleLinear().domain([0, 100]).range([H - m.b, m.t]);
      const r = d3.scaleSqrt().domain([0, d3.max(sp.all, (u) => u.e2022)]).range([1.5, W < 500 ? 10 : 16]);
      const svg = d3.select(el).append('svg').attr('width', W).attr('height', H);
      svg.append('rect').attr('x', x(sp.cut)).attr('y', y(100)).attr('width', x(1) - x(sp.cut)).attr('height', y(s.f) - y(100)).attr('fill', c.fSoft);
      svg.append('rect').attr('x', x(sp.cut)).attr('y', y(s.m)).attr('width', x(1) - x(sp.cut)).attr('height', y(0) - y(s.m)).attr('fill', c.mSoft);
      svg.append('g').attr('class', 'grid').attr('transform', `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(5).tickSize(-(W - m.l - m.r)).tickFormat((v) => v + '%')).call((g) => g.selectAll('text').attr('class', 'lbl'));
      svg.append('g').attr('class', 'axis').attr('transform', `translate(0,${H - m.b})`).call(d3.axisBottom(x).ticks(W < 500 ? 5 : 10));
      svg.append('text').attr('class', 'lbl').attr('x', (m.l + W - m.r) / 2).attr('y', H - 6).attr('text-anchor', 'middle').text(`AI exposure score (${s.rater === 'human' ? 'human' : 'GPT-4'} β) →`);
      svg.append('text').attr('class', 'lbl').attr('transform', `translate(12,${(m.t + H - m.b) / 2}) rotate(-90)`).attr('text-anchor', 'middle').text('% women, 2022');
      svg.append('line').attr('x1', x(sp.cut)).attr('x2', x(sp.cut)).attr('y1', m.t).attr('y2', H - m.b).attr('stroke', c.ink).attr('stroke-width', 2);
      [[s.f, c.f], [s.m, c.m]].forEach(([v, col]) => svg.append('line').attr('x1', m.l).attr('x2', W - m.r).attr('y1', y(v)).attr('y2', y(v)).attr('stroke', col).attr('stroke-dasharray', '5 4').attr('stroke-width', 1.5));
      svg.append('text').attr('class', 'lbl').attr('x', x(sp.cut) + 6).attr('y', m.t + 12).attr('fill', c.ink).attr('font-weight', 800).text('high exposure →');
      const col = (u) => (u.grp === 'HEF' ? c.f : u.grp === 'HEM' ? c.m : c.n);
      svg.append('g').selectAll('circle').data(sp.all.slice().sort((a, b) => b.e2022 - a.e2022)).join('circle')
        .attr('cx', (u) => x(u.x)).attr('cy', (u) => y(u.pw)).attr('r', (u) => r(u.e2022))
        .attr('fill', col).attr('fill-opacity', (u) => (u.grp === 'HEF' || u.grp === 'HEM' ? 0.88 : 0.4)).attr('stroke', '#fff').attr('stroke-width', 0.8)
        .on('pointermove', (ev, u) => showTip(ev, u.title, [
          ['Group', u.grp === 'HEF' ? 'High exposure, female-dominated' : u.grp === 'HEM' ? 'High exposure, male-dominated' : u.hi ? 'High exposure, mixed' : 'Lower exposure'],
          ['Women', u.pw.toFixed(1) + '%'], ['Exposure', u.x.toFixed(3)], ['Jobs 2022', d3.format(',')(u.e2022) + 'k'], ['Growth', `${fmt(u.pre, 1)}% → ${fmt(u.post, 1)}% a year`]]))
        .on('pointerleave', hideTip);
    }
    document.querySelectorAll('#ex-form input').forEach((i) => i.addEventListener('input', render));
    $('ex-reset').addEventListener('click', () => {
      $('ex-cut').value = 25; $('ex-f').value = 70; $('ex-m').value = 30;
      document.querySelector('input[name=ex-rater][value=gpt]').checked = true;
      document.querySelector('input[name=ex-w][value=emp]').checked = true;
      document.querySelector('input[name=ex-end][value="2025"]').checked = true;
      render();
    });
    return render;
  }

  /* ---------- shared chart helpers ---------- */
  function frame(el, H, m) {
    el.replaceChildren();
    const W = Math.max(280, el.clientWidth);
    return { svg: d3.select(el).append('svg').attr('width', W).attr('height', H), W, H, m };
  }
  function chatgptBand(svg, x, top, bottom, right, c) {
    const x0 = x(2022.92);
    svg.append('rect').attr('x', x0).attr('y', top).attr('width', Math.max(0, right - x0)).attr('height', bottom - top).attr('fill', c.sand);
    svg.append('text').attr('class', 'lbl').attr('x', x0 + 6).attr('y', top + 15).attr('fill', c.ink).attr('font-weight', 800).text('ChatGPT →');
  }

  /* ---------- over time ---------- */
  function empChart(annual) {
    const el = $('emp-chart'), c = C(), mode = document.querySelector('input[name=emp-mode]:checked').value;
    const rows = annual.map((r) => ({ year: +r.year, F: +r.emp_HEF, M: +r.emp_HEM })), b = rows[0];
    const val = (r, k) => (mode === 'index' ? 100 * r[k] / b[k] : r[k]);
    const { svg, W, H, m } = frame(el, 350, { t: 14, r: 66, b: 30, l: 54 });
    const x = d3.scaleLinear().domain([2016, 2025]).range([m.l, W - m.r]);
    const vals = rows.flatMap((r) => [val(r, 'F'), val(r, 'M')]);
    const y = d3.scaleLinear().domain([d3.min(vals) * 0.97, d3.max(vals) * 1.02]).nice().range([H - m.b, m.t]);
    chatgptBand(svg, x, m.t, H - m.b, W - m.r, c);
    svg.append('g').attr('class', 'grid').attr('transform', `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(5).tickSize(-(W - m.l - m.r)).tickFormat((v) => (mode === 'index' ? v : (v / 1000).toFixed(1) + 'M'))).call((g) => g.selectAll('text').attr('class', 'lbl'));
    svg.append('g').attr('class', 'axis').attr('transform', `translate(0,${H - m.b})`).call(d3.axisBottom(x).ticks(W < 520 ? 5 : 10).tickFormat(d3.format('d')));
    svg.append('line').attr('x1', x(2019.5)).attr('x2', x(2019.5)).attr('y1', m.t).attr('y2', H - m.b).attr('stroke', c.muted).attr('stroke-dasharray', '4 4');
    svg.append('text').attr('class', 'lbl').attr('x', x(2019.5) - 6).attr('y', H - m.b - 8).attr('text-anchor', 'end').text('new codes');
    [['F', c.f], ['M', c.m]].forEach(([k, col]) => {
      svg.append('path').datum(rows).attr('d', d3.line().x((r) => x(r.year)).y((r) => y(val(r, k)))).attr('fill', 'none').attr('stroke', col).attr('stroke-width', 4).attr('stroke-linejoin', 'round');
      svg.append('g').selectAll('circle').data(rows).join('circle').attr('cx', (r) => x(r.year)).attr('cy', (r) => y(val(r, k))).attr('r', 4.5).attr('fill', col).attr('stroke', '#fff').attr('stroke-width', 1.5);
      const last = rows[rows.length - 1];
      svg.append('text').attr('class', 'val').attr('x', x(2025) + 9).attr('y', y(val(last, k)) + 4).attr('fill', col).text(mode === 'index' ? val(last, k).toFixed(0) : fmtJobs(last[k]));
    });
    const guide = svg.append('line').attr('y1', m.t).attr('y2', H - m.b).attr('stroke', c.muted).attr('opacity', 0);
    svg.append('rect').attr('x', m.l).attr('y', m.t).attr('width', W - m.l - m.r).attr('height', H - m.t - m.b).attr('fill', 'transparent')
      .on('pointermove', (ev) => {
        const [mx] = d3.pointer(ev), yr = Math.round(x.invert(mx)), r = rows.find((q) => q.year === yr); if (!r) return;
        guide.attr('x1', x(yr)).attr('x2', x(yr)).attr('opacity', 0.6);
        const f = (k) => (mode === 'index' ? val(r, k).toFixed(1) : d3.format(',')(r[k]) + 'k jobs');
        showTip(ev, String(yr), [['Female-dominated', f('F')], ['Male-dominated', f('M')]]);
      }).on('pointerleave', () => { hideTip(); guide.attr('opacity', 0); });
  }
  function gapChart(ci) {
    const el = $('gap-chart'), c = C(), dt = document.querySelector('input[name=gap-mode]:checked').value === 'dt';
    const rows = ci.map((r) => ({ year: +r.year, g: +(dt ? r.gap_detrended : r.gap), lo: +(dt ? r.gap_detrended_lo : r.gap_lo), hi: +(dt ? r.gap_detrended_hi : r.gap_hi), cc: r.crosses_code_change === 'TRUE' }));
    const { svg, W, H, m } = frame(el, 350, { t: 14, r: 16, b: 30, l: 46 });
    const x = d3.scaleLinear().domain([2015.5, 2025.5]).range([m.l, W - m.r]);
    const yMin = Math.min(d3.min(rows.filter((r) => !r.cc), (r) => r.lo), d3.min(rows, (r) => r.g) - 2);
    const y = d3.scaleLinear().domain([yMin, Math.max(0, d3.max(rows, (r) => r.hi))]).nice().range([H - m.b, m.t]).clamp(true);
    chatgptBand(svg, x, m.t, H - m.b, W - m.r, c);
    svg.append('g').attr('class', 'grid').attr('transform', `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(6).tickSize(-(W - m.l - m.r)).tickFormat((v) => (v > 0 ? '+' : '') + v)).call((g) => g.selectAll('text').attr('class', 'lbl'));
    svg.append('g').attr('class', 'axis').attr('transform', `translate(0,${H - m.b})`).call(d3.axisBottom(x).ticks(W < 520 ? 5 : 10).tickFormat(d3.format('d')));
    svg.append('line').attr('x1', m.l).attr('x2', W - m.r).attr('y1', y(0)).attr('y2', y(0)).attr('stroke', c.ink).attr('stroke-width', 1.5);
    svg.append('text').attr('class', 'lbl').attr('x', m.l + 4).attr('y', y(0) - 7).attr('fill', c.f).attr('font-weight', 800).text('↑ women’s jobs did better');
    const g = svg.append('g').selectAll('g').data(rows).join('g');
    g.append('line').attr('x1', (r) => x(r.year)).attr('x2', (r) => x(r.year)).attr('y1', (r) => y(r.lo)).attr('y2', (r) => y(r.hi)).attr('stroke', c.cardinal).attr('stroke-width', 4).attr('stroke-linecap', 'round').attr('opacity', 0.3);
    g.append('circle').attr('cx', (r) => x(r.year)).attr('cy', (r) => y(r.g)).attr('r', 7).attr('fill', (r) => (r.cc ? '#fff' : c.cardinal)).attr('stroke', c.cardinal).attr('stroke-width', 2.5);
    g.filter((r) => r.lo < y.domain()[0]).append('text').attr('class', 'lbl').attr('x', (r) => x(r.year) + 8).attr('y', H - m.b - 6).text((r) => '↓ ' + fmt(r.lo, 1));
    if (W >= 600) g.append('text').attr('class', 'val').attr('x', (r) => x(r.year) + 10).attr('y', (r) => y(r.g) + 4).text((r) => fmt(r.g, 1));
    g.append('rect').attr('x', (r) => x(r.year) - 16).attr('y', m.t).attr('width', 32).attr('height', H - m.t - m.b).attr('fill', 'transparent')
      .on('pointermove', (ev, r) => showTip(ev, `${r.year}${r.cc ? ' · spans the code change' : ''}`, [['Gap', fmt(r.g) + ' points'], ['95% interval', `${fmt(r.lo)} to ${fmt(r.hi)}`]]))
      .on('pointerleave', hideTip);
  }

  /* ---------- checks ---------- */
  const SPEC = [
    ['Main estimate', 'All 40 high-exposure occupations', 'main_gap', 'main_ci_lo', 'main_ci_hi', 'main_p', ''],
    ['Robustness checks', 'Check 1 · human exposure ratings', 'check1_gap', 'check1_ci_lo', 'check1_ci_hi', 'check1_p', 'check1_pass'],
    ['Robustness checks', 'Check 3 · after-period ends 2024', 'check3_gap', 'check3_ci_lo', 'check3_ci_hi', 'check3_p', 'check3_pass'],
    ['Robustness checks', 'Check 4 · drop occupations reshaped by new codes', 'check4_drop_gap', 'check4_drop_ci_lo', 'check4_drop_ci_hi', 'check4_drop_p', 'check4_pass'],
    ['Robustness checks', 'Check 4 · weight by 2019 jobs', 'check4_w2019_gap', 'check4_w2019_ci_lo', 'check4_w2019_ci_hi', 'check4_w2019_p', 'check4_pass'],
    ['Robustness checks', 'Check 5 · drop computer jobs from HEM', 'check5_excl15_gap', 'check5_excl15_ci_lo', 'check5_excl15_ci_hi', 'check5_excl15_p', 'check5_pass'],
    ['Robustness checks', 'Check 5 · HEM = engineering and sales only', 'check5_engsales_gap', 'check5_engsales_ci_lo', 'check5_engsales_ci_hi', 'check5_engsales_p', 'check5_pass'],
    ['Comparison group', 'Same gap, lower-exposure occupations', 'ddd_low_gap', 'ddd_low_ci_lo', 'ddd_low_ci_hi', 'ddd_low_p', ''],
    ['Comparison group', 'Triple difference: high minus lower exposure', 'ddd_triple_gap', 'ddd_triple_ci_lo', 'ddd_triple_ci_hi', 'ddd_triple_p', ''],
    ['Splits', 'College occupations', 'edu_col_gap', 'edu_col_ci_lo', 'edu_col_ci_hi', 'edu_col_p', 'edu_col_gap_too_small'],
    ['Splits', 'Non-college occupations', 'edu_nc_gap', 'edu_nc_ci_lo', 'edu_nc_ci_hi', 'edu_nc_p', 'edu_nc_gap_too_small'],
    ['Splits', "Workers with a bachelor's degree", 'deg_ba_gap', 'deg_ba_ci_hc1_lo', 'deg_ba_ci_hc1_hi', 'deg_ba_p_hc1', ''],
    ['Splits', "Workers without a bachelor's degree", 'deg_noba_gap', 'deg_noba_ci_hc1_lo', 'deg_noba_ci_hc1_hi', 'deg_noba_p_hc1', ''],
    ['Splits', 'Workers aged 22–25', 'age2225_gap', 'age2225_boot_lo', 'age2225_boot_hi', 'age2225_p_hc1', 'age2225_thin'],
    ['Splits', 'Workers aged 26–34', 'age2634_gap', 'age2634_boot_lo', 'age2634_boot_hi', 'age2634_p_hc1', 'age2634_thin'],
    ['Splits', 'Workers aged 35+', 'age35p_gap', 'age35p_boot_lo', 'age35p_boot_hi', 'age35p_p_hc1', 'age35p_thin'],
  ];
  function forest(N) {
    const el = $('forest'), c = C(), filt = document.querySelector('input[name=fx]:checked').value;
    const rows = SPEC.map(([grp, lab, g, lo, hi, p, flag]) => ({ grp, lab, g: N[g].v, lo: N[lo].v, hi: N[hi].v, p: N[p] ? N[p].v : NaN, flag: flag && N[flag] ? N[flag].d : '' }))
      .filter((r) => filt === 'all' || r.grp === filt || r.grp === 'Main estimate');
    const all = SPEC.flatMap(([, , , lo, hi]) => [N[lo].v, N[hi].v]);
    el.replaceChildren();
    let last = null; const strips = [];
    rows.forEach((r) => {
      if (r.grp !== last) { const h = document.createElement('div'); h.className = 'f-grp'; h.textContent = r.grp; el.appendChild(h); last = r.grp; }
      const line = document.createElement('div'); line.className = 'f-line';
      const lab = document.createElement('div'); lab.className = 'f-lab' + (r.grp === 'Main estimate' ? ' main' : ''); lab.textContent = r.lab;
      if (r.flag && r.flag !== 'ok') { const p = document.createElement('span'); p.className = 'pill ' + (r.flag === 'PASS' ? 'ok' : r.flag === 'FAIL' ? 'bad' : 'warn'); p.textContent = { 'TOO SMALL': 'Too small', THIN: 'Thin', PASS: 'Pass', FAIL: 'Fail' }[r.flag] || r.flag; lab.appendChild(p); }
      const strip = document.createElement('div'); strip.className = 'f-strip';
      const num = document.createElement('div'); num.className = 'f-num'; num.textContent = `${fmt(r.g)}  [${fmt(r.lo)}, ${fmt(r.hi)}]`;
      line.append(lab, strip, num); el.appendChild(line); strips.push([strip, r]);
    });
    const ax = document.createElement('div'); ax.className = 'f-axis'; const axs = document.createElement('div'); axs.className = 'f-strip';
    ax.append(document.createElement('div'), axs, document.createElement('div')); el.appendChild(ax);
    const W = Math.max(200, strips.length ? strips[0][0].clientWidth : 300);
    const x = d3.scaleLinear().domain([Math.min(0, d3.min(all)), d3.max(all)]).nice().range([7, W - 7]);
    strips.forEach(([s, r]) => {
      const svg = d3.select(s).append('svg').attr('viewBox', `0 0 ${W} 26`).attr('preserveAspectRatio', 'none').attr('height', 26);
      svg.append('line').attr('x1', x(0)).attr('x2', x(0)).attr('y1', 0).attr('y2', 26).attr('stroke', c.ink).attr('stroke-opacity', 0.6);
      const col = r.grp === 'Main estimate' ? c.cardinal : r.lo > 0 ? c.f : r.hi < 0 ? c.m : c.muted;
      svg.append('line').attr('x1', x(r.lo)).attr('x2', x(r.hi)).attr('y1', 13).attr('y2', 13).attr('stroke', col).attr('stroke-width', 4).attr('stroke-linecap', 'round').attr('opacity', 0.45);
      svg.append('circle').attr('cx', x(r.g)).attr('cy', 13).attr('r', r.grp === 'Main estimate' ? 8 : 6).attr('fill', col);
      svg.append('rect').attr('width', W).attr('height', 26).attr('fill', 'transparent')
        .on('pointermove', (ev) => showTip(ev, r.lab, [['Gap', fmt(r.g) + ' points a year'], ['95% interval', `${fmt(r.lo)} to ${fmt(r.hi)}`], ['p-value', fmtP(r.p)]])).on('pointerleave', hideTip);
    });
    d3.select(axs).append('svg').attr('width', W).attr('height', 22).append('g').attr('class', 'axis').call(d3.axisBottom(x).ticks(W < 300 ? 4 : 7).tickFormat((v) => (v > 0 ? '+' : '') + v));
  }

  /* ---------- which workers ---------- */
  function slopes(age, deg) {
    const el = $('slopes'), c = C(), mode = document.querySelector('input[name=who-mode]:checked').value;
    const src = mode === 'age'
      ? age.map((r) => ({ name: r.band.startsWith('All') ? 'All ages' : 'Ages ' + r.band, r, lo: +r.boot_lo, hi: +r.boot_hi, thin: r.thin === 'TRUE' }))
      : deg.map((r) => ({ name: r.degree === 'BA+' ? "Bachelor's degree or more" : r.degree === 'noBA' ? "No bachelor's degree" : 'All workers', r, lo: +r.ci_hc1_lo, hi: +r.ci_hc1_hi, thin: false }));
    const vals = src.flatMap((s) => ['HEF_growth_pre', 'HEF_growth_post', 'HEM_growth_pre', 'HEM_growth_post'].map((k) => +s.r[k]));
    const dom = [Math.min(0, d3.min(vals)), Math.max(0, d3.max(vals))];
    el.replaceChildren();
    const boxes = src.map((s) => {
      const card = document.createElement('div'); card.className = 'slope';
      const h = document.createElement('h3'); h.textContent = s.name;
      const sig = s.lo > 0 || s.hi < 0;
      const sg = document.createElement('span'); sg.className = 'sg'; sg.textContent = 'gap ' + fmt(+s.r.gap); sg.style.color = sig ? c.f : c.muted; h.appendChild(sg);
      const p = document.createElement('div'); p.className = 'note'; p.textContent = `95% interval ${fmt(s.lo)} to ${fmt(s.hi)}${sig ? ' · significant' : ''}${s.thin ? ' · few respondents' : ''}`;
      const box = document.createElement('div'); card.append(h, box, p); el.appendChild(card);
      return [s, box];
    });
    boxes.forEach(([s, box]) => {
      const W = box.clientWidth || 260, H = 170, m = { t: 14, r: 56, b: 22, l: 56 };
      const x = d3.scalePoint().domain(['pre', 'post']).range([m.l, W - m.r]), y = d3.scaleLinear().domain(dom).nice().range([H - m.b, m.t]);
      const svg = d3.select(box).append('svg').attr('viewBox', `0 0 ${W} ${H}`).attr('role', 'img').attr('aria-label', `${s.name}: growth before and after ChatGPT`);
      svg.append('line').attr('x1', m.l).attr('x2', W - m.r).attr('y1', y(0)).attr('y2', y(0)).attr('stroke', c.line);
      [['pre', '2015–19'], ['post', '2022–25']].forEach(([k, t]) => svg.append('text').attr('class', 'lbl').attr('x', x(k)).attr('y', H - 4).attr('text-anchor', 'middle').text(t));
      [['HEF', c.f], ['HEM', c.m]].forEach(([g, col]) => {
        const a = +s.r[g + '_growth_pre'], b = +s.r[g + '_growth_post'];
        svg.append('line').attr('x1', x('pre')).attr('x2', x('post')).attr('y1', y(a)).attr('y2', y(b)).attr('stroke', col).attr('stroke-width', 4);
        [['pre', a, 'end', -9], ['post', b, 'start', 9]].forEach(([k, v, anc, dx]) => {
          svg.append('circle').attr('cx', x(k)).attr('cy', y(v)).attr('r', 6).attr('fill', col);
          svg.append('text').attr('class', 'val').attr('x', x(k) + dx).attr('y', y(v) + 4).attr('text-anchor', anc).attr('fill', col).text(fmt(v, 1) + '%');
        });
      });
    });
  }

  /* ---------- Pew ---------- */
  function pewRows(N) {
    const el = $('pewrows'), c = C();
    const rows = [
      ["Pew's window", [2017, 2019], [2023, 2025], 'pewD_pew_elo', true],
      ['Only up to 2022 (pandemic + new codes)', [2017, 2019], [2022, 2022], 'pewD_to2022_elo', false],
      ['Only after ChatGPT', [2022, 2022], [2023, 2025], 'pewD_after2022_elo', false],
      ["Pew's window, reshaped occupations dropped", [2017, 2019], [2023, 2025], 'pewD_nocodechange_elo', false],
    ];
    const all = rows.flatMap((r) => [N[r[3] + '_lo'].v, N[r[3] + '_hi'].v]);
    el.replaceChildren();
    rows.forEach(([lab, a, b, k, hl]) => {
      const g = N[k + '_gap'].v, lo = N[k + '_lo'].v, hi = N[k + '_hi'].v;
      const row = document.createElement('div'); row.className = 'pewrow' + (hl ? ' hl' : '');
      const top = document.createElement('div'); top.className = 'pr-top';
      const l = document.createElement('span'); l.textContent = lab;
      const v = document.createElement('b'); v.textContent = `${fmt(g)}% [${fmt(lo)}, ${fmt(hi)}]`;
      top.append(l, v); const box = document.createElement('div'); row.append(top, box); el.appendChild(row);
      const W = box.clientWidth || 300, svg = d3.select(box).append('svg').attr('viewBox', `0 0 ${W} 44`);
      const t = d3.scaleLinear().domain([2016.5, 2025.5]).range([0, W * 0.42]);
      d3.range(2017, 2026).forEach((yr) => svg.append('rect').attr('x', t(yr - 0.45)).attr('y', 6).attr('width', t(yr + 0.45) - t(yr - 0.45)).attr('height', 12).attr('rx', 2)
        .attr('fill', (yr >= a[0] && yr <= a[1]) ? c.muted : (yr >= b[0] && yr <= b[1]) ? c.cardinal : c.line));
      svg.append('text').attr('class', 'lbl').attr('x', 0).attr('y', 36).text('2017');
      svg.append('text').attr('class', 'lbl').attr('x', t(2025.5)).attr('y', 36).attr('text-anchor', 'end').text('2025');
      const x = d3.scaleLinear().domain([Math.min(0, d3.min(all)), Math.max(0, d3.max(all))]).nice().range([W * 0.5, W - 7]);
      svg.append('line').attr('x1', x(0)).attr('x2', x(0)).attr('y1', 2).attr('y2', 30).attr('stroke', c.ink).attr('stroke-opacity', 0.6);
      svg.append('text').attr('class', 'lbl').attr('x', x(0)).attr('y', 42).attr('text-anchor', 'middle').text('0');
      const col = hi < 0 ? c.f : c.muted;
      svg.append('line').attr('x1', x(lo)).attr('x2', x(hi)).attr('y1', 16).attr('y2', 16).attr('stroke', col).attr('stroke-width', 4).attr('stroke-linecap', 'round').attr('opacity', 0.45);
      svg.append('circle').attr('cx', x(g)).attr('cy', 16).attr('r', 7).attr('fill', col);
    });
    const key = document.createElement('p'); key.className = 'note';
    key.textContent = 'Grey years: starting point. Red years: end point. Right: women-minus-men employment change, % per SD of exposure, with 95% intervals.';
    el.appendChild(key);
  }

  /* ---------- what-if lab A: projection ---------- */
  function simProjection(annual, T) {
    const ef = +$('s-f').value, em = +$('s-m').value, ramp = +$('s-r').value;
    $('s-f-o').value = ef.toFixed(1); $('s-m-o').value = em.toFixed(1); $('s-r-o').value = ramp;
    const hist = annual.map((r) => ({ year: +r.year, F: +r.emp_HEF, M: +r.emp_HEM }));
    const base = { F: +T.highF.growth_post, M: +T.highM.growth_post }, start = hist[hist.length - 1];
    const proj = (k, eff) => { const out = [{ year: 2025, v: start[k] }]; let v = start[k]; for (let yr = 2026; yr <= 2030; yr++) { v *= 1 + (base[k] + eff * Math.min(1, (yr - 2025) / ramp)) / 100; out.push({ year: yr, v }); } return out; };
    const P = { F: proj('F', ef), M: proj('M', em), F0: proj('F', 0), M0: proj('M', 0) };
    const el = $('sim-proj'), c = C();
    const { svg, W, H, m } = frame(el, 300, { t: 14, r: 62, b: 28, l: 52 });
    const x = d3.scaleLinear().domain([2016, 2030]).range([m.l, W - m.r]);
    const all = [...hist.flatMap((r) => [r.F, r.M]), ...Object.values(P).flat().map((p) => p.v)];
    const y = d3.scaleLinear().domain([d3.min(all) * 0.97, d3.max(all) * 1.02]).nice().range([H - m.b, m.t]);
    svg.append('rect').attr('x', x(2025)).attr('y', m.t).attr('width', x(2030) - x(2025)).attr('height', H - m.t - m.b).attr('fill', c.sand);
    svg.append('text').attr('class', 'lbl').attr('x', x(2025) + 6).attr('y', m.t + 15).attr('font-weight', 800).attr('fill', c.ink).text('simulated');
    svg.append('g').attr('class', 'grid').attr('transform', `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(5).tickSize(-(W - m.l - m.r)).tickFormat((v) => (v / 1000).toFixed(1) + 'M')).call((g) => g.selectAll('text').attr('class', 'lbl'));
    svg.append('g').attr('class', 'axis').attr('transform', `translate(0,${H - m.b})`).call(d3.axisBottom(x).ticks(W < 520 ? 4 : 8).tickFormat(d3.format('d')));
    const line = d3.line().x((d) => x(d.year)).y((d) => y(d.v));
    [['F', c.f], ['M', c.m]].forEach(([k, col]) => {
      svg.append('path').datum(hist.map((r) => ({ year: r.year, v: r[k] }))).attr('d', line).attr('fill', 'none').attr('stroke', col).attr('stroke-width', 3);
      svg.append('path').datum(P[k + '0']).attr('d', line).attr('fill', 'none').attr('stroke', col).attr('stroke-width', 2).attr('stroke-dasharray', '5 4').attr('opacity', 0.7);
      svg.append('path').datum(P[k]).attr('d', line).attr('fill', 'none').attr('stroke', col).attr('stroke-width', 4);
      const e = P[k][P[k].length - 1];
      svg.append('text').attr('class', 'val').attr('x', x(2030) + 7).attr('y', y(e.v) + 4).attr('fill', col).text(fmtJobs(e.v));
    });
    svg.append('text').attr('class', 'lbl').attr('x', m.l + 4).attr('y', H - m.b - 8).text('dashed: no AI effect');
    const out = $('sim-proj-out'); out.replaceChildren();
    [['F', 'f', 'i-woman', 'Female-dominated'], ['M', 'm', 'i-man', 'Male-dominated']].forEach(([k, cls, ic, lab]) => {
      const v = P[k][5].v, v0 = P[k + '0'][5].v, diff = v - v0;
      const d = document.createElement('div'); d.className = 'so ' + cls;
      const s = document.createElement('span'); s.textContent = lab + ', 2030';
      const b = document.createElement('b'); b.textContent = (diff >= 0 ? '+' : '−') + d3.format(',')(Math.round(Math.abs(diff))) + 'k jobs';
      const s2 = document.createElement('span'); s2.textContent = `vs. no AI effect (${fmtJobs(v0)} → ${fmtJobs(v)})`;
      const icons = document.createElement('div'); icons.className = 'icons';
      const n = Math.round(v0 / 250), lost = Math.max(0, Math.round(-diff / 250));
      for (let i = 0; i < n; i++) icons.appendChild(icon(ic, i >= n - lost ? 'lost' : ''));
      const s3 = document.createElement('span'); s3.textContent = 'Each figure: 250,000 jobs. Outlined: jobs lost to the AI effect.';
      d.append(s, b, s2, icons, s3); out.appendChild(d);
    });
  }

  /* ---------- what-if lab B: could we detect it? ---------- */
  let curveCache = null;
  function simulate(units, delta, sims, seed) {
    const R = rng(seed), byG = d3.group(units, (u) => u.g);
    const F = byG.get('F'), M = byG.get('M'), Nn = byG.get('N') || [];
    const wm = (us) => d3.sum(us, (u) => u.w * u.d) / d3.sum(us, (u) => u.w);
    const shift = -wm(F) + wm(M) - delta;
    const draw = (us) => Array.from({ length: us.length }, () => us[Math.floor(R() * us.length)]);
    const res = [];
    for (let i = 0; i < sims; i++) {
      const r = gapEstimate([...draw(F).map((u) => ({ ...u, d: u.d + shift })), ...draw(M), ...draw(Nn)]);
      if (r) res.push({ gap: r.gap, det: r.gap + tCrit(r.df) * r.se < 0 });
    }
    return res;
  }
  function simPower(U) {
    const delta = +$('s-d').value; $('s-d-o').value = delta.toFixed(1);
    const units = specUnits(U, DEF).high, res = simulate(units, delta, 400, 7);
    const pow = d3.mean(res, (r) => (r.det ? 1 : 0));
    $('sim-pow').textContent = Math.round(pow * 100) + '%';
    if (!curveCache) {
      curveCache = d3.range(0, 10.5, 1).map((d) => ({ d, p: d3.mean(simulate(units, d, 200, 11), (r) => (r.det ? 1 : 0)) }));
      const i = curveCache.findIndex((q) => q.p >= 0.8);
      let mde = NaN; if (i > 0) { const a = curveCache[i - 1], b = curveCache[i]; mde = a.d + (0.8 - a.p) / (b.p - a.p) * (b.d - a.d); }
      $('sim-mde').textContent = isFinite(mde) ? mde.toFixed(1) : '10+';
    }
    const c = C();
    {
      const { svg, W, H, m } = frame($('sim-hist'), 170, { t: 10, r: 8, b: 26, l: 8 });
      const x = d3.scaleLinear().domain([-16, 10]).range([m.l, W - m.r]).clamp(true);
      const bins = d3.bin().domain(x.domain()).thresholds(40).value((r) => r.gap)(res);
      const y = d3.scaleLinear().domain([0, d3.max(bins, (b) => b.length)]).range([H - m.b, m.t]);
      svg.append('g').selectAll('rect').data(bins).join('rect').attr('x', (b) => x(b.x0) + 0.5).attr('width', (b) => Math.max(0, x(b.x1) - x(b.x0) - 1)).attr('y', (b) => y(b.length)).attr('height', (b) => y(0) - y(b.length))
        .attr('fill', (b) => (b.length && d3.mean(b, (r) => (r.det ? 1 : 0)) >= 0.5 ? c.cardinal : c.n)).attr('rx', 1.5);
      svg.append('g').attr('class', 'axis').attr('transform', `translate(0,${H - m.b})`).call(d3.axisBottom(x).ticks(6).tickFormat((v) => (v > 0 ? '+' : '') + v));
      svg.append('line').attr('x1', x(0)).attr('x2', x(0)).attr('y1', m.t).attr('y2', H - m.b).attr('stroke', c.ink).attr('stroke-opacity', 0.6);
      svg.append('line').attr('x1', x(-delta)).attr('x2', x(-delta)).attr('y1', m.t).attr('y2', H - m.b).attr('stroke', c.f).attr('stroke-width', 2.5).attr('stroke-dasharray', '4 3');
      svg.append('text').attr('class', 'lbl').attr('x', x(-delta) - 5).attr('y', m.t + 10).attr('text-anchor', 'end').attr('fill', c.f).attr('font-weight', 800).text('true effect');
    }
    {
      const { svg, W, H, m } = frame($('sim-curve'), 190, { t: 14, r: 12, b: 34, l: 46 });
      const x = d3.scaleLinear().domain([0, 10]).range([m.l, W - m.r]), y = d3.scaleLinear().domain([0, 1]).range([H - m.b, m.t]);
      svg.append('g').attr('class', 'grid').attr('transform', `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(4).tickSize(-(W - m.l - m.r)).tickFormat(d3.format('.0%'))).call((g) => g.selectAll('text').attr('class', 'lbl'));
      svg.append('g').attr('class', 'axis').attr('transform', `translate(0,${H - m.b})`).call(d3.axisBottom(x).ticks(10));
      svg.append('text').attr('class', 'lbl').attr('x', (m.l + W - m.r) / 2).attr('y', H - 2).attr('text-anchor', 'middle').text('true AI hit to female-dominated jobs, points a year');
      svg.append('line').attr('x1', m.l).attr('x2', W - m.r).attr('y1', y(0.8)).attr('y2', y(0.8)).attr('stroke', c.muted).attr('stroke-dasharray', '3 3');
      svg.append('text').attr('class', 'lbl').attr('x', m.l + 4).attr('y', y(0.8) - 5).text('80%: reliable detection');
      svg.append('path').datum(curveCache).attr('d', d3.line().x((d) => x(d.d)).y((d) => y(d.p)).curve(d3.curveMonotoneX)).attr('fill', 'none').attr('stroke', c.cardinal).attr('stroke-width', 4);
      svg.append('circle').attr('cx', x(delta)).attr('cy', y(pow)).attr('r', 7).attr('fill', c.cardinal).attr('stroke', '#fff').attr('stroke-width', 2);
      svg.append('rect').attr('x', m.l).attr('y', m.t).attr('width', W - m.l - m.r).attr('height', H - m.t - m.b).attr('fill', 'transparent')
        .on('pointermove', (ev) => { const [mx] = d3.pointer(ev), q = curveCache.find((z) => z.d === Math.round(x.invert(mx))); if (q) showTip(ev, `True effect ${q.d} points a year`, [['Detected in', Math.round(q.p * 100) + '% of simulations']]); })
        .on('pointerleave', hideTip);
    }
  }


  /* ---------- shared: one sample occupation with its numbers ---------- */
  function jobRecords(panel, occs) {
    const grp = new Map(occs.map((o) => [o.occupation, o.group]));
    return panel.filter((r) => r.in_sample === 'TRUE').map((r) => {
      const e = (k) => +r[k], mj = window.JOBMAJOR ? window.JOBMAJOR(r.unit) : { name: '', icon: 'j-brief' };
      return {
        unit: r.unit, title: r.title, short: shortJob(r.title), codes: r.title.split(' + ').length,
        pw: +r.pct_women_2022, beta: +r.beta_gpt4, e2015: e('e2015'), e2019: e('e2019'), e2022: e('e2022'), e2024: e('e2024'), e2025: e('e2025'),
        pre: cagr(e('e2019'), e('e2015'), 4), post: cagr(e('e2025'), e('e2022'), 3),
        group: grp.get(r.title) || '', major: mj.name, icon: mj.icon,
      };
    });
  }
  function svgIcon(id, cls) {
    const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); if (cls) s.setAttribute('class', cls);
    const u = document.createElementNS(NS, 'use'); u.setAttribute('href', '#' + id); s.appendChild(u); return s;
  }
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  function spark(box, j, w, h, big) {
    const pts = [[2015, j.e2015], [2019, j.e2019], [2022, j.e2022], [2024, j.e2024], [2025, j.e2025]];
    const c = C(), col = j.group === 'HEM' ? c.m : j.group === 'HEF' ? c.f : c.ink;
    const m = big ? { t: 18, r: 54, b: 26, l: 46 } : { t: 6, r: 6, b: 6, l: 6 };
    const x = d3.scaleLinear().domain([2015, 2025]).range([m.l, w - m.r]);
    const ext = d3.extent(pts, (p) => p[1]);
    const y = d3.scaleLinear().domain([ext[0] * 0.92, ext[1] * 1.06]).nice().range([h - m.b, m.t]);
    const svg = d3.select(box).append('svg').attr('viewBox', `0 0 ${w} ${h}`).attr('role', 'img').attr('aria-label', `${j.short}: jobs 2015 to 2025`);
    svg.append('rect').attr('x', x(2022.92)).attr('y', m.t).attr('width', x(2025) - x(2022.92)).attr('height', h - m.t - m.b).attr('fill', c.sand);
    if (big) {
      svg.append('g').attr('class', 'grid').attr('transform', `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(4).tickSize(-(w - m.l - m.r)).tickFormat((v) => fmtJobs(v))).call((g) => g.selectAll('text').attr('class', 'lbl'));
      svg.append('g').attr('class', 'axis').attr('transform', `translate(0,${h - m.b})`).call(d3.axisBottom(x).tickValues([2015, 2019, 2022, 2025]).tickFormat(d3.format('d')));
      svg.append('text').attr('class', 'lbl').attr('x', x(2020.5)).attr('y', m.t + 12).attr('text-anchor', 'middle').text('codes change');
    }
    const line = d3.line().x((p) => x(p[0])).y((p) => y(p[1]));
    svg.append('path').datum(pts.slice(0, 2)).attr('d', line).attr('fill', 'none').attr('stroke', col).attr('stroke-width', big ? 4 : 2.5).attr('stroke-linecap', 'round');
    svg.append('path').datum(pts.slice(1, 3)).attr('d', line).attr('fill', 'none').attr('stroke', col).attr('stroke-width', big ? 2 : 1.5).attr('stroke-dasharray', '3 4').attr('opacity', 0.6);
    svg.append('path').datum(pts.slice(2)).attr('d', line).attr('fill', 'none').attr('stroke', col).attr('stroke-width', big ? 4 : 2.5).attr('stroke-linecap', 'round');
    svg.append('g').selectAll('circle').data(pts).join('circle').attr('cx', (p) => x(p[0])).attr('cy', (p) => y(p[1])).attr('r', big ? 5 : 2.6).attr('fill', col);
    if (big) svg.append('g').selectAll('text').data(pts).join('text').attr('class', 'val').attr('x', (p) => x(p[0])).attr('y', (p) => y(p[1]) - 10).attr('text-anchor', (p, i) => (i === 0 ? 'start' : i === pts.length - 1 ? 'end' : 'middle')).text((p) => fmtJobs(p[1]));
  }
  function meter(label, v, max, cls, txt) {
    const d = el('div', 'mini');
    const l = el('span', 'mini-l', label), b = el('b', 'mini-v', txt);
    const bar = el('div', 'mini-bar'), i = el('i', cls); i.style.width = Math.max(2, Math.min(100, 100 * v / max)) + '%'; bar.appendChild(i);
    d.append(l, b, bar); return d;
  }

  /* ---------- data banners: every page banner is drawn from the study's own data ---------- */
  function banners(panel, occs, annual, N) {
    const box = document.querySelector('.ph-art, .hero-art'); if (!box) return () => {};
    const J = jobRecords(panel, occs), kind = { study: 'swarm', jobs: 'swarm', results: 'lines', checks: 'forest', sim: 'paths', quiz: 'swarm', about: 'grid' };
    const k = page.id === 'index' ? 'swarm' : page.id === 'checks' ? 'forest' : page.id === 'breakdown' ? 'paths' : kind[page.art] || 'swarm';
    const RED = '#F0A59C', GRN = '#86CDB9', PALE = 'rgba(255,255,255,.32)';
    const CAP = {
      swarm: 'All 309 occupations by AI exposure. Size: 2022 jobs. Right of the line: high exposure.',
      lines: 'Jobs in high-exposure occupations, 2016–2025. The dashed line is the 2019–20 code change.',
      forest: 'The main estimate and its variations. Every bar is a 95% interval; the line is zero.',
      paths: 'Jobs in each of the 40 high-exposure occupations, 2022 to 2025, relative to 2022.',
      grid: 'All 309 occupations, least to most AI-exposed. Brighter means more exposed.',
    };
    return () => {
      box.replaceChildren();
      const W = 460, H = 300, svg = d3.select(box).append('svg').attr('viewBox', `0 0 ${W} ${H}`).attr('role', 'img').attr('aria-label', CAP[k]);
      const col = (j) => (j.group === 'HEF' ? RED : j.group === 'HEM' ? GRN : PALE);
      const txt = (x, y, t, a, f) => svg.append('text').attr('x', x).attr('y', y).attr('text-anchor', a || 'start').attr('class', 'bn-t').style('fill', f || 'rgba(255,255,255,.75)').text(t);
      if (k === 'swarm') {
        const x = d3.scaleLinear().domain([0, 1]).range([18, W - 18]), r = d3.scaleSqrt().domain([0, d3.max(J, (j) => j.e2022)]).range([2, 13]);
        const nodes = J.map((j) => ({ j, x: x(j.beta), y: H / 2, r: r(j.e2022), tx: x(j.beta) }));
        d3.forceSimulation(nodes).randomSource(rng(5)).force('x', d3.forceX((d) => d.tx).strength(1)).force('y', d3.forceY(H / 2).strength(0.06)).force('c', d3.forceCollide((d) => d.r + 0.8)).stop().tick(160);
        svg.append('line').attr('x1', x(0.511)).attr('x2', x(0.511)).attr('y1', 26).attr('y2', H - 24).attr('stroke', '#fff').attr('stroke-dasharray', '3 4');
        txt(x(0.511) + 8, 36, 'High exposure', 'start', '#fff');
        svg.append('g').selectAll('circle').data(nodes).join('circle').attr('cx', (d) => d.x).attr('cy', (d) => d.y).attr('r', (d) => d.r).attr('fill', (d) => col(d.j))
          .on('pointermove', (ev, d) => showTip(ev, d.j.short, [['Exposure', d.j.beta.toFixed(2)], ['Women', Math.round(d.j.pw) + '%'], ['Jobs 2022', fmtJobs(d.j.e2022)]])).on('pointerleave', hideTip);
        txt(18, H - 8, 'Less exposed'); txt(W - 18, H - 8, 'More exposed', 'end');
      } else if (k === 'lines') {
        const R = annual.map((r) => ({ y: +r.year, F: +r.emp_HEF, M: +r.emp_HEM }));
        const x = d3.scaleLinear().domain([2016, 2025]).range([20, W - 66]), y = d3.scaleLinear().domain([7200, 9900]).range([H - 34, 26]);
        svg.append('rect').attr('x', x(2022.92)).attr('y', 20).attr('width', x(2025) - x(2022.92)).attr('height', H - 54).attr('fill', 'rgba(255,255,255,.08)');
        txt(x(2022.92) + 5, 34, 'ChatGPT');
        svg.append('line').attr('x1', x(2019.5)).attr('x2', x(2019.5)).attr('y1', 20).attr('y2', H - 34).attr('stroke', '#fff').attr('stroke-opacity', 0.5).attr('stroke-dasharray', '3 4');
        [['F', RED], ['M', GRN]].forEach(([g, c]) => { svg.append('path').attr('d', d3.line().x((r) => x(r.y)).y((r) => y(r[g]))(R)).attr('fill', 'none').attr('stroke', c).attr('stroke-width', 3.5); const l = R[R.length - 1]; txt(x(2025) + 8, y(l[g]) + 4, fmtJobs(l[g]), 'start', c); });
        txt(20, H - 12, '2016'); txt(x(2025), H - 12, '2025', 'end');
      } else if (k === 'forest') {
        const x = d3.scaleLinear().domain([-8, 15]).range([16, W - 16]);
        svg.append('line').attr('x1', x(0)).attr('x2', x(0)).attr('y1', 14).attr('y2', H - 26).attr('stroke', '#fff').attr('stroke-opacity', 0.7);
        SPEC.forEach((s, i) => { const y = 26 + i * 15.5, c = i ? PALE : '#fff'; svg.append('line').attr('x1', x(N[s[3]].v)).attr('x2', x(N[s[4]].v)).attr('y1', y).attr('y2', y).attr('stroke', c).attr('stroke-width', 3); svg.append('circle').attr('cx', x(N[s[2]].v)).attr('cy', y).attr('r', i ? 4 : 6).attr('fill', i ? '#fff' : RED); });
        txt(x(0), H - 8, '0', 'middle');
      } else if (k === 'paths') {
        const P = J.filter((j) => j.group), x = d3.scaleLinear().domain([2022, 2025]).range([20, W - 60]), idx = (j, e) => 100 * j[e] / j.e2022;
        const y = d3.scaleLinear().domain([d3.min(P, (j) => Math.min(idx(j, 'e2024'), idx(j, 'e2025'))), d3.max(P, (j) => Math.max(idx(j, 'e2024'), idx(j, 'e2025')))]).range([H - 32, 18]);
        svg.append('line').attr('x1', 20).attr('x2', W - 60).attr('y1', y(100)).attr('y2', y(100)).attr('stroke', '#fff').attr('stroke-opacity', 0.5).attr('stroke-dasharray', '3 4');
        P.forEach((j) => svg.append('path').attr('d', d3.line()([[x(2022), y(100)], [x(2024), y(idx(j, 'e2024'))], [x(2025), y(idx(j, 'e2025'))]])).attr('fill', 'none').attr('stroke', col(j)).attr('stroke-width', 1.8).attr('opacity', 0.85)
          .on('pointermove', (ev) => showTip(ev, j.short, [['2025 vs 2022', fmt(idx(j, 'e2025') - 100, 1) + '%']])).on('pointerleave', hideTip));
        txt(W - 54, y(100) + 4, '= 2022'); txt(20, H - 10, '2022'); txt(W - 60, H - 10, '2025', 'end');
      } else {
        const S = J.slice().sort((a, b) => a.beta - b.beta), n = 24, c = 17;
        S.forEach((j, i) => svg.append('rect').attr('x', 24 + (i % n) * c).attr('y', 30 + Math.floor(i / n) * c).attr('width', c - 3).attr('height', c - 3).attr('fill', '#fff').attr('fill-opacity', 0.08 + 0.85 * j.beta)
          .on('pointermove', (ev) => showTip(ev, j.short, [['Exposure', j.beta.toFixed(2)]])).on('pointerleave', hideTip));
      }
      const cap = el('p', 'bn-cap', CAP[k]); box.appendChild(cap);
      if (k === 'swarm' || k === 'lines' || k === 'paths') { const lg = el('p', 'bn-key'); lg.innerHTML = '<i class="r"></i>Female-dominated, exposed <i class="g"></i>Male-dominated, exposed'; box.appendChild(lg); }
    };
  }

  /* ---------- second panel: estimate-and-interval rows from data/rebuild.csv ---------- */
  function rebuildRows(rb) {
    [['rb-cmp', 'compare'], ['rb-pew', 'pew']].forEach(([id, g]) => {
      const box = $(id); if (!box) return; box.replaceChildren();
      const c = C(), R = rb.filter((r) => r.group === g).map((r) => ({ label: r.label, e: +r.est, lo: r.lo === '' ? null : +r.lo, hi: r.hi === '' ? null : +r.hi }));
      const vals = R.flatMap((r) => [r.e, r.lo ?? r.e, r.hi ?? r.e]), d = g === 'pew' ? 1 : 2;
      R.forEach((r) => {
        const row = el('div', 'rb-row'), st = el('div', 'rb-s');
        row.append(el('span', '', r.label), el('b', '', fmt(r.e, d) + (r.lo == null ? '' : `  [${fmt(r.lo, d)}, ${fmt(r.hi, d)}]`)), st); box.appendChild(row);
        const W = Math.max(240, st.clientWidth), x = d3.scaleLinear().domain([Math.min(0, d3.min(vals)), Math.max(0, d3.max(vals))]).nice().range([10, W - 10]);
        const svg = d3.select(st).append('svg').attr('width', W).attr('height', 34).attr('role', 'img').attr('aria-label', `${r.label}: ${fmt(r.e, d)}`);
        svg.append('line').attr('x1', x(0)).attr('x2', x(0)).attr('y1', 0).attr('y2', 34).attr('stroke', c.ink).attr('stroke-opacity', 0.6);
        if (r.lo != null) svg.append('line').attr('x1', x(r.lo)).attr('x2', x(r.hi)).attr('y1', 17).attr('y2', 17).attr('stroke', c.cardinal).attr('stroke-width', 4).attr('opacity', 0.4);
        svg.append('circle').attr('cx', x(r.e)).attr('cy', 17).attr('r', 7).attr('fill', c.cardinal);
      });
    });
  }

  /* ---------- breakdown charts (also used on the home page) ---------- */
  function breakdown(panel, occs) {
    const J = jobRecords(panel, occs), H40 = J.filter((j) => j.group), F = H40.filter((j) => j.group === 'HEF'), M = H40.filter((j) => j.group === 'HEM');
    const wm = (s) => d3.sum(s, (j) => j.e2022 * (j.post - j.pre)) / d3.sum(s, (j) => j.e2022);
    const full = wm(F) - wm(M);
    const loo = H40.map((j) => ({ j, g: wm(F.filter((q) => q !== j)) - wm(M.filter((q) => q !== j)) })).sort((a, b) => a.g - b.g);
    const sec = F.find((j) => /Executive secretaries/.test(j.title)), d = (j) => j.e2025 - j.e2022, sum = (s, f) => d3.sum(s, f);
    const k = (v) => (v > 0 ? '+' : v < 0 ? '−' : '') + d3.format(',')(Math.abs(Math.round(v))) + 'k';
    const T = {
      net_f: k(sum(F, d)), net_m: k(sum(M, d)), sec: k(d(sec)), f_rest: k(sum(F, d) - d(sec)),
      f_fell: F.filter((j) => d(j) < 0).length, m_fell: M.filter((j) => d(j) < 0).length,
      f_worse: F.filter((j) => j.post < j.pre).length, m_worse: M.filter((j) => j.post < j.pre).length,
      loo_lo: fmt(loo[0].g), loo_hi: fmt(loo[loo.length - 1].g), loo_lo_n: loo[0].j.short.toLowerCase(), loo_hi_n: loo[loo.length - 1].j.short.toLowerCase(), full: fmt(full),
      sec_pre: fmt(sec.pre, 1), sec_post: fmt(sec.post, 1),
    };
    document.querySelectorAll('[data-bk]').forEach((e) => { e.textContent = T[e.dataset.bk] ?? '—'; });
    const tipJ = (ev, j) => showTip(ev, j.short, [['Jobs', `${fmtJobs(j.e2022)} (2022) → ${fmtJobs(j.e2025)} (2025)`], ['Change', k(d(j))], ['Growth', `${fmt(j.pre, 1)}% → ${fmt(j.post, 1)}% a year`], ['Exposure', j.beta.toFixed(2)]]);

    function contrib(id, S, cls) {
      const box = $(id); if (!box) return; box.replaceChildren();
      const mx = d3.max(H40, (j) => Math.abs(d(j)));
      S.slice().sort((a, b) => d(a) - d(b)).forEach((j) => {
        const r = el('div', 'cb-row'), v = d(j), bar = el('div', 'cb-bar'), i = el('i', (v < 0 ? 'neg ' : 'pos ') + cls);
        i.style.width = (50 * Math.abs(v) / mx) + '%'; if (v < 0) i.style.right = '50%'; else i.style.left = '50%';
        bar.appendChild(i); r.append(el('span', 'cb-l', j.short), bar, el('b', 'cb-v', k(v)));
        r.addEventListener('pointermove', (ev) => tipJ(ev, j)); r.addEventListener('pointerleave', hideTip); box.appendChild(r);
      });
    }
    function scatter() {
      const box = $('bk-ba'); if (!box) return; const c = C(), { svg, W, H, m } = frame(box, 380, { t: 14, r: 16, b: 44, l: 50 });
      const ext = d3.extent(H40.flatMap((j) => [j.pre, j.post])), dom = [ext[0] - 1, ext[1] + 1];
      const x = d3.scaleLinear().domain(dom).range([m.l, W - m.r]), y = d3.scaleLinear().domain(dom).range([H - m.b, m.t]), r = d3.scaleSqrt().domain([0, 2300]).range([3, 18]);
      svg.append('path').attr('d', `M${x(dom[0])},${y(dom[0])}L${x(dom[1])},${y(dom[1])}L${x(dom[1])},${y(dom[0])}Z`).attr('fill', c.sand).attr('opacity', 0.7);
      svg.append('g').attr('class', 'grid').attr('transform', `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(6).tickSize(-(W - m.l - m.r)).tickFormat((v) => v + '%'));
      svg.append('g').attr('class', 'axis').attr('transform', `translate(0,${H - m.b})`).call(d3.axisBottom(x).ticks(6).tickFormat((v) => v + '%'));
      svg.append('line').attr('x1', x(dom[0])).attr('y1', y(dom[0])).attr('x2', x(dom[1])).attr('y2', y(dom[1])).attr('stroke', c.ink).attr('stroke-dasharray', '5 4');
      svg.append('text').attr('class', 'lbl').attr('x', m.l + 8).attr('y', m.t + 14).text('Faster after 2022');
      svg.append('text').attr('class', 'lbl').attr('x', W - m.r - 8).attr('y', H - m.b - 10).attr('text-anchor', 'end').text('Slower after 2022');
      svg.append('text').attr('class', 'lbl').attr('x', (m.l + W - m.r) / 2).attr('y', H - 6).attr('text-anchor', 'middle').text('Yearly growth 2015–19 (vertical: 2022–25)');
      svg.append('g').selectAll('circle').data(H40.slice().sort((a, b) => b.e2022 - a.e2022)).join('circle').attr('cx', (j) => x(j.pre)).attr('cy', (j) => y(j.post)).attr('r', (j) => r(j.e2022)).attr('fill', (j) => (j.group === 'HEF' ? c.f : c.m)).attr('fill-opacity', 0.78).attr('stroke', '#fff').on('pointermove', tipJ).on('pointerleave', hideTip);
    }
    function looChart() {
      const box = $('bk-loo'); if (!box) return; const c = C(), { svg, W, H, m } = frame(box, 230, { t: 20, r: 20, b: 46, l: 20 });
      const x = d3.scaleLinear().domain([0, 4.6]).range([m.l, W - m.r]);
      const nodes = loo.map((q) => ({ ...q, x: x(q.g), y: 95, tx: x(q.g) }));
      d3.forceSimulation(nodes).randomSource(rng(3)).force('x', d3.forceX((q) => q.tx).strength(1)).force('y', d3.forceY(95).strength(0.08)).force('c', d3.forceCollide(7.5)).stop().tick(200);
      svg.append('g').attr('class', 'axis').attr('transform', `translate(0,${H - m.b})`).call(d3.axisBottom(x).ticks(6).tickFormat((v) => (v > 0 ? '+' : '') + v));
      svg.append('text').attr('class', 'lbl').attr('x', W / 2).attr('y', H - 6).attr('text-anchor', 'middle').text('Gap with one occupation removed, points a year');
      svg.append('line').attr('x1', x(0)).attr('x2', x(0)).attr('y1', 10).attr('y2', H - m.b).attr('stroke', c.ink);
      svg.append('line').attr('x1', x(full)).attr('x2', x(full)).attr('y1', 10).attr('y2', H - m.b).attr('stroke', c.ink).attr('stroke-dasharray', '4 4');
      svg.append('text').attr('class', 'lbl').attr('x', x(full) + 5).attr('y', 16).text('all 40');
      svg.append('g').selectAll('circle').data(nodes).join('circle').attr('cx', (q) => q.x).attr('cy', (q) => q.y).attr('r', 6.5).attr('fill', (q) => (q.j.group === 'HEF' ? c.f : c.m)).on('pointermove', (ev, q) => showTip(ev, 'Without ' + q.j.short, [['Gap', fmt(q.g)], ['Group', q.j.group]])).on('pointerleave', hideTip);
    }
    function heat() {
      const t = $('bk-heat'); if (!t) return; t.replaceChildren();
      const b = J.map((j) => j.beta).sort(d3.ascending), q = [0.25, 0.5, 0.75].map((p) => d3.quantile(b, p));
      const Q = (j) => (j.beta >= q[2] ? 3 : j.beta >= q[1] ? 2 : j.beta >= q[0] ? 1 : 0), G = (j) => (j.pw > 70 ? 0 : j.pw < 30 ? 2 : 1);
      const names = ['Lowest quarter', 'Second', 'Third', 'Highest quarter'];
      names.forEach((nm, qi) => {
        const tr = document.createElement('tr'), th = document.createElement('th'); th.scope = 'row'; th.textContent = nm; tr.appendChild(th);
        [0, 1, 2].forEach((gi) => {
          const S = J.filter((j) => Q(j) === qi && G(j) === gi), td = document.createElement('td');
          if (S.length) {
            const pre = cagr(sum(S, (j) => j.e2019), sum(S, (j) => j.e2015), 4), post = cagr(sum(S, (j) => j.e2025), sum(S, (j) => j.e2022), 3), v = post - pre;
            td.append(el('b', '', fmt(v, 1)), el('span', '', `${fmt(pre, 1)}% → ${fmt(post, 1)}%`), el('small', '', `${S.length} jobs types`.replace('jobs types', S.length === 1 ? 'occupation' : 'occupations')));
            const a = Math.min(0.85, Math.abs(v) / 4); td.style.background = v >= 0 ? `rgba(38,70,90,${0.08 + a * 0.5})` : `rgba(168,112,32,${0.08 + a * 0.6})`;
          } else td.textContent = '—';
          tr.appendChild(td);
        });
        t.appendChild(tr);
      });
    }
    function comp() {
      const box = $('bk-comp'); if (!box) return; box.replaceChildren();
      [['Female-dominated, exposed', F, 'f'], ['Male-dominated, exposed', M, 'm']].forEach(([nm, S, cls]) => {
        const tot = sum(S, (j) => j.e2022), w = el('div', 'cp'); w.appendChild(el('h3', '', `${nm}: ${fmtJobs(tot)} jobs`));
        d3.rollups(S, (v) => [sum(v, (j) => j.e2022), v.length], (j) => j.major).sort((a, b) => b[1][0] - a[1][0]).forEach(([mj, [e, n]]) => {
          const r = el('div', 'cp-row'), bar = el('div', 'mini-bar'), i = el('i', cls); i.style.width = 100 * e / tot + '%'; bar.appendChild(i);
          r.append(el('span', '', `${mj} (${n})`), el('b', '', Math.round(100 * e / tot) + '%'), bar); w.appendChild(r);
        });
        box.appendChild(w);
      });
    }
    function secChart() {
      const box = $('bk-sec'); if (!box) return; const c = C(), { svg, W, H, m } = frame(box, 320, { t: 16, r: 128, b: 30, l: 50 });
      const yrs = [2015, 2019, 2022, 2024, 2025], rest = F.filter((j) => j !== sec);
      const L = [['Secretaries', (y) => sec['e' + y], c.f, '0'], ['Other 20 women’s', (y) => sum(rest, (j) => j['e' + y]), c.f, '5 4'], ['Men’s exposed', (y) => sum(M, (j) => j['e' + y]), c.m, '0']];
      const x = d3.scaleLinear().domain([2015, 2025]).range([m.l, W - m.r]), all = L.flatMap(([, f]) => yrs.map((y) => 100 * f(y) / f(2022)));
      const y = d3.scaleLinear().domain(d3.extent(all)).nice().range([H - m.b, m.t]); chatgptBand(svg, x, m.t, H - m.b, W - m.r, c);
      svg.append('g').attr('class', 'grid').attr('transform', `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(5).tickSize(-(W - m.l - m.r)));
      svg.append('g').attr('class', 'axis').attr('transform', `translate(0,${H - m.b})`).call(d3.axisBottom(x).tickValues(yrs.filter((v) => v !== 2024)).tickFormat(d3.format('d')));
      L.forEach(([nm, f, col, ds]) => { const v = (yr) => 100 * f(yr) / f(2022); svg.append('path').attr('d', d3.line()(yrs.map((yr) => [x(yr), y(v(yr))]))).attr('fill', 'none').attr('stroke', col).attr('stroke-width', 3).attr('stroke-dasharray', ds); svg.append('text').attr('class', 'lbl').attr('x', x(2025) + 7).attr('y', y(v(2025)) + 4).style('fill', col).text(`${nm} ${v(2025).toFixed(0)}`); });
    }
    return () => { contrib('bk-cf', F, 'f'); contrib('bk-cm', M, 'm'); scatter(); looChart(); heat(); comp(); secChart(); };
  }

  /* ---------- jobs gallery ---------- */
  function gallery(panel, occs, acts) {
    const J = jobRecords(panel, occs).filter((j) => j.group);
    const actsBy = d3.group(acts, (a) => a.title);
    const grid = $('jgrid'), dlg = $('jdlg');
    function render() {
      const f = document.querySelector('input[name=gal-f]:checked').value, sort = $('gal-sort').value, q = ($('gal-q').value || '').toLowerCase();
      const list = J.filter((j) => (f === 'all' || j.group === f) && (!q || j.title.toLowerCase().includes(q)))
        .sort((a, b) => (sort === 'size' ? b.e2022 - a.e2022 : sort === 'beta' ? b.beta - a.beta : sort === 'women' ? b.pw - a.pw : sort === 'post' ? b.post - a.post : a.post - b.post));
      $('gal-n').textContent = `${list.length} of ${J.length} jobs`;
      grid.replaceChildren();
      list.forEach((j) => {
        const card = el('button', 'jcard ' + (j.group === 'HEF' ? 'is-f' : 'is-m')); card.type = 'button';
        const top = el('div', 'jc-top');
        const ic = el('span', 'jc-ic'); ic.appendChild(svgIcon(j.icon));
        const badge = el('span', 'jc-badge', j.group === 'HEF' ? 'Female-dominated' : 'Male-dominated');
        top.append(ic, badge);
        const name = el('b', 'jc-name', j.short);
        const maj = el('span', 'jc-maj', j.major);
        const sp = el('div', 'jc-spark');
        const stats = el('div', 'jc-stats');
        stats.append(meter('Women', j.pw, 100, j.pw > 50 ? 'f' : 'm', Math.round(j.pw) + '%'), meter('AI exposure', j.beta, 1, 'ai', j.beta.toFixed(2)));
        const foot = el('div', 'jc-foot');
        foot.append(el('span', '', fmtJobs(j.e2022) + ' jobs (2022)'), el('span', 'jc-g ' + (j.post >= 0 ? 'up' : 'down'), (j.post >= 0 ? '▲ ' : '▼ ') + fmt(j.post, 1) + '%/yr since 2022'));
        card.append(top, name, maj, sp, stats, foot);
        card.addEventListener('click', () => open(j));
        grid.appendChild(card);
        spark(sp, j, 220, 54, false);
      });
    }
    function open(j) {
      const body = $('jdlg-body'); body.replaceChildren();
      const head = el('div', 'jd-head ' + (j.group === 'HEF' ? 'is-f' : 'is-m'));
      const ic = el('span', 'jc-ic big'); ic.appendChild(svgIcon(j.icon));
      const t = el('div'); t.append(el('span', 'jc-badge', j.group === 'HEF' ? 'High exposure · female-dominated' : 'High exposure · male-dominated'), el('h2', '', j.short), el('p', 'jd-maj', j.major + (j.codes > 1 ? ` · combines ${j.codes} Census occupations` : '')));
      head.append(ic, t);
      const cols = el('div', 'jd-cols');
      const left = el('div', 'jd-left');
      left.append(el('h3', '', 'Jobs, 2015–2025'));
      const ch = el('div', 'jd-chart'); left.appendChild(ch);
      left.appendChild(el('p', 'note', 'Shaded: after ChatGPT. Dashed: the 2019–22 stretch that includes the pandemic and the Census code change.'));
      const right = el('div', 'jd-right');
      const people = el('div', 'jd-people');
      const nW = Math.round(j.pw / 10);
      for (let i = 0; i < 10; i++) people.appendChild(icon(i < nW ? 'i-woman' : 'i-man', i < nW ? 'w' : 'mn'));
      right.append(el('h3', '', 'Who does this job'), people, el('p', 'note', `${j.pw.toFixed(1)}% women in 2022. Each figure is 10% of workers.`));
      const g = el('div', 'jd-nums');
      [['Jobs in 2022', fmtJobs(j.e2022)], ['AI exposure (GPT-4 β)', j.beta.toFixed(2)], ['Growth 2015–19', fmt(j.pre, 1) + '%/yr'], ['Growth 2022–25', fmt(j.post, 1) + '%/yr']].forEach(([a, b]) => { const d = el('div'); d.append(el('span', '', a), el('b', '', b)); g.appendChild(d); });
      right.appendChild(g);
      cols.append(left, right);
      const actBox = el('div', 'jd-acts');
      actBox.appendChild(el('h3', '', 'What the work involves (O*NET)'));
      const al = actsBy.get(j.title);
      if (al) al.forEach((a) => {
        const r = el('div', 'jd-act');
        const tag = el('span', 'tag ' + a.exposure, a.exposure === 'ai' ? 'AI-exposed (Pew list)' : a.exposure === 'hands' ? 'Hands-on' : 'Partly exposed');
        r.append(el('span', 'jd-an', a.activity), tag, el('i', 'jd-imp')); r.lastChild.style.width = (100 * (+a.importance) / 5) + '%';
        actBox.appendChild(r);
      });
      else actBox.appendChild(el('p', 'note', 'O*NET has no activity list for this job.'));
      body.append(head, cols, actBox);
      if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
      spark(ch, j, Math.max(300, ch.clientWidth || 460), 230, true);
    }
    $('jdlg-close').addEventListener('click', () => dlg.close());
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
    document.querySelectorAll('input[name=gal-f]').forEach((i) => i.addEventListener('change', render));
    $('gal-sort').addEventListener('change', render);
    $('gal-q').addEventListener('input', render);
    render();
    return null;
  }

  /* ---------- guess-the-job quiz ---------- */
  function quiz(panel, occs) {
    const pool = jobRecords(panel, occs).filter((j) => j.e2022 >= 200 && j.short.length < 48);
    const TYPES = [
      { key: 'beta', q: 'Which job is more exposed to AI?', unit: (v) => v.toFixed(2), min: 0.2, lab: 'AI exposure score', max: 1 },
      { key: 'pw', q: 'Which job has a higher share of women?', unit: (v) => v.toFixed(0) + '%', min: 25, lab: 'women, 2022', max: 100 },
      { key: 'post', q: 'Which job grew faster after ChatGPT (2022–25)?', unit: (v) => fmt(v, 1) + '%/yr', min: 3, lab: 'yearly growth 2022–25', max: null },
    ];
    const box = $('quiz');
    let R, round, score, streak, best, answered, cur, history;
    function start() { R = rng(Math.floor(Math.random() * 1e9)); round = 0; score = 0; streak = 0; best = 0; history = []; next(); }
    function pick() {
      const T = TYPES[round % 3];
      for (let k = 0; k < 400; k++) {
        const a = pool[Math.floor(R() * pool.length)], b = pool[Math.floor(R() * pool.length)];
        if (a === b || Math.abs(a[T.key] - b[T.key]) < T.min) continue;
        if (history.some((h) => h.includes(a.title) || h.includes(b.title))) continue;
        history.push([a.title, b.title]); return { T, a, b };
      }
      return { T, a: pool[0], b: pool[1] };
    }
    function next() {
      if (round >= 10) return end();
      cur = pick(); answered = false; round++;
      box.replaceChildren();
      const hud = el('div', 'qz-hud');
      const dots = el('div', 'qz-dots'); for (let i = 1; i <= 10; i++) dots.appendChild(el('i', i < round ? (okList[i - 1] ? 'ok' : 'no') : i === round ? 'now' : ''));
      hud.append(el('span', 'qz-round', `Round ${round} of 10`), dots, el('span', 'qz-score', `Score ${score} · streak ${streak}`));
      const q = el('h2', 'qz-q', cur.T.q);
      const cards = el('div', 'qz-cards');
      [cur.a, cur.b].forEach((j, i) => {
        const c = el('button', 'qz-card'); c.type = 'button';
        const ic = el('span', 'jc-ic big'); ic.appendChild(svgIcon(j.icon));
        c.append(ic, el('b', 'qz-name', j.short), el('span', 'qz-maj', `${j.major} · ${fmtJobs(j.e2022)} jobs`));
        const rv = el('div', 'qz-reveal'); c.appendChild(rv);
        c.addEventListener('click', () => answer(i));
        cards.appendChild(c);
        if (i === 0) cards.appendChild(el('div', 'qz-vs', 'VS'));
      });
      const fb = el('div', 'qz-fb'); fb.id = 'qz-fb';
      box.append(hud, q, cards, fb);
    }
    const okList = [];
    function answer(i) {
      if (answered) return; answered = true;
      const { T, a, b } = cur, win = a[T.key] > b[T.key] ? 0 : 1, ok = i === win;
      okList[round - 1] = ok;
      if (ok) { score++; streak++; best = Math.max(best, streak); } else streak = 0;
      const cards = box.querySelectorAll('.qz-card');
      const vals = [a[T.key], b[T.key]], mx = T.max || Math.max(...vals.map(Math.abs)) * 1.1;
      cards.forEach((c, k) => {
        c.disabled = true; c.classList.add(k === win ? 'win' : 'lose'); if (k === i) c.classList.add('picked');
        const rv = c.querySelector('.qz-reveal');
        const bar = el('div', 'qz-bar'), fill = el('i', T.key === 'post' && vals[k] < 0 ? 'neg' : ''); bar.appendChild(fill);
        rv.append(el('b', 'qz-val', T.unit(vals[k])), el('span', 'qz-lab', T.lab), bar);
        requestAnimationFrame(() => { fill.style.width = Math.max(3, 100 * Math.abs(vals[k]) / mx) + '%'; });
      });
      const fb = $('qz-fb'); fb.replaceChildren();
      fb.className = 'qz-fb ' + (ok ? 'ok' : 'no');
      const msg = ok ? (streak >= 3 ? `Correct! ${streak} in a row.` : 'Correct!') : 'Not this time.';
      const fact = T.key === 'beta' ? `${(win ? b : a).short} scores ${(win ? b : a).beta.toFixed(2)} on the GPT-4 exposure scale, where 0 means AI can't speed up any of its tasks and 1 means all of them${(win ? b : a).beta >= 0.511 ? '. That is high enough for the study’s high-exposure group' : ''}.`
        : T.key === 'pw' ? `${(win ? b : a).short}: ${Math.round((win ? b : a).pw)}% women. ${(win ? a : b).short}: ${Math.round((win ? a : b).pw)}%.`
        : `${(win ? b : a).short} grew ${fmt((win ? b : a).post, 1)}% a year from 2022 to 2025.`;
      const nb = el('button', 'btn', round >= 10 ? 'See your score' : 'Next round →'); nb.type = 'button'; nb.addEventListener('click', next);
      fb.append(el('b', '', msg), el('span', '', fact), nb);
      box.querySelector('.qz-score').textContent = `Score ${score} · streak ${streak}`;
      nb.focus({ preventScroll: true });
    }
    function end() {
      box.replaceChildren();
      const card = el('div', 'qz-end');
      const rank = score >= 9 ? 'Labor-market oracle' : score >= 7 ? 'Data detective' : score >= 5 ? 'Sharp guesser' : 'Fresh eyes';
      const most = pool.reduce((m, j) => (j.beta > m.beta ? j : m)), least = pool.reduce((m, j) => (j.beta < m.beta ? j : m));
      const again = el('button', 'btn', 'Play again'); again.type = 'button'; again.addEventListener('click', () => { okList.length = 0; start(); });
      const ex = el('a', 'btn ghost', 'Explore all 40 exposed jobs'); ex.href = 'jobs.html';
      card.append(el('span', 'qz-badge', rank), el('h2', '', `You scored ${score} out of 10`), el('p', '', `Best streak: ${best}. Of the jobs in this quiz, the most exposed to AI is ${most.short.toLowerCase()} (${most.beta.toFixed(2)}) and the least is ${least.short.toLowerCase()} (${least.beta.toFixed(2)}).`));
      const by = [0, 1, 2].map((t) => { const x = okList.filter((_, i) => i % 3 === t); return `${x.filter(Boolean).length} of ${x.length}`; });
      const rec = el('div', 'db-grid'); rec.style.textAlign = 'left';
      [['AI exposure', by[0], 'Exposed jobs are often desk jobs built on reading, writing and records. A high score means tasks AI could speed up, not lost jobs.'], ['Share of women', by[1], 'Some of the most exposed office jobs are over 80% women, which is why exposure raises a gender question.'], ['Growth since 2022', by[2], 'Usually the hardest. Exposure and growth are separate facts, and one does not read off the other.']].forEach(([t, n, p]) => { const d = el('div'); d.append(el('b', '', `${t}: ${n}`), el('p', '', p)); rec.appendChild(d); });
      card.appendChild(rec);
      const row = el('div', 'hero-cta'); row.append(again, ex); card.appendChild(row);
      box.appendChild(card);
    }
    start();
    return null;
  }

  /* ---------- question page: clickable quadrant ---------- */
  function quadrant(panel, occs) {
    const J = jobRecords(panel, occs);
    const cut = d3.quantile(J.map((j) => j.beta).sort(d3.ascending), 0.75);
    const cells = {
      HEF: { t: 'High exposure, female-dominated', f: (j) => j.beta >= cut && j.pw > 70 },
      HEM: { t: 'High exposure, male-dominated', f: (j) => j.beta >= cut && j.pw < 30 },
      LF: { t: 'Lower exposure, female-dominated', f: (j) => j.beta < cut && j.pw > 70 },
      LM: { t: 'Lower exposure, male-dominated', f: (j) => j.beta < cut && j.pw < 30 },
    };
    const out = $('quad-list');
    function show(k) {
      document.querySelectorAll('.quad-cell').forEach((c) => { const on = c.dataset.cell === k; c.classList.toggle('on', on); c.setAttribute('aria-pressed', on); });
      const list = J.filter(cells[k].f).sort((a, b) => b.e2022 - a.e2022);
      out.replaceChildren();
      out.append(el('h3', '', `${cells[k].t}: ${list.length} occupations, ${fmtJobs(d3.sum(list, (j) => j.e2022))} jobs in 2022`));
      const ul = el('div', 'ql-items');
      list.slice(0, 8).forEach((j) => {
        const it = el('div', 'ql-item'); const ic = el('span', 'jc-ic'); ic.appendChild(svgIcon(j.icon));
        const tx = el('div'); tx.append(el('b', '', j.short), el('span', '', `${fmtJobs(j.e2022)} jobs · ${Math.round(j.pw)}% women · exposure ${j.beta.toFixed(2)}`));
        it.append(ic, tx); ul.appendChild(it);
      });
      out.appendChild(ul);
      if (list.length > 8) out.appendChild(el('p', 'note', `Showing the 8 largest. ${k === 'HEF' || k === 'HEM' ? 'See them all in the jobs gallery.' : ''}`));
    }
    document.querySelectorAll('.quad-cell').forEach((c) => {
      c.addEventListener('click', () => show(c.dataset.cell));
    });
    show('HEF');
    return null;
  }

  /* ---------- model page: follow one job through the six steps ---------- */
  function follow(panel, occs, U) {
    const J = jobRecords(panel, occs).filter((j) => j.group).sort((a, b) => b.e2022 - a.e2022);
    const sel = $('fl-job');
    J.forEach((j) => sel.appendChild(new Option(`${j.short} (${j.group})`, j.title)));
    const base = gapEstimate(specUnits(U, DEF).high);
    const tabs = [...document.querySelectorAll('.fl-tab')];
    let step = 0;
    function draw() {
      const j = J.find((x) => x.title === sel.value), c = C(), out = $('fl-out');
      tabs.forEach((t, i) => { t.classList.toggle('on', i === step); t.setAttribute('aria-selected', i === step); });
      out.replaceChildren();
      const cap = el('p', 'fl-cap'), viz = el('div', 'fl-viz');
      out.append(viz, cap);
      const W = Math.max(280, out.clientWidth || 600);
      if (step === 0) {
        cap.textContent = `BLS counts ${fmtJobs(j.e2022)} ${j.short.toLowerCase()} jobs in 2022. We use five years of the table: 2015 and 2019 before ChatGPT, 2022, 2024 and 2025 after.`;
        spark(viz, j, Math.min(W, 640), 220, true);
      } else if (step === 1) {
        const parts = j.title.split(' + ');
        cap.textContent = parts.length > 1 ? `The 2018 code change split or merged these occupations, so we combine ${parts.length} Census occupations into one unit that means the same thing in 2015 and 2025.` : 'This occupation kept the same meaning across the 2018 code change, so it stays a unit on its own.';
        const wrap = el('div', 'fl-parts'); parts.forEach((p) => { const d = el('span', 'fl-part', p); wrap.appendChild(d); }); viz.appendChild(wrap);
      } else if (step === 2) {
        cap.textContent = `GPT-4 rated this job's tasks at ${j.beta.toFixed(2)}. The cutoff for high exposure is 0.511, the top quarter of all ${U.length} occupations, so it ${j.beta >= 0.511 ? 'counts as highly exposed' : 'does not'}.`;
        const g = el('div', 'fl-gauge'); const tr = el('div', 'fl-track'); const cutm = el('i', 'fl-cut'); cutm.style.left = '51.1%'; const dot = el('b', 'fl-dot', j.beta.toFixed(2)); dot.style.left = (j.beta * 100) + '%';
        tr.append(cutm, dot); g.append(tr, el('div', 'fl-scale', '0 · not exposed'), el('div', 'fl-scale r', '1 · fully exposed')); viz.appendChild(g);
      } else if (step === 3) {
        cap.textContent = `${j.pw.toFixed(1)}% of workers were women in 2022, so this is a ${j.pw > 70 ? 'female' : 'male'}-dominated job (more than 70% or fewer than 30% women).`;
        const pp = el('div', 'jd-people big'); const nW = Math.round(j.pw / 5);
        for (let i = 0; i < 20; i++) pp.appendChild(icon(i < nW ? 'i-woman' : 'i-man', i < nW ? 'w' : 'mn'));
        viz.appendChild(pp);
      } else if (step === 4) {
        cap.textContent = `Average yearly growth was ${fmt(j.pre, 1)}% before ChatGPT and ${fmt(j.post, 1)}% after, a change of ${fmt(j.post - j.pre, 1)} points a year.`;
        const row = el('div', 'fl-growth');
        [['2015–19', j.pre], ['2022–25', j.post]].forEach(([t, v]) => { const d = el('div', 'fl-g ' + (v >= 0 ? 'up' : 'down')); d.append(el('span', '', t), el('b', '', (v >= 0 ? '▲ ' : '▼ ') + fmt(v, 1) + '%')); row.appendChild(d); });
        const arrow = el('div', 'fl-delta', `${fmt(j.post - j.pre, 1)} pts`); row.insertBefore(arrow, row.lastChild); viz.appendChild(row);
      } else {
        const g = j.group === 'HEF' ? 'F' : 'M', avg = base.est[g].mean, d = j.post - j.pre;
        cap.textContent = `Its change (${fmt(d, 1)}) joins the ${g === 'F' ? 'female' : 'male'}-dominated average, weighted by jobs: ${fmt(avg, 2)}. Female-dominated ${fmt(base.est.F.mean, 2)} minus male-dominated ${fmt(base.est.M.mean, 2)} gives the gap, ${fmt(base.gap, 2)} points a year.`;
        const row = el('div', 'f-row');
        [['c-f', 'Female-dominated change', fmt(base.est.F.mean)], ['op', '−'], ['c-m', 'Male-dominated change', fmt(base.est.M.mean)], ['op', '='], ['f-gap', 'Gap', fmt(base.gap)]].forEach(([k, a, b]) => {
          if (k === 'op') { row.appendChild(el('div', 'f-op', a)); return; }
          const d = el('div', 'f-box ' + k + ((g === 'F' && k === 'c-f') || (g === 'M' && k === 'c-m') ? ' hl' : '')); d.append(el('span', '', a), el('b', '', b)); row.appendChild(d);
        });
        viz.appendChild(row);
      }
    }
    tabs.forEach((t, i) => t.addEventListener('click', () => { step = i; draw(); }));
    $('fl-prev').addEventListener('click', () => { step = Math.max(0, step - 1); draw(); });
    $('fl-next').addEventListener('click', () => { step = Math.min(5, step + 1); draw(); });
    sel.addEventListener('change', draw);
    draw();
    return draw;
  }

  /* ---------- Step into her shoes ---------- */
  function shortJob(t) {
    if (/Executive secretaries/.test(t) && t.includes('+')) return 'Secretary or administrative assistant';
    return t.replace(/, except .*/, '').replace(/, all other/, '').replace(/ \+ .*/, '');
  }
  // Retraining paths: growing, low-exposure, mostly female occupations in our panel (real 2022-25 growth).
  const DESTS = [
    { match: /^Home health aides/, label: 'Nursing assistant or home health aide', train: 0, mult: 1.6, how: 'A short certificate, then start applying.' },
    { match: /^Pharmacy technicians/, label: 'Pharmacy or medical technician', train: 1, mult: 1.6, how: 'One year of training first.' },
    { match: /^Personal care aides/, label: 'Personal care aide', train: 0, mult: 1.9, how: 'Hiring is fast; little training needed.' },
  ];
  const PRESETS = { gentle: { speed: 2, rep: 10, sup: '0.6' }, middle: { speed: 3, rep: 40, sup: '0.35' }, rapid: { speed: 5, rep: 80, sup: '0.15' } };
  const SPEED = ['', 'Slow', 'Steady', 'Medium', 'Fast', 'Very fast'];
  const AI_SHARE = { ai: 0.75, mixed: 0.35, hands: 0.05 };

  function herShoes(occs, panel, acts) {
    const byTitle = new Map(panel.map((r) => [r.title, r]));
    const actsBy = d3.group(acts, (a) => a.title);
    const growth = (title) => { const p = byTitle.get(title); return p ? cagr(+p.e2025, +p.e2022, 3) : 0; };
    const jobs = occs.map((o) => ({ group: o.group, title: o.occupation, short: shortJob(o.occupation), pw: +o.pct_women_2022, emp: +o.emp2022_k, beta: +o.beta_gpt4, post: growth(o.occupation) }));
    const hers = jobs.filter((j) => j.group === 'HEF').sort((a, b) => b.emp - a.emp);
    const his = jobs.filter((j) => j.group === 'HEM').sort((a, b) => b.emp - a.emp);
    const dests = DESTS.map((d) => { const p = panel.find((r) => d.match.test(r.title)); return p && { ...d, title: p.title, beta: +p.beta_gpt4, growth: growth(p.title), emp: +p.e2022 }; }).filter(Boolean);
    const fill = (sel, list, def) => list.forEach((j) => { const o = new Option(`${j.short} (${fmtJobs(j.emp)} jobs)`, j.title); if (j.title === def) o.selected = true; sel.appendChild(o); });
    fill($('hs-job'), hers, hers[0].title);
    fill($('hs-his'), his, (his.find((j) => /Software developers/.test(j.title)) || his[0]).title);

    const settings = () => ({
      name: ($('hs-name').value || '').trim().slice(0, 20) || 'Maya',
      job: hers.find((j) => j.title === $('hs-job').value), hisJob: his.find((j) => j.title === $('hs-his').value),
      speed: +$('hs-speed').value, rep: +$('hs-rep').value / 100, sup: +document.querySelector('input[name=hs-sup]:checked').value,
    });
    const adoption = (t, s) => (t <= 2025 ? 0.02 : 1 / (1 + Math.exp(-(0.45 + 0.15 * s) * (t - (2033.25 - 1.25 * s)))));
    const baseHaz = (t, st, job) => Math.min(0.9, st.rep * job.beta * Math.max(0, adoption(t, st.speed) - adoption(t - 1, st.speed)) * 1.25 + (job.post < 0 ? -job.post / 100 : 0));

    /* ----- game engine ----- */
    function newGame(st, job, seed) {
      const R = rng(seed + job.title.length * 7919);
      const nW = Math.round(job.pw);
      const order = d3.shuffler(R)(d3.range(100).map((i) => (i < nW ? 'w' : 'm')));
      const herIdx = 44; order[herIdx] = 'w';
      const people = order.map((sex, i) => ({ sex, adopt: R(), course: false, state: 'work', you: i === herIdx }));
      const G = { st, job, R, year: 2025, people, herIdx, choices: { course: null, mid: null, after: null }, dest: null, trainYear: null, t1: null, pre: [], lostTotal: 0, herOutYear: null, herAIyear: null, herNewYear: null, yearsInJob: 0, history: [] };
      G.history.push(snapshot(G, []));
      return G;
    }
    const her = (G) => G.people[G.herIdx];
    const employed = (p) => p.state === 'work' || p.state === 'ai';
    function herMult(G) { return G.choices.mid === 'aiteam' ? (G.choices.course ? 0.6 : 0.85) : 1; }
    function herRisk(G, t) { const p = her(G); if (!employed(p)) return 0; return Math.min(0.95, baseHaz(t, G.st, G.job) * (p.course ? 0.65 : 1) * herMult(G)); }
    function herReemp(G, t) {
      const A = adoption(t, G.st.speed), sup = G.st.sup, early = G.choices.mid === 'retrain' ? 1.8 : 1;
      if (G.dest) return G.trainYear === t ? 0 : Math.min(0.95, sup * G.dest.mult * early);
      return Math.min(0.95, (sup * (1 - 0.5 * A) + 0.05) * early);
    }
    function pending(G) {
      if (G.year >= 2035) return null;
      const t = G.year + 1, A = adoption(t, G.st.speed), p = her(G);
      if (G.choices.course === null && employed(p) && A > 0.12) return 'course';
      if (G.choices.course !== null && G.choices.mid === null && employed(p) && G.t1 && t >= G.t1 + 2 && (G.lostTotal >= 4 || t >= 2031)) return 'mid';
      if (p.state === 'out' && G.choices.after === null) return 'after';
      return null;
    }
    function decide(G, key, val) {
      G.choices[key] = val;
      if (key === 'course' && val) her(G).course = true;
      if (key === 'after' && val !== 'search') { G.dest = dests[val]; if (G.dest.train) G.trainYear = G.year + 1; }
    }
    function snapshot(G, events) { return { year: G.year, A: adoption(G.year, G.st.speed), states: G.people.map((p) => p.state), risk: herRisk(G, G.year + 1), events, herState: her(G).state }; }
    function advance(G) {
      const t = ++G.year, A = adoption(t, G.st.speed), h0 = baseHaz(t, G.st, G.job), ev = [], nm = G.st.name;
      const me = her(G), before = me.state;
      if (!G.t1 && A > 0.12) {
        G.t1 = t;
        G.people.forEach((p) => { if (!p.you && G.R() < 0.35) p.course = true; });
        ev.push(['', `AI tools arrive at ${nm}'s workplace. In this scenario AI now touches roughly ${Math.round(G.job.beta * A * 100)}% of the work in her job.`]);
      }
      ev.push(...G.pre); G.pre = [];
      let lost = 0, found = 0;
      G.people.forEach((p) => {
        if (p.state === 'out') {
          const ch = p.you ? herReemp(G, t) : G.st.sup;
          if (G.R() < ch) { p.state = 'new'; found++; }
          return;
        }
        if (p.state === 'new') return;
        const h = h0 * (p.course ? 0.65 : 1) * (p.you ? herMult(G) : 1);
        if (G.R() < h) { p.state = 'out'; lost++; return; }
        if (p.adopt < A || (p.course && A > 0.12)) p.state = 'ai';
      });
      G.lostTotal += lost;
      if (employed(me)) G.yearsInJob++;
      if (me.state !== before) {
        if (me.state === 'ai') { G.herAIyear = t; ev.push(['you', `${nm} now works with AI every day. It drafts and sorts work she used to do by hand.`]); }
        if (me.state === 'out') { G.herOutYear = t; ev.push(['you', `${nm}'s position is cut. Her office now needs fewer people for the same work.`]); }
        if (me.state === 'new') { G.herNewYear = t; ev.push(['you', G.dest ? `${nm} starts work as a ${G.dest.label.toLowerCase()}.` : `${nm} lands a similar office job at another employer.`]); }
      } else if (me.state === 'out' && G.trainYear === t) ev.push(['you', `${nm} spends the year in training to become a ${G.dest.label.toLowerCase()}.`]);
      if (lost) ev.push(['', `${lost} ${lost === 1 ? 'coworker loses a job' : 'coworkers lose their jobs'} this year.`]);
      if (found) ev.push(['', `${found} ${found === 1 ? 'person who was let go finds' : 'people who were let go find'} new work.`]);
      if (!ev.length) ev.push(['', `A quiet year. About ${Math.round(A * 100)}% of workplaces like hers now use AI.`]);
      G.history.push(snapshot(G, ev));
    }
    function playOut(G, policy) {
      while (G.year < 2035) { const k = pending(G); if (k) decide(G, k, policy[k]); else advance(G); }
      return her(G).state;
    }
    function lives(st, job, policy, n) {
      const c = { in: 0, new: 0, out: 0 };
      for (let i = 0; i < n; i++) { const s = playOut(newGame(st, job, 1000 + i * 31), policy); c[s === 'new' ? 'new' : s === 'out' ? 'out' : 'in']++; }
      return { in: c.in / n, new: c.new / n, out: c.out / n };
    }

    /* ----- interactive UI ----- */
    let seed = 20261130, G = null, timer = null;
    const label = { work: 'Working', ai: 'Working with AI', out: 'Lost her job', new: 'New job' };

    function persona() {
      const st = settings();
      $('hs-persona').textContent = `${st.name}, ${st.job.short.toLowerCase()}`;
      $('hs-persona-sub').textContent = `One of ${fmtJobs(st.job.emp)} people in this job. ${Math.round(st.job.pw)}% of them are women.`;
      $('hs-pw').textContent = st.job.pw.toFixed(1) + '%';
      $('hs-emp').textContent = fmtJobs(st.job.emp);
      $('hs-beta').textContent = st.job.beta.toFixed(2);
      $('hs-post').textContent = fmt(st.job.post, 1) + '%/yr';
      $('hs-speed-o').value = SPEED[st.speed];
      $('hs-rep-o').value = Math.round(st.rep * 100) + '%';
    }
    function hud(snap) {
      const st = G.st, p = her(G);
      $('hs-year').firstChild.nodeValue = String(G.year);
      $('hs-year').querySelector('small').textContent = G.year === 2025 ? 'before AI spreads' : G.year === 2035 ? 'ten years on' : `year ${G.year - 2025} of 10`;
      $('hs-adopt-bar').style.width = Math.round(snap.A * 100) + '%'; $('hs-adopt').textContent = Math.round(snap.A * 100) + '%';
      const r = G.year < 2035 ? herRisk(G, G.year + 1) : 0;
      $('hs-risk-bar').style.width = Math.min(100, Math.round(r * 100 * 2.5)) + '%'; $('hs-risk').textContent = employed(p) ? Math.round(r * 100) + '%' : '—';
      const tr = st.job.post < 0 ? -st.job.post / 100 : 0, all = baseHaz(Math.min(2035, G.year + 1), st, st.job), mul = all ? r / all : 0;
      $('hs-why').textContent = employed(p) && G.year < 2035 ? `Where the risk comes from: ${(100 * tr * mul).toFixed(1)} points from this job's real 2022–25 decline, ${(100 * Math.max(0, all - tr) * mul).toFixed(1)} points from simulated AI.` : '';
      const stEl = $('hs-status');
      const training = p.state === 'out' && G.trainYear && G.year < G.trainYear + 1 && G.year >= G.trainYear;
      stEl.className = 'status ' + (training ? 'training' : p.state === 'work' ? '' : p.state);
      stEl.textContent = training ? 'In training' : p.state === 'new' && G.dest ? 'New job: ' + G.dest.label.split(' or ')[0] : label[p.state];
    }
    function crowd(snap) {
      const el = $('hs-crowd');
      if (el.childElementCount !== 100) {
        el.replaceChildren();
        G.people.forEach((p) => { const s = icon(p.sex === 'w' ? 'i-woman' : 'i-man'); if (p.you) s.appendChild(document.createElementNS(NS, 'title')); el.appendChild(s); });
      }
      [...el.children].forEach((s, i) => {
        const state = snap.states[i];
        s.setAttribute('class', (state === 'work' ? 'w' : state === 'ai' ? 'ai' : state === 'out' ? 'out' : 'new') + (G.people[i].you ? ' you-ring' : ''));
        if (G.people[i].you) s.querySelector('title').textContent = G.st.name + ' (you)';
      });
      const cnt = d3.rollup(snap.states, (v) => v.length, (d) => d);
      $('hs-t-work').textContent = cnt.get('work') || 0; $('hs-t-ai').textContent = cnt.get('ai') || 0;
      $('hs-t-out').textContent = cnt.get('out') || 0; $('hs-t-new').textContent = cnt.get('new') || 0;
    }
    function workday(snap) {
      const st = G.st, p = her(G), box = $('hs-wd'); box.replaceChildren();
      let title = st.job.title, jobName = st.job.short;
      if (p.state === 'out') {
        $('hs-wd-title').textContent = `${st.name}'s day`;
        const d = document.createElement('div'); d.className = 'wd-off';
        d.textContent = G.trainYear === G.year ? `In training to become a ${G.dest.label.toLowerCase()}.` : G.dest ? `Applying for jobs as a ${G.dest.label.toLowerCase()}.` : 'Out of work and looking for a new job.';
        box.appendChild(d); $('hs-wd-sub').textContent = 'No workday to show while she is out of work.'; return;
      }
      if (p.state === 'new' && G.dest) { title = G.dest.title; jobName = G.dest.label; }
      const list = actsBy.get(title);
      $('hs-wd-title').textContent = `${st.name}'s workday`;
      $('hs-wd-sub').textContent = `${jobName}: its six most important O*NET activities. Hours are illustrative: importance ratings spread over eight hours.`;
      if (!list) { const d = document.createElement('div'); d.className = 'wd-off'; d.textContent = 'O*NET has no activity list for this job.'; box.appendChild(d); return; }
      const A = p.state === 'work' ? snap.A * 0.3 : snap.A;
      const tot = d3.sum(list, (a) => +a.importance);
      let aiH = 0, helpH = 0;
      list.forEach((a) => {
        const hrs = 8 * (+a.importance) / tot, sh = AI_SHARE[a.exposure] * A, does = sh * st.rep, help = sh * (1 - st.rep);
        aiH += hrs * does; helpH += hrs * help;
        const row = document.createElement('div'); row.className = 'wd-row';
        const l = document.createElement('div'); l.className = 'wl';
        const n = document.createElement('span'); n.textContent = a.activity;
        const e = document.createElement('em'); e.textContent = `${hrs.toFixed(1)} h · ${a.exposure === 'ai' ? 'AI-exposed' : a.exposure === 'hands' ? 'hands-on' : 'partly exposed'}`;
        l.append(n, e);
        const bar = document.createElement('div'); bar.className = 'wd-bar';
        [['her', 1 - sh], ['help', help], ['aido', does]].forEach(([c, w]) => { const i = document.createElement('i'); i.className = c; i.style.width = (w * 100).toFixed(1) + '%'; bar.appendChild(i); });
        row.append(l, bar); box.appendChild(row);
      });
      const sum = document.createElement('p'); sum.className = 'wd-sum';
      sum.textContent = A < 0.03 ? 'No AI yet: she does all eight hours herself.' : `Of her 8 hours, AI now does about ${aiH.toFixed(1)} h and helps with ${helpH.toFixed(1)} h more.`;
      box.appendChild(sum);
    }
    function story() {
      const st = G.st, el = $('hs-story'); el.replaceChildren();
      const line = (yr, text, cls) => { const p = document.createElement('p'); if (cls) p.className = cls; const b = document.createElement('b'); b.textContent = yr; const s = document.createElement('span'); s.textContent = text; p.append(b, s); el.appendChild(p); };
      line('2025', `Meet ${st.name}. She works as a ${st.job.short.toLowerCase()}, one of ${fmtJobs(st.job.emp)} people in this job. She's outlined in red among her coworkers. Press Play: you'll make her big decisions.`);
      G.history.slice(1).forEach((h) => h.events.forEach(([k, t]) => line(h.year, t, k === 'you' ? 'you-line' : k === 'choice' ? 'choice-line' : '')));
      G.pre.forEach(([, t]) => line(G.year + 1, t, 'choice-line'));
      el.scrollTop = el.scrollHeight;
    }
    function draw() {
      const snap = G.history[G.history.length - 1];
      hud(snap); crowd(snap); workday(snap); story();
      $('hs-step').disabled = G.year >= 2035;
      if (G.year >= 2035) report(); else $('hs-report').hidden = true;
    }

    function showChoice(key) {
      const st = G.st, t = G.year + 1, box = $('hs-choice'), opts = $('hs-ch-opts');
      opts.replaceChildren();
      $('hs-ch-k').textContent = `Your call · ${t}`;
      const add = (title, sub, val) => {
        const b = document.createElement('button'); b.type = 'button';
        const bb = document.createElement('b'); bb.textContent = title; const s = document.createElement('span'); s.textContent = sub;
        b.append(bb, s);
        b.addEventListener('click', () => {
          const p0 = policyNow(), o0 = lives(st, st.job, p0, 1000).out;
          decide(G, key, val);
          lesson(key, o0, lives(st, st.job, policyNow(), 1000).out);
          G.pre.push(['choice', `You chose: ${title}.`]);
          box.hidden = true; draw(); odds();
          if (playing) tick();
        });
        opts.appendChild(b);
      };
      if (key === 'course') {
        $('hs-ch-q').textContent = 'AI is coming to the office. There is a weekend training course.';
        $('hs-ch-text').textContent = `About a third of ${st.name}'s coworkers sign up. It takes six Saturdays.`;
        add('Take the course', 'Learn the tools. Cuts her yearly risk of being let go by about a third.', true);
        add('Skip it', 'Keep her weekends. Her risk stays where it is.', false);
      } else if (key === 'mid') {
        $('hs-ch-q').textContent = G.lostTotal ? `Rumors of more cuts. ${G.lostTotal} coworkers have already been let go.` : 'Rumors of cuts. Management is reviewing every team.';
        $('hs-ch-text').textContent = `${st.name}'s manager hints the team will shrink again. What does she do?`;
        add('Join the AI team', `Volunteer to run the new tools. Cuts her risk by ${G.choices.course ? '40%' : '15% (40% with the course)'}.`, 'aiteam');
        add('Start night classes', 'Retrain on the side. If she is let go, she finds new work much faster.', 'retrain');
        add('Stay put', 'Keep her head down and hope it passes.', 'stay');
      } else {
        $('hs-ch-q').textContent = `${st.name} has been let go. What's next?`;
        $('hs-ch-text').textContent = 'These paths are real jobs from our data, with their actual 2022–25 growth and AI exposure.';
        dests.forEach((d, i) => add(`Retrain as a ${d.label.toLowerCase()}`, `Grew ${fmt(d.growth, 1)}% a year; AI exposure ${d.beta.toFixed(2)}. ${d.how}`, i));
        add('Look for a similar office job', 'No retraining. Harder as AI spreads through other offices too.', 'search');
      }
      box.hidden = false;
      const first = opts.querySelector('button'); if (first) first.focus({ preventScroll: true });
      box.scrollIntoView({ block: 'nearest', behavior: reduceMotion ? 'auto' : 'smooth' });
    }

    let playing = false;
    function tick() {
      clearTimeout(timer);
      if (G.year >= 2035) { stopPlay(); return; }
      const k = pending(G);
      if (k) { showChoice(k); return; }
      advance(G); draw(); vsChart();
      if (G.year >= 2035) { stopPlay(); return; }
      if (playing) timer = setTimeout(tick, reduceMotion ? 1500 : 1100);
    }
    function stopPlay() { playing = false; clearTimeout(timer); $('hs-play').textContent = G && G.year >= 2035 ? 'Play again' : 'Play'; }
    $('hs-play').addEventListener('click', () => {
      if (playing) { stopPlay(); return; }
      if (G.year >= 2035) newRun(seed + 1);
      playing = true; $('hs-play').textContent = 'Pause'; tick();
    });
    $('hs-step').addEventListener('click', () => { stopPlay(); if ($('hs-choice').hidden) tick(); });
    $('hs-reset').addEventListener('click', () => { stopPlay(); newRun(seed + 1); });

    function newRun(s) {
      seed = s; stopPlay();
      const st = settings(); G = newGame(st, st.job, seed);
      $('hs-crowd').replaceChildren(); $('hs-choice').hidden = true; $('hs-lesson').hidden = true; $('hs-debrief').hidden = true;
      persona(); draw(); vsChart(); odds();
    }

    function report() {
      const st = G.st, p = her(G), box = $('hs-report'), badge = $('hs-rp-badge');
      const s = p.state;
      badge.className = 'rp-badge ' + (s === 'work' ? '' : s);
      badge.textContent = s === 'ai' ? 'Kept her job, with AI' : s === 'work' ? 'Kept her job' : s === 'new' ? 'New career' : 'Out of work';
      $('hs-rp-title').textContent = s === 'new' ? (G.dest ? `${st.name} rebuilt her career as a ${G.dest.label.toLowerCase()}.` : `${st.name} found a similar job at another employer.`)
        : s === 'out' ? `${st.name} is still looking for work.` : `${st.name} is still a ${st.job.short.toLowerCase()} in 2035.`;
      const ch = [];
      if (G.choices.course !== null) ch.push(G.choices.course ? 'took the AI course' : 'skipped the AI course');
      if (G.choices.mid) ch.push({ aiteam: 'joined the AI team', retrain: 'started night classes', stay: 'stayed put' }[G.choices.mid]);
      if (G.choices.after !== null) ch.push(G.dest ? `retrained as a ${G.dest.label.toLowerCase()}` : 'looked for a similar office job');
      const pol = policyNow();
      const o = lives(st, st.job, pol, 1000);
      const share = s === 'new' ? o.new : s === 'out' ? o.out : o.in;
      $('hs-rp-text').textContent = `${ch.length ? 'She ' + ch.join(', then ') + '.' : 'She never faced a big decision.'} Out of 1,000 women in her job making the same choices, ${Math.round(share * 100)}% ended up where she did.`;
      const snap = G.history[G.history.length - 1];
      const still = snap.states.filter((x) => x === 'work' || x === 'ai').length;
      const stats = [[G.yearsInJob + ' of 10', 'years in her original job'], [G.herAIyear ? String(G.herAIyear) : 'Never', 'year she started using AI'], [still + ' of 100', 'coworkers still in the job'], [G.lostTotal + '', 'coworkers let go along the way']];
      const wrap = $('hs-rp-stats'); wrap.replaceChildren();
      stats.forEach(([b, t]) => { const d = document.createElement('div'); const bb = document.createElement('b'); bb.textContent = b; const ss = document.createElement('span'); ss.textContent = t; d.append(bb, ss); wrap.appendChild(d); });
      box.hidden = false;
      debrief();
    }

    const LESSONS = {
      course: ['Using AI and being replaced by it are different things', 'Exposure scores measure how much of a job AI could speed up. Whether that helps a worker or removes the job depends on how it is used. Here, training lowers her risk; the size of that effect is our assumption.'],
      mid: ['Exposed work can be redesigned, not only cut', 'Changing roles lowers the chance of losing the job. Night classes do not, but they make the landing softer if it happens. These are two different kinds of protection.'],
      after: ['Where displaced workers can go matters', 'The care jobs offered are low-exposure and growing in the real BLS data. We have no wage data, so the game cannot say whether a new job pays as well.'],
    };
    function lesson(key, a, b) {
      const box = $('hs-lesson'), [t, d] = LESSONS[key]; box.replaceChildren(el('b', '', t), el('p', '', d), el('p', 'ls-n', `Chance of being out of work in 2035, across 1,000 runs: ${Math.round(a * 100)}% before this choice, ${Math.round(b * 100)}% after it.`)); box.hidden = false;
    }
    function debrief() {
      const st = G.st, box = $('hs-debrief'), pct = (v) => Math.round(v * 100) + '%', you = lives(st, st.job, policyNow(), 1000), off = lives({ ...st, rep: 0 }, st.job, policyNow(), 1000);
      const none = lives(st, st.job, { course: false, mid: 'stay', after: 'search' }, 1000), best = lives(st, st.job, { course: true, mid: 'aiteam', after: 0 }, 1000);
      box.replaceChildren(el('h2', '', 'What this run teaches'));
      const g = el('div', 'db-grid');
      [['Not every lost job is an AI job loss', `With your choices, ${pct(1 - you.in)} of 1,000 runs end outside the original job. With AI replacement switched off, ${pct(1 - off.in)} still do${st.job.post < 0 ? ', because this job was already shrinking in the real data' : ''}. The difference is what AI adds in this scenario. One caution: the real 2022–25 trend may already contain some AI effect, so “switched off” is not a world without AI.`],
        ['Choices shift odds; they don’t set outcomes', `Doing nothing leaves ${pct(none.out)} out of work in 2035. Taking the course, joining the AI team and retraining if cut leaves ${pct(best.out)}. Those effects are assumptions, chosen to show the mechanism.`],
        ['One life is not evidence', `You saw one path. ${pct(you.in)} of identical runs kept the job, ${pct(you.new)} changed jobs and ${pct(you.out)} were out of work. That spread is why the study reports an interval and not only a number.`],
        ['The real data don’t settle it', 'The study’s gap is +2.45 points a year with an interval of −1.70 to +6.60. It includes zero, so it fits no difference, a sizable advantage for women’s exposed jobs, or a small disadvantage.']].forEach(([t, p]) => { const d = el('div'); d.append(el('b', '', t), el('p', '', p)); g.appendChild(d); });
      box.appendChild(g); box.appendChild(el('h3', '', 'Check your understanding'));
      [['A job has a high AI exposure score. What does that tell you?', ['It will be automated', 'AI could speed up much of its work', 'Its employment has fallen'], 1, 'Exposure is about tasks. Several high-exposure jobs grew after 2022.'],
        ['The interval runs from −1.70 to +6.60. What can we conclude?', ['Women’s jobs gained', 'AI had no effect', 'The data can’t rule out zero'], 2, 'An interval that includes zero is not proof of no effect. It means the data can’t tell.'],
        ['Which part of this game is real data?', ['The job’s size, trend and exposure', 'The effect of the AI course', 'The speed of AI adoption'], 0, 'Job facts come from BLS, O*NET and Eloundou et al. The rules connecting them are ours.']].forEach(([q, os, r, why]) => {
        const k = el('div', 'kc'), o = el('div', 'opts'), w = el('p', 'why'); w.hidden = true; w.textContent = why;
        os.forEach((t, i) => { const b = el('button', '', t); b.type = 'button'; b.addEventListener('click', () => { [...o.children].forEach((x, j) => { x.disabled = true; if (j === r) x.classList.add('ok'); }); if (i !== r) b.classList.add('no'); w.textContent = (i === r ? 'Right. ' : 'Not quite. ') + why; w.hidden = false; }); o.appendChild(b); });
        k.append(el('b', '', q), o, w); box.appendChild(k);
      });
      box.hidden = false;
    }
    function policyNow() {
      return { course: G.choices.course ?? false, mid: G.choices.mid ?? 'stay', after: G.choices.after ?? 'search' };
    }
    function odds() {
      const st = G.st, el = $('hs-odds'); el.replaceChildren();
      const rows = [
        ['you', `${st.name}: your choices so far`, 'Choices you haven’t made yet count as doing nothing', st.job, policyNow()],
        ['', 'Played it safe', 'AI course, then joined the AI team', st.job, { course: true, mid: 'aiteam', after: 0 }],
        ['', 'Planned an exit', 'AI course, then night classes', st.job, { course: true, mid: 'retrain', after: 0 }],
        ['', 'Did nothing', 'No course, stayed put, looked for the same kind of job', st.job, { course: false, mid: 'stay', after: 'search' }],
        ['off', 'AI replacement switched off', 'Your choices, but AI never replaces anyone: only the job’s real trend', st.job, policyNow(), { ...st, rep: 0 }],
        ['him', `Him: ${st.hisJob.short.toLowerCase()}`, 'A man in this job who does nothing, same rules', st.hisJob, { course: false, mid: 'stay', after: 'search' }],
      ];
      rows.forEach(([cls, lab, sub, job, pol, alt]) => {
        const o = lives(alt || st, job, pol, 1000);
        const r = document.createElement('div'); r.className = 'odds-row ' + cls;
        const l = document.createElement('div'); l.className = 'ol'; l.textContent = lab; const sm = document.createElement('small'); sm.textContent = sub; l.appendChild(sm);
        const bar = document.createElement('div'); bar.className = 'odds-bar';
        [['in', o.in, 'in job'], ['nw', o.new, 'new job'], ['ot', o.out, 'out']].forEach(([c, v, t]) => { const i = document.createElement('i'); i.className = c; i.style.width = (v * 100).toFixed(1) + '%'; i.textContent = v >= 0.09 ? Math.round(v * 100) + '%' : ''; i.title = `${Math.round(v * 100)}% ${t}`; bar.appendChild(i); });
        r.append(l, bar); el.appendChild(r);
      });
    }
    $('hs-mc').addEventListener('click', odds);

    function vsChart() {
      const st = settings(), el = $('hs-vs'), c = C();
      $('hs-vs-f').textContent = `${st.job.short} (exposure ${st.job.beta.toFixed(2)})`;
      $('hs-vs-m').textContent = `${st.hisJob.short} (exposure ${st.hisJob.beta.toFixed(2)})`;
      const curve = (job) => { let s = 1; const out = [{ year: 2025, v: 1 }]; for (let t = 2026; t <= 2035; t++) { s *= 1 - baseHaz(t, st, job); out.push({ year: t, v: s }); } return out; };
      const F = curve(st.job), M = curve(st.hisJob);
      const { svg, W, H, m } = frame(el, 260, { t: 14, r: 56, b: 28, l: 50 });
      const x = d3.scaleLinear().domain([2025, 2035]).range([m.l, W - m.r]);
      const y = d3.scaleLinear().domain([Math.min(0.5, d3.min([...F, ...M], (d) => d.v) - 0.05), 1]).nice().range([H - m.b, m.t]);
      svg.append('g').attr('class', 'grid').attr('transform', `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(5).tickSize(-(W - m.l - m.r)).tickFormat(d3.format('.0%'))).call((g) => g.selectAll('text').attr('class', 'lbl'));
      svg.append('g').attr('class', 'axis').attr('transform', `translate(0,${H - m.b})`).call(d3.axisBottom(x).ticks(W < 520 ? 5 : 10).tickFormat(d3.format('d')));
      if (G && G.year > 2025) svg.append('line').attr('x1', x(G.year)).attr('x2', x(G.year)).attr('y1', m.t).attr('y2', H - m.b).attr('stroke', c.muted).attr('stroke-dasharray', '3 3');
      [[F, c.f], [M, c.m]].forEach(([d, col]) => {
        svg.append('path').datum(d).attr('d', d3.line().x((p) => x(p.year)).y((p) => y(p.v))).attr('fill', 'none').attr('stroke', col).attr('stroke-width', 4);
        svg.append('text').attr('class', 'val').attr('x', x(2035) + 7).attr('y', y(d[d.length - 1].v) + 4).attr('fill', col).text(Math.round(d[d.length - 1].v * 100) + '%');
      });
      svg.append('rect').attr('x', m.l).attr('y', m.t).attr('width', W - m.l - m.r).attr('height', H - m.t - m.b).attr('fill', 'transparent')
        .on('pointermove', (ev) => { const [mx] = d3.pointer(ev), t = Math.round(x.invert(mx)), i = t - 2025; if (i < 0 || i > 10) return; showTip(ev, String(t), [['Her job', Math.round(F[i].v * 100) + '% still in it'], ['His job', Math.round(M[i].v * 100) + '% still in it']]); })
        .on('pointerleave', hideTip);
    }

    // settings and presets restart the story
    const restart = () => { document.querySelectorAll('.preset').forEach((b) => b.classList.remove('on')); newRun(seed); };
    ['hs-job', 'hs-his', 'hs-speed', 'hs-rep'].forEach((id) => $(id).addEventListener('change', restart));
    ['hs-speed', 'hs-rep'].forEach((id) => $(id).addEventListener('input', persona));
    document.querySelectorAll('input[name=hs-sup]').forEach((i) => i.addEventListener('change', restart));
    $('hs-name').addEventListener('input', () => { if (!G) return; G.st.name = settings().name; persona(); draw(); });
    document.querySelectorAll('.preset').forEach((b) => b.addEventListener('click', () => {
      const p = PRESETS[b.dataset.preset];
      $('hs-speed').value = p.speed; $('hs-rep').value = p.rep;
      document.querySelector(`input[name=hs-sup][value="${p.sup}"]`).checked = true;
      newRun(seed);
      document.querySelectorAll('.preset').forEach((x) => x.classList.toggle('on', x === b));
    }));
    newRun(seed);
    return () => { vsChart(); };
  }

})();
