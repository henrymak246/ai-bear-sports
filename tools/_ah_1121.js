/* tools/_ah_1120.js — 11-21 池澳彩即时盘+大小盘(出奇 13:54 快照) + 三公司互证(_ahfund_1121.json)
   20 场: 竞彩周六003-022(日职1+澳超1+英超6+英冠1+意甲2+德甲4+荷甲1+西甲1+法甲1)
   用法: node tools/_ah_1121.js */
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
const SNAP = '_cq_odds_snap_1121_1354.json';
const latest = indexSnap(SNAP);
const pool = [
 [
  '周六003',
  '大阪钢巴',
  '冈山绿雉',
  14578340
 ],
 [
  '周六004',
  '布里斯班狮吼',
  '悉尼FC',
  14691057
 ],
 [
  '周六005',
  '曼彻斯特城',
  '富勒姆',
  14586540
 ],
 [
  '周六006',
  '米尔沃尔',
  '女王公园巡游者',
  14604793
 ],
 [
  '周六007',
  '科莫',
  '卡利亚里',
  14552254
 ],
 [
  '周六008',
  '门兴格拉德巴赫',
  '多特蒙德',
  14617885
 ],
 [
  '周六009',
  '埃尔沃斯贝格',
  '弗赖堡',
  14618124
 ],
 [
  '周六010',
  '法兰克福',
  '霍芬海姆',
  14617872
 ],
 [
  '周六011',
  '柏林联合',
  'RB莱比锡',
  14617881
 ],
 [
  '周六012',
  '伯恩茅斯',
  '诺丁汉森林',
  14586494
 ],
 [
  '周六013',
  '托特纳姆热刺',
  '伊普斯维奇',
  14586552
 ],
 [
  '周六014',
  '阿斯顿维拉',
  '桑德兰',
  14586472
 ],
 [
  '周六015',
  '考文垂',
  '水晶宫',
  14586578
 ],
 [
  '周六016',
  '切尔西',
  '利兹联',
  14586506
 ],
 [
  '周六017',
  '奈梅亨',
  '埃因霍温',
  14568250
 ],
 [
  '周六018',
  '帕尔马',
  '罗马',
  14552224
 ],
 [
  '周六019',
  '纽卡斯尔联',
  '阿森纳',
  14587141
 ],
 [
  '周六020',
  '沙尔克04',
  '斯图加特',
  14617893
 ],
 [
  '周六021',
  '塞维利亚',
  '皇家贝蒂斯',
  14614633
 ],
 [
  '周六022',
  '摩纳哥',
  '欧塞尔',
  14562118
 ]
];
const out = {}, fund = {};
const mapper = fundMapper(path.join(__dirname, SNAP));
for (const [id, h, a, eventId] of pool) {
  out[id] = { home: h, away: a, eventId, ah: shape(latest, eventId, false), ou: shape(latest, eventId, true) };
  const f = mapper(eventId);
  if (f) fund[id] = f;
}
fs.writeFileSync(path.join(__dirname, '_ah_1121.json'), JSON.stringify(out, null, 1), 'utf8');
fs.writeFileSync(path.join(__dirname, '_ahfund_1121.json'), JSON.stringify(fund, null, 1), 'utf8');
console.log('✓ ' + Object.keys(out).length + ' 场 → _ah_1121.json / _ahfund_1121.json');
for (const [k, v] of Object.entries(out)) {
  const f = fund[k];
  console.log(k, v.ah ? v.ah.name + ' 主' + v.ah.home + '/客' + v.ah.away : 'noAH', '| OU', v.ou ? v.ou.line : '-', '| fund', f ? (f.signal + ' side=' + f.side + ' str=' + f.strength + ' move=' + f.move) : 'none');
}
