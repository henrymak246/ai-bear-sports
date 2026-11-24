/* tools/_patch1122_0045.js — 11-23 00:45 深夜复核(015 资金反转, 幂等) */
'use strict';
const fs = require('fs');
const path = require('path');
const { fundMapper } = require('./_ah_multi.js');
const file = path.join(__dirname, '..', 'data', 'predictions.js');
const days = require(file);
const d = days.find(x => x.date === '2026-11-22');
if (!d) throw new Error('无 2026-11-22');
const AHOLD = require('./_ah_1122.json');
const mapper = fundMapper('./tools/_cq_odds_snap_1123_0039.json');
const crs = require('./jc_crs_1122.json');
let touched = 0;
const setIf = (o, k, v) => { if (o && JSON.stringify(o[k]) !== JSON.stringify(v)) { o[k] = v; touched++; } };
const findM = id => d.matches.find(m => m.id === id);
const NAME = { 0: '平手', 0.25: '平/半', 0.5: '半球', 0.75: '半/一', 1: '一球', 1.25: '一/球半', 1.5: '球半' };
const lineName = h => h === 0 ? '平手' : (h < 0 ? '受' : '') + (NAME[Math.abs(h)] || Math.abs(h) + '球');
const fdesc = f => `${f.signal} ${f.side || '无方向'} ${f.strength}(票${JSON.stringify(f.votes)}/动${JSON.stringify(f.moves)})`;
const PICK = { '周日014': '弗罗西诺内+1', '周日015': '利勒斯特罗姆+0.25', '周日016': '国际米兰-1', '周日017': '勒芒+1.25', '周日018': '赫塔费+1' };
const STAR = { '周日014': 2, '周日015': 2, '周日016': 2, '周日017': 1, '周日018': 1 };
for (const [id, pick] of Object.entries(PICK)) {
  const m = findM(id), f = mapper(AHOLD[id].eventId), aus = f.companies && f.companies['澳彩'];
  if (aus && aus.line != null) setIf(m, 'ah', { goals: String(aus.line), name: lineName(aus.line), home: String(aus.home), away: String(aus.away) });
  setIf(m, 'ahFund', { side: f.side, strength: f.strength, move: f.move, signal: f.signal, conflict: f.conflict, soft: f.soft, votes: f.votes, moves: f.moves, companies: f.companies });
  setIf(m, 'ahPick', pick); setIf(m, 'ahConf', STAR[id]);
}
const m15 = findM('周日015');
if (m15.finalScore) throw new Error('015 已完赛, 不可按赛前补丁处理');
setIf(m15, 'direction', '放弃'); setIf(m15, 'dirTag', '弃选'); setIf(m15, 'confidence', 2);
setIf(m15, 'synthesis', String(m15.synthesis).replace(/^主胜\(★1\)/, '**弃选(00:39 资金反转)**') + ' ★00:39 三公司由 strong 主2升盘转 conflict 客2升盘(两家客队低水), 方向主胜逆资金改弃选。混选首腿利物浦00:30已开赛、北单首腿萨索洛22:00已开赛, 两张串票均锁定, 无法拆015腿, 只登记风险, 不虚减账目。');
/* 前腿已开赛=整票锁定: 数据显式标 locked, 门禁只豁免不可改票的腿 */
const bd15 = d.beidan310.legs.find(l => /萨普斯堡/.test(l.match));
if (bd15) {
  setIf(bd15, 'locked', true);
  setIf(bd15, 'note', String(bd15.note).split('★00:39')[0] + '★00:39资金翻客改弃选; 首腿009已于22:00开赛, 整票锁定不可拆, 保留票面并登记风险。');
}
const mixRow = d.betPlan.rows.find(r => /混选/.test(r.name));
if (mixRow) setIf(mixRow, 'locked', true);
/* 展示层撤015, 不改实投与金额 */
const sl = d.score3.legs.find(l => /萨普斯堡/.test(l.match));
if (sl) {
  const m16 = findM('周日016'), c = crs.find(x => x.num === '周日016'), picks = ['0:1', '1:2', '1:1'];
  setIf(sl, 'match', '周日016 亚特兰大 vs 国际米兰'); setIf(sl, 'pick', picks);
  setIf(sl, 'odds', picks.map(p => c && c.sp[p] != null ? Number(c.sp[p]).toFixed(2) : '—')); setIf(sl, 'result', null); setIf(sl, 'finalScore', null);
}
const before = d.dream7.legs.length;
setIf(d.dream7, 'legs', d.dream7.legs.filter(l => !/萨普斯堡/.test(l.match)));
if (before !== d.dream7.legs.length) {
  const odds = d.dream7.legs.reduce((n, l) => n * (Number(l.odds) || 1), 1);
  setIf(d.dream7, 'totalOdds', '约' + odds.toFixed(1) + '倍'); setIf(d.dream7, 'note', '高赔幻想关展示不投注; 00:39撤015萨普斯堡展示腿, 实投票不变。');
}
/* 腿池同步014-018 */
for (const l of d.asianPool.legs) {
  const id = Object.keys(PICK).find(x => String(l.match).startsWith(x)); if (!id) continue;
  const m = findM(id), f = m.ahFund;
  setIf(l, 'conf', m.ahConf); setIf(l, 'pick', m.ahPick);
  setIf(l, 'odds', String(m.ahPick).includes(m.home) ? m.ah.home : m.ah.away);
  setIf(l, 'note', fdesc(f) + '; ' + (id === '周日016' ? '实下, 资金仍strong客3' : id === '周日015' ? '资金反转弃选; 串票已锁只登记' : '弃选观察') + '。');
}
const card = n => (d.plan || []).find(p => p.name === n);
const c1 = card('🎯 胜平负');
if (c1) { setIf(c1, 'pct', '0胆0单选 6主侧2客侧 10弃选'); setIf(c1, 'text', String(c1.text).split('★00:39')[0] + '★00:39: 015萨普斯堡strong主2升盘→conflict客2升盘, 改弃选; 有效8场(主6客2), 弃选10场。混选/北单均已随前腿开赛锁定, 金额仍220。'); }
const c2 = card('🔵 双选方向');
if (c2) setIf(c2, 'text', String(c2.text).split('★00:39')[0] + '★00:39: 015萨普斯堡改弃选, 不再给主不败; 票面已锁风险如实留档。');
const c3 = card('🌏 亚洲让球');
if (c3) setIf(c3, 'text', String(c3.text).split('★00:39')[0] + '★00:39: 深夜国米-1仍strong客3, 单腿20保留; 014米兰strong客3维持弃选; 017互证消失仍弃选; 018 soft主3不变。');
const c5 = card('🏅 比分');
if (c5) setIf(c5, 'text', '比分只展示: 016亚特兰大0:1/1:2/1:1; 014米兰2:0/2:1/1:0; 009萨索洛0:1/1:2/0:2(已中0:2)。');
const c8 = card('💰 投注建议');
if (c8) setIf(c8, 'text', String(c8.text).split('★00:39')[0] + '★00:39: 015资金反转, 但混选首腿012及北单首腿009均已开赛, 两票不可拆, 💰220不变;  Liverpool腿也已在00:30锁票后出现资金翻客, 风险登记。');
const tag = '11-23 00:45 深夜复核(015资金反转)';
const text = '出奇00:39快照35198行: 012利物浦strong主2→strong客2(00:30已开赛, 混选与北单锁票); 015萨普斯堡strong主2升盘→conflict客2升盘, 方向改弃选, 但混选首腿012与北单首腿009均已开赛, 两票无法拆腿, 不虚减💰220。展示层比分015换016、梦想撤015。其余: 014米兰strong客3维持弃选; 016国米strong客3不变, 深夜单腿20保留; 017互证消失仍弃选; 018 soft主3不变。★教训执行: 已锁串票只能标风险, 未锁独立腿才可撤; 不把锁票损失藏到账目外。';
const i = (d.updates || []).findIndex(u => u.tag === tag);
if (i >= 0) setIf(d.updates[i], 'text', text); else { (d.updates = d.updates || []).push({ tag, text }); touched++; }
if (process.env.DRY === '1') { console.log('DRY ok', { touched, ditch: d.matches.filter(m => m.dirTag === '弃选').length, bank: d.bank.stake, dream: d.dream7.legs.length, pick15: m15.ahPick }); process.exit(0); }
fs.writeFileSync(file, '/* data/predictions.js — 每日预测数据（唯一每日变更的文件）\n   规则：新一天的对象插到数组最前（倒序）；赛后只需回填每场 finalScore 与当日 review，命中判定与统计由页面自动完成。 */\nconst PREDICTION_DAYS = ' + JSON.stringify(days, null, 1) + ';\n\nif (typeof module !== "undefined" && module.exports) { module.exports = PREDICTION_DAYS; }\n', 'utf8');
console.log('✓ 00:45 深夜复核 touched=' + touched);
