/* tools/_ah_1120.js — 11-22 池澳彩即时盘+大小盘(出奇 05:02 快照) + 三公司互证(_ahfund_1122.json)
   18 场: 竞彩周日001-018(韩职2+荷甲2+意甲5+英冠1+西甲4+德甲2+英超1+挪超1+法甲1)
   用法: node tools/_ah_1122.js */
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
const SNAP = '_cq_odds_snap_1122_0502.json';
const latest = indexSnap(SNAP);
const pool = [
 [
  '周日001',
  '金泉尚武',
  '济州SK FC',
  15087334
 ],
 [
  '周日002',
  '光州FC',
  '富川FC',
  15087342
 ],
 [
  '周日003',
  '特温特',
  '威廉二世',
  14568256
 ],
 [
  '周日004',
  '尤文图斯',
  '威尼斯',
  14552369
 ],
 [
  '周日005',
  '伯恩利',
  '布莱克本',
  14604789
 ],
 [
  '周日006',
  '巴塞罗那',
  '比利亚雷亚尔',
  14614613
 ],
 [
  '周日007',
  '鹿特丹斯巴达',
  '阿尔克马尔',
  14568252
 ],
 [
  '周日008',
  '博洛尼亚',
  '乌迪内斯',
  14552172
 ],
 [
  '周日009',
  '萨索洛',
  '热那亚',
  14552377
 ],
 [
  '周日010',
  '奥格斯堡',
  '美因茨',
  14617876
 ],
 [
  '周日011',
  '桑坦德竞技',
  '皇家社会',
  14614625
 ],
 [
  '周日012',
  '利物浦',
  '曼彻斯特联',
  14586534
 ],
 [
  '周日013',
  '云达不莱梅',
  '汉堡',
  14617889
 ],
 [
  '周日014',
  'AC米兰',
  '弗罗西诺内',
  14552415
 ],
 [
  '周日015',
  '萨普斯堡',
  '利勒斯特罗姆',
  13927884
 ],
 [
  '周日016',
  '亚特兰大',
  '国际米兰',
  14552238
 ],
 [
  '周日017',
  '马赛',
  '勒芒',
  14562116
 ],
 [
  '周日018',
  '赫塔菲',
  '马德里竞技',
  14614617
 ]
];
const out = {}, fund = {};
const mapper = fundMapper(path.join(__dirname, SNAP));
for (const [id, h, a, eventId] of pool) {
  out[id] = { home: h, away: a, eventId, ah: shape(latest, eventId, false), ou: shape(latest, eventId, true) };
  const f = mapper(eventId);
  if (f) fund[id] = f;
}
fs.writeFileSync(path.join(__dirname, '_ah_1122.json'), JSON.stringify(out, null, 1), 'utf8');
fs.writeFileSync(path.join(__dirname, '_ahfund_1122.json'), JSON.stringify(fund, null, 1), 'utf8');
console.log('✓ ' + Object.keys(out).length + ' 场 → _ah_1122.json / _ahfund_1122.json');
for (const [k, v] of Object.entries(out)) {
  const f = fund[k];
  console.log(k, v.ah ? v.ah.name + ' 主' + v.ah.home + '/客' + v.ah.away : 'noAH', '| OU', v.ou ? v.ou.line : '-', '| fund', f ? (f.signal + ' side=' + f.side + ' str=' + f.strength + ' move=' + f.move) : 'none');
}
