/* tools/_review1122.js — 11-22 池终审(18/18 场)
   赛果由 _live1122.js 回填；足彩三个非竞彩场由 cq_1123 完场记录互证。
   终值: 方向 6红2黑 / 双选 7红1黑; 夜场热那亚-0 回 37.60, 其余实投票灭;
   💰220 回 37.60 净 -182.40。DRY=1 只校验打印。 */
'use strict';
const fs = require('fs');
const path = require('path');
const S = require(path.join(__dirname, '..', 'stats.js'));
const J = require(path.join(__dirname, '..', 'miniprogram', 'utils', 'judge.js'));
const file = path.join(__dirname, '..', 'data', 'predictions.js');
const days = require(file);
const d = days.find(x => x.date === '2026-11-22');
if (!d) throw new Error('无 2026-11-22');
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
if (dirN !== 8 || dirH !== 6 || dblH !== 7 || dblM !== 1) throw new Error('方向统计异常 ' + [dirH, dirN, dblH, dblM].join('/'));

/* ② 亚盘腿池 18 腿 */
for (const l of d.asianPool.legs) {
  const m = findM(l.match);
  if (!m) throw new Error('腿池找不到 ' + l.match);
  setIf(l, 'finalScore', m.finalScore);
  setIf(l, 'result', ahResult(l.pick, m));
}
const poolWins = d.asianPool.legs.filter(l => l.result === 'win').length;
const poolLosses = d.asianPool.legs.filter(l => l.result === 'lose').length;
if (poolWins !== 9 || poolLosses !== 9) throw new Error('腿池统计异常 ' + poolWins + '/' + poolLosses);

/* ③ 两个实下亚盘单腿 */
const nightA = d.slot8.night.asian, lateA = d.slot8.late.asian;
for (const a of [nightA, lateA]) {
  for (const l of a.legs) {
    const m = findM(l.match);
    setIf(l, 'finalScore', m.finalScore);
    setIf(l, 'result', ahResult(l.pick, m));
  }
  setIf(a, 'result', a.legs.every(l => l.result === 'win') ? 'hit' : 'miss');
}
if (nightA.result !== 'hit' || lateA.result !== 'miss') throw new Error('实下亚盘结果异常');
setIf(d.slot8.early.asian, 'result', 'push');

/* ④ 北单 3 关 */
let bdH = 0;
for (const l of d.beidan310.legs) {
  const m = findM(l.match);
  if (!m) throw new Error('北单找不到 ' + l.match);
  const r = bdResult(l.pick, l.handicap, m.finalScore);
  if (r.hit) bdH++;
  setIf(l, 'finalScore', m.finalScore);
  setIf(l, 'result', r.hit ? 'hit' : 'miss');
}
setIf(d.beidan310, 'result', bdH === d.beidan310.legs.length ? 'hit' : 'miss');
if (bdH !== 2) throw new Error('北单应 2/3, 实 ' + bdH);

/* ⑤ 足彩 26168 */
const ZC_SCORE = {
  '利物浦 vs 曼联': '4-0', '奥格斯堡 vs 美因茨': '3-1', '不来梅 vs 汉堡': '4-0',
  '博洛尼亚 vs 乌迪内斯': '1-1', '萨索洛 vs 热那亚': '0-2', 'AC米兰 vs 弗罗西诺内': '5-1',
  '亚特兰大 vs 国际米兰': '4-4', '巴萨 vs 比利亚雷亚尔': '3-2', '桑坦德 vs 皇家社会': '3-2',
  '奥萨苏纳 vs 马拉加': '1-0', '赫塔费 vs 马竞': '0-3', '巴黎FC vs 昂热': '4-0',
  '洛里昂 vs 雷恩': '1-1', '马赛 vs 勒芒': '2-3'
};
let zcH = 0, zcM = 0;
for (const l of d.zucai310.legs) {
  const sc = ZC_SCORE[l.match];
  if (!sc) throw new Error('足彩无比分映射 ' + l.match);
  const r = bdResult(l.pick, 0, sc);
  r.hit ? zcH++ : zcM++;
  setIf(l, 'finalScore', sc);
  setIf(l, 'result', r.hit ? 'hit' : 'miss');
}
setIf(d.zucai310, 'result', zcM ? 'miss' : 'hit');
if (zcH !== 11 || zcM !== 3) throw new Error('足彩应 11红3黑, 实 ' + zcH + '/' + zcM);
const RS_SCORE = { '博洛尼亚': '1', 'AC米兰': '3', '巴萨': '3', '巴黎FC': '3', '马赛': '0', '奥格斯堡': '3', '萨索洛': '0', '桑坦德': '3', '奥萨苏纳': '3' };
let rsM = 0;
for (const t of d.zucai310.rensuan9.tuo) {
  const [name, pick] = t.split(' ');
  if (!String(pick).includes(RS_SCORE[name])) rsM++;
}
setIf(d.zucai310.rensuan9, 'result', rsM ? 'miss' : 'hit');
if (rsM !== 3) throw new Error('任九应 3 黑, 实 ' + rsM);

/* ⑥ 比分与梦想 */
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
if (dreamH !== 1) throw new Error('梦想应 1/2, 实 ' + dreamH);

