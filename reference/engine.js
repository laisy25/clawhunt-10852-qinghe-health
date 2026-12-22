/* 青禾科技 · 2025 年度员工健康体检：纯函数口径引擎（无 DOM、无存储、无网络）。
 * 所有数字都由 input/health.json（即 reference/data.js）按 input/README.md 的规则算出；
 * 统一用“整数十分位 + half-up”避免浮点误差。测试可单独加载 window.HealthEngine 核对。
 */
(function () {
  'use strict';

  var DATA = window.HEALTH_DATA;
  var META = DATA.meta;
  var DEPTS = META.departments;
  var TIER_LABEL = {};
  META.tiers.forEach(function (t) { TIER_LABEL[t.key] = t.label; });
  var ABNORMAL_KEYS = META.abnormal_items.map(function (x) { return x.key; });
  var ABNORMAL_LABEL = {};
  META.abnormal_items.forEach(function (x) { ABNORMAL_LABEL[x.key] = x.label; });
  var CSV_COLUMNS = META.csv.columns;
  var CSV_TEXT_COLUMNS = META.csv.text_columns;
  var CSV_FILENAME = META.csv.filename;
  var STORE_KEY = 'clawhunt-10852-notes-v1';

  function halfUp(num, den) {
    // 非负整数 half-up 取整；den > 0。
    return Math.floor((2 * num + den) / (2 * den));
  }

  function fmt1(tenths) {
    var a = Math.abs(tenths);
    return (tenths < 0 ? '-' : '') + Math.floor(a / 10) + '.' + (a % 10);
  }

  function pctText(count, total) {
    if (!total) return '—';
    return fmt1(halfUp(count * 1000, total)) + '%';
  }

  function tenths(v) {
    return Math.round(v * 10);
  }

  function bmiTenths(weightKg, heightCm) {
    var weightT = Math.round(weightKg * 10);
    return halfUp(weightT * 10000, heightCm * heightCm);
  }

  function ageGroupKey(age) {
    var groups = META.age_groups;
    for (var i = 0; i < groups.length; i += 1) {
      if (age >= groups[i].min && age <= groups[i].max) return groups[i].key;
    }
    return groups[groups.length - 1].key;
  }

  function tierLabel(key) {
    return TIER_LABEL[key] || key;
  }

  /* 对单个员工做全部判定；返回派生字段（不修改原始数据）。 */
  function classify(e) {
    var male = e.gender === '男';
    var T = META.thresholds;
    var bmiT = bmiTenths(e.weight_kg, e.height_cm);
    var bmiGrade;
    if (bmiT < T.bmi.under * 10) bmiGrade = T.bmi.labels.under;
    else if (bmiT < T.bmi.over * 10) bmiGrade = T.bmi.labels.normal;
    else if (bmiT < T.bmi.obese * 10) bmiGrade = T.bmi.labels.over;
    else bmiGrade = T.bmi.labels.obese;

    var sbp = e.sbp;
    var dbp = e.dbp;
    var bpGrade;
    if (sbp >= T.bp.ht2_sbp || dbp >= T.bp.ht2_dbp) bpGrade = T.bp.labels.ht2;
    else if (sbp >= T.bp.ht1_sbp || dbp >= T.bp.ht1_dbp) bpGrade = T.bp.labels.ht1;
    else if (sbp >= T.bp.normal_high_sbp || dbp >= T.bp.normal_high_dbp) bpGrade = T.bp.labels.normal_high;
    else bpGrade = T.bp.labels.normal;

    var fpgT = tenths(e.fpg);
    var fpgGrade;
    if (fpgT >= T.fpg.diabetes * 10) fpgGrade = T.fpg.labels.diabetes;
    else if (fpgT >= T.fpg.impaired * 10) fpgGrade = T.fpg.labels.impaired;
    else fpgGrade = T.fpg.labels.normal;

    var tcT = tenths(e.tc);
    var tgT = tenths(e.tg);
    var hdlT = tenths(e.hdl);
    var ldlT = tenths(e.ldl);
    var hdlCut = (male ? T.lipid.hdl_male : T.lipid.hdl_female) * 10;
    var lipidAbnormal = tcT >= T.lipid.tc * 10 || tgT >= T.lipid.tg * 10 || ldlT >= T.lipid.ldl * 10 || hdlT < hdlCut;

    var waistCut = male ? T.waist.male : T.waist.female;
    var waistAbnormal = e.waist_cm >= waistCut;
    var uaCut = male ? T.ua.male : T.ua.female;
    var uaAbnormal = e.ua >= uaCut;
    var altAbnormal = e.alt >= T.alt;

    var abnormal = [];
    if (bmiGrade !== T.bmi.labels.normal) abnormal.push('bmi');
    if (bpGrade === T.bp.labels.ht1 || bpGrade === T.bp.labels.ht2) abnormal.push('bp');
    if (fpgT >= T.fpg.impaired * 10) abnormal.push('fpg');
    if (lipidAbnormal) abnormal.push('lipid');
    if (waistAbnormal) abnormal.push('waist');
    if (uaAbnormal) abnormal.push('ua');
    if (altAbnormal) abnormal.push('alt');

    var metsParts = {
      waist: waistAbnormal,
      tg: tgT >= T.mets.tg * 10,
      hdl: hdlT < (male ? T.mets.hdl.male : T.mets.hdl.female) * 10,
      bp: sbp >= T.mets.bp.sbp || dbp >= T.mets.bp.dbp,
      fpg: fpgT >= T.mets.fpg * 10,
    };
    var metsCount = 0;
    Object.keys(metsParts).forEach(function (k) { if (metsParts[k]) metsCount += 1; });
    var mets = metsCount >= T.mets.min_components;

    var high = bpGrade === T.bp.labels.ht2 || fpgT >= T.fpg.diabetes * 10 || mets || abnormal.length >= 3;
    var tierKey;
    if (high) tierKey = 'high';
    else if (abnormal.length >= 2 || bpGrade === T.bp.labels.ht1 || (fpgT >= T.fpg.impaired * 10 && fpgT < T.fpg.diabetes * 10) || lipidAbnormal) tierKey = 'mid';
    else tierKey = 'low';

    // 三年趋势：2023 / 2024 取档案记录，2025 取本次体检值（BMI 由本次身高体重计算）。
    var h23 = e.history['2023'];
    var h24 = e.history['2024'];
    var trend = {
      sbp: [h23.sbp, h24.sbp, sbp],
      fpg: [tenths(h23.fpg), tenths(h24.fpg), fpgT],
      bmi: [tenths(h23.bmi), tenths(h24.bmi), bmiT],
    };
    var rising = {
      sbp: trend.sbp[0] < trend.sbp[1] && trend.sbp[1] < trend.sbp[2],
      fpg: trend.fpg[0] < trend.fpg[1] && trend.fpg[1] < trend.fpg[2],
      bmi: trend.bmi[0] < trend.bmi[1] && trend.bmi[1] < trend.bmi[2],
    };
    rising.any = rising.sbp || rising.fpg || rising.bmi;

    // 风险分：各分项权重见 meta.risk_rules.score_weights；封顶 100。
    var W = META.risk_rules.score_weights;
    var ageKey = ageGroupKey(e.age);
    var parts = {
      age: W.age[ageKey],
      bmi: W.bmi[bmiGrade === T.bmi.labels.under ? 'under' : bmiGrade === T.bmi.labels.over ? 'over' : bmiGrade === T.bmi.labels.obese ? 'obese' : 'normal'],
      bp: W.bp[bpGrade === T.bp.labels.ht2 ? 'ht2' : bpGrade === T.bp.labels.ht1 ? 'ht1' : bpGrade === T.bp.labels.normal_high ? 'normal_high' : 'normal'],
      fpg: W.fpg[fpgGrade === T.fpg.labels.diabetes ? 'diabetes' : fpgGrade === T.fpg.labels.impaired ? 'impaired' : 'normal'],
      lipid: lipidAbnormal ? W.lipid : 0,
      waist: waistAbnormal ? W.waist : 0,
      ua: uaAbnormal ? W.ua : 0,
      alt: altAbnormal ? W.alt : 0,
      mets: mets ? W.mets : 0,
      trend: (rising.sbp ? W.trend.sbp : 0) + (rising.fpg ? W.trend.fpg : 0) + (rising.bmi ? W.trend.bmi : 0),
    };
    var rawScore = 0;
    Object.keys(parts).forEach(function (k) { rawScore += parts[k]; });
    var score = Math.min(META.risk_rules.cap, rawScore);

    return {
      bmi_t: bmiT, bmi_grade: bmiGrade, bp_grade: bpGrade, fpg_t: fpgT, fpg_grade: fpgGrade,
      lipid_abnormal: lipidAbnormal, waist_abnormal: waistAbnormal, ua_abnormal: uaAbnormal, alt_abnormal: altAbnormal,
      abnormal: abnormal, abnormal_count: abnormal.length,
      mets: mets, mets_count: metsCount, mets_parts: metsParts,
      tier_key: tierKey, tier: tierLabel(tierKey), score: score, score_parts: parts,
      trend: trend, rising: rising, age_group: ageKey,
    };
  }

  var cache = null;

  function analyze() {
    if (cache) return cache;
    var rows = DATA.employees.map(function (e) {
      var d = classify(e);
      var row = {};
      Object.keys(e).forEach(function (k) { row[k] = e[k]; });
      Object.keys(d).forEach(function (k) { row[k] = d[k]; });
      return row;
    });
    rows.sort(function (a, b) {
      return (b.score - a.score) || (b.abnormal_count - a.abnormal_count) || (b.age - a.age) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
    });
    var byId = {};
    rows.forEach(function (r, i) { r.priority = i + 1; byId[r.id] = r; });
    cache = { rows: rows, byId: byId };
    return cache;
  }

  function rows() { return analyze().rows; }
  function byId(id) { return analyze().byId[id]; }

  /* 筛选：部门 / 性别 / 年龄段 / 风险分层 / 关注 / 搜索（编号子串，忽略大小写与首尾空白）。 */
  function filterRows(list, f) {
    f = f || {};
    var q = String(f.q || '').trim().toLowerCase();
    return list.filter(function (r) {
      if (f.dept && r.dept_id !== f.dept) return false;
      if (f.gender && r.gender !== f.gender) return false;
      if (f.ageGroup && r.age_group !== f.ageGroup) return false;
      if (f.tier && r.tier_key !== f.tier) return false;
      if (f.focus === 'mets' && !r.mets) return false;
      if (f.focus === 'rising' && !r.rising.any) return false;
      if (f.focus === 'bp' && !(r.bp_grade === META.thresholds.bp.labels.ht1 || r.bp_grade === META.thresholds.bp.labels.ht2)) return false;
      if (f.focus === 'glucose' && !(r.fpg_t >= META.thresholds.fpg.impaired * 10)) return false;
      if (q && r.id.toLowerCase().indexOf(q) < 0) return false;
      return true;
    }).sort(function (a, b) { return a.priority - b.priority; });
  }

  function kpis(list) {
    var n = list.length;
    var high = 0, mid = 0, low = 0, mets = 0, rising = 0, scoreSum = 0;
    var max = null, min = null;
    list.forEach(function (r) {
      if (r.tier_key === 'high') high += 1;
      else if (r.tier_key === 'mid') mid += 1;
      else low += 1;
      if (r.mets) mets += 1;
      if (r.rising.any) rising += 1;
      scoreSum += r.score;
      if (max === null || r.score > max) max = r.score;
      if (min === null || r.score < min) min = r.score;
    });
    return {
      n: n, high: high, mid: mid, low: low, mets: mets, rising: rising,
      high_rate: pctText(high, n), mid_rate: pctText(mid, n),
      mets_rate: pctText(mets, n), rising_rate: pctText(rising, n),
      mean: n ? halfUp(scoreSum * 10, n) : null, max: max, min: min,
    };
  }

  function tierCounts(list) {
    var out = { high: 0, mid: 0, low: 0 };
    list.forEach(function (r) { out[r.tier_key] += 1; });
    return out;
  }

  function abnormalCounts(list) {
    var n = list.length;
    var counts = {};
    ABNORMAL_KEYS.forEach(function (k) { counts[k] = 0; });
    list.forEach(function (r) { r.abnormal.forEach(function (k) { counts[k] += 1; }); });
    return META.abnormal_items.map(function (item) {
      return { key: item.key, label: item.label, count: counts[item.key], rate: pctText(counts[item.key], n) };
    });
  }

  /* 部门对比：只随性别 + 年龄段变化；当前部门只高亮，不缩小对比范围。 */
  function deptStats(allRows, gender, ageGroup) {
    var base = allRows.filter(function (r) {
      if (gender && r.gender !== gender) return false;
      if (ageGroup && r.age_group !== ageGroup) return false;
      return true;
    });
    return DEPTS.map(function (d) {
      var sub = base.filter(function (r) { return r.dept_id === d.id; });
      var n = sub.length;
      var high = 0, mets = 0, rising = 0, scoreSum = 0, abnSum = 0;
      sub.forEach(function (r) {
        if (r.tier_key === 'high') high += 1;
        if (r.mets) mets += 1;
        if (r.rising.any) rising += 1;
        scoreSum += r.score;
        abnSum += r.abnormal_count;
      });
      return {
        id: d.id, name: d.name, n: n, high: high, high_rate: pctText(high, n),
        high_tenths: n ? halfUp(high * 1000, n) : null,
        mean_score: n ? halfUp(scoreSum * 10, n) : null,
        mean_abn: n ? halfUp(abnSum * 10, n) : null,
        mets: mets, rising: rising,
      };
    });
  }

  /* 年度趋势：只随性别变化；血压偏高率 / 血糖偏高率 / 超重肥胖率，按 2023–2025 逐年计算。 */
  function trendStats(allRows, gender) {
    var base = allRows.filter(function (r) { return !gender || r.gender === gender; });
    var n = base.length;
    var years = META.trend.years;
    var defs = META.trend.chart_series;
    var out = { years: years, n: n, series: [] };
    defs.forEach(function (def) {
      var values = years.map(function (year) {
        var count = 0;
        base.forEach(function (r) {
          var y = String(year);
          if (def.key === 'bp') {
            if (y === '2025') { if (r.sbp >= 140 || r.dbp >= 90) count += 1; }
            else { var h = r.history[y]; if (h.sbp >= 140 || h.dbp >= 90) count += 1; }
          } else if (def.key === 'fpg') {
            var f = y === '2025' ? r.fpg_t : tenths(r.history[y].fpg);
            if (f >= 61) count += 1;
          } else if (def.key === 'bmi') {
            var b = y === '2025' ? r.bmi_t : tenths(r.history[y].bmi);
            if (b >= 240) count += 1;
          }
        });
        return { year: year, count: count, tenths: n ? halfUp(count * 1000, n) : null };
      });
      out.series.push({ key: def.key, label: def.label, rule: def.rule, values: values });
    });
    return out;
  }

  /* CSV：文本列防公式 + 全字段引号 + CRLF + BOM；数值列保持数值。 */
  function guardText(value) {
    var s = String(value);
    var stripped = s.replace(/^\s+/, '');
    if (/^[=+\-@]/.test(stripped)) return "'" + s;
    return s;
  }

  function csvCell(value, isText) {
    var s = isText ? guardText(value) : String(value);
    return '"' + s.replace(/"/g, '""') + '"';
  }

  function csvRowFor(r, notes) {
    var values = [
      r.id, r.dept, r.gender, String(r.age), r.tier, String(r.score), String(r.priority), String(r.abnormal_count),
      fmt1(r.bmi_t), r.bmi_grade, String(r.sbp), String(r.dbp), r.bp_grade,
      fmt1(r.fpg_t), r.fpg_grade, fmt1(tenths(r.tc)), fmt1(tenths(r.tg)), fmt1(tenths(r.hdl)), fmt1(tenths(r.ldl)),
      r.lipid_abnormal ? '是' : '否', String(r.waist_cm), String(r.ua), String(r.alt),
      r.mets ? '是' : '否', r.rising.any ? '是' : '否', (notes && notes[r.id]) || '',
    ];
    return values.map(function (v, i) { return csvCell(v, CSV_TEXT_COLUMNS.indexOf(i) >= 0); });
  }

  function csvText(list, notes) {
    var lines = [CSV_COLUMNS.map(function (c, i) { return csvCell(c, CSV_TEXT_COLUMNS.indexOf(i) >= 0); }).join(',')];
    list.forEach(function (r) { lines.push(csvRowFor(r, notes).join(',')); });
    return '\uFEFF' + lines.join('\r\n') + '\r\n';
  }

  /* 风险分拆解标签（详情展示用）。 */
  function scoreBreakdown(r) {
    var W = META.risk_rules.score_weights;
    return [
      { key: 'age', label: '年龄（' + r.age + ' 岁）', points: r.score_parts.age },
      { key: 'bmi', label: 'BMI（' + fmt1(r.bmi_t) + ' · ' + r.bmi_grade + '）', points: r.score_parts.bmi },
      { key: 'bp', label: '血压（' + r.bp_grade + '）', points: r.score_parts.bp },
      { key: 'fpg', label: '空腹血糖（' + fmt1(r.fpg_t) + ' · ' + r.fpg_grade + '）', points: r.score_parts.fpg },
      { key: 'lipid', label: '血脂异常', points: r.score_parts.lipid },
      { key: 'waist', label: '腰围超标', points: r.score_parts.waist },
      { key: 'ua', label: '尿酸偏高', points: r.score_parts.ua },
      { key: 'alt', label: 'ALT 偏高', points: r.score_parts.alt },
      { key: 'mets', label: '代谢综合征', points: r.score_parts.mets },
      { key: 'trend', label: '连续三年上升', points: r.score_parts.trend },
    ];
  }

  window.HealthEngine = {
    STORE_KEY: STORE_KEY,
    CSV_FILENAME: CSV_FILENAME,
    CSV_COLUMNS: CSV_COLUMNS,
    ABNORMAL_KEYS: ABNORMAL_KEYS,
    ABNORMAL_LABEL: ABNORMAL_LABEL,
    META: META,
    halfUp: halfUp,
    fmt1: fmt1,
    pctText: pctText,
    tenths: tenths,
    bmiTenths: bmiTenths,
    ageGroupKey: ageGroupKey,
    analyze: analyze,
    rows: rows,
    byId: byId,
    filterRows: filterRows,
    kpis: kpis,
    tierCounts: tierCounts,
    abnormalCounts: abnormalCounts,
    deptStats: deptStats,
    trendStats: trendStats,
    csvText: csvText,
    csvRowFor: csvRowFor,
    guardText: guardText,
    scoreBreakdown: scoreBreakdown,
  };
})();
