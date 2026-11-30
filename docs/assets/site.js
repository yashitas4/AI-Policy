/* Exposed: interactive site for the AI-exposure gender-gap project.
   Reads the CSVs in docs/data/ (copied from the R pipeline by R/17_site_data.R). */
(() => {
  'use strict';

  const css = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
  const C = () => ({ f: css('--f'), m: css('--m'), ai: css('--ai'), n: css('--neutral'), ink: css('--ink'), muted: css('--muted'), line: css('--line'), panel: css('--panel'), fSoft: css('--f-soft'), mSoft: css('--m-soft'), aiSoft: css('--ai-soft'), bad: css('--bad'), ok: css('--ok') });
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fmt = (v, d = 2) => (!isFinite(v) ? '—' : (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(d));
  const fmtP = (p) => (!isFinite(p) ? '—' : p < 0.001 ? '< 0.001' : p.toFixed(3));
  const fmtJobs = (k) => (k >= 1000 ? (k / 1000).toFixed(2) + 'M' : Math.round(k) + 'k');
  const cagr = (e1, e0, yrs) => 100 * (Math.pow(e1 / e0, 1 / yrs) - 1);

  /* ---------- tooltip ---------- */
  const tipEl = document.getElementById('tip');
  function showTip(ev, title, lines) {
    tipEl.replaceChildren();
    const b = document.createElement('b'); b.textContent = title; tipEl.appendChild(b);
    lines.forEach(([k, v]) => {
      const d = document.createElement('div');
      if (k) { const s = document.createElement('span'); s.className = 'tk'; s.textContent = k + ' '; d.appendChild(s); }
      d.appendChild(document.createTextNode(v));
      tipEl.appendChild(d);
    });
    tipEl.hidden = false;
    const x = ev.clientX, y = ev.clientY, w = tipEl.offsetWidth, h = tipEl.offsetHeight;
    tipEl.style.left = Math.min(window.innerWidth - w - 8, Math.max(8, x + 14)) + 'px';
    tipEl.style.top = (y - h - 12 < 8 ? y + 16 : y - h - 12) + 'px';
  }
  const hideTip = () => { tipEl.hidden = true; };
  window.addEventListener('scroll', hideTip, { passive: true });

  /* ---------- statistics: t distribution for HC1 intervals and p-values ---------- */
  function betacf(a, b, x) {
    let qab = a + b, qap = a + 1, qam = a - 1, c = 1, d = 1 - qab * x / qap;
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
    let x = z, y = z, t = x + 5.5; t -= (x + 0.5) * Math.log(t); let s = 1.000000000190015;
    for (const c of g) s += c / ++y;
    return -t + Math.log(2.5066282746310005 * s / x);
  }
  function ibeta(x, a, b) {
    if (x <= 0) return 0; if (x >= 1) return 1;
    const bt = Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log(1 - x));
    return x < (a + 1) / (a + b + 2) ? bt * betacf(a, b, x) / a : 1 - bt * betacf(b, a, 1 - x) / b;
  }
  const tPval = (t, df) => ibeta(df / (df + t * t), df / 2, 0.5); // two-sided
  function tCrit(df) { // 97.5% quantile by bisection on the CDF
    let lo = 1.9, hi = 15;
    for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; if (tPval(mid, df) > 0.05) lo = mid; else hi = mid; }
    return (lo + hi) / 2;
  }

  /* Weighted regression of the change in growth on group dummies (F, M, mixed), HC1 errors.
     With only group dummies, coefficients are weighted group means and the F - M contrast
     is their difference; this reproduces R/02_analysis_and_checks.R exactly. */
  function gapEstimate(units) {
    const groups = d3.group(units, (u) => u.g);
    const n = units.length, k = groups.size;
    const est = {};
    for (const [g, us] of groups) {
      const sw = d3.sum(us, (u) => u.w);
      const mean = d3.sum(us, (u) => u.w * u.d) / sw;
      const meat = d3.sum(us, (u) => (u.w * (u.d - mean)) ** 2);
      est[g] = { mean, varRaw: meat / (sw * sw), n: us.length, pre: d3.sum(us, (u) => u.w * u.pre) / sw, post: d3.sum(us, (u) => u.w * u.post) / sw };
    }
    if (!est.F || !est.M || n - k < 1) return null;
    const adj = n / (n - k);
    const gap = est.F.mean - est.M.mean;
    const se = Math.sqrt((est.F.varRaw + est.M.varRaw) * adj);
    const df = n - k;
    return { gap, se, df, est, nF: est.F.n, nM: est.M.n };
  }

  /* ---------- seeded random numbers, so simulations are repeatable ---------- */
  function rng(seed) { return () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  /* ---------- load ---------- */
  const files = ['numbers', 'panel_units', 'annual_gap', 'annual_gap_ci', 'age_gap', 'ipums_education_gap', 'group_trends_baseline'];
  Promise.all(files.map((f) => d3.csv(`data/${f}.csv`))).then(([numbers, panel, annual, annualCi, age, deg, trends]) => {
    const N = {};
    numbers.forEach((r) => { N[r.name] = { v: +r.value, d: r.display }; });
    const S = { N, panel, annual, annualCi, age, deg, trends };
    fillNumbers(N);
    pictogram(trends);
    const U = buildUnits(panel);
    const T = trendLookup(trends);
    const ex = explorer(U, N);
    const renders = [ex.render, () => empChart(annual), () => gapChart(annualCi), () => forest(N), () => slopes(age, deg), () => pewRows(N), () => simProjection(annual, T), () => simPower(U, true)];
    hookups(renders);
    setupPages(renders);
    let rt; window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => renders.forEach((f) => f()), 150); });
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => renders.forEach((f) => f()));
  }).catch((err) => {
    document.querySelectorAll('.chart, .forest, .slopes, .pewrows, .ex-bars').forEach((el) => { el.textContent = 'The data files didn’t load. If you opened this page from your computer, serve the docs/ folder (for example: python3 -m http.server) instead of opening the file directly.'; });
    console.error(err);
  });

  function fillNumbers(N) {
    document.querySelectorAll('[data-num]').forEach((el) => {
      const r = N[el.dataset.num];
      el.textContent = r ? r.d.replace(/^-/, '−').replace(/ -/g, ' −') : '—';
    });
  }

  function trendLookup(trends) {
    const t = {};
    trends.forEach((r) => { t[r.exposure + r.gender] = r; });
    return t;
  }

  /* ---------- hero pictogram ---------- */
  function pictogram(trends) {
    const t = trendLookup(trends);
    [['F', 'pict-f', 'i-woman', 'f'], ['M', 'pict-m', 'i-man', 'm']].forEach(([g, id, icon, cls]) => {
      const k = +t['high' + g].emp_post_end; // thousands, 2025
      const el = document.getElementById(id); el.classList.add(cls);
      el.replaceChildren();
      const units = k / 500;
      for (let i = 0; i < Math.ceil(units); i++) {
        const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        s.setAttribute('viewBox', '0 0 24 32'); s.setAttribute('aria-hidden', 'true');
        if (i + 1 > units) s.classList.add('part');
        const u = document.createElementNS('http://www.w3.org/2000/svg', 'use'); u.setAttribute('href', '#' + icon); s.appendChild(u);
        el.appendChild(s);
      }
      document.getElementById(id + '-n').textContent = fmtJobs(k) + ' jobs';
    });
  }

  /* ---------- pages: each top-menu section is its own page ---------- */
  function setupPages(renders) {
    const sections = [...document.querySelectorAll('main > section[id]')];
    const ids = sections.map((s) => s.id);
    const links = [...document.querySelectorAll('.nav nav a')];
    const title = (s) => (s.id === 'overview' ? 'Overview' : s.querySelector('h2').textContent.trim());
    // Previous / next links at the foot of every page.
    sections.forEach((s, i) => {
      const pager = document.createElement('nav'); pager.className = 'pager wrap'; pager.setAttribute('aria-label', 'Page');
      const mk = (j, cls, label) => {
        if (j < 0 || j >= sections.length) { const sp = document.createElement('span'); pager.appendChild(sp); return; }
        const a = document.createElement('a'); a.href = '#' + ids[j]; a.className = cls;
        const small = document.createElement('small'); small.textContent = label;
        const b = document.createElement('b'); b.textContent = title(sections[j]);
        a.append(small, b); pager.appendChild(a);
      };
      mk(i - 1, 'prev', '← Previous'); mk(i + 1, 'next', 'Next →');
      s.appendChild(pager);
    });
    document.body.classList.add('paged');
    function show() {
      const h = decodeURIComponent(location.hash.slice(1));
      let id = ids.includes(h) ? h : 'overview';
      if (!ids.includes(h) && h) { const el = document.getElementById(h); const sec = el && el.closest('main > section[id]'); if (sec) id = sec.id; }
      sections.forEach((s) => { s.hidden = s.id !== id; });
      links.forEach((a) => {
        const on = a.getAttribute('href') === '#' + id;
        a.classList.toggle('on', on);
        if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
        if (on) a.scrollIntoView({ block: 'nearest', inline: 'center' });
      });
      window.scrollTo(0, 0);
      hideTip();
      renders.forEach((f) => f()); // charts are sized from their now-visible containers
      const sec = document.getElementById(id);
      document.title = (id === 'overview' ? '' : title(sec) + ' · ') + 'Exposed: AI and Gendered Jobs';
    }
    window.addEventListener('hashchange', show);
    show();
  }

  /* ---------- units for the explorer ---------- */
  function buildUnits(panel) {
    return panel.filter((r) => r.in_sample === 'TRUE').map((r) => {
      const e = (k) => +r[k];
      return {
        title: r.title, pw: +r.pct_women_2022, bg: +r.beta_gpt4, bh: +r.beta_human, e2022: e('e2022'),
        pre: cagr(e('e2019'), e('e2015'), 4), post25: cagr(e('e2025'), e('e2022'), 3), post24: cagr(e('e2024'), e('e2022'), 2),
        e2015: e('e2015'), e2025: e('e2025'),
      };
    });
  }

  function specUnits(U, s) {
    const key = s.rater === 'human' ? 'bh' : 'bg';
    const cut = d3.quantile(U.map((u) => u[key]).sort(d3.ascending), 1 - s.top / 100);
    const all = U.map((u) => {
      const post = s.end === '2024' ? u.post24 : u.post25;
      const hi = u[key] >= cut;
      const g = u.pw > s.f ? 'F' : u.pw < s.m ? 'M' : 'N';
      return { ...u, x: u[key], hi, g, grp: hi ? (g === 'F' ? 'HEF' : g === 'M' ? 'HEM' : 'HN') : 'low', post, d: post - u.pre, w: s.weight === 'eq' ? 1 : u.e2022 };
    });
    return { cut, all, high: all.filter((u) => u.hi) };
  }

  /* ---------- explorer ---------- */
  function explorer(U, N) {
    const $ = (id) => document.getElementById(id);
    const DEF = { top: 25, f: 70, m: 30, rater: 'gpt', weight: 'emp', end: '2025' };
    const read = () => ({
      top: +$('ex-cut').value, f: +$('ex-f').value, m: +$('ex-m').value,
      rater: document.querySelector('input[name=ex-rater]:checked').value,
      weight: document.querySelector('input[name=ex-w]:checked').value,
      end: document.querySelector('input[name=ex-end]:checked').value,
    });
    // Worked formula in the model section, from the paper's settings.
    const base = gapEstimate(specUnits(U, DEF).high);
    $('f-dF').textContent = fmt(base.est.F.mean);
    $('f-dM').textContent = fmt(base.est.M.mean);

    function render() {
      const s = read();
      $('ex-cut-o').value = s.top; $('ex-f-o').value = s.f; $('ex-m-o').value = s.m;
      const sp = specUnits(U, s);
      $('ex-cut-b').value = sp.cut.toFixed(3) + (s.rater === 'human' ? ' (human β)' : ' (GPT-4 β)');
      const r = gapEstimate(sp.high);
      const isDef = Object.keys(DEF).every((k) => String(DEF[k]) === String(s[k]));
      const v = $('ex-verdict');
      if (!r) {
        ['ex-gap', 'ex-ci', 'ex-p'].forEach((id) => { $(id).textContent = '—'; });
        $('ex-nf').textContent = sp.high.filter((u) => u.g === 'F').length; $('ex-nm').textContent = sp.high.filter((u) => u.g === 'M').length;
        v.className = 'ex-verdict'; v.textContent = 'One of the groups is empty under these settings, so there is no gap to estimate.';
        bars(null); scatter(sp, s); return;
      }
      const tc = tCrit(r.df), lo = r.gap - tc * r.se, hi = r.gap + tc * r.se, p = tPval(Math.abs(r.gap / r.se), r.df);
      $('ex-gap').textContent = fmt(r.gap);
      $('ex-gap').style.color = r.gap > 0 ? css('--f') : css('--m');
      $('ex-ci').textContent = `${fmt(lo)} to ${fmt(hi)}`;
      $('ex-p').textContent = fmtP(p);
      $('ex-nf').textContent = r.nF; $('ex-nm').textContent = r.nM;
      if (isDef) {
        v.className = 'ex-verdict match';
        v.textContent = `These are the paper's settings. The estimate matches the paper (${N.main_gap.d}, 95% CI ${N.main_ci_lo.d} to ${N.main_ci_hi.d}).`;
      } else if (r.nF < 5 || r.nM < 5) {
        v.className = 'ex-verdict'; v.textContent = `Only ${Math.min(r.nF, r.nM)} occupations in one group. Treat this estimate with caution.`;
      } else if (lo > 0) {
        v.className = 'ex-verdict'; v.textContent = 'The interval is above zero: under these settings, female-dominated exposed jobs did measurably better than male-dominated ones after ChatGPT.';
      } else if (hi < 0) {
        v.className = 'ex-verdict'; v.textContent = 'The interval is below zero: under these settings, female-dominated exposed jobs did measurably worse than male-dominated ones after ChatGPT.';
      } else {
        v.className = 'ex-verdict'; v.textContent = 'The interval includes zero: under these settings there is no clear difference between the two groups.';
      }
      bars(r, s);
      scatter(sp, s);
    }

    function bars(r, s) {
      const el = $('ex-bars'); el.replaceChildren();
      if (!r) return;
      const c = C(), W = Math.max(240, el.clientWidth - 32), H = 200, m = { t: 26, r: 8, b: 40, l: 40 };
      const data = [
        { g: 'F', lab: 'Female-dominated', k: 'pre', v: r.est.F.pre }, { g: 'F', lab: 'Female-dominated', k: 'post', v: r.est.F.post },
        { g: 'M', lab: 'Male-dominated', k: 'pre', v: r.est.M.pre }, { g: 'M', lab: 'Male-dominated', k: 'post', v: r.est.M.post },
      ];
      const x0 = d3.scaleBand().domain(['F', 'M']).range([m.l, W - m.r]).padding(0.25);
      const x1 = d3.scaleBand().domain(['pre', 'post']).range([0, x0.bandwidth()]).padding(0.12);
      const ext = d3.extent(data, (d) => d.v);
      const y = d3.scaleLinear().domain([Math.min(0, ext[0]), Math.max(0, ext[1])]).nice().range([H - m.b, m.t]);
      const svg = d3.select(el).append('svg').attr('width', W).attr('height', H);
      svg.append('g').attr('class', 'grid').attr('transform', `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(5).tickSize(-(W - m.l - m.r)).tickFormat((v) => v + '%'))
        .call((g) => g.selectAll('text').attr('class', 'lbl'));
      svg.append('line').attr('x1', m.l).attr('x2', W - m.r).attr('y1', y(0)).attr('y2', y(0)).attr('stroke', c.muted);
      const g = svg.append('g').selectAll('g').data(data).join('g').attr('transform', (d) => `translate(${x0(d.g) + x1(d.k)},0)`);
      g.append('rect').attr('width', x1.bandwidth()).attr('rx', 4)
        .attr('y', (d) => y(Math.max(0, d.v))).attr('height', (d) => Math.abs(y(d.v) - y(0)))
        .attr('fill', (d) => (d.g === 'F' ? c.f : c.m)).attr('fill-opacity', (d) => (d.k === 'pre' ? 0.4 : 1));
      g.append('text').attr('class', 'val').attr('x', x1.bandwidth() / 2).attr('text-anchor', 'middle')
        .attr('y', (d) => (d.v >= 0 ? y(d.v) - 6 : y(d.v) + 14)).text((d) => fmt(d.v, 1) + '%');
      g.append('text').attr('class', 'lbl').attr('x', x1.bandwidth() / 2).attr('text-anchor', 'middle').attr('y', H - m.b + 16)
        .text((d) => (d.k === 'pre' ? '2015–19' : s.end === '2024' ? '2022–24' : '2022–25'));
      svg.selectAll('.glab').data(['F', 'M']).join('text').attr('class', 'lbl').attr('font-weight', 600)
        .attr('x', (d) => x0(d) + x0.bandwidth() / 2).attr('y', H - 6).attr('text-anchor', 'middle').attr('fill', (d) => (d === 'F' ? c.f : c.m))
        .text((d) => (d === 'F' ? 'Female-dominated (HEF)' : 'Male-dominated (HEM)'));
      svg.append('text').attr('class', 'lbl').attr('x', m.l).attr('y', 12).text('Average yearly growth of occupations, weighted');
    }

    function scatter(sp, s) {
      const el = $('ex-scatter'); el.replaceChildren();
      const c = C(), W = Math.max(300, el.clientWidth), H = Math.max(340, Math.min(460, W * 0.55)), m = { t: 16, r: 16, b: 44, l: 48 };
      const x = d3.scaleLinear().domain([0, 1]).range([m.l, W - m.r]);
      const y = d3.scaleLinear().domain([0, 100]).range([H - m.b, m.t]);
      const r = d3.scaleSqrt().domain([0, d3.max(sp.all, (u) => u.e2022)]).range([1.5, W < 500 ? 10 : 16]);
      const svg = d3.select(el).append('svg').attr('width', W).attr('height', H);
      svg.append('rect').attr('x', x(sp.cut)).attr('y', y(100)).attr('width', x(1) - x(sp.cut)).attr('height', y(s.f) - y(100)).attr('fill', c.fSoft);
      svg.append('rect').attr('x', x(sp.cut)).attr('y', y(s.m)).attr('width', x(1) - x(sp.cut)).attr('height', y(0) - y(s.m)).attr('fill', c.mSoft);
      svg.append('g').attr('class', 'grid').attr('transform', `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(5).tickSize(-(W - m.l - m.r)).tickFormat((v) => v + '%')).call((g) => g.selectAll('text').attr('class', 'lbl'));
      svg.append('g').attr('class', 'axis').attr('transform', `translate(0,${H - m.b})`).call(d3.axisBottom(x).ticks(W < 500 ? 5 : 10));
      svg.append('text').attr('class', 'lbl').attr('x', (m.l + W - m.r) / 2).attr('y', H - 6).attr('text-anchor', 'middle').text(`AI exposure score (${s.rater === 'human' ? 'human' : 'GPT-4'} β) →`);
      svg.append('text').attr('class', 'lbl').attr('transform', `translate(12,${(m.t + H - m.b) / 2}) rotate(-90)`).attr('text-anchor', 'middle').text('% women, 2022');
      const vl = (v, col, dash) => svg.append('line').attr('x1', x(v)).attr('x2', x(v)).attr('y1', m.t).attr('y2', H - m.b).attr('stroke', col).attr('stroke-dasharray', dash);
      const hl = (v, col) => svg.append('line').attr('x1', m.l).attr('x2', W - m.r).attr('y1', y(v)).attr('y2', y(v)).attr('stroke', col).attr('stroke-dasharray', '4 4');
      vl(sp.cut, c.ai, '0'); hl(s.f, c.f); hl(s.m, c.m);
      svg.append('text').attr('class', 'lbl').attr('x', x(sp.cut) + 6).attr('y', m.t + 12).attr('fill', c.ai).text('high exposure →');
      const col = (u) => (u.grp === 'HEF' ? c.f : u.grp === 'HEM' ? c.m : c.n);
      svg.append('g').selectAll('circle').data(sp.all.sort((a, b) => b.e2022 - a.e2022)).join('circle')
        .attr('cx', (u) => x(u.x)).attr('cy', (u) => y(u.pw)).attr('r', (u) => r(u.e2022))
        .attr('fill', col).attr('fill-opacity', (u) => (u.grp === 'HEF' || u.grp === 'HEM' ? 0.85 : 0.35))
        .attr('stroke', c.panel).attr('stroke-width', 0.8)
        .on('pointermove', (ev, u) => showTip(ev, u.title, [
          ['Group', u.grp === 'HEF' ? 'High exposure, female-dominated' : u.grp === 'HEM' ? 'High exposure, male-dominated' : u.hi ? 'High exposure, mixed' : 'Lower exposure'],
          ['Women', u.pw.toFixed(1) + '%'], ['Exposure', u.x.toFixed(3)], ['Jobs 2022', d3.format(',')(u.e2022) + 'k'],
          ['Growth', `${fmt(u.pre, 1)}% → ${fmt(u.post, 1)}% a year`]]))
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
    return { render };
  }

  /* ---------- shared axis helpers ---------- */
  function frame(el, H, m) {
    el.replaceChildren();
    const W = Math.max(280, el.clientWidth);
    const svg = d3.select(el).append('svg').attr('width', W).attr('height', H);
    return { svg, W, H, m };
  }
  function chatgptBand(svg, x, top, bottom, right, c) {
    const x0 = x(2022.92);
    svg.append('rect').attr('x', x0).attr('y', top).attr('width', Math.max(0, right - x0)).attr('height', bottom - top).attr('fill', c.aiSoft);
    svg.append('text').attr('class', 'lbl').attr('x', x0 + 6).attr('y', top + 14).attr('fill', c.ai).attr('font-weight', 600).text('ChatGPT →');
  }

  /* ---------- employment over time ---------- */
  function empChart(annual) {
    const el = document.getElementById('emp-chart'), c = C();
    const mode = document.querySelector('input[name=emp-mode]:checked').value;
    const rows = annual.map((r) => ({ year: +r.year, F: +r.emp_HEF, M: +r.emp_HEM }));
    const b = rows[0];
    const val = (r, k) => (mode === 'index' ? 100 * r[k] / b[k] : r[k]);
    const { svg, W, H, m } = frame(el, 340, { t: 14, r: 64, b: 30, l: 52 });
    const x = d3.scaleLinear().domain([2016, 2025]).range([m.l, W - m.r]);
    const vals = rows.flatMap((r) => [val(r, 'F'), val(r, 'M')]);
    const y = d3.scaleLinear().domain([d3.min(vals) * 0.97, d3.max(vals) * 1.02]).nice().range([H - m.b, m.t]);
    chatgptBand(svg, x, m.t, H - m.b, W - m.r, c);
    svg.append('g').attr('class', 'grid').attr('transform', `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(5).tickSize(-(W - m.l - m.r)).tickFormat((v) => (mode === 'index' ? v : (v / 1000).toFixed(1) + 'M'))).call((g) => g.selectAll('text').attr('class', 'lbl'));
    svg.append('g').attr('class', 'axis').attr('transform', `translate(0,${H - m.b})`).call(d3.axisBottom(x).ticks(W < 520 ? 5 : 10).tickFormat(d3.format('d')));
    svg.append('line').attr('x1', x(2019.5)).attr('x2', x(2019.5)).attr('y1', m.t).attr('y2', H - m.b).attr('stroke', c.muted).attr('stroke-dasharray', '4 4');
    svg.append('text').attr('class', 'lbl').attr('x', x(2019.5) - 6).attr('y', H - m.b - 8).attr('text-anchor', 'end').text('new codes');
    [['F', c.f, 'HEF'], ['M', c.m, 'HEM']].forEach(([k, col, lab]) => {
      const line = d3.line().x((r) => x(r.year)).y((r) => y(val(r, k)));
      const p = svg.append('path').datum(rows).attr('d', line).attr('fill', 'none').attr('stroke', col).attr('stroke-width', 3).attr('stroke-linejoin', 'round');
      if (!reduceMotion) { const L = p.node().getTotalLength(); p.attr('stroke-dasharray', `${L} ${L}`).attr('stroke-dashoffset', L).transition().duration(900).attr('stroke-dashoffset', 0); }
      svg.append('g').selectAll('circle').data(rows).join('circle').attr('cx', (r) => x(r.year)).attr('cy', (r) => y(val(r, k))).attr('r', 3.5).attr('fill', col);
      const last = rows[rows.length - 1];
      svg.append('text').attr('class', 'val').attr('x', x(2025) + 8).attr('y', y(val(last, k)) + 4).attr('fill', col).text(mode === 'index' ? val(last, k).toFixed(0) : fmtJobs(last[k]));
    });
    const guide = svg.append('line').attr('y1', m.t).attr('y2', H - m.b).attr('stroke', c.muted).attr('opacity', 0);
    svg.append('rect').attr('x', m.l).attr('y', m.t).attr('width', W - m.l - m.r).attr('height', H - m.t - m.b).attr('fill', 'transparent')
      .on('pointermove', (ev) => {
        const [mx] = d3.pointer(ev); const yr = Math.round(x.invert(mx)); const r = rows.find((q) => q.year === yr); if (!r) return;
        guide.attr('x1', x(yr)).attr('x2', x(yr)).attr('opacity', 0.6);
        const f = (k) => (mode === 'index' ? val(r, k).toFixed(1) : d3.format(',')(r[k]) + 'k jobs');
        showTip(ev, String(yr), [['Female-dominated', f('F')], ['Male-dominated', f('M')]]);
      })
      .on('pointerleave', () => { hideTip(); guide.attr('opacity', 0); });
  }

  /* ---------- yearly gap ---------- */
  function gapChart(ci) {
    const el = document.getElementById('gap-chart'), c = C();
    const dt = document.querySelector('input[name=gap-mode]:checked').value === 'dt';
    const rows = ci.map((r) => ({ year: +r.year, g: +(dt ? r.gap_detrended : r.gap), lo: +(dt ? r.gap_detrended_lo : r.gap_lo), hi: +(dt ? r.gap_detrended_hi : r.gap_hi), cc: r.crosses_code_change === 'TRUE' }));
    const { svg, W, H, m } = frame(el, 340, { t: 14, r: 16, b: 30, l: 44 });
    const x = d3.scaleLinear().domain([2015.5, 2025.5]).range([m.l, W - m.r]);
    const yMin = Math.min(d3.min(rows.filter((r) => !r.cc), (r) => r.lo), d3.min(rows, (r) => r.g) - 2);
    const y = d3.scaleLinear().domain([yMin, Math.max(0, d3.max(rows, (r) => r.hi))]).nice().range([H - m.b, m.t]).clamp(true);
    chatgptBand(svg, x, m.t, H - m.b, W - m.r, c);
    svg.append('g').attr('class', 'grid').attr('transform', `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(6).tickSize(-(W - m.l - m.r)).tickFormat((v) => (v > 0 ? '+' : '') + v)).call((g) => g.selectAll('text').attr('class', 'lbl'));
    svg.append('g').attr('class', 'axis').attr('transform', `translate(0,${H - m.b})`).call(d3.axisBottom(x).ticks(W < 520 ? 5 : 10).tickFormat(d3.format('d')));
    svg.append('line').attr('x1', m.l).attr('x2', W - m.r).attr('y1', y(0)).attr('y2', y(0)).attr('stroke', c.ink).attr('stroke-width', 1.2);
    svg.append('text').attr('class', 'lbl').attr('x', m.l + 4).attr('y', y(0) - 6).text('↑ female-dominated did better');
    const g = svg.append('g').selectAll('g').data(rows).join('g');
    g.append('line').attr('x1', (r) => x(r.year)).attr('x2', (r) => x(r.year)).attr('y1', (r) => y(r.lo)).attr('y2', (r) => y(r.hi)).attr('stroke', c.ai).attr('stroke-width', 3).attr('stroke-linecap', 'round').attr('opacity', 0.45);
    g.append('circle').attr('cx', (r) => x(r.year)).attr('cy', (r) => y(r.g)).attr('r', 6).attr('fill', (r) => (r.cc ? c.panel : c.ai)).attr('stroke', c.ai).attr('stroke-width', 2);
    g.filter((r) => r.lo < y.domain()[0]).append('text').attr('class', 'lbl').attr('x', (r) => x(r.year) + 8).attr('y', H - m.b - 6).text((r) => '↓ ' + fmt(r.lo, 1));
    if (W >= 600) g.append('text').attr('class', 'val').attr('x', (r) => x(r.year) + 9).attr('y', (r) => y(r.g) + 4).text((r) => fmt(r.g, 1));
    g.append('rect').attr('x', (r) => x(r.year) - 16).attr('y', m.t).attr('width', 32).attr('height', H - m.t - m.b).attr('fill', 'transparent')
      .on('pointermove', (ev, r) => showTip(ev, `${r.year}${r.cc ? ' · spans the code change' : ''}`, [['Gap', fmt(r.g) + ' points'], ['95% interval', `${fmt(r.lo)} to ${fmt(r.hi)}`]]))
      .on('pointerleave', hideTip);
  }

  /* ---------- robustness forest ---------- */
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
    const el = document.getElementById('forest'), c = C();
    const filt = document.querySelector('input[name=fx]:checked').value;
    const rows = SPEC.map(([grp, lab, g, lo, hi, p, flag]) => ({ grp, lab, g: N[g].v, lo: N[lo].v, hi: N[hi].v, p: N[p] ? N[p].v : NaN, flag: flag && N[flag] ? N[flag].d : '' }))
      .filter((r) => filt === 'all' || r.grp === filt || r.grp === 'Main estimate');
    const all = SPEC.map(([, , , lo, hi]) => [N[lo].v, N[hi].v]).flat();
    const dom = [Math.min(0, d3.min(all)), d3.max(all)];
    el.replaceChildren();
    let last = null; const strips = [];
    rows.forEach((r) => {
      if (r.grp !== last) { const h = document.createElement('div'); h.className = 'f-grp'; h.textContent = r.grp; el.appendChild(h); last = r.grp; }
      const line = document.createElement('div'); line.className = 'f-line';
      const lab = document.createElement('div'); lab.className = 'f-lab' + (r.grp === 'Main estimate' ? ' main' : ''); lab.textContent = r.lab;
      if (r.flag && r.flag !== 'ok') { const p = document.createElement('span'); p.className = 'pill ' + (r.flag === 'PASS' ? 'ok' : r.flag === 'FAIL' ? 'bad' : 'warn'); p.textContent = r.flag === 'TOO SMALL' ? 'Too small' : r.flag === 'THIN' ? 'Thin' : r.flag === 'PASS' ? 'Pass' : 'Fail'; lab.appendChild(p); }
      const strip = document.createElement('div'); strip.className = 'f-strip';
      const num = document.createElement('div'); num.className = 'f-num'; num.textContent = `${fmt(r.g)}  [${fmt(r.lo)}, ${fmt(r.hi)}]`;
      line.append(lab, strip, num); el.appendChild(line); strips.push([strip, r]);
    });
    const ax = document.createElement('div'); ax.className = 'f-axis'; const axs = document.createElement('div'); axs.className = 'f-strip';
    ax.append(document.createElement('div'), axs, document.createElement('div')); el.appendChild(ax);
    const W = strips.length ? strips[0][0].clientWidth : 300;
    const x = d3.scaleLinear().domain(dom).nice().range([6, W - 6]);
    strips.forEach(([s, r]) => {
      const svg = d3.select(s).append('svg').attr('viewBox', `0 0 ${W} 26`).attr('preserveAspectRatio', 'none').attr('height', 26);
      svg.append('line').attr('x1', x(0)).attr('x2', x(0)).attr('y1', 0).attr('y2', 26).attr('stroke', c.ink).attr('stroke-opacity', 0.5);
      const col = r.grp === 'Main estimate' ? c.ai : r.lo > 0 ? c.f : r.hi < 0 ? c.m : c.muted;
      svg.append('line').attr('x1', x(r.lo)).attr('x2', x(r.hi)).attr('y1', 13).attr('y2', 13).attr('stroke', col).attr('stroke-width', 3).attr('stroke-linecap', 'round').attr('opacity', 0.55);
      svg.append('circle').attr('cx', x(r.g)).attr('cy', 13).attr('r', r.grp === 'Main estimate' ? 7 : 5.5).attr('fill', col);
      svg.append('rect').attr('width', W).attr('height', 26).attr('fill', 'transparent')
        .on('pointermove', (ev) => showTip(ev, r.lab, [['Gap', fmt(r.g) + ' points a year'], ['95% interval', `${fmt(r.lo)} to ${fmt(r.hi)}`], ['p-value', fmtP(r.p)]]))
        .on('pointerleave', hideTip);
    });
    const as = d3.select(axs).append('svg').attr('width', W).attr('height', 22);
    as.append('g').attr('class', 'axis').call(d3.axisBottom(x).ticks(W < 300 ? 4 : 7).tickFormat((v) => (v > 0 ? '+' : '') + v));
  }

  /* ---------- who: slope cards ---------- */
  function slopes(age, deg) {
    const el = document.getElementById('slopes'), c = C();
    const mode = document.querySelector('input[name=who-mode]:checked').value;
    const src = mode === 'age'
      ? age.map((r) => ({ name: r.band.startsWith('All') ? 'All ages' : 'Ages ' + r.band, r, lo: +r.boot_lo, hi: +r.boot_hi, thin: r.thin === 'TRUE' }))
      : deg.map((r) => ({ name: r.degree === 'BA+' ? "Bachelor's degree or more" : r.degree === 'noBA' ? "No bachelor's degree" : 'All workers', r, lo: +r.ci_hc1_lo, hi: +r.ci_hc1_hi, thin: false }));
    const vals = src.flatMap((s) => ['HEF_growth_pre', 'HEF_growth_post', 'HEM_growth_pre', 'HEM_growth_post'].map((k) => +s.r[k]));
    const dom = [Math.min(0, d3.min(vals)), Math.max(0, d3.max(vals))];
    el.replaceChildren();
    // Add every card before measuring, so each chart is sized to its final column width.
    const boxes = src.map((s) => {
      const card = document.createElement('div'); card.className = 'slope';
      const h = document.createElement('h3'); h.textContent = s.name;
      const sg = document.createElement('span'); sg.className = 'sg'; sg.textContent = 'gap ' + fmt(+s.r.gap);
      const sig = s.lo > 0 || s.hi < 0; sg.style.color = sig ? c.f : c.muted; h.appendChild(sg);
      const p = document.createElement('div'); p.className = 'note'; p.textContent = `95% interval ${fmt(s.lo)} to ${fmt(s.hi)}${sig ? ' · significant' : ''}${s.thin ? ' · few respondents' : ''}`;
      const box = document.createElement('div');
      card.append(h, box, p); el.appendChild(card);
      return [s, box];
    });
    boxes.forEach(([s, box]) => {
      const W = box.clientWidth || 260, H = 170, m = { t: 14, r: 52, b: 22, l: 52 };
      const x = d3.scalePoint().domain(['pre', 'post']).range([m.l, W - m.r]);
      const y = d3.scaleLinear().domain(dom).nice().range([H - m.b, m.t]);
      const svg = d3.select(box).append('svg').attr('viewBox', `0 0 ${W} ${H}`).attr('role', 'img').attr('aria-label', `${s.name}: growth before and after ChatGPT`);
      svg.append('line').attr('x1', m.l).attr('x2', W - m.r).attr('y1', y(0)).attr('y2', y(0)).attr('stroke', c.line);
      [['pre', '2015–19'], ['post', '2022–25']].forEach(([k, t]) => svg.append('text').attr('class', 'lbl').attr('x', x(k)).attr('y', H - 4).attr('text-anchor', 'middle').text(t));
      [['HEF', c.f], ['HEM', c.m]].forEach(([g, col]) => {
        const a = +s.r[g + '_growth_pre'], b = +s.r[g + '_growth_post'];
        svg.append('line').attr('x1', x('pre')).attr('x2', x('post')).attr('y1', y(a)).attr('y2', y(b)).attr('stroke', col).attr('stroke-width', 3);
        [['pre', a, 'end', -8], ['post', b, 'start', 8]].forEach(([k, v, anc, dx]) => {
          svg.append('circle').attr('cx', x(k)).attr('cy', y(v)).attr('r', 5).attr('fill', col);
          svg.append('text').attr('class', 'val').attr('x', x(k) + dx).attr('y', y(v) + 4).attr('text-anchor', anc).attr('fill', col).text(fmt(v, 1) + '%');
        });
      });
    });
  }

  /* ---------- Pew windows ---------- */
  function pewRows(N) {
    const el = document.getElementById('pewrows'), c = C();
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
      const W = box.clientWidth || 300;
      const svg = d3.select(box).append('svg').attr('viewBox', `0 0 ${W} 44`);
      const t = d3.scaleLinear().domain([2016.5, 2025.5]).range([0, W * 0.42]);
      d3.range(2017, 2026).forEach((yr) => svg.append('rect').attr('x', t(yr - 0.45)).attr('y', 6).attr('width', t(yr + 0.45) - t(yr - 0.45)).attr('height', 12).attr('rx', 2)
        .attr('fill', (yr >= a[0] && yr <= a[1]) ? c.muted : (yr >= b[0] && yr <= b[1]) ? c.ai : c.line));
      svg.append('text').attr('class', 'lbl').attr('x', 0).attr('y', 36).text('2017');
      svg.append('text').attr('class', 'lbl').attr('x', t(2025.5)).attr('y', 36).attr('text-anchor', 'end').text('2025');
      const x = d3.scaleLinear().domain([Math.min(0, d3.min(all)), Math.max(0, d3.max(all))]).nice().range([W * 0.5, W - 6]);
      svg.append('line').attr('x1', x(0)).attr('x2', x(0)).attr('y1', 2).attr('y2', 30).attr('stroke', c.ink).attr('stroke-opacity', 0.5);
      svg.append('text').attr('class', 'lbl').attr('x', x(0)).attr('y', 42).attr('text-anchor', 'middle').text('0');
      const col = hi < 0 ? c.m : c.muted;
      svg.append('line').attr('x1', x(lo)).attr('x2', x(hi)).attr('y1', 16).attr('y2', 16).attr('stroke', col).attr('stroke-width', 3).attr('stroke-linecap', 'round').attr('opacity', 0.55);
      svg.append('circle').attr('cx', x(g)).attr('cy', 16).attr('r', 6).attr('fill', col);
    });
    const key = document.createElement('p'); key.className = 'note';
    key.textContent = 'Grey years: starting point. Cyan years: end point. Right: women-minus-men employment change, % per SD of exposure, with 95% intervals.';
    el.appendChild(key);
  }

  /* ---------- simulator A: projection ---------- */
  function simProjection(annual, T) {
    const $ = (id) => document.getElementById(id);
    const ef = +$('s-f').value, em = +$('s-m').value, ramp = +$('s-r').value;
    $('s-f-o').value = ef.toFixed(1); $('s-m-o').value = em.toFixed(1); $('s-r-o').value = ramp;
    const hist = annual.map((r) => ({ year: +r.year, F: +r.emp_HEF, M: +r.emp_HEM }));
    const base = { F: +T.highF.growth_post, M: +T.highM.growth_post };
    const start = hist[hist.length - 1];
    const proj = (k, eff) => {
      const out = [{ year: 2025, v: start[k] }]; let v = start[k];
      for (let yr = 2026; yr <= 2030; yr++) { const e = eff * Math.min(1, (yr - 2025) / ramp); v *= 1 + (base[k] + e) / 100; out.push({ year: yr, v }); }
      return out;
    };
    const P = { F: proj('F', ef), M: proj('M', em), F0: proj('F', 0), M0: proj('M', 0) };
    const el = $('sim-proj'), c = C();
    const { svg, W, H, m } = frame(el, 300, { t: 14, r: 60, b: 28, l: 50 });
    const x = d3.scaleLinear().domain([2016, 2030]).range([m.l, W - m.r]);
    const all = [...hist.flatMap((r) => [r.F, r.M]), ...Object.values(P).flat().map((p) => p.v)];
    const y = d3.scaleLinear().domain([d3.min(all) * 0.97, d3.max(all) * 1.02]).nice().range([H - m.b, m.t]);
    svg.append('rect').attr('x', x(2025)).attr('y', m.t).attr('width', x(2030) - x(2025)).attr('height', H - m.t - m.b).attr('fill', c.aiSoft);
    svg.append('text').attr('class', 'lbl').attr('x', x(2025) + 6).attr('y', m.t + 14).attr('fill', c.ai).attr('font-weight', 600).text('simulated');
    svg.append('g').attr('class', 'grid').attr('transform', `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(5).tickSize(-(W - m.l - m.r)).tickFormat((v) => (v / 1000).toFixed(1) + 'M')).call((g) => g.selectAll('text').attr('class', 'lbl'));
    svg.append('g').attr('class', 'axis').attr('transform', `translate(0,${H - m.b})`).call(d3.axisBottom(x).ticks(W < 520 ? 4 : 8).tickFormat(d3.format('d')));
    const line = d3.line().x((d) => x(d.year)).y((d) => y(d.v));
    [['F', c.f], ['M', c.m]].forEach(([k, col]) => {
      svg.append('path').datum(hist.map((r) => ({ year: r.year, v: r[k] }))).attr('d', line).attr('fill', 'none').attr('stroke', col).attr('stroke-width', 2.5);
      svg.append('path').datum(P[k + '0']).attr('d', line).attr('fill', 'none').attr('stroke', col).attr('stroke-width', 1.5).attr('stroke-dasharray', '4 4').attr('opacity', 0.7);
      svg.append('path').datum(P[k]).attr('d', line).attr('fill', 'none').attr('stroke', col).attr('stroke-width', 3);
      const e = P[k][P[k].length - 1];
      svg.append('text').attr('class', 'val').attr('x', x(2030) + 6).attr('y', y(e.v) + 4).attr('fill', col).text(fmtJobs(e.v));
    });
    svg.append('text').attr('class', 'lbl').attr('x', m.l + 4).attr('y', H - m.b - 8).text('dashed: no AI effect');
    // outcome cards with icons (each icon = 250,000 jobs)
    const out = $('sim-proj-out'); out.replaceChildren();
    [['F', 'f', 'i-woman', 'Female-dominated'], ['M', 'm', 'i-man', 'Male-dominated']].forEach(([k, cls, icon, lab]) => {
      const v = P[k][5].v, v0 = P[k + '0'][5].v, diff = v - v0;
      const d = document.createElement('div'); d.className = 'so ' + cls;
      const s = document.createElement('span'); s.textContent = lab + ', 2030';
      const b = document.createElement('b'); b.textContent = (diff >= 0 ? '+' : '−') + d3.format(',')(Math.round(Math.abs(diff))) + 'k jobs';
      const s2 = document.createElement('span'); s2.textContent = `vs. no AI effect (${fmtJobs(v0)} → ${fmtJobs(v)})`;
      const ic = document.createElement('div'); ic.className = 'icons';
      const n = Math.round(v0 / 250), lost = Math.max(0, Math.round(-diff / 250));
      for (let i = 0; i < n; i++) {
        const sv = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); sv.setAttribute('viewBox', '0 0 24 32');
        if (i >= n - lost) sv.classList.add('lost');
        const u = document.createElementNS('http://www.w3.org/2000/svg', 'use'); u.setAttribute('href', '#' + icon); sv.appendChild(u); ic.appendChild(sv);
      }
      const s3 = document.createElement('span'); s3.textContent = 'Each figure: 250,000 jobs. Outlined: jobs lost to the AI effect.';
      d.append(s, b, s2, ic, s3); out.appendChild(d);
    });
  }

  /* ---------- simulator B: could we detect it? ---------- */
  let curveCache = null;
  function simulate(units, delta, sims, seed) {
    const R = rng(seed);
    const byG = d3.group(units, (u) => u.g);
    const F = byG.get('F'), M = byG.get('M'), Nn = byG.get('N') || [];
    const wm = (us) => d3.sum(us, (u) => u.w * u.d) / d3.sum(us, (u) => u.w);
    const shift = -wm(F) + wm(M) - delta; // true gap becomes -delta
    const draw = (us) => Array.from({ length: us.length }, () => us[Math.floor(R() * us.length)]);
    const res = [];
    for (let i = 0; i < sims; i++) {
      const s = [...draw(F).map((u) => ({ ...u, d: u.d + shift })), ...draw(M), ...draw(Nn)];
      const r = gapEstimate(s);
      if (!r) continue;
      const tc = tCrit(r.df);
      res.push({ gap: r.gap, det: r.gap + tc * r.se < 0 });
    }
    return res;
  }
  function simPower(U, recomputeCurve) {
    const $ = (id) => document.getElementById(id);
    const delta = +$('s-d').value; $('s-d-o').value = delta.toFixed(1);
    const units = specUnits(U, { top: 25, f: 70, m: 30, rater: 'gpt', weight: 'emp', end: '2025' }).high;
    const res = simulate(units, delta, 400, 7);
    const pow = d3.mean(res, (r) => (r.det ? 1 : 0));
    $('sim-pow').textContent = Math.round(pow * 100) + '%';
    if (!curveCache) {
      curveCache = d3.range(0, 10.5, 1).map((d) => ({ d, p: d3.mean(simulate(units, d, 200, 11), (r) => (r.det ? 1 : 0)) }));
      const i = curveCache.findIndex((q) => q.p >= 0.8);
      let mde = NaN;
      if (i > 0) { const a = curveCache[i - 1], b = curveCache[i]; mde = a.d + (0.8 - a.p) / (b.p - a.p) * (b.d - a.d); }
      $('sim-mde').textContent = isFinite(mde) ? mde.toFixed(1) : '10+';
    }
    const c = C();
    // histogram
    {
      const el = $('sim-hist');
      const { svg, W, H, m } = frame(el, 170, { t: 10, r: 8, b: 26, l: 8 });
      const x = d3.scaleLinear().domain([-16, 10]).range([m.l, W - m.r]).clamp(true);
      const bins = d3.bin().domain(x.domain()).thresholds(40).value((r) => r.gap)(res);
      const y = d3.scaleLinear().domain([0, d3.max(bins, (b) => b.length)]).range([H - m.b, m.t]);
      svg.append('g').selectAll('rect').data(bins).join('rect').attr('x', (b) => x(b.x0) + 0.5).attr('width', (b) => Math.max(0, x(b.x1) - x(b.x0) - 1))
        .attr('y', (b) => y(b.length)).attr('height', (b) => y(0) - y(b.length))
        .attr('fill', (b) => (b.length && d3.mean(b, (r) => (r.det ? 1 : 0)) >= 0.5 ? c.ai : c.n)).attr('rx', 1.5);
      svg.append('g').attr('class', 'axis').attr('transform', `translate(0,${H - m.b})`).call(d3.axisBottom(x).ticks(6).tickFormat((v) => (v > 0 ? '+' : '') + v));
      svg.append('line').attr('x1', x(0)).attr('x2', x(0)).attr('y1', m.t).attr('y2', H - m.b).attr('stroke', c.ink).attr('stroke-opacity', 0.5);
      svg.append('line').attr('x1', x(-delta)).attr('x2', x(-delta)).attr('y1', m.t).attr('y2', H - m.b).attr('stroke', c.f).attr('stroke-width', 2).attr('stroke-dasharray', '4 3');
      svg.append('text').attr('class', 'lbl').attr('x', x(-delta) - 4).attr('y', m.t + 10).attr('text-anchor', 'end').attr('fill', c.f).text('true effect');
    }
    // power curve
    {
      const el = $('sim-curve');
      const { svg, W, H, m } = frame(el, 180, { t: 14, r: 12, b: 32, l: 44 });
      const x = d3.scaleLinear().domain([0, 10]).range([m.l, W - m.r]);
      const y = d3.scaleLinear().domain([0, 1]).range([H - m.b, m.t]);
      svg.append('g').attr('class', 'grid').attr('transform', `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(4).tickSize(-(W - m.l - m.r)).tickFormat(d3.format('.0%'))).call((g) => g.selectAll('text').attr('class', 'lbl'));
      svg.append('g').attr('class', 'axis').attr('transform', `translate(0,${H - m.b})`).call(d3.axisBottom(x).ticks(10));
      svg.append('text').attr('class', 'lbl').attr('x', (m.l + W - m.r) / 2).attr('y', H - 2).attr('text-anchor', 'middle').text('true AI hit to female-dominated jobs, points a year');
      svg.append('line').attr('x1', m.l).attr('x2', W - m.r).attr('y1', y(0.8)).attr('y2', y(0.8)).attr('stroke', c.muted).attr('stroke-dasharray', '3 3');
      svg.append('text').attr('class', 'lbl').attr('x', m.l + 4).attr('y', y(0.8) - 4).text('80%: reliable detection');
      svg.append('path').datum(curveCache).attr('d', d3.line().x((d) => x(d.d)).y((d) => y(d.p)).curve(d3.curveMonotoneX)).attr('fill', 'none').attr('stroke', c.ai).attr('stroke-width', 3);
      svg.append('circle').attr('cx', x(delta)).attr('cy', y(pow)).attr('r', 6).attr('fill', c.ai).attr('stroke', c.panel).attr('stroke-width', 2);
      svg.append('rect').attr('x', m.l).attr('y', m.t).attr('width', W - m.l - m.r).attr('height', H - m.t - m.b).attr('fill', 'transparent')
        .on('pointermove', (ev) => { const [mx] = d3.pointer(ev); const d = Math.round(x.invert(mx)); const q = curveCache.find((z) => z.d === d); if (q) showTip(ev, `True effect ${q.d} points a year`, [['Detected in', Math.round(q.p * 100) + '% of simulations']]); })
        .on('pointerleave', hideTip);
    }
  }

  /* ---------- control hookups ---------- */
  function hookups(renders) {
    const [, emp, gap, fr, sl, , proj, pow] = renders;
    document.querySelectorAll('input[name=emp-mode]').forEach((i) => i.addEventListener('change', emp));
    document.querySelectorAll('input[name=gap-mode]').forEach((i) => i.addEventListener('change', gap));
    document.querySelectorAll('input[name=fx]').forEach((i) => i.addEventListener('change', fr));
    document.querySelectorAll('input[name=who-mode]').forEach((i) => i.addEventListener('change', sl));
    ['s-f', 's-m', 's-r'].forEach((id) => document.getElementById(id).addEventListener('input', proj));
    let t; document.getElementById('s-d').addEventListener('input', () => { document.getElementById('s-d-o').value = (+document.getElementById('s-d').value).toFixed(1); clearTimeout(t); t = setTimeout(pow, 60); });
  }
})();
