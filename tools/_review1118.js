/* tools/_review1118.js — 11-18 池(5场巴甲/巴乙极薄日)终审(幂等, 2026-11-19 上午)
   赛果: ESPN bra.1 全齐——001 科里蒂巴 0-1 桑托斯 / 002 弗拉门戈 2-1 巴拉纳竞技 /
         003 科林蒂安 4-0 博塔弗戈 / 004 格雷米奥 0-0 巴伊亚 / 北单020 雷莫 2-0 沙佩科恩斯。
   ★方向 3红1黑(巴伊亚 0-0 黑)/双选 3红0黑(004 平兜住)/0 胆 1 单选级 003 红;
     **早场北单 3 关 24 全红(019 客 2.08×022 平 3.47×023 主 1.83×3 元, 名义回 39.62)=连续第三日一张全红北单票**;
     早场亚盘 2 腿 1红1半红(科林蒂安-0.5 全赢/巴伊亚+0.25 赢半, 按 (odds+1)/2 半赔口径回 51.79, 11-08/11-11 同口径);
     混选 2 关(004 客胜黑断)灭; 比分 1/3(001 0:1 精确)。
   ★弃选 020 雷莫 2-0 主胜=弃选无方向损失, 但腿池站互证资金侧两腿(沙佩科+1/0/1)双黑=conflict 口径学费。
   💰64 回 91.41(名义) 净 +27.41。
   DRY=1 只校验打印。 */
'use strict';
const fs = require('fs');
const path = require('path');
const S = require(path.join(__dirname, '..', 'stats.js'));
const J = require(path.join(__dirname, '..', 'miniprogram', 'utils', 'judge.js'));
const { settleSlot8 } = require('./_slot8.js');
const file = path.join(__dirname, '..', 'data', 'predictions.js');
const days = require(file);
const d = days.find(x => x.date === '2026-11-18');
if (!d) throw new Error('无 2026-11-18');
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
function ahResult(pick, m) { const team = J.ahTeamOf(pick), side = m.home.includes(team) || team.includes(m.home) ? 'home' : 'away'; return J.judgeAh(pick, m.finalScore, side); }
function bdResult(pick, handicap, score) {
  const s = S.parseScore(score), h = parseInt(handicap, 10) || 0;
  const adj = s.home + h, actual = adj > s.away ? '3' : adj < s.away ? '0' : '1';
  return { hit: String(pick).split('/').includes(actual), actual };
}

/* ⓪ finalScore 回填(001 服务器已填, 幂等) */
const SCORES = { 周三001: '0-1', 周三002: '2-1', 周三003: '4-0', 周三004: '0-0', 北单020: '2-0' };
for (const m of d.matches) { const sc = SCORES[m.id]; if (sc) setIf(m, 'finalScore', sc); }
if (!d.matches.every(m => m.finalScore)) throw new Error('仍有未完场');

/* ① 方向层(北单020 弃选不计) */
let dirH = 0, dirN = 0, dblH = 0, dblM = 0, ditch = 0;
for (const m of d.matches) {
  const v = m.finalScore ? S.judgeDirection(m.direction, m.finalScore, m.spHandicap) : null;
  if (v === null) { ditch++; continue; }
  dirN++; if (v === 1) dirH++;
  const s = S.parseScore(m.finalScore), tag = String(m.dirTag || '');
  if (tag.includes('双选')) { const hit = v === 1 || s.home === s.away; hit ? dblH++ : dblM++; }
}
if (dirN !== 4 || dirH !== 3 || dblH !== 3 || dblM !== 0 || ditch !== 1) throw new Error('方向统计异常 ' + [dirH, dirN, dblH, dblM, ditch].join('/'));

/* ② 北单腿池(5腿): 019/022/023 红, 021(让-2 未穿)/020(资金侧反向) 黑 */
let bdH = 0, bdM = 0;
for (const l of d.beidan310.legs) {
  const m = findM(l.match); if (!m) throw new Error('腿池找不到 ' + l.match);
  const r = bdResult(l.pick, l.handicap, m.finalScore);
  r.hit ? bdH++ : bdM++;
  setIf(l, 'finalScore', m.finalScore); setIf(l, 'result', r.hit ? 'hit' : 'miss');
}
if (bdH !== 3 || bdM !== 2) throw new Error('腿池统计异常 ' + bdH + '/' + bdM);
setIf(d.beidan310, 'result', 'half');

