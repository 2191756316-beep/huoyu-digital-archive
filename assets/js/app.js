/* 火羽事件数字档案 · 交互、档案、时间线与证据面板 */
(function () {
  'use strict';
  const D = window.HUOYU_DATA;
  if (!D) return;
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => Array.from(root.querySelectorAll(s));
  const nf = new Intl.NumberFormat('zh-CN');
  const fmt = (n) => (n == null ? '—' : nf.format(n));
  const compact = (n) => {
    if (n == null) return '—';
    if (n >= 100000000) return (n / 100000000).toFixed(1).replace(/\.0$/, '') + '亿';
    if (n >= 10000) return (n / 10000).toFixed(n >= 100000 ? 0 : 1).replace(/\.0$/, '') + '万';
    return nf.format(n);
  };
  const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const evClass = (g) => g === '有字幕文本' ? 'ev-has' : g === '字幕质量有限' ? 'ev-limited' : 'ev-shallow';

  /* ---------- hero stats ---------- */
  function initHero() {
    const c = D.meta.counts;
    const map = { statVideos: c.videos, statFans: c.fans, statSubtitles: c.subtitlesSaved, statEdges: c.confirmedEdges, statSources: c.sourceNodes };
    Object.keys(map).forEach((id) => { const el = document.getElementById(id); if (el) el.textContent = fmt(map[id]); });
  }

  /* ---------- timeline ---------- */
  function renderTimeline() {
    const map = { '2022': $('#timeline2022'), '2026': $('#timeline2026') };
    D.events.forEach((e) => {
      const el = map[e.phase]; if (!el) return;
      const cls = e.status === '数据快照' ? ' status-data' : e.status === '待核实线索' ? ' status-pending' : '';
      const src = (e.sources || []).map((s) => s.bvid
        ? '<a href="' + esc(s.url) + '" target="_blank" rel="noopener">' + esc(s.label) + ' ↗</a>'
        : '<span>' + esc(s.label) + '</span>').join('');
      el.insertAdjacentHTML('beforeend', '<article class="timeline-item' + cls + '"><div class="timeline-date"><time>' + esc(e.date) + '</time><span class="timeline-tag">' + esc(e.tag) + '</span></div><h3>' + esc(e.title) + '</h3><p>' + esc(e.text) + '</p><div class="timeline-sources">' + src + '<span class="timeline-status">' + esc(e.status) + '</span></div></article>');
    });
    $$('[data-timeline-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const f = btn.dataset.timelineFilter;
        $$('[data-timeline-filter]').forEach((b) => b.classList.toggle('is-active', b === btn));
        $$('[data-phase-col]').forEach((col) => { col.hidden = f !== 'all' && col.dataset.phaseCol !== f; });
      });
    });
  }

  /* ---------- narrative ---------- */
  function quoteCard(q) {
    return '<div class="quote-item"><blockquote>' + esc(q.quote) + '</blockquote><div class="quote-meta"><a href="https://www.bilibili.com/video/' + esc(q.bvid) + '/" target="_blank" rel="noopener">' + esc(q.bvid) + ' ↗</a><span class="quote-note">' + esc(q.note) + '</span></div></div>';
  }
  function renderNarrative() {
    const map = { narrative2022: D.narrative.y2022, narrative2026: D.narrative.y2026, narrativeCritique: D.narrative.critique };
    Object.keys(map).forEach((id) => { const el = document.getElementById(id); if (el) el.innerHTML = map[id].map(quoteCard).join(''); });
    const note = document.getElementById('narrativeNote'); if (note) note.textContent = D.narrative.note;
  }

  /* ---------- 2022 live moments ---------- */
  function renderHinomeMoments() {
    const el = document.getElementById('hinomeMoments');
    if (!el || !D.hinomeMoments) return;
    el.innerHTML = D.hinomeMoments.map((m) => {
      const data = m.type === '舰长里程碑';
      const quote = data ? '<p class="live-quote">' + esc(m.zh) + '</p>' : '<p class="live-quote">“' + esc(m.zh) + '”</p>';
      return '<article class="live-card reveal' + (data ? ' live-data' : '') + '"><div class="live-meta"><span>' + esc(m.id) + ' · ' + esc(m.date) + '</span><span>' + esc(m.timecode) + '</span></div>' + quote + '<div class="live-foot"><span>舰长数 ' + (m.guard == null ? '—' : fmt(m.guard)) + ' · ' + esc(m.type) + '</span><a href="' + esc(m.url) + '" target="_blank" rel="noopener">回放定位 ↗</a></div></article>';
    }).join('');
  }

  /* ---------- first-pass coding summary ---------- */
  function renderCodingSummary() {
    const s = D.codingSummary; const el = document.getElementById('codingGrid'); if (!s || !el) return;
    const rows = (obj) => Object.keys(obj).map((k) => '<div class="coding-row"><span>' + esc(k) + '</span><strong>' + esc(obj[k]) + '</strong></div>').join('');
    const note = document.getElementById('codingNote'); if (note && s.note) note.textContent = s.note;
    const stance = Object.keys(s.stanceOverall || {}).map((k) => k + ' ' + s.stanceOverall[k]).join(' · ');
    el.innerHTML = '<article class="coding-card coding-overall"><h4>总体 · 主框架</h4><div class="coding-list">' + rows(s.mainOverall) + '</div><p class="coding-foot">立场：' + esc(stance) + '</p></article>' +
      '<article class="coding-card"><h4>2022 年发布 · 主框架</h4><div class="coding-list">' + rows(s.mainByYear['2022'] || {}) + '</div></article>' +
      '<article class="coding-card"><h4>2026 年发布 · 主框架</h4><div class="coding-list">' + rows(s.mainByYear['2026'] || {}) + '</div></article>';
  }

  /* ---------- 2022/2026 public dynamics ---------- */
  function renderPublicDynamics() {
    const el = document.getElementById('publicDynamics'); const all = D.publicDynamics || []; if (!el) return;
    const wanted = ['D05','D06','D07','D10','D15','D16','D17','D18'];
    const list = wanted.map((id) => all.find((x) => x.id === id)).filter(Boolean);
    el.innerHTML = list.map((p) => '<article class="dynamic-card ' + (p.date.startsWith('2022') ? 'is-2022' : 'is-2026') + ' reveal"><div class="dynamic-date">' + esc(p.date) + ' · ' + esc(p.type) + '</div><h4>' + esc(p.topic) + '</h4><p>' + esc(p.textZh) + '</p><div class="dynamic-eng">互动：' + esc(p.interaction) + '</div><div class="dynamic-note">' + esc(p.note) + '</div></article>').join('');
  }

  /* ---------- explanation of reversal + evaluation spectrum ---------- */
  function renderWhyReversal() {
    const mechEl = document.getElementById('reversalMechanisms'); const mechs = D.mechanisms || [];
    if (mechEl) mechEl.innerHTML = mechs.map((m) => '<article class="why-card reveal"><div class="why-card-top"><span class="why-id">' + esc(m.id) + '</span><span class="why-strength">' + esc(m.strength) + '</span></div><h4>' + esc(m.name) + '</h4><p>' + esc(m.short) + '</p><p><span class="why-label">支持证据</span>' + esc(m.evidence) + '</p><p class="why-caveat"><span class="why-label">限制 / 反证</span>' + esc(m.caveat) + '</p></article>').join('');
    const sumEl = document.getElementById('evaluationSummary'); const ev = D.evaluation || {};
    if (sumEl) {
      const order = ['支持/辩护', '混合/不确定', '批评', '无法判断'];
      sumEl.innerHTML = ['2022', '2026'].map((y) => {
        const d = ev.byYear?.[y] || { n: 0, stances: {}, evidence: {} };
        const rows = order.map((s) => { const n = d.stances[s] || 0; const pct = d.n ? Math.round(100 * n / d.n) : 0; return '<div class="eval-row"><span>' + esc(s) + '</span><span class="eval-track"><span class="eval-fill" style="width:' + pct + '%"></span></span><span class="eval-count">' + n + '</span></div>'; }).join('');
        const tierLine = ['S', 'A', 'B', 'C'].map((t) => esc(t) + ' ' + (d.evidence?.[t] || 0)).join(' · ');
        return '<article class="eval-summary reveal"><h4>' + y + ' 年 · ' + d.n + ' 条评价样本</h4><div class="eval-bars">' + rows + '</div><p class="eval-tierline">证据等级：' + tierLine + '</p></article>';
      }).join('');
    }
    const changeEl = document.getElementById('evaluationChanges');
    if (changeEl) {
      const changes = ev.byYear?.['2026']?.changes || {};
      const labels = ev.changeLabels || {};
      const order = ['A', 'B', 'C', 'D', 'E', 'F', 'P', 'U'];
      changeEl.innerHTML = order.filter((code) => changes[code]).map((code) => '<span class="eval-change-chip"><b>' + esc(code) + '</b>' + esc(labels[code] || '未标注') + '<em>' + esc(changes[code]) + '</em></span>').join('');
    }
    const gridEl = document.getElementById('evaluationGrid'); const items = ev.items || [];
    if (gridEl) {
      const clip = (s, n) => { s = String(s || ''); return s.length > n ? s.slice(0, n).replace(/\s+$/, '') + '…' : s; };
      const detailText = (label, text) => text ? '<p class="eval-detail-text"><span class="eval-detail-label">' + esc(label) + '</span>' + esc(text) + '</p>' : '';
      const renderCard = (p) => {
        const self = p.selfReportQuote ? '<blockquote class="eval-self"><em>本人自述 / 片段</em>' + esc(clip(p.selfReportQuote, 140)) + '</blockquote>' : '';
        const core = p.quote ? '<p class="eval-quote">' + esc(clip(p.quote, 170)) + '</p>' : '';
        const fallback = (!p.quote && !p.selfReportQuote) ? '<p class="eval-quote">' + esc(clip(p.changeNote || p.factNote || '该条仅能确认标题、发布信息与立场轮廓。', 170)) + '</p>' : '';
        const detail = [
          detailText('评价者与署名的区别', p.evaluatorFull),
          detailText('改变类型说明', p.changeNote),
          detailText('判定依据', p.basis),
          detailText('证据与复核', p.evidenceMaterial),
          detailText('引文状态', p.quoteStatus),
          detailText('事实与解释边界', p.factNote),
          p.publisher ? detailText('发布账号', p.publisher) : '',
          p.url ? '<a class="eval-source-link" href="' + esc(p.url) + '" target="_blank" rel="noopener">打开来源 ↗</a>' : ''
        ].join('');
        return '<article class="eval-card">' +
          '<div class="eval-card-top"><span class="eval-id">' + esc(p.id) + ' · ' + esc(p.year) + '</span><span class="eval-tier tier-' + esc(String(p.tier || '').toLowerCase()) + '" title="证据等级：' + esc(p.tierLabel) + '">' + esc(p.tier) + ' · ' + esc(p.tierLabel) + '</span></div>' +
          '<h5>' + esc(p.title) + '</h5>' +
          '<p class="eval-by" title="' + esc(p.evaluatorFull || p.evaluator) + '">' + esc(p.evaluator) + '</p>' +
          '<div class="eval-tags"><span class="eval-tag stance">立场：' + esc(p.stance) + '</span><span class="eval-tag change">变化：' + esc(p.changeLabel || '未标注') + '</span></div>' +
          self + core + fallback +
          '<div class="eval-evidence">' + esc(p.evidenceShort) + '</div>' +
          (detail ? '<details class="eval-details"><summary>审计依据与限制</summary>' + detail + '</details>' : '') +
        '</article>';
      };
      let currentFilter = 'all';
      const renderCards = () => {
        const shown = items.filter((p) => currentFilter === 'all' ? true : currentFilter === 'change' ? (p.changePrimary === 'A' || p.changePrimary === 'B') : String(p.year) === currentFilter);
        gridEl.innerHTML = shown.map(renderCard).join('');
        const statusEl = document.getElementById('evaluationGridStatus');
        if (statusEl) {
          const label = currentFilter === 'all' ? '全部评价' : currentFilter === 'change' ? '自述反思 / 致歉' : currentFilter + ' 年评价';
          statusEl.textContent = '显示' + label + ' ' + shown.length + ' 条' + (currentFilter === 'change' ? '（E09、E12）' : '');
        }
      };
      $$('[data-eval-filter]').forEach((btn) => btn.addEventListener('click', () => {
        currentFilter = btn.dataset.evalFilter || 'all';
        $$('[data-eval-filter]').forEach((b) => { const active = b === btn; b.classList.toggle('is-active', active); b.setAttribute('aria-pressed', active ? 'true' : 'false'); });
        renderCards();
      }));
      renderCards();
    }
    const commentEl = document.getElementById('evaluationComments'); const comments = ev.comments || [];
    if (commentEl) commentEl.innerHTML = comments.map((c) => '<article class="eval-comment reveal"><div class="eval-meta">' + esc(c.commenter) + ' · 赞 ' + esc(c.likes) + ' · ' + esc(c.stance) + '</div><p>' + esc(c.text) + '</p><div class="eval-evidence">' + esc(c.sourceId) + ' 热评 · ' + esc(c.note) + '</div></article>').join('');
  }

  /* ---------- content comparison draft ---------- */
  function renderComparisons() {
    const el = document.getElementById('comparisonList'); const rows = D.contentComparisons || []; if (!el) return;
        el.innerHTML = rows.map((r) => '<article class="comparison-item"><div class="comparison-head"><span class="comparison-id">' + esc(r.comparison_id) + '</span><h4>' + esc(r['主题']) + '</h4></div><div class="comparison-sides"><div class="comparison-side side-2022"><span class="comparison-label">2022 材料</span><p class="comparison-quote">' + esc(r['2022关键表述']) + '</p><p class="comparison-source">' + esc(r['2022材料']) + '</p></div><div class="comparison-side side-2026"><span class="comparison-label">2026 再讲述</span><p class="comparison-quote">' + esc(r['2026关键表述']) + '</p><p class="comparison-source">' + esc(r['2026材料']) + '</p></div></div><p class="comparison-change"><strong>表述变化</strong>' + esc(r['重组/新增解释（初步）']) + '</p><p class="comparison-caveat">证据强度：' + esc(r['证据强度']) + '</p></article>').join('');
  }

  /* ---------- relations ---------- */
  function renderRelations() {
    const c = D.relations.confirmed;
    const ev = document.getElementById('confirmedEvidence');
    if (ev) ev.textContent = c.evidence;
    const src = document.getElementById('confirmedSources');
    if (src) {
      src.innerHTML = '<a class="source-chip" href="https://www.bilibili.com/video/' + esc(c.source) + '/" target="_blank" rel="noopener">原视频 ' + esc(c.source) + ' ↗</a><a class="source-chip" href="https://www.bilibili.com/video/' + esc(c.target) + '/" target="_blank" rel="noopener">引用/整合视频 ' + esc(c.target) + ' ↗</a>';
    }
    const ext = document.getElementById('externalList');
    if (ext) ext.innerHTML = D.relations.sourceNodes.map((x) => '<div class="external-item"><a href="' + esc(x.url) + '" target="_blank" rel="noopener">' + esc(x.title) + '</a><small>' + esc(x.bvid) + '</small><p>' + esc(x.up) + ' · ' + esc(x.note) + '</p></div>').join('');
    const list = document.getElementById('textRefsList');
    if (list) list.innerHTML = D.relations.textRefs.map((r) => '<div class="text-ref-row"><div><span class="ref-title">' + esc(r.citingTitle) + '</span><small>' + esc(r.citing) + ' · 简介提到 ↘</small></div><div class="ref-arrow">↘</div><div><span class="ref-title">' + esc(r.citedTitle) + (r.citedSourceNode ? '<span class="ref-external">源节点</span>' : '') + '</span><small>' + esc(r.cited) + (r.citedSourceNode ? ' · 已单独收录' : '') + '</small></div></div>').join('');
  }

  /* ---------- archive ---------- */
  const state = { q: '', year: 'all', role: 'all', evidence: 'all', sort: 'date-desc' };
  function archiveCard(v) {
    const views = v.views, likes = v.likes, shares = v.shares;
    return '<article class="archive-card" data-year="' + esc(v.year) + '" data-id="' + esc(v.bvid) + '"><div class="card-top"><span class="year-pill">' + esc(v.year) + '</span><span class="role-pill" title="' + esc(v.roleGroup) + '">' + esc(v.roleGroup) + '</span><span class="card-badge ' + evClass(v.evidenceGroup) + '" title="' + esc(v.verify) + '">' + esc(v.evidenceLabel) + '</span></div><h3 title="' + esc(v.title) + '">' + esc(v.title) + '</h3><div class="card-meta"><span class="up">' + esc(v.up) + '</span><span>' + esc(v.date.slice(0, 10)) + '</span><span>' + esc(v.duration || '—') + '</span></div><p class="card-role-line">' + (v.isOriginal ? '原表类型：' : '') + esc(v.role) + '</p><div class="card-metrics"><span>播放 <strong>' + compact(views) + '</strong></span><span>点赞 <strong>' + compact(likes) + '</strong></span><span>分享 <strong>' + compact(shares) + '</strong></span></div><div class="card-actions"><button type="button" data-open="' + esc(v.bvid) + '">查看详情</button><a href="' + esc(v.url) + '" target="_blank" rel="noopener">B站原页 ↗</a></div></article>';
  }
  function initArchiveControls() {
    const roleSel = $('#filterRole'), evSel = $('#filterEvidence');
    if (roleSel) Object.keys(D.meta.roleGroupCounts).forEach((g) => roleSel.insertAdjacentHTML('beforeend', '<option value="' + esc(g) + '">' + esc(g) + '</option>'));
    if (evSel) Object.keys(D.meta.evidenceCounts).forEach((g) => evSel.insertAdjacentHTML('beforeend', '<option value="' + esc(g) + '">' + esc(g) + '</option>'));
    const bind = (id, key) => { const el = document.getElementById(id); if (el) el.addEventListener(el.tagName === 'INPUT' ? 'input' : 'change', () => { state[key] = el.value; renderArchive(); }); };
    bind('archiveSearch', 'q'); bind('filterYear', 'year'); bind('filterRole', 'role'); bind('filterEvidence', 'evidence'); bind('sortBy', 'sort');
    const reset = $('#archiveReset');
    if (reset) reset.addEventListener('click', () => {
      state.q = ''; state.year = 'all'; state.role = 'all'; state.evidence = 'all'; state.sort = 'date-desc';
      $('#archiveSearch').value = ''; $('#filterYear').value = 'all'; $('#filterRole').value = 'all'; $('#filterEvidence').value = 'all'; $('#sortBy').value = 'date-desc';
      renderArchive();
    });
    const grid = $('#archiveGrid');
    if (grid) grid.addEventListener('click', (e) => { const btn = e.target.closest('[data-open]'); if (btn) openModal(btn.dataset.open); });
  }
  function renderArchive() {
    const q = state.q.trim().toLowerCase();
    const list = D.videos.filter((v) => {
      if (state.year !== 'all' && v.year !== state.year) return false;
      if (state.role !== 'all' && v.roleGroup !== state.role) return false;
      if (state.evidence !== 'all' && v.evidenceGroup !== state.evidence) return false;
      if (q) {
        const hay = [v.title, v.up, v.bvid, v.role, v.roleGroup, v.year].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    if (state.sort === 'date-asc') list.sort((a, b) => a.date.localeCompare(b.date));
    else if (state.sort === 'views-desc') list.sort((a, b) => (b.views || 0) - (a.views || 0));
    else list.sort((a, b) => b.date.localeCompare(a.date));
    const grid = $('#archiveGrid'), empty = $('#archiveEmpty');
    if (grid) grid.innerHTML = list.map(archiveCard).join('');
    if (empty) empty.hidden = list.length !== 0;
    const count = $('#archiveCount'); if (count) count.textContent = fmt(list.length);
    const br = $('#archiveEvidenceBreak');
    if (br) {
      const c = { '有字幕文本': 0, '字幕质量有限': 0, '仅简介或标题': 0 };
      list.forEach((v) => { c[v.evidenceGroup] = (c[v.evidenceGroup] || 0) + 1; });
      br.textContent = '有字幕文本 ' + c['有字幕文本'] + ' · 字幕质量有限 ' + c['字幕质量有限'] + ' · 仅简介或标题 ' + c['仅简介或标题'];
    }
  }

  /* ---------- modal ---------- */
  let lastFocus = null;
  function openModal(bvid) {
    const v = D.videos.find((x) => x.bvid === bvid); if (!v) return;
    const modal = $('#videoModal'), body = $('#modalBody'); if (!modal || !body) return;
    lastFocus = document.activeElement;
    const rows = [
      ['内容摘要', v.summary], ['可支持的研究分析', v.analysis], ['证据状态与核实方式', v.verify],
      ['无法核实 / 待核实', v.unverified], ['显式引用 / 来源线索（原文）', v.refs], ['备注', v.notes]
    ].filter((x) => x[1] && String(x[1]).trim());
    body.innerHTML = '<div class="modal-kicker"><span class="badge badge-clue">' + esc(v.year) + '</span><span class="badge badge-paper">' + esc(v.roleGroup) + '</span><span class="badge ' + (v.evidenceGroup === '有字幕文本' ? 'badge-confirmed' : v.evidenceGroup === '字幕质量有限' ? 'badge-clue' : 'badge-pending') + '">' + esc(v.evidenceLabel) + '</span></div><h2 id="modalTitle">' + esc(v.title) + '</h2><p class="modal-meta"><strong>' + esc(v.up) + '</strong> · ' + esc(v.date) + '<br>' + esc(v.bvid) + ' · ' + esc(v.sourceGroup) + ' · ' + (v.isOriginal ? '原表类型：' : '资料角色：') + esc(v.role) + '</p><div class="modal-stats"><div><span>播放</span><strong>' + fmt(v.views) + '</strong></div><div><span>点赞</span><strong>' + fmt(v.likes) + '</strong></div><div><span>投币</span><strong>' + fmt(v.coins) + '</strong></div><div><span>收藏</span><strong>' + fmt(v.favorites) + '</strong></div><div><span>分享</span><strong>' + fmt(v.shares) + '</strong></div><div><span>评论</span><strong>' + fmt(v.comments) + '</strong></div><div><span>弹幕</span><strong>' + fmt(v.danmaku) + '</strong></div><div><span>时长</span><strong>' + esc(v.duration || '—') + '</strong></div></div>' + rows.map((x) => '<section class="modal-section"><h4>' + esc(x[0]) + '</h4><p>' + esc(x[1]) + '</p></section>').join('') + '<div class="modal-actions"><a class="btn" href="' + esc(v.url) + '" target="_blank" rel="noopener">打开B站原页 ↗</a></div>';
    modal.hidden = false; document.body.classList.add('modal-open');
    const close = $('.modal-close', modal); if (close) close.focus();
  }
  function closeModal() {
    const modal = $('#videoModal'); if (!modal || modal.hidden) return;
    modal.hidden = true; document.body.classList.remove('modal-open');
    if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
  }

  /* ---------- nav & reveal ---------- */
  function initNav() {
    const ids = ['overview', 'fans', 'timeline', 'live', 'observe', 'archive', 'narrative', 'relations', 'method'];
    const links = $$('.site-nav a');
    if (!('IntersectionObserver' in window)) return;
    const map = new Map(links.map((a) => [a.getAttribute('href').slice(1), a]));
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { links.forEach((a) => a.classList.remove('is-active')); const a = map.get(en.target.id); if (a) a.classList.add('is-active'); } });
    }, { rootMargin: '-42% 0px -52% 0px', threshold: 0 });
    ids.forEach((id) => { const el = document.getElementById(id); if (el) io.observe(el); });
  }
  function initReveal() {
    const els = $$('.reveal'); if (!els.length) return;
    if (!('IntersectionObserver' in window)) { els.forEach((el) => el.classList.add('is-visible')); return; }
    const io = new IntersectionObserver((entries, obs) => { entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-visible'); obs.unobserve(en.target); } }); }, { rootMargin: '0px 0px -7% 0px', threshold: 0.08 });
    els.forEach((el) => io.observe(el));
  }
  function initButtons() {
    $$('[data-fan-range]').forEach((btn) => btn.addEventListener('click', () => {
      $$('[data-fan-range]').forEach((b) => b.classList.toggle('is-active', b === btn));
      if (window.HuoyuCharts) window.HuoyuCharts.setFanRange(btn.dataset.fanRange);
    }));
    const modal = $('#videoModal');
    if (modal) {
      modal.addEventListener('click', (e) => { if (e.target.closest('[data-close-modal]')) closeModal(); });
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });
    }
  }

  function init() {
    initHero(); renderTimeline(); renderHinomeMoments(); renderPublicDynamics(); renderWhyReversal(); renderNarrative(); renderCodingSummary(); renderComparisons(); renderRelations(); initArchiveControls(); renderArchive();
    initButtons(); initNav(); initReveal();
    if (window.HuoyuCharts) window.HuoyuCharts.initAll();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
