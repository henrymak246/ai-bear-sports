/* tools/_review1119.js — 11-19 池(6 场极薄日二连)终审(幂等, 2026-11-20 下午)
   赛果: 024 弗雷德里西亚 4-1 希勒罗德(丹甲) / 001 维多利亚 2-1 布拉干 /
         026 瓦斯科 2-1 国际 / 002 圣保罗 0-1 弗鲁米嫩塞 / 003 奥兰多 1-3 辛辛那提 /
         004 西雅图 1-1 皇家盐湖城(ESPN FINAL_PEN=点球淘汰, 90 分钟 1-1, 进球 36'/63' 均在常规时间)。
   ★方向 3红3黑 / 双选 4红2黑(66.7%) / 0 胆 0 单选(巨门忌双空仓);
     混选 2 关(001 布拉干客胜黑)灭; 北单早场 3 关(025 维多利亚场让0 主胜黑)灭;
     亚盘早场 2 腿 瓦斯科-0.75 赢半 + 盐湖城+0.5 全赢 → hit, 回 51.80;
     比分 2/3(002 0:1 / 004 1:1 精确); 梦想 1红2黑(盐湖城让+1 命中)。
   💰64 回 51.80 净 -12.20。
   DRY=1 只校验打印。 */
'use strict';
const fs = require('fs');
const path = require('path');
const S = require(path.join(__dirname, '..', 'stats.js'));
const J = require(path.join(__dirname, '..', 'miniprogram', 'utils', 'judge.js'));
const { settleSlot8 } = require('./_slot8.js');
const file = path.join(__dirname, '..', 'data', 'predictions.js');
const days = require(file);
const d = days.find(x => x.date === '2026-11-19');
if (!d) throw new Error('无 2026-11-19');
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

/* ⓪ finalScore 回填(004 西雅图 90 分钟 1-1, 点球不计) */
const SCORES = { '周四004': '1-1' };
for (const m of d.matches) { const sc = SCORES[m.id]; if (sc) setIf(m, 'finalScore', sc); }
if (!d.matches.every(m => m.finalScore)) throw new Error('仍有未完场');

/* ① 方向层(6 场全双选, 0 弃选) */
let dirH = 0, dirN = 0, dblH = 0, dblM = 0, ditch = 0;
for (const m of d.matches) {
  const v = m.finalScore ? S.judgeDirection(m.direction, m.finalScore, m.spHandicap) : null;
  if (v === null) { ditch++; continue; }
  dirN++; if (v === 1) dirH++;
  const s = S.parseScore(m.finalScore), tag = String(m.dirTag || '');
  if (tag.includes('双选')) { const hit = v === 1 || s.home === s.away; hit ? dblH++ : dblM++; }
}
if (dirN !== 6 || dirH !== 3 || dblH !== 4 || dblM !== 2 || ditch !== 0) throw new Error('方向统计异常 ' + [dirH, dirN, dblH, dblM, ditch].join('/'));

/* ② 北单腿池(6 腿): 026/029/024/027 红, 025/028 黑 */
let bdH = 0, bdM = 0;
for (const l of d.beidan310.legs) {
  const m = findM(l.match); if (!m) throw new Error('腿池找不到 ' + l.match);
  const r = bdResult(l.pick, l.handicap, m.finalScore);
  r.hit ? bdH++ : bdM++;
  setIf(l, 'finalScore', m.finalScore); setIf(l, 'result', r.hit ? 'hit' : 'miss');
}
if (bdH !== 4 || bdM !== 2) throw new Error('腿池统计异常 ' + bdH + '/' + bdM);
setIf(d.beidan310, 'result', 'half');

/* ③ 三时段票: 早场亚盘 1半赢1全赢; 早场北单 025 断缆 */
settleSlot8(d);
const early = d.slot8.early.beidan, earlyA = d.slot8.early.asian;
if (early.result !== 'miss') throw new Error('早场北单应断缆 ' + early.result);
if (earlyA.legs.map(l => l.result).join('/') !== 'winHalf/win') throw new Error('早场亚盘腿态异常 ' + earlyA.legs.map(l => l.result).join('/'));
/* 无黑腿 → 按 alive 口径计 hit(11-08/11-11/11-18 同口径), 回收用半赔折算 */
setIf(earlyA, 'result', 'hit');
const ahRet = +(earlyA.cost * ((Number(earlyA.legs[0].odds) + 1) / 2) * Number(earlyA.legs[1].odds)).toFixed(2);

