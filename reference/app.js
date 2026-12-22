/* 青禾健康 · 2025 年度员工体检风险分层看板：DOM 渲染、交互、本机备注与 CSV 下载。
 * 纯原生 JS；不联网、不引第三方库；所有口径数字都来自 HealthEngine。
 */
(function () {
  'use strict';

  var Engine = window.HealthEngine;
  var META = Engine.META;
  var $ = function (sel) { return document.querySelector(sel); };
  var $$ = function (sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); };

  var TIER_COLORS = { high: '#c94f3d', mid: '#c58a1e', low: '#2f8f6b' };
  var TREND_COLORS = { bp: '#c94f3d', fpg: '#c58a1e', bmi: '#0e6f63' };
  var ABNORMAL_COLORS = {
    bmi: '#0e6f63', bp: '#c94f3d', fpg: '#c58a1e', lipid: '#6b5ca5',
    waist: '#3d7ea6', ua: '#2f8f6b', alt: '#8a6d3b',
  };

  var state = {
    filters: { dept: '', gender: '', ageGroup: '', tier: '', focus: '', q: '' },
    selectedId: null,
    notes: {},
    storageOk: true,
    currentRows: [],
  };

  var ui = {
    dept: $('#dept'), gender: $('#gender'), ageGroup: $('#ageGroup'), tier: $('#tier'),
    focus: $('#focus'), q: $('#q'), reset: $('#reset'), recover: $('#recover'), recover2: $('#recover2'),
    download: $('#download'), context: $('#context'), tally: $('#tally'),
    rows: $('#rows'), listScroll: $('#listScroll'), listCard: $('#listCard'), empty: $('#empty'),
    detail: $('#detail'), noDetail: $('#noDetail'), detailCard: $('#detailCard'), back: $('#back'),
    dId: $('#dId'), dMeta: $('#dMeta'), dTags: $('#dTags'), dTier: $('#dTier'), dScore: $('#dScore'),
    dPriority: $('#dPriority'), dAbnCount: $('#dAbnCount'),
    dScoreTable: $('#dScoreTable'), dScoreNote: $('#dScoreNote'),
    dAbnormal: $('#dAbnormal'), dMets: $('#dMets'), dMetsNote: $('#dMetsNote'), dTrend: $('#dTrend'),
    noteHint: $('#noteHint'), noteInput: $('#noteInput'), noteCount: $('#noteCount'),
    saveNote: $('#saveNote'), clearNote: $('#clearNote'), noteFeedback: $('#noteFeedback'),
    tierDonut: $('#tierDonut'), tierLegend: $('#tierLegend'), tierTotal: $('#tierTotal'), tierEmpty: $('#tierEmpty'),
    abnormalBars: $('#abnormalBars'),
    trendChart: $('#trendChart'), trendLegend: $('#trendLegend'), trendScope: $('#trendScope'), trendTable: $('#trendTable'),
    deptTable: $('#deptTable'),
  };

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function svgEl(tag, attrs, text) {
    var node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    Object.keys(attrs || {}).forEach(function (k) { node.setAttribute(k, attrs[k]); });
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function clear(node) {
    while (node.firstChild) node.removeChild(node.firstChild);
  }

  function isMobile() {
    return window.matchMedia('(max-width: 1023px)').matches;
  }

  function ageLabel(key) {
    for (var i = 0; i < META.age_groups.length; i += 1) {
      if (META.age_groups[i].key === key) return META.age_groups[i].label;
    }
    return key;
  }

  function tierLabel(key) {
    for (var i = 0; i < META.tiers.length; i += 1) {
      if (META.tiers[i].key === key) return META.tiers[i].label;
    }
    return key;
  }

  /* ---------------- 本机备注 ---------------- */

  function loadNotes() {
    state.notes = {};
    state.storageOk = true;
    try {
      var raw = window.localStorage.getItem(Engine.STORE_KEY);
      if (raw) {
        try {
          var parsed = JSON.parse(raw);
          if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
            Object.keys(parsed).forEach(function (k) {
              if (typeof parsed[k] === 'string' && parsed[k].trim()) {
                state.notes[k] = parsed[k].trim().slice(0, 120);
              }
            });
          } else {
            window.localStorage.removeItem(Engine.STORE_KEY);
          }
        } catch (e) {
          state.notes = {};
          try { window.localStorage.removeItem(Engine.STORE_KEY); } catch (e2) { state.storageOk = false; }
        }
      }
    } catch (e) {
      state.notes = {};
      state.storageOk = false;
    }
  }

  function persistNotes() {
    try {
      window.localStorage.setItem(Engine.STORE_KEY, JSON.stringify(state.notes));
      state.storageOk = true;
    } catch (e) {
      state.storageOk = false;
    }
    return state.storageOk;
  }

  function noteHintText() {
    return state.storageOk
      ? '本机保存 · 不改变风险分层、风险分与优先序'
      : '存储受限 · 仅本页有效（刷新后不保留）';
  }

  /* ---------------- 筛选控件 ---------------- */

  function buildOptions() {
    var add = function (sel, value, label) {
      var opt = document.createElement('option');
      opt.value = value;
      opt.textContent = label;
      sel.appendChild(opt);
    };
    add(ui.dept, '', '全部部门');
    META.departments.forEach(function (d) { add(ui.dept, d.id, d.name); });
    add(ui.gender, '', '全部性别');
    META.gender_order.forEach(function (g) { add(ui.gender, g, g); });
    add(ui.ageGroup, '', '全部年龄段');
    META.age_groups.forEach(function (g) { add(ui.ageGroup, g.key, g.label); });
    add(ui.tier, '', '全部风险分层');
    META.tiers.forEach(function (t) { add(ui.tier, t.key, t.label); });
    add(ui.focus, '', '不限定');
    META.focus_options.forEach(function (f) { add(ui.focus, f.key, f.label); });
  }

  function syncControls() {
    ui.dept.value = state.filters.dept;
    ui.gender.value = state.filters.gender;
    ui.ageGroup.value = state.filters.ageGroup;
    ui.tier.value = state.filters.tier;
    ui.focus.value = state.filters.focus;
    ui.q.value = state.filters.q;
  }

  /* ---------------- 概览 ---------------- */

  function renderContext(rows) {
    var k = Engine.kpis(rows);
    if (!k.n) {
      ui.context.textContent = '当前范围 0 人 · 无匹配员工';
      return;
    }
    ui.context.textContent = '当前范围 ' + k.n + ' 人 · 高危 ' + k.high + ' · 中危 ' + k.mid + ' · 低危 ' + k.low;
  }

  function setKpi(name, strong, small) {
    var card = document.querySelector('[data-kpi="' + name + '"]');
    card.querySelector('strong').textContent = strong;
    card.querySelector('small').textContent = small;
  }

  function renderKpis(rows) {
    var k = Engine.kpis(rows);
    var male = 0, female = 0;
    rows.forEach(function (r) { if (r.gender === '男') male += 1; else female += 1; });
    setKpi('count', String(k.n), '男 ' + male + ' · 女 ' + female);
    setKpi('high', k.high + ' 人', '占比 ' + k.high_rate);
    setKpi('mid', k.mid + ' 人', '占比 ' + k.mid_rate);
    setKpi('mean', k.mean === null ? '—' : Engine.fmt1(k.mean),
      '最高 ' + (k.max === null ? '—' : k.max) + ' · 最低 ' + (k.min === null ? '—' : k.min));
    setKpi('mets', k.mets + ' 人', '占比 ' + k.mets_rate);
    setKpi('rising', k.rising + ' 人', '占比 ' + k.rising_rate);
  }

  /* ---------------- 风险构成（环形图） ---------------- */

  function renderTier(rows) {
    var counts = Engine.tierCounts(rows);
    var n = rows.length;
    clear(ui.tierDonut);
    ui.tierDonut.appendChild(svgEl('circle', {
      cx: 90, cy: 90, r: 62, fill: 'none', stroke: '#e6efec', 'stroke-width': 20,
    }));
    var start = 0;
    META.tier_order.forEach(function (key) {
      var count = counts[key];
      if (!count || !n) return;
      var pct = (count / n) * 100;
      var seg = svgEl('circle', {
        cx: 90, cy: 90, r: 62, fill: 'none', stroke: TIER_COLORS[key], 'stroke-width': 20,
        'stroke-dasharray': pct + ' ' + (100 - pct),
        'stroke-dashoffset': String(-start),
        pathLength: 100,
        transform: 'rotate(-90 90 90)',
        'data-tier': key, 'data-count': String(count), 'data-pct': pct.toFixed(4),
      });
      ui.tierDonut.appendChild(seg);
      start += pct;
    });
    ui.tierTotal.textContent = String(n);
    clear(ui.tierLegend);
    META.tier_order.forEach(function (key) {
      var li = el('li', 'legend-item');
      li.setAttribute('data-tier', key);
      li.setAttribute('data-count', String(counts[key]));
      li.setAttribute('data-pct', Engine.pctText(counts[key], n));
      var dot = el('span', 'dot dot-' + key);
      li.appendChild(dot);
      li.appendChild(el('span', 'lg-label', tierLabel(key)));
      li.appendChild(el('b', 'lg-count', counts[key] + ' 人'));
      li.appendChild(el('span', 'lg-pct', Engine.pctText(counts[key], n)));
      ui.tierLegend.appendChild(li);
    });
    ui.tierEmpty.hidden = n > 0;
  }

  /* ---------------- 异常项检出 ---------------- */

  function renderAbnormal(rows) {
    var items = Engine.abnormalCounts(rows);
    var n = rows.length;
    clear(ui.abnormalBars);
    items.forEach(function (item) {
      var row = el('div', 'bar-row');
      row.setAttribute('data-item', item.key);
      row.setAttribute('data-count', String(item.count));
      row.setAttribute('data-rate', item.rate);
      var head = el('div', 'bar-head');
      head.appendChild(el('span', 'bar-label', item.label));
      head.appendChild(el('span', 'bar-value', item.count + ' 人 · ' + item.rate));
      row.appendChild(head);
      var track = el('div', 'bar-track');
      var fill = el('div', 'bar-fill');
      fill.style.background = ABNORMAL_COLORS[item.key];
      fill.style.width = n && item.count ? Math.max(1.5, (item.count / n) * 100) + '%' : '0%';
      track.appendChild(fill);
      row.appendChild(track);
      ui.abnormalBars.appendChild(row);
    });
  }

  /* ---------------- 年度趋势（折线图 + 数值表） ---------------- */

  function renderTrend() {
    var stats = Engine.trendStats(Engine.rows(), state.filters.gender);
    var g = state.filters.gender;
    ui.trendScope.textContent = '当前性别范围：' + (g || '全部') + '（' + stats.n + ' 人）';

    clear(ui.trendLegend);
    stats.series.forEach(function (s) {
      var item = el('span', 'tl-item');
      var dot = el('span', 'tl-dot tl-' + s.key);
      item.appendChild(dot);
      item.appendChild(el('span', '', s.label));
      ui.trendLegend.appendChild(item);
    });

    var W = 640, H = 280;
    var L = 52, R = 584, T = 24, B = 236;
    var maxT = 0;
    stats.series.forEach(function (s) {
      s.values.forEach(function (v) { if (v.tenths !== null && v.tenths > maxT) maxT = v.tenths; });
    });
    var yMax = Math.max(20, Math.ceil((maxT / 10 + 5) / 20) * 20);
    var xOf = function (i) { return L + (i * (R - L)) / (stats.years.length - 1); };
    var yOf = function (tenths) { return B - ((tenths / 10) / yMax) * (B - T); };

    clear(ui.trendChart);
    ui.trendChart.setAttribute('data-n', String(stats.n));
    ui.trendChart.setAttribute('data-ymax', String(yMax));
    for (var i = 0; i <= 4; i += 1) {
      var val = (yMax * i) / 4;
      var y = yOf(val * 10);
      ui.trendChart.appendChild(svgEl('line', {
        x1: L, y1: y.toFixed(2), x2: R, y2: y.toFixed(2), stroke: '#e3ece9', 'stroke-width': 1,
        'data-grid': String(val),
      }));
      ui.trendChart.appendChild(svgEl('text', {
        x: L - 10, y: (y + 4).toFixed(2), 'text-anchor': 'end', class: 'axis-label',
      }, (Math.round(val * 10) / 10) + '%'));
    }
    stats.years.forEach(function (year, idx) {
      ui.trendChart.appendChild(svgEl('text', {
        x: xOf(idx).toFixed(2), y: B + 24, 'text-anchor': 'middle', class: 'axis-label',
      }, String(year)));
    });

    stats.series.forEach(function (s) {
      var pts = [];
      s.values.forEach(function (v, idx) {
        if (v.tenths === null) return;
        var x = xOf(idx), y = yOf(v.tenths);
        pts.push(x.toFixed(2) + ',' + y.toFixed(2));
        var dot = svgEl('circle', {
          cx: x.toFixed(2), cy: y.toFixed(2), r: 5, fill: TREND_COLORS[s.key], stroke: '#ffffff', 'stroke-width': 2,
          'data-series': s.key, 'data-year': String(v.year), 'data-value': String(v.tenths), 'data-count': String(v.count),
        });
        dot.appendChild(svgEl('title', {}, v.year + ' ' + s.label + ' ' + Engine.fmt1(v.tenths) + '%（' + v.count + ' 人）'));
        ui.trendChart.appendChild(dot);
      });
      ui.trendChart.appendChild(svgEl('polyline', {
        points: pts.join(' '), fill: 'none', stroke: TREND_COLORS[s.key], 'stroke-width': 2.6,
        'stroke-linejoin': 'round', 'stroke-linecap': 'round', 'data-series': s.key,
      }));
    });

    clear(ui.trendTable);
    var table = el('table', 'mini-table');
    var thead = el('thead');
    var htr = el('tr');
    ['指标', '2023', '2024', '2025'].forEach(function (t) { htr.appendChild(el('th', '', t)); });
    thead.appendChild(htr);
    table.appendChild(thead);
    var tbody = el('tbody');
    stats.series.forEach(function (s) {
      var tr = el('tr');
      tr.setAttribute('data-series', s.key);
      tr.appendChild(el('td', 'mini-label', s.label));
      s.values.forEach(function (v) {
        var td = el('td', '', Engine.fmt1(v.tenths) + '%');
        td.setAttribute('data-year', String(v.year));
        td.setAttribute('data-count', String(v.count));
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    ui.trendTable.appendChild(table);
  }

  /* ---------------- 部门对比 ---------------- */

  function renderDept() {
    var stats = Engine.deptStats(Engine.rows(), state.filters.gender, state.filters.ageGroup);
    var tbody = ui.deptTable.querySelector('tbody');
    clear(tbody);
    stats.forEach(function (d) {
      var tr = el('tr');
      tr.setAttribute('data-dept', d.id);
      if (state.filters.dept === d.id) tr.className = 'is-current';
      var nameTd = el('td', 'dept-name');
      nameTd.appendChild(el('span', '', d.name));
      if (state.filters.dept === d.id) nameTd.appendChild(el('span', 'current-tag', '当前'));
      tr.appendChild(nameTd);
      tr.appendChild(el('td', 'num', String(d.n)));
      tr.appendChild(el('td', 'num', String(d.high)));
      var rateTd = el('td', 'rate-cell');
      rateTd.setAttribute('data-high-rate', d.high_rate);
      rateTd.appendChild(el('span', 'rate-num', d.high_rate));
      var track = el('span', 'mini-track');
      var fill = el('span', 'mini-fill');
      fill.style.width = d.high_tenths === null ? '0%' : Math.min(100, d.high_tenths / 10) + '%';
      track.appendChild(fill);
      rateTd.appendChild(track);
      tr.appendChild(rateTd);
      tr.appendChild(el('td', 'num', d.mean_score === null ? '—' : Engine.fmt1(d.mean_score)));
      tr.appendChild(el('td', 'num', d.mean_abn === null ? '—' : Engine.fmt1(d.mean_abn)));
      tr.appendChild(el('td', 'num', String(d.mets)));
      tr.appendChild(el('td', 'num', String(d.rising)));
      tbody.appendChild(tr);
    });
  }

  /* ---------------- 名单 ---------------- */

  function noteFlag() {
    return el('span', 'flag note', '备');
  }

  function rowNoteCell(r) {
    var cell = el('span', 'c-note');
    if (state.notes[r.id]) cell.appendChild(noteFlag());
    return cell;
  }

  function renderList(rows) {
    clear(ui.rows);
    rows.forEach(function (r) {
      var row = el('div', 'row');
      row.setAttribute('role', 'option');
      row.setAttribute('data-id', r.id);
      row.setAttribute('aria-selected', r.id === state.selectedId ? 'true' : 'false');
      row.tabIndex = r.id === state.selectedId ? 0 : -1;
      if (r.id === state.selectedId) row.className = 'row sel';
      row.appendChild(el('span', 'c-pri', String(r.priority)));
      row.appendChild(el('span', 'c-id', r.id));
      row.appendChild(el('span', 'c-dept', r.dept));
      row.appendChild(el('span', 'c-gender', r.gender));
      row.appendChild(el('span', 'c-age', String(r.age)));
      var tierCell = el('span', 'c-tier');
      tierCell.appendChild(el('span', 'tier-badge tier-' + r.tier_key, r.tier));
      row.appendChild(tierCell);
      row.appendChild(el('span', 'c-score', String(r.score)));
      row.appendChild(el('span', 'c-abn', String(r.abnormal_count)));
      row.appendChild(rowNoteCell(r));
      row.addEventListener('click', function () { selectRow(r.id, true); });
      ui.rows.appendChild(row);
    });
    ui.empty.hidden = rows.length > 0;
  }

  function updateRowSelection() {
    $$('#rows .row').forEach(function (row) {
      var on = row.getAttribute('data-id') === state.selectedId;
      row.classList.toggle('sel', on);
      row.setAttribute('aria-selected', on ? 'true' : 'false');
      row.tabIndex = on ? 0 : -1;
    });
  }

  function focusRow(id) {
    var row = ui.rows.querySelector('.row[data-id="' + id + '"]');
    if (row) row.focus({ preventScroll: true });
    return row;
  }

  function selectRow(id, fromUser) {
    state.selectedId = id;
    updateRowSelection();
    renderDetail();
    if (fromUser) {
      focusRow(id);
      if (isMobile()) ui.detailCard.scrollIntoView({ block: 'start' });
    }
  }

  function updateTally() {
    var rows = state.currentRows;
    var noted = rows.filter(function (r) { return state.notes[r.id]; }).length;
    ui.tally.textContent = '当前名单 ' + rows.length + ' 人 · 按优先序升序 · 已备注 ' + noted + ' 人';
  }

  function updateNoteFlag(id) {
    var row = ui.rows.querySelector('.row[data-id="' + id + '"]');
    if (!row) return;
    var cell = row.querySelector('.c-note');
    if (!cell) return;
    clear(cell);
    if (state.notes[id]) cell.appendChild(noteFlag());
  }

  function moveSelection(delta, absolute) {
    var rows = state.currentRows;
    if (!rows.length) return;
    var idx = 0;
    for (var i = 0; i < rows.length; i += 1) {
      if (rows[i].id === state.selectedId) { idx = i; break; }
    }
    var next;
    if (absolute === 'home') next = 0;
    else if (absolute === 'end') next = rows.length - 1;
    else next = Math.max(0, Math.min(rows.length - 1, idx + delta));
    var id = rows[next].id;
    state.selectedId = id;
    updateRowSelection();
    renderDetail();
    var row = focusRow(id);
    if (row && isMobile()) row.scrollIntoView({ block: 'nearest' });
  }

  /* ---------------- 详情 ---------------- */

  function tag(text, cls) {
    return el('span', 'tag ' + cls, text);
  }

  function renderTags(r) {
    clear(ui.dTags);
    ui.dTags.appendChild(tag(r.tier, 'tier-tag tier-' + r.tier_key));
    if (state.notes[r.id]) ui.dTags.appendChild(tag('已有备注', 'tag-note'));
    if (r.mets) ui.dTags.appendChild(tag('代谢综合征', 'tag-mets'));
    if (r.rising.any) ui.dTags.appendChild(tag('连续三年上升', 'tag-rising'));
    if (r.bp_grade === META.thresholds.bp.labels.ht1 || r.bp_grade === META.thresholds.bp.labels.ht2) {
      ui.dTags.appendChild(tag('高血压', 'tag-bp'));
    }
    if (r.fpg_t >= META.thresholds.fpg.impaired * 10) ui.dTags.appendChild(tag('血糖异常', 'tag-fpg'));
  }

  function abnormalValue(r, key) {
    var T = META.thresholds;
    var male = r.gender === '男';
    if (key === 'bmi') return 'BMI ' + Engine.fmt1(r.bmi_t) + '（' + r.bmi_grade + '）';
    if (key === 'bp') return '血压 ' + r.sbp + '/' + r.dbp + ' mmHg（' + r.bp_grade + '）';
    if (key === 'fpg') return '空腹血糖 ' + Engine.fmt1(r.fpg_t) + ' mmol/L（' + r.fpg_grade + '）';
    if (key === 'lipid') {
      return 'TC ' + Engine.fmt1(Engine.tenths(r.tc)) + ' / TG ' + Engine.fmt1(Engine.tenths(r.tg)) +
        ' / LDL ' + Engine.fmt1(Engine.tenths(r.ldl)) + ' / HDL ' + Engine.fmt1(Engine.tenths(r.hdl)) + ' mmol/L';
    }
    if (key === 'waist') return '腰围 ' + r.waist_cm + ' cm（' + r.gender + ' ≥' + (male ? T.waist.male : T.waist.female) + ' 超标）';
    if (key === 'ua') return '尿酸 ' + r.ua + ' μmol/L（' + r.gender + ' ≥' + (male ? T.ua.male : T.ua.female) + '）';
    if (key === 'alt') return 'ALT ' + r.alt + ' U/L（≥' + T.alt + '）';
    return '';
  }

  function renderDetail(feedback) {
    var r = state.selectedId ? Engine.byId(state.selectedId) : null;
    if (!r) {
      ui.detail.hidden = true;
      ui.noDetail.hidden = false;
      return;
    }
    ui.detail.hidden = false;
    ui.noDetail.hidden = true;

    ui.dId.textContent = r.id;
    ui.dMeta.textContent = r.dept + ' · ' + r.gender + ' · ' + r.age + ' 岁 · 编号 ' + r.id;
    renderTags(r);
    ui.dTier.textContent = r.tier;
    ui.dScore.textContent = String(r.score);
    ui.dPriority.textContent = String(r.priority);
    ui.dAbnCount.textContent = String(r.abnormal_count);

    clear(ui.dScoreTable);
    var breakdown = Engine.scoreBreakdown(r);
    var raw = 0;
    breakdown.forEach(function (p) {
      raw += p.points;
      var row = el('div', 'score-row');
      row.setAttribute('data-part', p.key);
      row.setAttribute('data-points', String(p.points));
      row.appendChild(el('span', 'score-label', p.label));
      row.appendChild(el('span', 'score-points', p.points > 0 ? '+' + p.points : '0'));
      ui.dScoreTable.appendChild(row);
    });
    var totalRow = el('div', 'score-row total');
    totalRow.setAttribute('data-part', 'total');
    totalRow.setAttribute('data-points', String(r.score));
    totalRow.appendChild(el('span', 'score-label', '合计（封顶 100）'));
    totalRow.appendChild(el('strong', 'score-points', String(r.score)));
    ui.dScoreTable.appendChild(totalRow);
    ui.dScoreNote.textContent = raw > META.risk_rules.cap
      ? '分项原始合计 ' + raw + '，按上限 ' + META.risk_rules.cap + ' 计。'
      : '分项之和 = 风险分（上限 ' + META.risk_rules.cap + '）；优先序按「风险分 → 异常项数 → 年龄 → 编号」唯一排序。';

    clear(ui.dAbnormal);
    META.abnormal_items.forEach(function (item) {
      var on = r.abnormal.indexOf(item.key) >= 0;
      var row = el('div', 'check-row' + (on ? ' is-on' : ''));
      row.setAttribute('data-item', item.key);
      row.setAttribute('data-flag', on ? '1' : '0');
      row.appendChild(el('span', 'ck', on ? '是' : '否'));
      row.appendChild(el('span', 'ck-label', item.label));
      row.appendChild(el('span', 'ck-value', abnormalValue(r, item.key)));
      row.appendChild(el('span', 'ck-judge', on ? '异常' : '正常'));
      ui.dAbnormal.appendChild(row);
    });

    clear(ui.dMets);
    ui.dMets.setAttribute('data-mets', r.mets ? 'true' : 'false');
    ui.dMets.setAttribute('data-count', String(r.mets_count));
    var male = r.gender === '男';
    var T = META.thresholds;
    var metsItems = [
      { key: 'waist', label: '腰围', value: r.waist_cm + ' cm（' + (male ? '男 ≥90' : '女 ≥85') + '）', on: r.mets_parts.waist },
      { key: 'tg', label: '甘油三酯', value: Engine.fmt1(Engine.tenths(r.tg)) + ' mmol/L（≥1.7）', on: r.mets_parts.tg },
      { key: 'hdl', label: '高密度脂蛋白', value: Engine.fmt1(Engine.tenths(r.hdl)) + ' mmol/L（' + (male ? '男 <1.0' : '女 <1.3') + '）', on: r.mets_parts.hdl },
      { key: 'bp', label: '血压', value: r.sbp + '/' + r.dbp + ' mmHg（≥130/85）', on: r.mets_parts.bp },
      { key: 'fpg', label: '空腹血糖', value: Engine.fmt1(r.fpg_t) + ' mmol/L（≥6.1）', on: r.mets_parts.fpg },
    ];
    metsItems.forEach(function (m) {
      var row = el('div', 'mets-item' + (m.on ? ' is-on' : ''));
      row.setAttribute('data-part', m.key);
      row.setAttribute('data-flag', m.on ? '1' : '0');
      row.appendChild(el('span', 'ck', m.on ? '是' : '否'));
      row.appendChild(el('span', 'ck-label', m.label));
      row.appendChild(el('span', 'ck-value', m.value));
      ui.dMets.appendChild(row);
    });
    ui.dMetsNote.textContent = '满足 ' + r.mets_count + ' / 5 项 → ' + (r.mets ? '代谢综合征成立' : '不成立');

    clear(ui.dTrend);
    var trendRows = [
      { key: 'sbp', label: '收缩压（mmHg）', vals: r.trend.sbp, rising: r.rising.sbp, fmt: function (v) { return String(v); } },
      { key: 'fpg', label: '空腹血糖（mmol/L）', vals: r.trend.fpg, rising: r.rising.fpg, fmt: function (v) { return Engine.fmt1(v); } },
      { key: 'bmi', label: 'BMI（kg/m²）', vals: r.trend.bmi, rising: r.rising.bmi, fmt: function (v) { return Engine.fmt1(v); } },
    ];
    trendRows.forEach(function (t) {
      var row = el('div', 'trend-row' + (t.rising ? ' is-rising' : ''));
      row.setAttribute('data-metric', t.key);
      row.setAttribute('data-rising', t.rising ? '1' : '0');
      row.appendChild(el('span', 'tr-label', t.label));
      t.vals.forEach(function (v, i) {
        var cell = el('span', 'tr-val', t.fmt(v));
        cell.setAttribute('data-year', String(META.trend.years[i]));
        row.appendChild(cell);
      });
      row.appendChild(el('span', 'tr-flag', t.rising ? '连续上升' : '—'));
      ui.dTrend.appendChild(row);
    });

    ui.noteInput.value = state.notes[r.id] || '';
    ui.noteCount.textContent = ui.noteInput.value.length + ' / 120';
    ui.noteHint.textContent = noteHintText();
    ui.noteFeedback.textContent = feedback || '';
  }

  /* ---------------- 保存 / 清空备注 ---------------- */

  function afterNoteChange(id, feedback) {
    renderDetail(feedback);
    updateNoteFlag(id);
    updateTally();
  }

  function saveNote() {
    var id = state.selectedId;
    if (!id) return;
    var text = ui.noteInput.value.trim();
    if (text) state.notes[id] = text;
    else delete state.notes[id];
    persistNotes();
    var fb = state.storageOk ? (text ? '已保存到本机' : '已清空备注') : '存储受限 · 仅本页有效';
    afterNoteChange(id, fb);
  }

  function clearNote() {
    var id = state.selectedId;
    if (!id) return;
    delete state.notes[id];
    persistNotes();
    var fb = state.storageOk ? '已清空备注' : '存储受限 · 仅本页有效';
    afterNoteChange(id, fb);
  }

  /* ---------------- 导出 ---------------- */

  function downloadCsv() {
    if (!state.currentRows.length) return;
    var text = Engine.csvText(state.currentRows, state.notes);
    var blob = new Blob([text], { type: 'text/csv;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = Engine.CSV_FILENAME;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  /* ---------------- 总渲染 ---------------- */

  function render(rows) {
    state.currentRows = rows;
    renderContext(rows);
    renderKpis(rows);
    renderTier(rows);
    renderAbnormal(rows);
    renderTrend();
    renderDept();
    renderList(rows);
    renderDetail();
    updateTally();
    ui.download.disabled = rows.length === 0;
  }

  function applyFilters() {
    var rows = Engine.filterRows(Engine.rows(), state.filters);
    var present = false;
    for (var i = 0; i < rows.length; i += 1) {
      if (rows[i].id === state.selectedId) { present = true; break; }
    }
    if (!present) state.selectedId = rows.length ? rows[0].id : null;
    render(rows);
  }

  function resetAll() {
    state.filters = { dept: '', gender: '', ageGroup: '', tier: '', focus: '', q: '' };
    state.selectedId = null;
    syncControls();
    applyFilters();
  }

  /* ---------------- 事件 ---------------- */

  function bindEvents() {
    ui.dept.addEventListener('change', function () { state.filters.dept = ui.dept.value; applyFilters(); });
    ui.gender.addEventListener('change', function () { state.filters.gender = ui.gender.value; applyFilters(); });
    ui.ageGroup.addEventListener('change', function () { state.filters.ageGroup = ui.ageGroup.value; applyFilters(); });
    ui.tier.addEventListener('change', function () { state.filters.tier = ui.tier.value; applyFilters(); });
    ui.focus.addEventListener('change', function () { state.filters.focus = ui.focus.value; applyFilters(); });
    ui.q.addEventListener('input', function () { state.filters.q = ui.q.value; applyFilters(); });
    ui.reset.addEventListener('click', resetAll);
    ui.recover.addEventListener('click', resetAll);
    ui.recover2.addEventListener('click', resetAll);
    ui.download.addEventListener('click', downloadCsv);
    ui.saveNote.addEventListener('click', saveNote);
    ui.clearNote.addEventListener('click', clearNote);
    ui.noteInput.addEventListener('input', function () {
      ui.noteCount.textContent = ui.noteInput.value.length + ' / 120';
    });
    ui.back.addEventListener('click', function () {
      var id = state.selectedId;
      if (isMobile()) ui.listCard.scrollIntoView({ block: 'start' });
      var row = focusRow(id);
      if (row && isMobile()) row.scrollIntoView({ block: 'nearest' });
    });

    ui.rows.addEventListener('keydown', function (evt) {
      var target = evt.target;
      if (!target || !target.classList || !target.classList.contains('row')) return;
      if (evt.key === 'ArrowDown') { evt.preventDefault(); moveSelection(1); }
      else if (evt.key === 'ArrowUp') { evt.preventDefault(); moveSelection(-1); }
      else if (evt.key === 'Home') { evt.preventDefault(); moveSelection(0, 'home'); }
      else if (evt.key === 'End') { evt.preventDefault(); moveSelection(0, 'end'); }
      else if (evt.key === 'Enter' || evt.key === ' ') {
        evt.preventDefault();
        var id = target.getAttribute('data-id');
        if (id) selectRow(id, false);
      }
    });
  }

  function init() {
    loadNotes();
    buildOptions();
    syncControls();
    bindEvents();
    applyFilters();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
