/* tools/_review1123.js — 11-23 池终审(15/15 场)
   赛果由 _live1123.js 回填。终值: 方向 4红4黑 / 双选 5红3黑;
   实下敦刻尔克-0 回 36.40; 北单321让+1选1命中, 按500临场SP 4.80估算回48.00;
   💰60 估算回84.40 净+24.40(北单浮动SP以官方开奖为准)。DRY=1 只校验打印。 */
'use strict';
const fs = require('fs');
const path = require('path');
const S = require(path.join(__dirname, '..', 'stats.js'));
const J = require(path.join(__dirname, '..', 'miniprogram', 'utils', 'judge.js'));
const file = path.join(__dirname, '..', 'data', 'predictions.js');
const days = require(file);
const d = days.find(x => x.date === '2026-11-23');
if (!d) throw new Error('无 2026-11-23');
let touched = 0;
const setIf = (o, k, v) => { if (o && JSON.stringify(o[k]) !== JSON.stringify(v)) { o[k] = v; touched++; } };
const card = n => (d.plan || []).find(p => p.name === n);
const setCard = (n, v) => { const c = card(n); if (c) setIf(c, 'result', v); };
const findM = ref => {
  const s = String(ref || '');
  const byName = d.matches.find(x => s.includes(x.home) && s.includes(x.away));
  if (byName) return byName;
  const num = s.match(/(\d{3})/);
  return num ? d.matches.find(x => String(x.id).slice(-3) === num[1]) : null;
};
const normScore = s => { const m = String(s || '').match(/(\d+)\s*[:：-]\s*(\d+)/); return m ? m[1] + '-' + m[2] : null; };
function ahResult(pick, m) {
  const team = J.ahTeamOf(pick);
  const side = m.home.includes(team) || team.includes(m.home) ? 'home' : 'away';
  return J.judgeAh(pick, m.finalScore, side);
}
function bdResult(pick, handicap, score) {
  const s = S.parseScore(score), h = parseInt(handicap, 10) || 0;
  const adj = s.home + h, actual = adj > s.away ? '3' : adj < s.away ? '0' : '1';
  return { hit: String(pick).split('/').includes(actual), actual };
}
const pending = d.matches.filter(m => !m.finalScore).map(m => m.id);
if (pending.length) throw new Error('异常未完场: ' + pending.join(','));

/* ① 方向层 */
let dirH = 0, dirN = 0, dblH = 0, dblM = 0;
for (const m of d.matches) {
  const v = S.judgeDirection(m.direction, m.finalScore, m.spHandicap);
  if (v === null) continue;
  const s = S.parseScore(m.finalScore);
  dirN++; if (v === 1) dirH++;
  if (String(m.dirTag || '').includes('双选')) {
    const hit = v === 1 || s.home === s.away;
    hit ? dblH++ : dblM++;
  }
}
if (dirN !== 8 || dirH !== 4 || dblH !== 5 || dblM !== 3) throw new Error('方向统计异常 ' + [dirH, dirN, dblH, dblM].join('/'));

/* ② 亚盘腿池 15 腿 */
for (const l of d.asianPool.legs) {
  const m = findM(l.match);
  if (!m) throw new Error('腿池找不到 ' + l.match);
  setIf(l, 'finalScore', m.finalScore);
  setIf(l, 'result', ahResult(l.pick, m));
}
const count = r => d.asianPool.legs.filter(l => l.result === r).length;
const pool = { win: count('win'), winHalf: count('winHalf'), loseHalf: count('loseHalf'), push: count('push'), lose: count('lose') };
if (pool.win !== 5 || pool.winHalf !== 1 || pool.loseHalf !== 2 || pool.push !== 1 || pool.lose !== 6) throw new Error('腿池统计异常 ' + JSON.stringify(pool));