/* ④ 亚盘腿池(6 腿, 展示) */
for (const l of d.asianPool.legs) {
  const m = findM(l.match); if (!m) throw new Error('腿池找不到 ' + l.match);
  setIf(l, 'finalScore', m.finalScore); setIf(l, 'result', ahResult(l.pick, m));
}
const poolStat = d.asianPool.legs.map(l => l.result).join(',');
if (poolStat !== 'winHalf,win,win,lose,lose,win') throw new Error('亚盘腿池异常 ' + poolStat);

/* ⑤ 比分 3 场×3(展示): 002 0:1 / 004 1:1 精确红, 003 黑 */
let scoreHits = 0;
for (const l of d.score3.legs) { const m = findM(l.match), hit = l.pick.some(p => normScore(p) === m.finalScore); if (hit) scoreHits++; setIf(l, 'finalScore', m.finalScore); setIf(l, 'result', hit ? 'hit' : 'miss'); }
setIf(d.score3, 'result', scoreHits === 3 ? 'hit' : scoreHits ? 'half' : 'miss');
if (scoreHits !== 2) throw new Error('比分应 2/3, 实 ' + scoreHits);

/* ⑥ 梦想 3 关(展示): 让球数按竞彩口径(相对主队)折算到被选队 */
let dreamH = 0;
for (const l of d.dream7.legs) {
  const m = findM(l.match); if (!m) throw new Error('梦想腿找不到 ' + l.match);
  const s = S.parseScore(m.finalScore);
  const pickTeamIsHome = String(l.pick).includes(m.home);
  const h = Number(m.spHandicap) || 0;
  const adjHome = pickTeamIsHome ? s.home + h : s.home;      /* 主队让球数直接加主 */
  const adjAway = pickTeamIsHome ? s.away : s.away - h;      /* 客队侧反号 */
  const hit = /让球主胜/.test(l.pick) ? adjHome > adjAway : /让球客胜/.test(l.pick) ? adjAway > adjHome : null;
  if (hit === null) throw new Error('梦想腿口径不明 ' + l.pick);
  if (hit) dreamH++;
  setIf(l, 'finalScore', m.finalScore); setIf(l, 'result', hit ? 'hit' : 'miss');
}
setIf(d.dream7, 'result', dreamH === d.dream7.legs.length ? 'hit' : 'miss');
if (dreamH !== 1) throw new Error('梦想应 1/3, 实 ' + dreamH);

/* ⑦ bank + 回收构成(仅亚盘 2 腿回收; 混选/北单均断缆) */
const ret = +ahRet.toFixed(2);
setIf(d.bank, 'stake', 64);
setIf(d.bank, 'ret', ret);
setIf(d.bank, 'net', +(ret - 64).toFixed(2));
setIf(d.bank, 'detail', '早场亚盘 2 腿 1半赢1全赢回 ' + ret.toFixed(2) + '(瓦斯科-0.75 赢半按 (1.80+1)/2=1.40 × 盐湖城+0.5 全赢 1.85 ×20 元); 混选 2 关(001 布拉干客胜 1-2 黑断)灭; 早场北单 3 关(025 维多利亚场让0 主胜 2-1 黑断)灭。');
setIf(d.bank, 'summary', '巨门忌双空仓控住损失, 亚盘腿池 4红1半红1黑救账');

/* ⑧ betPlan 行级 result */
for (const r of (d.betPlan && d.betPlan.rows) || []) {
  if (/混选/.test(r.name) || /北单/.test(r.name)) setIf(r, 'result', 'miss');
  else setIf(r, 'result', 'hit');
}

/* ⑨ plan 卡 */
setCard('🎯 胜平负', 'half');   /* 0 胆 0 单选 push 语义用 half=未出票但方向有对有错 */
setCard('🔵 双选方向', 'hit');
setCard('🌏 亚洲让球', 'hit');
setCard('🟣 大小盘', 'push');
setCard('🏅 比分', 'half');
setCard('🀄 北单310', 'miss');
setCard('🌍 胜负彩', 'push');
setCard('💰 投注建议', 'half');

