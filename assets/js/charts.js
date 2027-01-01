/* 火羽事件数字档案 · ECharts 图表 */
(function () {
  'use strict';
  const D = window.HUOYU_DATA;
  if (!D || !window.echarts) return;

  const C = {
    paper: '#F4EBDD', ink: '#2A2118', soft: '#5B4A3A', mute: '#8A7864',
    ember: '#B85C38', flame: '#D98A3E', gold: '#D4A45A', smoke: '#8C7F70',
    darkInk: '#F5E9D5', darkMute: 'rgba(245,233,213,.55)'
  };
  const nf = new Intl.NumberFormat('zh-CN');
  const fmtN = (n) => (n == null ? '—' : nf.format(n));
  const bjt = (s) => new Date(s + 'T00:00:00+08:00').getTime();
  const fmtTime = new Intl.DateTimeFormat('zh-CN', { timeZone: 'Asia/Shanghai', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false });
  const fmtDate = (ms) => fmtTime.format(new Date(ms));
  const ymParts = new Intl.DateTimeFormat('zh-CN', { timeZone: 'Asia/Shanghai', year: 'numeric', month: '2-digit' });
  const fmtYM = (ms) => { const parts = ymParts.formatToParts(new Date(ms)); const y = parts.find((p) => p.type === 'year').value; const m = parts.find((p) => p.type === 'month').value; return y + '-' + m; };
  const charts = {};

  const baseTooltip = {
    backgroundColor: 'rgba(42,33,24,.96)', borderColor: 'rgba(244,235,221,.16)',
    textStyle: { color: '#F7EEDC', fontSize: 12 }, confine: true,
    extraCssText: 'box-shadow: 0 8px 24px rgba(0,0,0,.22); border-radius: 3px;'
  };

  function register(id, option) {
    const el = document.getElementById(id);
    if (!el) return null;
    const chart = echarts.init(el, null, { renderer: 'canvas' });
    chart.setOption(option);
    charts[id] = chart;
    return chart;
  }

  /* ---------- Fan curve ---------- */
  function fanWindow(range) {
    const all = D.fans.series.filter((p) => p[1] != null);
    let start = all[0][0], end = all[all.length - 1][0];
    if (range === '2022') { start = bjt('2022-08-01'); end = bjt('2023-02-15'); }
    if (range === '2026') { start = bjt('2026-08-01'); end = bjt('2026-12-20'); }
    return { start, end };
  }
  function fanY(range) {
    const w = fanWindow(range);
    const vals = D.fans.series.filter((p) => p[1] != null && p[0] >= w.start && p[0] <= w.end).map((p) => p[1]);
    if (!vals.length) return { min: 0, max: 300000 };
    if (range === 'all') return { min: 0, max: Math.ceil(Math.max(...vals) / 20000) * 20000 };
    const min = Math.floor(Math.min(...vals) * 0.95 / 1000) * 1000;
    const max = Math.ceil(Math.max(...vals) * 1.04 / 1000) * 1000;
    return { min: Math.max(0, min), max };
  }
  function initFan() {
    const compact = window.matchMedia('(max-width: 600px)').matches;
    const marks = [
      { name: '2022 生日回\n千舰争议', xAxis: bjt('2022-10-12') },
      { name: '2026 生日回', xAxis: bjt('2026-10-12') },
      { name: '万舰', xAxis: bjt('2026-11-05') }
    ];
    const w = fanWindow('all');
    const y = fanY('all');
    const chart = register('fanChart', {
      animationDuration: 900,
      tooltip: Object.assign({}, baseTooltip, {
        trigger: 'axis',
        formatter: (ps) => {
          const p = (ps || []).find((x) => x.value && x.value[1] != null);
          if (!p) return '';
          return '<div style="font-size:11px;color:#D9BE91;margin-bottom:4px">' + fmtDate(p.value[0]) + '</div><div style="font-size:16px;font-family:Georgia,serif">' + fmtN(p.value[1]) + ' <span style="font-size:11px;font-family:Microsoft YaHei;color:#D9BE91">粉丝</span></div>';
        }
      }),
      grid: compact ? { left: 48, right: 16, top: 32, bottom: 36 } : { left: 58, right: 26, top: 32, bottom: 40 },
      xAxis: {
        type: 'time', min: w.start, max: w.end, boundaryGap: false,
        axisLine: { lineStyle: { color: 'rgba(42,33,24,.25)' } },
        axisTick: { show: false },
        axisLabel: { color: C.mute, fontSize: 10, hideOverlap: true, formatter: (v) => fmtYM(v) },
        splitNumber: compact ? 4 : 6,
        splitLine: { show: false }
      },
      yAxis: {
        type: 'value', min: y.min, max: y.max, scale: true,
        axisLine: { show: false }, axisTick: { show: false },
        axisLabel: { color: C.mute, fontSize: 10, formatter: (v) => (v / 10000).toFixed(1).replace(/\.0$/, '') + '万' },
        splitLine: { lineStyle: { color: 'rgba(42,33,24,.10)', type: 'dashed' } }
      },
      series: [{
        name: '粉丝数', type: 'line', data: D.fans.series, smooth: 0.22, showSymbol: false, connectNulls: false,
        lineStyle: { color: C.ember, width: 2.2, shadowColor: 'rgba(217,138,62,.36)', shadowBlur: 9, shadowOffsetY: 3 },
        itemStyle: { color: C.ember },
        areaStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: 'rgba(217,138,62,.28)' }, { offset: 1, color: 'rgba(217,138,62,.02)' }]) },
        markLine: {
          silent: true, symbol: 'none', animation: false,
          lineStyle: { color: 'rgba(42,33,24,.34)', type: 'dashed', width: 1 },
          label: { show: true, position: 'insideEndTop', distance: 5, color: C.soft, fontFamily: 'Microsoft YaHei', fontSize: 10, lineHeight: 14, formatter: (p) => p.name },
          data: marks
        }
      }]
    });
    return chart;
  }
  function setFanRange(range) {
    const chart = charts.fanChart;
    if (!chart) return;
    const w = fanWindow(range), y = fanY(range);
    chart.setOption({ xAxis: { min: w.start, max: w.end }, yAxis: { min: y.min, max: y.max } });
  }

  /* ---------- Content roles by year ---------- */
  function initRoles() {
    const groups = Object.keys(D.meta.roleGroupCounts);
    const colors = ['#B7A896', '#D26F49', '#E6B567', '#9C8167', '#F2D09B', '#C7B8A4'];
    const years = ['2022', '2026'];
    const series = groups.map((g, i) => ({
      name: g, type: 'bar', stack: 'total', barWidth: '42%',
      itemStyle: { color: colors[i % colors.length] },
      emphasis: { focus: 'series' },
      data: years.map((y) => D.videos.filter((v) => v.year === y && v.roleGroup === g).length)
    }));
    register('roleChart', {
      animationDuration: 800,
      color: colors,
      tooltip: Object.assign({}, baseTooltip, { trigger: 'axis', axisPointer: { type: 'shadow' }, formatter: (ps) => {
        const arr = ps || []; if (!arr.length) return '';
        const total = arr.reduce((s, p) => s + (p.value || 0), 0);
        return '<div style="font-family:Georgia,serif;font-size:14px;margin-bottom:5px">' + arr[0].axisValue + ' 年发布 · ' + total + ' 条</div>' + arr.filter((p) => p.value).map((p) => '<div style="display:flex;justify-content:space-between;gap:24px;font-size:11px"><span>' + p.marker + p.seriesName + '</span><span>' + p.value + '</span></div>').join('');
      } }),
      legend: { top: 0, left: 0, itemWidth: 10, itemHeight: 10, itemGap: 12, textStyle: { color: C.darkMute, fontSize: 10 }, data: groups },
      grid: { left: 46, right: 22, top: 58, bottom: 30 },
      xAxis: { type: 'category', data: ['2022年发布', '2026年发布'], axisLine: { lineStyle: { color: 'rgba(244,235,221,.25)' } }, axisTick: { show: false }, axisLabel: { color: C.darkMute, fontSize: 11 } },
      yAxis: { type: 'value', minInterval: 1, axisLabel: { color: C.darkMute, fontSize: 10 }, splitLine: { lineStyle: { color: 'rgba(244,235,221,.10)', type: 'dashed' } } },
      series
    });
  }

  /* ---------- Top views ---------- */
  function initTop() {
    const top = [...D.videos].sort((a, b) => (b.views || 0) - (a.views || 0)).slice(0, 8).reverse();
    const labels = top.map((v) => v.title.length > 20 ? v.title.slice(0, 20) + '…' : v.title);
    const data2022 = top.map((v) => v.year === '2022' ? v.views : null);
    const data2026 = top.map((v) => v.year === '2026' ? v.views : null);
    register('topChart', {
      animationDuration: 800,
      tooltip: Object.assign({}, baseTooltip, { trigger: 'axis', axisPointer: { type: 'shadow' }, formatter: (ps) => {
        const p = (ps || []).find((x) => x.value != null); if (!p) return '';
        const v = top[p.dataIndex];
        return '<div style="font-family:Microsoft YaHei;font-size:12px;line-height:1.7;max-width:280px;white-space:normal">' + v.title + '<br><span style="color:#D9BE91;font-family:Georgia,serif;font-size:17px">' + fmtN(v.views) + '</span> 播放 · ' + v.year + '年发布<br><span style="font-size:10px;color:#D9BE91">' + v.roleGroup + '</span></div>';
      } }),
      legend: { top: 0, right: 0, itemWidth: 10, itemHeight: 10, textStyle: { color: C.darkMute, fontSize: 10 }, data: ['2022', '2026'] },
      grid: { left: 190, right: 62, top: 28, bottom: 26 },
      xAxis: { type: 'value', axisLabel: { color: C.darkMute, fontSize: 9, formatter: (v) => (v / 10000).toFixed(0) + '万' }, splitLine: { lineStyle: { color: 'rgba(244,235,221,.10)', type: 'dashed' } } },
      yAxis: { type: 'category', data: labels, axisLine: { show: false }, axisTick: { show: false }, axisLabel: { color: C.darkMute, fontSize: 10, width: 170, overflow: 'truncate' } },
      series: [
        { name: '2022', type: 'bar', stack: 'views', barWidth: '52%', data: data2022, itemStyle: { color: '#B7A896' }, label: { show: true, position: 'right', color: C.darkInk, fontSize: 9, formatter: (p) => p.value ? (p.value / 10000).toFixed(0) + '万' : '' } },
        { name: '2026', type: 'bar', stack: 'views', data: data2026, itemStyle: { color: '#D26F49' }, label: { show: true, position: 'right', color: C.darkInk, fontSize: 9, formatter: (p) => p.value ? (p.value / 10000).toFixed(0) + '万' : '' } }
      ]
    });
  }

  /* ---------- Relation evidence graph ---------- */
  function initGraph() {
    const g = D.relations.graph;
    const cats = ['已确认边', '2022 粉丝系列', '2026 历史整理', '已收录源节点'];
    const colors = ['#B85C38', '#8C7F70', '#D4A45A', '#F7EEDD'];
    const nodes = g.nodes.map((n) => {
      const ci = Math.max(0, cats.indexOf(n.category));
      const external = n.external;
      return {
        name: n.id, displayName: n.name, title: n.title, external, category: ci,
        symbolSize: n.symbolSize,
        itemStyle: { color: colors[ci], borderColor: external ? '#B85C38' : '#F7EEDD', borderWidth: external ? 1.8 : 1.2, shadowBlur: ci === 0 ? 16 : 7, shadowColor: ci === 0 ? 'rgba(184,92,56,.45)' : 'rgba(42,33,24,.18)' },
        label: { color: '#2A2118', fontSize: 10 }
      };
    });
    const links = g.edges.map((e) => ({
      source: e.source, target: e.target, relation: e.relation, kind: e.kind,
      lineStyle: e.lineStyle, symbol: e.symbol, label: { show: false }
    }));
    register('relationGraph', {
      animationDuration: 900,
      tooltip: Object.assign({}, baseTooltip, {
        formatter: (p) => {
          if (p.dataType === 'edge') return '<div style="font-size:11px;line-height:1.7"><b>' + p.data.relation + '</b><br>' + (p.data.kind === 'confirmed' ? '原表信息来源字段，已确认。' : '仅简介中的BVID文本关联；不表示传播方向。') + '</div>';
          const d = p.data;
          return '<div style="font-family:Microsoft YaHei;font-size:11px;line-height:1.7;max-width:280px;white-space:normal"><b>' + d.title + '</b><br><span style="color:#D9BE91;font-family:Consolas,monospace;font-size:10px">' + d.name + '</span><br>' + (d.external ? '已收录源节点；不属45条主候选。' : '45条主候选之一。') + '</div>';
        }
      }),
      series: [{
        type: 'graph', layout: 'force', data: nodes, links: links,
        categories: cats.map((name) => ({ name })),
        roam: true, draggable: true, focusNodeAdjacency: false,
        force: { repulsion: 520, edgeLength: [110, 185], gravity: 0.09, friction: 0.24 },
        left: '5%', right: '7%', top: '6%', bottom: '6%',
        label: { show: true, position: 'right', formatter: (p) => p.data.displayName, fontSize: 10, fontFamily: 'Microsoft YaHei', color: '#2A2118', backgroundColor: 'rgba(251,246,236,.82)', padding: [2, 4], borderRadius: 2 },
        lineStyle: { color: '#9D8C78', width: 1.2, type: 'dashed', opacity: 0.9, curveness: 0.1 },
        emphasis: { focus: 'adjacency', lineStyle: { width: 2.2 }, label: { fontWeight: 'bold' } }
      }]
    });
  }

  function initAll() {
    initFan();
    initRoles();
    initTop();
    initGraph();
    window.addEventListener('resize', () => { Object.values(charts).forEach((c) => c && c.resize()); });
  }

  window.HuoyuCharts = { initAll, setFanRange, charts };
})();