/* ③ 深夜实下亚盘敦刻尔克-0 */
const lateA = d.slot8.late.asian;
for (const l of lateA.legs) {
  const m = findM(l.match);
  setIf(l, 'finalScore', m.finalScore);
  setIf(l, 'result', ahResult(l.pick, m));
}
setIf(lateA, 'result', lateA.legs.every(l => l.result === 'win') ? 'hit' : 'miss');
if (lateA.result !== 'hit') throw new Error('实下亚盘结果异常');
setIf(d.slot8.early.asian, 'result', 'push');
setIf(d.slot8.night.asian, 'result', 'push');

/* ④ 北单321单关: 休达2-3, 让+1后3-3, 选1命中 */
let bdH = 0;
for (const l of d.beidan310.legs) {
  const m = findM(l.match);
  if (!m) throw new Error('北单找不到 ' + l.match);
  const r = bdResult(l.pick, l.handicap, m.finalScore);
  if (r.hit) bdH++;
  setIf(l, 'finalScore', m.finalScore);
  setIf(l, 'result', r.hit ? 'hit' : 'miss');
  setIf(l, 'sp3', ['2.46', '4.80', '2.58']);
}
setIf(d.beidan310, 'result', bdH === d.beidan310.legs.length ? 'hit' : 'miss');
if (bdH !== 1) throw new Error('北单应全红, 实 ' + bdH);

/* ⑤ 比分与梦想 */
let scoreHits = 0;
for (const l of d.score3.legs) {
  const m = findM(l.match);
  const hit = l.pick.some(p => normScore(p) === m.finalScore);
  if (hit) scoreHits++;
  setIf(l, 'finalScore', m.finalScore);
  setIf(l, 'result', hit ? 'hit' : 'miss');
}
setIf(d.score3, 'result', scoreHits === 3 ? 'hit' : scoreHits ? 'half' : 'miss');
if (scoreHits !== 1) throw new Error('比分应 1/3, 实 ' + scoreHits);
let dreamH = 0;
for (const l of d.dream7.legs) {
  const m = findM(l.match);
  const s = S.parseScore(m.finalScore), homePick = String(l.pick).includes(m.home);
  const h = Number(m.spHandicap) || 0;
  const adjHome = homePick ? s.home + h : s.home;
  const adjAway = homePick ? s.away : s.away - h;
  const hit = /让球主胜/.test(l.pick) ? adjHome > adjAway : adjAway > adjHome;
  if (hit) dreamH++;
  setIf(l, 'finalScore', m.finalScore);
  setIf(l, 'result', hit ? 'hit' : 'miss');
}
setIf(d.dream7, 'result', dreamH === d.dream7.legs.length ? 'hit' : dreamH ? 'half' : 'miss');
if (dreamH !== 0) throw new Error('梦想应 0/2, 实 ' + dreamH);

/* ⑥ bank / betPlan / plan */
const ret = 84.40;
setIf(d.bank, 'stake', 60);
setIf(d.bank, 'ret', ret);
setIf(d.bank, 'net', +(ret - 60).toFixed(2));
setIf(d.bank, 'detail', '深夜敦刻尔克-0(索肖 2-3 敦刻尔克)全赢回 **36.40**; 北单321休达 2-3 阿尔梅里亚, 让+1后3-3, 选1命中, 按500临场SP 4.80估算回 **48.00**(北单浮动SP以官方开奖为准); 混选2关断在蒙扎3-0佛罗伦萨。');
setIf(d.bank, 'summary', '方向仅4/8、双选5/8, 但两条独立实投票命中, 估算回84.40、净+24.40');
for (const r of (d.betPlan && d.betPlan.rows) || []) {
  let result = 'miss';
  if (/亚盘/.test(r.name) && /敦刻尔克/.test(r.detail)) result = 'hit';
  else if (/北单/.test(r.name)) result = 'hit';
  setIf(r, 'result', result);
}
setCard('🎯 胜平负', 'half');
setCard('🔵 双选方向', 'half');
setCard('🌏 亚洲让球', 'half');
setCard('🟣 大小盘', 'push');
setCard('🏅 比分', 'half');
setCard('🀄 北单310', 'hit');
setCard('🌍 胜负彩', 'push');
setCard('💰 投注建议', 'hit');