/* ③ 三时段票: 早场北单 3 关全红 / 早场亚盘 1红1半红 */
settleSlot8(d);
const early = d.slot8.early.beidan, earlyA = d.slot8.early.asian;
if (early.result !== 'hit') throw new Error('早场北单应全红 ' + early.result);
/* 早场亚盘: win + winHalf 无黑腿 → 按 alive 口径(11-08 hit 先例/11-11 (odds+1)/2 半赔)计 hit 并计回收;
   settleSlot8 严格 every-win 会给 miss, 这里覆盖并留痕 */
if (earlyA.legs.map(l => l.result).join('/') !== 'win/winHalf') throw new Error('早场亚盘腿态异常 ' + earlyA.legs.map(l => l.result).join('/'));
setIf(earlyA, 'result', 'hit');
/* 名义回收: 北单中 1 注(019 客 sp3[2] × 022 平 sp3[1] × 023 主 sp3[0])×3 元 */
const bdRet = +(3 * early.legs[0].sp3[2] * early.legs[1].sp3[1] * early.legs[2].sp3[0]).toFixed(2);
/* 亚盘回收: 20 × 1.83 × (1.83+1)/2 */
const ahRet = +(earlyA.cost * Number(earlyA.legs[0].odds) * (Number(earlyA.legs[1].odds) + 1) / 2).toFixed(2);

/* ④ 亚盘腿池(5腿, 展示): 003/001 全赢, 004 赢半, 020/002 黑 */
for (const l of d.asianPool.legs) {
  const m = findM(l.match); if (!m) throw new Error('腿池找不到 ' + l.match);
  setIf(l, 'finalScore', m.finalScore); setIf(l, 'result', ahResult(l.pick, m));
}
const poolStat = d.asianPool.legs.map(l => l.result).join(',');
if (poolStat !== 'win,winHalf,win,lose,lose') throw new Error('亚盘腿池异常 ' + poolStat);

/* ⑤ 比分 3 场×3(展示): 001 0:1 精确红, 003/004 黑 */
let scoreHits = 0;
for (const l of d.score3.legs) { const m = findM(l.match), hit = l.pick.some(p => normScore(p) === m.finalScore); if (hit) scoreHits++; setIf(l, 'finalScore', m.finalScore); setIf(l, 'result', hit ? 'hit' : 'miss'); }
setIf(d.score3, 'result', scoreHits === 3 ? 'hit' : scoreHits ? 'half' : 'miss');
if (scoreHits !== 1) throw new Error('比分应 1/3, 实 ' + scoreHits);

/* ⑥ 梦想 3 关(展示): 科林蒂安让-1 红, 弗拉门戈让-2/桑托斯让+1 黑 */
let dreamH = 0;
for (const l of d.dream7.legs) {
  const m = findM(l.match); if (!m) throw new Error('梦想腿找不到 ' + l.match);
  const s = S.parseScore(m.finalScore);
  const hm = String(l.pick).match(/让球?([主客])胜?\(?([+-]?\d+)\)?/);
  if (!hm) throw new Error('梦想腿口径不明 ' + l.pick);
  const side = hm[1], h = parseInt(hm[2], 10);
  const adj = s.home + h;
  const hit = side === '主' ? adj > s.away : adj < s.away;
  if (hit) dreamH++;
  setIf(l, 'finalScore', m.finalScore); setIf(l, 'result', hit ? 'hit' : 'miss');
}
setIf(d.dream7, 'result', dreamH === d.dream7.legs.length ? 'hit' : 'miss');
if (dreamH !== 1) throw new Error('梦想应 1/3, 实 ' + dreamH);

/* ⑦ bank + 回收构成(早场北单全红+亚盘 1红1半红=两笔回收; 混选断缆) */
const ret = +(bdRet + ahRet).toFixed(2);
setIf(d.bank, 'stake', 64);
setIf(d.bank, 'ret', ret);
setIf(d.bank, 'net', +(ret - 64).toFixed(2));
setIf(d.bank, 'detail', '早场北单 3 关全红名义回 ' + bdRet.toFixed(2) + '(019 桑托斯客 2.08×022 格雷米奥场平 3.47×023 科林蒂安主 1.83×3 元, 浮动 SP 以官方开奖为准); 早场亚盘 2 腿 1红1半红回 ' + ahRet.toFixed(2) + '(科林蒂安-0.5 全赢 1.83×巴伊亚+0.25 赢半按 (1.83+1)/2=1.415 ×20); 混选 2 关(004 巴伊亚客胜 0-0 黑断)灭。');
setIf(d.bank, 'summary', '北单全红三连+锚腿穿盘, 极薄日正收益');

