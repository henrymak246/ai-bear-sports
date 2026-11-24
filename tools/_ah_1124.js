/* tools/_ah_1124.js — 11-24 池三公司亚盘/大小盘(出奇 10:08 快照)
   10 场: 竞彩周二002-011。用法: node tools/_ah_1124.js */
'use strict';
const fs = require('fs');
const path = require('path');
const { fundMapper } = require('./_ah_multi.js');
const NAME = { 0: '平手', 0.25: '平/半', 0.5: '半球', 0.75: '半/一', 1: '一球', 1.25: '一/球半', 1.5: '球半', 1.75: '球半/两球', 2: '两球', 2.25: '两/两球半', 2.5: '两球半', 2.75: '两球半/三球', 3: '三球' };
const lineName = h => h === 0 ? '平手' : h > 0 ? (NAME[h] || h + '球') : '受' + (NAME[-h] || -h + '球');
function indexSnap(file) {
  const snap = JSON.parse(fs.readFileSync(path.join(__dirname, file), 'utf8'));
  const oddsData = snap.data.odds.data, ahData = snap.data['odds.ah'].data, ouData = snap.data['odds.ou'].data;
  const ahByOddsId = {}, ouByOddsId = {}, byEvent = {};
  for (const r of ahData) (ahByOddsId[r[0]] = ahByOddsId[r[0]] || []).push(r);
  for (const r of ouData) (ouByOddsId[r[0]] = ouByOddsId[r[0]] || []).push(r);
  for (const r of oddsData) if ([2, 5, 26].includes(r[4])) (byEvent[r[3]] = byEvent[r[3]] || {}, (byEvent[r[3]][r[4]] = byEvent[r[3]][r[4]] || []).push(r[0]));
  return { ahByOddsId, ouByOddsId, byEvent };
}
function pick(snap, byId, eventId) {
  const supMap = snap.byEvent[eventId] || {};
  for (const sup of [2, 5, 26]) {
    const rows = [];
    for (const id of supMap[sup] || []) for (const a of byId[id] || []) rows.push(a);
    if (!rows.length) continue;
    const sel = mask => rows.filter(a => (a[4] & ~1) === mask && (a[4] & 1) === 0);
    for (const pool of [sel(0x110), sel(0x130)]) {
      if (pool.length) { const a = pool[pool.length - 1]; return { line: a[1], l: +(1 + a[2]).toFixed(2), r: +(1 + a[3]).toFixed(2) }; }
    }
  }
  return null;
}
function shape(snap, eventId, ou) {
  const byId = ou ? snap.ouByOddsId : snap.ahByOddsId;
  const v = pick(snap, byId, eventId);
  if (!v) return null;
  return ou ? { line: String(v.line), over: String(v.l), under: String(v.r) }
    : { goals: String(v.line), name: lineName(v.line), home: String(v.l), away: String(v.r) };
}
const SNAP = '_cq_odds_snap_1124_1008.json';
const latest = indexSnap(SNAP);
const pool = [
  ['周二002', '大田韩亚市民', '北京国安', 14821818],
  ['周二003', '上海海港', '武里南联', 14821756],
  ['周二004', '加拉塔萨雷', '阿斯顿维拉', 14860168],
  ['周二005', '博德闪耀', 'LASK林茨', 14860116],
  ['周二006', '科莫', '雅典AEK', 14860132],
  ['周二007', 'RB莱比锡', '朗斯', 14860260],
  ['周二008', '阿森纳', '多特蒙德', 14860015],
  ['周二009', '曼彻斯特城', '那不勒斯', 14860218],
  ['周二010', '布拉迪斯拉发', '皇家贝蒂斯', 14860310],
  ['周二011', '费耶诺德', '波尔图', 14860160]
];
const out = {}, fund = {};
const mapper = fundMapper(path.join(__dirname, SNAP));
for (const [id, h, a, eventId] of pool) {
  out[id] = { home: h, away: a, eventId, ah: shape(latest, eventId, false), ou: shape(latest, eventId, true) };
  const f = mapper(eventId);
  if (f) fund[id] = f;
}
fs.writeFileSync(path.join(__dirname, '_ah_1124.json'), JSON.stringify(out, null, 1), 'utf8');
fs.writeFileSync(path.join(__dirname, '_ahfund_1124.json'), JSON.stringify(fund, null, 1), 'utf8');
console.log('✓ ' + Object.keys(out).length + ' 场 → _ah_1124.json / _ahfund_1124.json');
for (const [k, v] of Object.entries(out)) {
  const f = fund[k];
  console.log(k, v.ah ? v.ah.name + ' 主' + v.ah.home + '/客' + v.ah.away : 'noAH', '| OU', v.ou ? v.ou.line + ' 大' + v.ou.over + '/小' + v.ou.under : '-', '| fund', f ? (f.signal + ' side=' + f.side + ' str=' + f.strength + ' move=' + f.move) : 'none');
}
