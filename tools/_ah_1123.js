/* tools/_ah_1123.js — 11-23 池三公司亚盘/大小盘(出奇 23:25 快照)
   15 场: 竞彩周一001-008 + 北单314/317/321/323/327/328/330。
   用法: node tools/_ah_1123.js */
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
const SNAP = '_cq_odds_snap_1123_2325.json';
const latest = indexSnap(SNAP);
const pool = [
  ['周一001', '奥尔格里特', '卡尔马', 13922880],
  ['周一002', '哈马比', '哥德堡', 13922876],
  ['周一003', '蒙扎', '佛罗伦萨', 14552363],
  ['周一004', '索肖', '敦刻尔克', 14571958],
  ['周一005', '布伦特福德', '埃弗顿', 14586498],
  ['周一006', '莱万特', '埃尔切', 14614619],
  ['周一007', '博塔弗戈', '圣保罗', 13915829],
  ['周一008', '圣路易斯城', '洛杉矶FC', 15141793],
  ['北单314', '布隆德比', '中日德兰', 14572868],
  ['北单317', '舍佩斯', '布加勒斯特快速', 14630207],
  ['北单321', '休达', '阿尔梅里亚', 14621047],
  ['北单323', '南特', '格勒诺布尔', 14571952],
  ['北单327', '拉普拉塔体操', '纽维尔老男孩', 15145251],
  ['北单328', '巴西国际', '维多利亚', 13915771],
  ['北单330', '桑托斯', '格雷米奥', 13915703]
];
const out = {}, fund = {};
const mapper = fundMapper(path.join(__dirname, SNAP));
for (const [id, h, a, eventId] of pool) {
  out[id] = { home: h, away: a, eventId, ah: shape(latest, eventId, false), ou: shape(latest, eventId, true) };
  const f = mapper(eventId);
  if (f) fund[id] = f;
}
fs.writeFileSync(path.join(__dirname, '_ah_1123.json'), JSON.stringify(out, null, 1), 'utf8');
fs.writeFileSync(path.join(__dirname, '_ahfund_1123.json'), JSON.stringify(fund, null, 1), 'utf8');
console.log('✓ ' + Object.keys(out).length + ' 场 → _ah_1123.json / _ahfund_1123.json');
for (const [k, v] of Object.entries(out)) {
  const f = fund[k];
  console.log(k, v.ah ? v.ah.name + ' 主' + v.ah.home + '/客' + v.ah.away : 'noAH', '| OU', v.ou ? v.ou.line + ' 大' + v.ou.over + '/小' + v.ou.under : '-', '| fund', f ? (f.signal + ' side=' + f.side + ' str=' + f.strength + ' move=' + f.move) : 'none');
}