const review = '【11-23 终审】15/15 场完赛。有效方向 **4红4黑**(红=002 哈马比3-1/004 敦刻尔克客2-3/314 中日德兰客0-2/321 阿尔梅里亚客2-3; 黑=003 蒙扎3-0佛罗伦萨/006 莱万特1-1/328 巴西国际2-5/330 桑托斯0-2格雷米奥)·**双选 5红3黑(62.5%)**, 莱万特平局由双选兜住; 0胆0单选。' +
  '实投: 🌏深夜敦刻尔克-0 **全赢回36.40**; 🀄北单321休达让+1选1, 原始2-3让后3-3, **按500临场SP4.80估算回48.00**(实际以官方开奖SP为准); 混选006双选红但003佛罗伦萨0-3黑, 2关灭。🏅比分1/3(006 1:1精确)、梦想0/2(哈马比3-1未净胜3球, 莱万特1-1未穿)。💰60估算回 **84.40**, 净 **+24.40**。' +
  '亚盘腿池15腿=5赢1赢半2输半1走6输。弃选7场赛果: 001厄格里特3-2/005布伦特福德4-0/007博塔弗戈1-1/008圣路易斯3-2/317塞普西1-3/323南特1-0/327拉普拉塔体操4-2。' +
  '★复盘核心: ①**小票分散与风险源去重首次完整兑现**: 敦刻尔克、阿尔梅里亚、佛罗伦萨/莱万特三条实投票互不重复, 混选黑没有拖死另外两票, 方向只有4/8仍取得正回收。②**玩法表达比单纯方向更重要**: 321原始客胜与让+1后的“平”同时覆盖, 2-3恰好由让球平命中; 这不是双选注数的堆叠, 而是利用让球结构表达真实赛果区间。③**方向红不能放大深盘**: 哈马比方向3-1红, -2.25仍输半; 莱万特方向黑但双选兜平, -0.25输半, 再次验证双选与实投穿盘必须分账。④**资金信号不能机械化**: strong场桑托斯0-2黑、soft场巴西国际2-5黑, 三公司互证只是约束, 不是胜率承诺。' +
  '★后续纪律: 保持0胆0单选和小额独立票; 321这类让球双剧本可保留为研究样板, 但北单为浮动SP, 回收金额必须等官方开奖SP再终值, 不把500参考SP当官方结算。';
setIf(d, 'review', review);

if (process.env.DRY === '1') {
  console.log('DRY ok: 方向', dirH + '/' + dirN, '双选', dblH + '红' + dblM + '黑', '| 腿池', JSON.stringify(pool), '| 北单', bdH + '/1', '| 比分', scoreHits + '/3', '梦想', dreamH + '/2', '| net', d.bank.net, '| touched', touched);
  process.exit(0);
}
fs.writeFileSync(file, '/* data/predictions.js — 每日预测数据（唯一每日变更的文件）\n   规则：新一天的对象插到数组最前（倒序）；赛后只需回填每场 finalScore 与当日 review，命中判定与统计由页面自动完成。 */\nconst PREDICTION_DAYS = ' + JSON.stringify(days, null, 1) + ';\n\nif (typeof module !== "undefined" && module.exports) { module.exports = PREDICTION_DAYS; }\n');
console.log('✓ 终审落地: 方向 ' + dirH + '/' + dirN + ' 双选 ' + dblH + '红' + dblM + '黑 | 腿池 ' + JSON.stringify(pool) + ' | 北单 ' + bdH + '/1 | 比分 ' + scoreHits + '/3 | net ' + d.bank.net + ' | touched ' + touched);