/* ⑩ review 正文 */
const review = '【11-19 终审】6 场全齐(巴甲 3+美职 2+丹甲 1, 极薄日连续第二天)。方向 3红3黑·**双选 4红2黑(66.7%)**·0 胆 0 单选(巨门化忌双空仓先例守住)·0 弃选。' +
  '红: 024 弗雷德里西亚 4-1(70% 共识兑现)/026 瓦斯科 2-1(strong 主 3/3+国际残阵客场虫兑现)/002 圣保罗 0-1 弗鲁米嫩塞(strong 客 3/3, 圣保罗主场硬反证被推翻); 黑: 001 维多利亚 2-1(换帅首秀+保级生死战硬顶资金)/003 奥兰多 1-3(主场 7 场不败打脸, 5 月 6-2 前科反成真)/004 西雅图 1-1(90 分钟平, 点球被淘汰)。' +
  '主产品: 🌏早场亚盘 2 腿 **hit**(瓦斯科-0.75 赢半+盐湖城+0.5 全赢, 半赔口径回 51.80); 混选 2 关(001 布拉干客胜黑)连续第二日断缆灭; 🀄早场北单 3 关(025 维多利亚场让0 主胜黑)灭=**连续三日全红北单票记录中断**; 🏅比分 2/3(002 0:1、004 1:1 双精确); 梦想 1红2黑(盐湖城让+1 命中)。' +
  '腿池: 北单 6 腿 4红2黑(026/029/024/027 红, 025/028 黑); 亚盘 6 腿 3全赢1半赢2黑(布拉干-0、奥兰多-0 两条 none 无互证腿双黑)。' +
  '💰64 回 51.80 净 **-12.20**。' +
  '★复盘核心: ①**巨门忌日 0 胆 0 单选把风险压到 12 元**, 方向 3/6 一般但账面无伤——忌日空仓纪律第二次证明价值(9-10 先例); ②**市场 vs 熊对照场(004 西雅图)结论要分层看**: 方向层客胜被 90 分钟 1-1 打掉, 但盐湖城+0.5 亚盘全赢、北单 0/1 命中、比分 1:1 精确——「跟资金媒体」在**让球/不败口径**兑现, 在**胜平负口径**落空。均势季后赛这类场, 表达应优先走亚盘+1/北单双选, 不再出方向单腿; ③**混选 2 关连续两日断缆(11-18 巴伊亚闷平/11-19 布拉干客胜)**: 两腿都是「资金站客的均势场」, 客胜本身就低概率。今后混选只收**单腿明显占优**(strong 3/3+主队战意/伤停硬差)的场, 不再用 2/3 互证腿凑关; ④北单小复式断在最低信心的 025(strong 客仅 2/3+换帅保级反证)——**3 关票只收 ★2 腿**是保住连续全红记录的关键; ⑤巴甲保级战意线 1红1黑: 瓦斯科(残阵对手)兑现, 维多利亚(换帅反弹+主场 H2H 两连)打败了资金方向, 保级生死战主队不败权重应再上调。';
setIf(d, 'review', review);

if (process.env.DRY === '1') {
  console.log('DRY ok: 方向', dirH + '/' + dirN, '双选', dblH + '红' + dblM + '黑', '北单腿池', bdH + '红' + bdM + '黑', '亚盘腿池', poolStat, '比分', scoreHits + '/3', '梦想', dreamH + '/3', 'ahRet', ahRet, 'bank', JSON.stringify(d.bank), 'touched', touched);
  process.exit(0);
}
fs.writeFileSync(file, '/* data/predictions.js — 每日预测数据（唯一每日变更的文件）\n   规则：新一天的对象插到数组最前（倒序）；赛后只需回填每场 finalScore 与当日 review，命中判定与统计由页面自动完成。 */\nconst PREDICTION_DAYS = ' + JSON.stringify(days, null, 1) + ';\n\nif (typeof module !== "undefined" && module.exports) { module.exports = PREDICTION_DAYS; }\n');
console.log('✓ 终审落地, touched=' + touched, '方向', dirH + '/' + dirN, '双选', dblH + '红' + dblM + '黑', '北单', bdH + '红' + bdM + '黑', '亚盘', poolStat, 'bank.net', d.bank.net);