/* ⑧ betPlan 行级 result */
for (const r of (d.betPlan && d.betPlan.rows) || []) {
  if (/混选/.test(r.name)) setIf(r, 'result', 'miss');
  else setIf(r, 'result', 'hit');
}

/* ⑨ plan 卡 */
setCard('🎯 胜平负', 'hit');
setCard('🔵 双选方向', 'hit');
setCard('🌏 亚洲让球', 'hit');
setCard('🟣 大小盘', 'push');
setCard('🏅 比分', 'half');
setCard('🀄 北单310', 'hit');
setCard('🌍 胜负彩', 'push');
setCard('💰 投注建议', 'hit');

/* ⑩ review 正文 */
const review = '【11-18 终审】5 场全齐(巴甲 4+巴乙 1, 极薄迷你池)。方向 3红1黑(黑=004 巴伊亚客胜 0-0 闷平)·**双选 3红0黑(100%)**(004 平局被双选兜住)·0 胆 push·**单选级锚 003 科林蒂安 4-0 穿盘红**(竞彩 1.75→1.69 大降+亚盘半球降水双重强化的锚腿兑现, 保级生死战战意判断全对)。' +
  '主产品: **🀄早场北单 3 关 24 全红(019 桑托斯客 2.08×022 格雷米奥场平 3.47×023 科林蒂安主 1.83, 名义回 39.62)=连续第三日一张全红北单票**; 🌏早场亚盘 2 腿 1红1半红(科林蒂安-0.5 全赢+巴伊亚+0.25 赢半, 半赔口径回 51.79); 混选 2 关(003 红×004 黑)断缆灭; 🏅比分 1/3(001 科里蒂巴 0:1 精确); 梦想 3 关 1红2黑(科林蒂安让-1 穿/弗拉门戈让-2 未穿/桑托斯让+1 让球平); 🟣大小弃选(无双证不强行)。' +
  '腿池: 北单 5 腿 3红2黑(021 弗拉门戈让-2 防「赢球不穿」应验未穿 2-1/020 雷莫场站资金侧黑); 亚盘 5 腿 2红1半红2黑(002 弗拉门戈-1.75 超深无星腿黑/020 沙佩科+1 黑)。' +
  '★弃选 020 雷莫 2-0 主胜: conflict(升盘+受让低水)弃选无方向损失, 但腿池互证资金侧两腿双黑=「资金互证」在本场反向, V4.12 口径诚实记录学费。' +
  '💰64 回 91.41(名义) 净 **+27.41**。' +
  '★复盘核心: ①单选级锚腿双重强化(竞彩大降+亚盘降水)兑现穿盘, 保级生死战(科林蒂安 37 分第 17 vs 格雷米奥 37 分第 18 双双保命)战意主线 1红1平——战意主队都未输; ②「超深防穿」连续生效(弗拉门戈 2-1 赢球不穿-2, 与 11-17 葡萄牙赢恰好 1 球同型), 深盘腿只配防不配追; ③双选 100% 连续两日 80%+, 薄日双选结构仍是唯一稳定线; ④混选断在巴伊亚闷平: 客胜单腿进了混选是本轮唯一结构瑕疵——strong 客 3/3 但格雷米奥同为保级生死战主场, 客胜力度被高估, 今后「双方同战意」场混选腿改双选表达或剔除; ⑤连续三日北单全红票救账(11-16 深夜/11-17 深夜/11-18 早场), 北单 3-4 关小复式是当前最稳回收结构。';
setIf(d, 'review', review);

if (process.env.DRY === '1') {
  console.log('DRY ok: 方向', dirH + '/' + dirN, '双选', dblH + '红' + dblM + '黑', '腿池', bdH + '红' + bdM + '黑', 'bdRet', bdRet, 'ahRet', ahRet, 'bank', JSON.stringify(d.bank), 'touched', touched);
  process.exit(0);
}
fs.writeFileSync(file, '/* data/predictions.js — 每日预测数据（唯一每日变更的文件）\n   规则：新一天的对象插到数组最前（倒序）；赛后只需回填每场 finalScore 与当日 review，命中判定与统计由页面自动完成。 */\nconst PREDICTION_DAYS = ' + JSON.stringify(days, null, 1) + ';\n\nif (typeof module !== "undefined" && module.exports) { module.exports = PREDICTION_DAYS; }\n');
console.log('✓ 终审落地, touched=' + touched, '方向', dirH + '/' + dirN, '双选', dblH + '红' + dblM + '黑', '腿池', bdH + '红' + bdM + '黑', 'bank.net', d.bank.net);