/* ⑦ bank / betPlan / plan */
const ret = 37.60;
setIf(d.bank, 'stake', 220);
setIf(d.bank, 'ret', ret);
setIf(d.bank, 'net', +(ret - 220).toFixed(2));
setIf(d.bank, 'detail', '夜场热那亚-0(萨索洛 0-2 热那亚)单腿全赢回 **37.60**; 深夜国际米兰-1 被亚特兰大 4-4 逼平灭; 混选 2 关与北单 3 关均断在萨普斯堡 0-2; 足彩 26168 期 11红3黑票灭+任九 3 黑灭。');
setIf(d.bank, 'summary', '方向 6/8、双选 7/8 仍只收回热那亚单腿 37.60; 复式票再次单腿归零, 净 -182.40');
for (const r of (d.betPlan && d.betPlan.rows) || []) {
  let result = 'miss';
  if (/混选/.test(r.name)) result = 'miss';
  else if (/亚盘/.test(r.name) && /热那亚/.test(r.detail)) result = 'hit';
  else if (/亚盘/.test(r.name)) result = 'miss';
  else if (/北单|胜负彩/.test(r.name)) result = 'miss';
  setIf(r, 'result', result);
}
setCard('🎯 胜平负', 'half');
setCard('🔵 双选方向', 'half');
setCard('🌏 亚洲让球', 'half');
setCard('🟣 大小盘', 'push');
setCard('🏅 比分', 'half');
setCard('🀄 北单310', 'miss');
setCard('🌍 胜负彩', 'miss');
setCard('💰 投注建议', 'miss');

const review = '【11-22 终审】18/18 场完赛。方向 **6红2黑**(红=002 光州 4-2/003 特温特 2-1/004 尤文 4-0/006 巴萨 3-2/009 热那亚客 0-2/012 利物浦 4-0; 黑=001 金泉 0-1/016 亚特兰大 4-4 国米)·**双选 7红1黑(87.5%)**, 016 平局由双选兜住; 0 胆 0 单选。' +
  '实投: 🌏夜场热那亚-0 **全赢回 37.60**; 深夜国米-1 因 4-4 灭; 混选 2 关 012 红但 015 萨普斯堡 0-2 黑; 🀄北单 3 关 254/280 红、293 萨普斯堡黑, 2/3 断缆; 🌍足彩 26168 期 **11红3黑**(黑=奥格斯堡单 1 实 3-1/博洛尼亚单 3 实 1-1/马赛单 3 实 2-3)+任九 3 黑灭; 🏅比分 1/3(009 0:2 精确)、梦想 1/2(尤文让-1 红)。💰220 回 **37.60**, 净 **-182.40**。' +
  '弃选 10 场最终赛果: 005 伯恩利 2-2/007 鹿斯巴达 1-5/008 博洛尼亚 1-1/010 奥格斯堡 3-1/011 桑坦德 3-2/013 不来梅 4-0/014 米兰 5-1/015 萨普斯堡 0-2/017 马赛 2-3/018 赫塔费 0-3。明确改判复盘=20:42 撤 011 错(主胜 3-2), 15:33 撤 014 错(主胜 5-1), 00:39 撤 015 对(主负 0-2); 但 015 所在混选/北单已锁, 改对也无法减少亏损。' +
  '亚盘腿池 18 腿 **9赢9输**。★复盘核心: ①**方向层 6/8、双选 7/8 是近几日最好的一档, 但账目仍由产品表达决定**——国米方向客不败命中, 实投却放大成 -1 穿盘, 4-4 后方向红、实投黑; 今后方向只敢双选时, 实投不得擅自加深盘口。②**临场撤场必须分「观察方向」与「已锁票」两层**: 011/014 的基本面主胜都打出, 说明资金反转不能直接推翻主场与状态硬差; 015 虽改对, 锁定票已无法动作, 不能再把赛后正确改判当成风控收益。③**足彩连续两日 11红3黑票灭**, 本期黑腿全是单选(奥格斯堡 1/博洛尼亚 3/马赛 3), 任九同样死于单腿; 对资金与基本面冲突场继续单选, 与当日 0 胆 0 单选的总纪律矛盾。④**北单与混选再次同断萨普斯堡**, 同一风险源重复进两票没有形成分散; 今后同一队若进两张实投票, 两张票都必须把该队降为双选或撤掉其中一处。' +
  '★玄学复盘: 庚子日天同化忌「轻松局出波折」在萨普斯堡 0-2、马赛 2-3、国米 4-4 上兑现; 山火贲→地火明夷提示「包装华丽不可尽信」, 对强资金/低赔包装场应继续降仓而不是加码。';
setIf(d, 'review', review);

if (process.env.DRY === '1') {
  console.log('DRY ok: 方向', dirH + '/' + dirN, '双选', dblH + '红' + dblM + '黑', '| 腿池', poolWins + '赢' + poolLosses + '输', '| 北单', bdH + '/3', '| 足彩', zcH + '红' + zcM + '黑', '任九黑', rsM, '| 比分', scoreHits + '/3', '梦想', dreamH + '/2', '| net', d.bank.net, '| touched', touched);
  process.exit(0);
}
fs.writeFileSync(file, '/* data/predictions.js — 每日预测数据（唯一每日变更的文件）\n   规则：新一天的对象插到数组最前（倒序）；赛后只需回填每场 finalScore 与当日 review，命中判定与统计由页面自动完成。 */\nconst PREDICTION_DAYS = ' + JSON.stringify(days, null, 1) + ';\n\nif (typeof module !== "undefined" && module.exports) { module.exports = PREDICTION_DAYS; }\n');
console.log('✓ 终审落地: 方向 ' + dirH + '/' + dirN + ' 双选 ' + dblH + '红' + dblM + '黑 | 腿池 ' + poolWins + '赢' + poolLosses + '输 | 北单 ' + bdH + '/3 | 足彩 ' + zcH + '红' + zcM + '黑 | 比分 ' + scoreHits + '/3 | net ' + d.bank.net + ' | touched ' + touched);
