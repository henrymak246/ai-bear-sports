/* tools/_review1120.js — 11-20 池(8 场正常日)终审(幂等, 2026-11-21 下午)
   赛果(竞彩 8 场, 服务器 watch 已回填): 001 西悉尼 4-2 阿德莱德 / 002 柏 0-1 千叶 /
     003 鹿岛 1-1 清水 / 004 比勒费 1-2 马格德堡 / 005 登博思 1-0 芬洛 / 006 拜仁 1-1 科隆 /
     007 特鲁瓦 3-1 勒阿弗尔 / 008 毕尔巴鄂 0-1 西班牙人。
   足彩 26166 非竞彩 9 场(ESPN scoreboard 20261120): 达姆施塔特 3-1 海登海姆 / 阿纳西 4-2 克莱蒙 /
     南锡 1-0 第戎 / 甘冈 1-3 罗德兹 / 梅斯 2-1 布洛涅 / 圣红星 2-1 波城 /
     阿尔梅勒城 1-4 布雷达 / 奥斯 1-0 罗达JC / 莫尔德 2-4 博德闪耀。
   ★方向 2红3黑(5 有效场全主胜, 3 弃选) / 双选 3红2黑(60%);
     混选 2 关 001×007 双红 → 回 59.44(20×1.54×1.93);
     夜场亚盘 柏-1 黑 / 深夜亚盘 毕尔巴鄂-1 黑;
     比分 0/3、梦想 0/3、足彩 26166 期 7红7黑票灭+任九 3 黑灭。
   💰188 回 59.44 净 -128.56。
   DRY=1 只校验打印。 */
'use strict';
const fs = require('fs');
const path = require('path');
const S = require(path.join(__dirname, '..', 'stats.js'));
const J = require(path.join(__dirname, '..', 'miniprogram', 'utils', 'judge.js'));
const { settleSlot8 } = require('./_slot8.js');
const file = path.join(__dirname, '..', 'data', 'predictions.js');
const days = require(file);
const d = days.find(x => x.date === '2026-11-20');
if (!d) throw new Error('无 2026-11-20');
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

if (!d.matches.every(m => m.finalScore)) throw new Error('仍有未完场: ' + d.matches.filter(m => !m.finalScore).map(m => m.id).join(','));

/* ① 方向层(8 场: 5 主胜 + 3 弃选) */
let dirH = 0, dirN = 0, dblH = 0, dblM = 0, ditch = 0;
for (const m of d.matches) {
  const v = m.finalScore ? S.judgeDirection(m.direction, m.finalScore, m.spHandicap) : null;
  if (v === null) { ditch++; continue; }
  dirN++; if (v === 1) dirH++;
  const s = S.parseScore(m.finalScore), tag = String(m.dirTag || '');
  if (tag.includes('双选')) { const hit = v === 1 || s.home === s.away; hit ? dblH++ : dblM++; }
}
if (dirN !== 5 || dirH !== 2 || dblH !== 3 || dblM !== 2 || ditch !== 3) throw new Error('方向统计异常 ' + [dirH, dirN, dblH, dblM, ditch].join('/'));

/* ② 三时段票(夜场/深夜各 1 腿亚盘, 全黑 → miss; 早场空) */
settleSlot8(d);
const nightA = d.slot8.night.asian, lateA = d.slot8.late.asian;
if (nightA.legs.length !== 1 || nightA.legs[0].result !== 'lose') throw new Error('夜场亚盘腿态异常 ' + nightA.legs.map(l => l.result).join('/'));
if (lateA.legs.length !== 1 || lateA.legs[0].result !== 'lose') throw new Error('深夜亚盘腿态异常 ' + lateA.legs.map(l => l.result).join('/'));
setIf(nightA, 'result', 'miss'); setIf(lateA, 'result', 'miss');

/* ③ 亚盘腿池(8 腿展示) */
for (const l of d.asianPool.legs) {
  const m = findM(l.match); if (!m) throw new Error('腿池找不到 ' + l.match);
  setIf(l, 'finalScore', m.finalScore); setIf(l, 'result', ahResult(l.pick, m));
}
const poolStat = d.asianPool.legs.map(l => l.result).join(',');
if (poolStat !== 'lose,lose,win,lose,win,win,win,lose') throw new Error('亚盘腿池异常 ' + poolStat);

/* ④ 比分 3 场×3(展示) */
let scoreHits = 0;
for (const l of d.score3.legs) { const m = findM(l.match), hit = l.pick.some(p => normScore(p) === m.finalScore); if (hit) scoreHits++; setIf(l, 'finalScore', m.finalScore); setIf(l, 'result', hit ? 'hit' : 'miss'); }
setIf(d.score3, 'result', scoreHits === 3 ? 'hit' : scoreHits ? 'half' : 'miss');
if (scoreHits !== 0) throw new Error('比分应 0/3, 实 ' + scoreHits);

