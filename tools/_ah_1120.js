/* tools/_ah_1120.js — 11-20 池澳彩即时盘+大小盘(出奇 05:04 快照) + 三公司互证(_ahfund_1120.json)
   8 场: 竞彩周五001-008(澳超1+J1 2+德乙1+荷乙1+德甲1+法甲1+西甲1)。
   用法: node tools/_ah_1120.js */
'use strict';
const fs = require('fs');
const path = require('path');
const { fundMapper } = require('./_ah_multi.js');
const NAME = { 0: '平手', 0.25: '平/半', 0.5: '半球', 0.75: '半/一', 1: '一球', 1.25: '一/球半', 1.5: '球半', 1.75: '球半/两球', 2: '两球', 2.25: '两/两球半', 2.5: '两球半' };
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
const SNAP = '_cq_odds_snap_1120_0947.json';
const latest = indexSnap(SNAP);
const pool = [
  ['周五001', '西悉尼流浪者', '阿德莱德联', 14691298],
  ['周五002', '柏太阳神', '千叶市原', 14578440],
  ['周五003', '鹿岛鹿角', '清水心跳', 14578442],
  ['周五004', '比勒菲尔德', '马格德堡', 14618168],
  ['周五005', '邓伯什', '芬洛', 14567570],
  ['周五006', '拜仁慕尼黑', '科隆', 14617862],
  ['周五007', '特鲁瓦', '勒阿弗尔', 14562126],
  ['周五008', '毕尔巴鄂竞技', '西班牙人', 14614643]
];
const out = {}, fund = {};
const mapper = fundMapper(path.join(__dirname, SNAP));
for (const [id, h, a, eventId] of pool) {
  out[id] = { home: h, away: a, eventId, ah: shape(latest, eventId, false), ou: shape(latest, eventId, true) };
  const f = mapper(eventId);
  if (f) fund[id] = f;
}
fs.writeFileSync(path.join(__dirname, '_ah_1120.json'), JSON.stringify(out, null, 1), 'utf8');
fs.writeFileSync(path.join(__dirname, '_ahfund_1120.json'), JSON.stringify(fund, null, 1), 'utf8');
console.log('✓ ' + Object.keys(out).length + ' 场 → _ah_1120.json / _ahfund_1120.json');
for (const [k, v] of Object.entries(out)) {
  const f = fund[k];
  console.log(k, v.ah ? v.ah.name + ' 主' + v.ah.home + '/客' + v.ah.away : 'noAH', '| OU', v.ou ? v.ou.line : '-', '| fund', f ? (f.signal + ' side=' + f.side + ' str=' + f.strength + ' move=' + f.move) : 'none');
}