/* ⑤ 梦想 3 关(让球数按竞彩口径折算) */
let dreamH = 0;
for (const l of d.dream7.legs) {
  const m = findM(l.match); if (!m) throw new Error('梦想腿找不到 ' + l.match);
  const s = S.parseScore(m.finalScore);
  const pickTeamIsHome = String(l.pick).includes(m.home);
  const h = Number(m.spHandicap) || 0;
  const adjHome = pickTeamIsHome ? s.home + h : s.home;
  const adjAway = pickTeamIsHome ? s.away : s.away - h;
  const hit = /让球主胜/.test(l.pick) ? adjHome > adjAway : /让球客胜/.test(l.pick) ? adjAway > adjHome : null;
  if (hit === null) throw new Error('梦想腿口径不明 ' + l.pick);
  if (hit) dreamH++;
  setIf(l, 'finalScore', m.finalScore); setIf(l, 'result', hit ? 'hit' : 'miss');
}
setIf(d.dream7, 'result', dreamH === d.dream7.legs.length ? 'hit' : 'miss');
if (dreamH !== 0) throw new Error('梦想应 0/3, 实 ' + dreamH);

/* ⑥ 胜负彩 26166 期(14 场, 非竞彩 9 场比分来自 ESPN scoreboard 20261120) */
const ZC = {
  '达姆施塔特 vs 海登海姆': '3-1', '阿纳西 vs 克莱蒙': '4-2', '南锡 vs 第戎': '1-0',
  '甘冈 vs 罗德兹': '1-3', '梅斯 vs 布洛涅': '2-1', '圣红星 vs 波城FC': '2-1',
  '阿尔梅勒城 vs 布雷达': '1-4', '奥斯 vs 罗达JC': '1-0', '莫尔德 vs 博德闪耀': '2-4',
};
let zcH = 0, zcM = 0;
for (const l of d.zucai310.legs) {
  let sc = ZC[l.match];
  if (!sc) { const m = findM(l.match); if (!m) throw new Error('足彩腿找不到 ' + l.match); sc = m.finalScore; }
  const r = bdResult(l.pick, 0, sc);
  r.hit ? zcH++ : zcM++;
  setIf(l, 'finalScore', sc); setIf(l, 'result', r.hit ? 'hit' : 'miss');
}
if (zcH !== 7 || zcM !== 7) throw new Error('足彩应 7红7黑, 实 ' + zcH + '/' + zcM);
setIf(d.zucai310, 'result', 'miss');
/* 任九 9 拖: 拜仁/甘冈/阿尔梅勒城 三黑 → 8 注全灭 */
const RS = { '拜仁': '1', '比勒费': '0', '南锡': '3', '甘冈': '0', '梅斯': '3', '特鲁瓦': '3', '阿尔梅勒城': '0', '达姆施塔特': '3', '莫尔德': '0' };
let rsM = 0;
for (const t of d.zucai310.rensuan9.tuo) { const [name, pick] = t.split(' '); const act = RS[name]; if (!String(pick).includes(act)) rsM++; }
if (rsM < 1) throw new Error('任九应断缆');
setIf(d.zucai310.rensuan9, 'result', 'miss');

/* ⑦ bank: 仅混选 2 关回收 */
const mix = (d.betPlan.rows || []).find(r => /混选/.test(r.name));
const mixRet = +(Number(mix.stake) * 1.54 * 1.93).toFixed(2);   /* 001 西悉尼 4-2 胜 × 007 特鲁瓦 3-1 胜 */
const ret = mixRet;
setIf(d.bank, 'stake', 188);
setIf(d.bank, 'ret', ret);
setIf(d.bank, 'net', +(ret - 188).toFixed(2));
setIf(d.bank, 'detail', '混选 2 关 20 元全红回 ' + mixRet.toFixed(2) + '(001 西悉尼 4-2 主胜 1.54 × 007 特鲁瓦 3-1 主胜 1.93, 票面随 001 开球锁定——16:35 已把 007 转弃选但票面未拆); 夜场亚盘 1 腿 20(柏-1 0-1 输)/深夜亚盘 1 腿 20(毕尔巴鄂-1 0-1 输)双灭; 胜负彩 26166 期 64 注 128 元 7红7黑票灭 + 任九 8 注 16 元 3 黑灭。');
setIf(d.bank, 'summary', '方向 5 场只中 2 场, 全靠混选 2 关全红把亏损从 188 拉回到 -128.56');

/* ⑧ betPlan 行级 result */
for (const r of (d.betPlan && d.betPlan.rows) || []) {
  if (/混选/.test(r.name)) setIf(r, 'result', 'hit');
  else setIf(r, 'result', 'miss');
}

/* ⑨ plan 卡 */
setCard('🎯 胜平负', 'half');   /* 0 胆 0 单选, 方向有对有错 */
setCard('🔵 双选方向', 'half'); /* 3红2黑 60% */
setCard('🌏 亚洲让球', 'miss');
setCard('🟣 大小盘', 'push');
setCard('🏅 比分', 'miss');
setCard('🀄 北单310', 'push');
setCard('🌍 胜负彩', 'miss');
setCard('💰 投注建议', 'miss');

/* ⑩ review 正文 */
const review = '【11-20 终审】8 场全齐(澳超 1+日职 2+德乙 1+荷乙 1+德甲 1+法甲 1+西甲 1)。方向 2红3黑(有效 5 场全主胜)·**双选 3红2黑(60%)**·0 胆 0 单选·3 弃选(003 鹿岛/004 比勒费/007 特鲁瓦)。' +
  '红: 001 西悉尼 4-2(3/3 升盘真热兑现, 唯一反证 H2H 客队三连全胜被主场火力压过)/005 登博思 1-0(soft 降权腿反向成立); 黑: 002 柏 0-1(16:35 已标为「本场最大风险」——365 升盘却客低水 1.77 的级别矛盾兑现)/006 拜仁 1-1(欧赔 1.07 超深热被科隆逼平)/008 毕尔巴鄂 0-1(三公司 3/3 升盘 + 对手近 8 场 1 胜, 但 note 自己写着「H2H 西班牙人近两次全胜 + 锋线双伤」)。' +
  '主产品: 🌏夜场亚盘 柏-1 输 + 深夜亚盘 毕尔巴鄂-1 输(两票全灭); **混选 2 关 001×007 全红回 59.44**(票面随 001 16:40 开球锁定, 16:35 已把 007 转弃选但没拆票——反而救了账); 🏅比分 0/3、梦想 0/3 全灭; 🌍足彩 26166 期 **7红7黑票灭 + 任九 3 黑灭**(64 注 128 元 + 任九 16 元归零)。' +
  '腿池: 亚盘 8 腿 4赢4输(西悉尼-0.75/特鲁瓦-0.25/登博思-0.25/马格德堡+0.25 红; 柏-1/鹿岛-1/毕尔巴鄂-1/拜仁-3 黑)。' +
  '💰188 回 59.44 净 **-128.56**。' +
  '★复盘核心: ①**16:35 撤 003 鹿岛是对的(1-1), 撤 007 特鲁瓦是错的(3-1 主胜)** —— 两次都是「出奇单家水位反转」触发的降级: 鹿岛伴随 365 平水+澳彩不足 0.05 门槛(依据真消失), 特鲁瓦只有澳彩一家翻客、365 仍主低、伟德平水, 本质是**单源噪声**, 不该整场降弃选。今后单家反转只降星不撤场, 至少两家同向才转弃选; ②**拜仁这类超深热(1.07-1.11)+主力门将/边路伤缺, 方向层单压主胜是错的**: 8 场里 3 黑有 2 场(006/008)都是「三公司一致升盘 + 自身伤停反证」并存, 说明升盘只反映钱不反映残阵, 这类场方向应直接弃选或只做让球下盘; ③**混选 2 关连续三日第一个全红**(11-18/11-19 连黑后), 但红的原因是「票面锁定被迫保留」而非主动判断——规则层面不算胜利, 记录诚实; ④足彩 26166 期 7红7黑, 四黑全是法乙/荷乙「跟资金低水」腿(阿纳西 4-2/圣红星 2-1/阿尔梅勒城 1-4/奥斯 1-0 四场资金方向全反), **次级联赛初盘低水不可靠, 足彩非竞彩场应回归基本面/积分排序**; ⑤双选 60% 是近期最低(前四日 100/66.7/83.3/100), 主因是 3 场「升盘 + 反证」并存场全压主胜——反向信号(伤停/H2H)与资金同权重时应该降级为弃选。';
setIf(d, 'review', review);

if (process.env.DRY === '1') {
  console.log('DRY ok: 方向', dirH + '/' + dirN, '双选', dblH + '红' + dblM + '黑', '弃选', ditch, '亚盘腿池', poolStat, '比分', scoreHits + '/3', '梦想', dreamH + '/3', '足彩', zcH + '红' + zcM + '黑', '任九黑', rsM, 'ret', ret, 'net', d.bank.net, 'touched', touched);
  process.exit(0);
}
fs.writeFileSync(file, '/* data/predictions.js — 每日预测数据（唯一每日变更的文件）\n   规则：新一天的对象插到数组最前（倒序）；赛后只需回填每场 finalScore 与当日 review，命中判定与统计由页面自动完成。 */\nconst PREDICTION_DAYS = ' + JSON.stringify(days, null, 1) + ';\n\nif (typeof module !== "undefined" && module.exports) { module.exports = PREDICTION_DAYS; }\n');
console.log('✓ 终审落地, touched=' + touched, '方向', dirH + '/' + dirN, '双选', dblH + '红' + dblM + '黑', '亚盘', poolStat, '足彩', zcH + '/' + zcM, 'bank.net', d.bank.net);
