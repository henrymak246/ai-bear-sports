/* tools/_review1121.js — 11-21 池终审(18/19 场; 022 摩纳哥 03:45 场未完, 当前 0-1)
   赛果: 004 布里斯班 0-0 / 005 曼城 1-1 / 006 米尔沃尔 0-1 / 007 科莫 2-0 / 008 门兴 0-1 /
         009 埃沃斯堡 0-1 / 010 法兰克福 1-0 / 011 柏林联 1-5 / 012 伯恩茅斯 2-0 / 013 热刺 2-0 /
         014 维拉 0-0 / 015 考文垂 3-2 / 016 切尔西 1-4 / 017 奈梅亨 1-4 / 018 帕尔马 1-5 /
         019 纽卡 2-2 / 020 沙尔克 0-0 / 021 塞维利亚 1-1; 足彩第 9 腿 勒沃 4-0 帕德博恩(ESPN ger.1)。
   ★方向 4红3黑(7 有效场) / 双选 5红2黑(71.4%);
     弃选 11 场已赛: 正确 6(005/008/009/016/017/018) / 代价 5(012 主胜 2-0、014/019/020/021 平局);
     早场亚盘 004 平手走水退 20; 北单 3 关 24 元断在 185(1/0 vs 2-2) / 北单 9 关 32 元首腿 186 塞维利亚 1-1 平即灭;
     足彩 26167 期 11红3黑票灭(黑=切尔西 1-4/柏林联 1-5/沙尔克 0-0)+任九 1 黑灭;
     比分 1/3(012 2:0 精确)、梦想 1/3。
   💰220 回 20(仅走水退本) 净 -200。
   DRY=1 只校验打印。 */
'use strict';
const fs = require('fs');
const path = require('path');
const S = require(path.join(__dirname, '..', 'stats.js'));
const J = require(path.join(__dirname, '..', 'miniprogram', 'utils', 'judge.js'));
const file = path.join(__dirname, '..', 'data', 'predictions.js');
const days = require(file);
const d = days.find(x => x.date === '2026-11-21');
if (!d) throw new Error('无 2026-11-21');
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
function bdJudge(pick, handicap, score) {
  const s = S.parseScore(score), h = parseInt(handicap, 10) || 0;
  const adj = s.home - h;   /* 北单 handicap 以主队让球数表示: 让-1 → 主队-(-1)? 用 stats 口径见下 */
  return adj;
}
/* 北单让球口径: bd500 的 handicap "-1" = 主队让 1 球; "+1" = 主队受让 1 球 ⇒ 调整后主队 = 主队 + handicap */
function bdResult(pick, handicap, score) {
  const s = S.parseScore(score), h = parseInt(handicap, 10) || 0;
  const adj = s.home + h, actual = adj > s.away ? '3' : adj < s.away ? '0' : '1';
  return { hit: String(pick).split('/').includes(actual), actual };
}

const pending = d.matches.filter(m => !m.finalScore).map(m => m.id);
if (pending.length && pending.join(',') !== '周六022') throw new Error('异常未完场: ' + pending.join(','));

/* ① 方向层(7 有效场已赛) */
let dirH = 0, dirN = 0, dblH = 0, dblM = 0, ditch = 0, ditchRed = 0, ditchOk = 0;
const ditchDetail = [];
for (const m of d.matches) {
  if (!m.finalScore) continue;
  const v = S.judgeDirection(m.direction, m.finalScore, m.spHandicap);
  const s = S.parseScore(m.finalScore);
  if (v === null) {
    ditch++;
    /* 弃选场: 若按原初版方向(双选)会不会红 */
    ditchDetail.push(m.id + ' ' + m.finalScore);
    continue;
  }
  dirN++; if (v === 1) dirH++;
  const tag = String(m.dirTag || '');
  if (tag.includes('双选')) { const hit = v === 1 || s.home === s.away; hit ? dblH++ : dblM++; }
}
if (dirN !== 7 || dirH !== 4 || dblH !== 5 || dblM !== 2) throw new Error('方向统计异常 ' + [dirH, dirN, dblH, dblM].join('/'));

/* ② 亚盘腿池(19 腿, 022 待赛留 null) */
for (const l of d.asianPool.legs) {
  const m = findM(l.match);
  if (!m) throw new Error('腿池找不到 ' + l.match);
  if (!m.finalScore) { setIf(l, 'result', null); continue; }
  setIf(l, 'finalScore', m.finalScore);
  setIf(l, 'result', ahResult(l.pick, m));
}
const poolStat = d.asianPool.legs.map(l => l.result || 'pending').join(',');

/* ③ 早场亚盘 004 平手走水 */
const earlyA = d.slot8.early.asian;
setIf(earlyA, 'result', 'push');
const nightA = d.slot8.night.asian;
setIf(nightA, 'result', 'push');   /* 已撤腿空票 */

/* ④ 北单 3 关(beidan310) */
let bd3 = 0;
for (const l of d.beidan310.legs) {
  const m = findM(l.match);
  if (!m || !m.finalScore) { setIf(l, 'result', null); continue; }
  const r = bdResult(l.pick, l.handicap, m.finalScore);
  if (r.hit) bd3++;
  setIf(l, 'finalScore', m.finalScore); setIf(l, 'result', r.hit ? 'hit' : 'miss');
}
setIf(d.beidan310, 'result', bd3 === d.beidan310.legs.length ? 'hit' : 'miss');
if (bd3 !== 2) throw new Error('北单 3 关应 2 中, 实 ' + bd3);

/* ⑤ 北单 9 关(slot8.night.beidan) */
const nb = d.slot8.night.beidan;
let nbH = 0, nbN = 0;
for (const l of nb.legs) {
  const m = findM(l.match);
  if (!m || !m.finalScore) { setIf(l, 'result', null); continue; }
  const r = bdResult(l.pick, l.handicap, m.finalScore);
  nbN++; if (r.hit) nbH++;
  setIf(l, 'finalScore', m.finalScore); setIf(l, 'result', r.hit ? 'hit' : 'miss');
}
setIf(nb, 'result', 'miss');
if (nbH > 2) throw new Error('9 关应 ≤2 中, 实 ' + nbH);

/* ⑥ 足彩 26167(第 9 场勒沃 4-0 为非竞彩场) */
const ZC_SCORE = {
  '维拉 vs 桑德兰': '0-0', '伯恩茅斯 vs 诺丁汉森林': '2-0', '切尔西 vs 利兹联': '1-4',
  '考文垂 vs 水晶宫': '3-2', '热刺 vs 伊普斯维奇': '2-0', '纽卡斯尔联 vs 阿森纳': '2-2',
  '埃尔沃斯贝格 vs 弗赖堡': '0-1', '法兰克福 vs 霍芬海姆': '1-0', '勒沃库森 vs 帕德博恩': '4-0',
  '门兴格拉德巴赫 vs 多特蒙德': '0-1', '柏林联合 vs RB莱比锡': '1-5', '沙尔克04 vs 斯图加特': '0-0',
  '帕尔马 vs 罗马': '1-5', '塞维利亚 vs 皇家贝蒂斯': '1-1'
};
let zcH = 0, zcM = 0, zcMiss = [];
for (const l of d.zucai310.legs) {
  const sc = ZC_SCORE[l.match];
  if (!sc) throw new Error('足彩无比分映射 ' + l.match);
  const r = bdResult(l.pick, 0, sc);
  r.hit ? zcH++ : (zcM++, zcMiss.push(l.match + ' ' + sc + ' 选' + l.pick));
  setIf(l, 'finalScore', sc); setIf(l, 'result', r.hit ? 'hit' : 'miss');
}
setIf(d.zucai310, 'result', 'miss');
if (zcH !== 11 || zcM !== 3) throw new Error('足彩应 11红3黑, 实 ' + zcH + '/' + zcM);
/* 任九 */
const RS_SCORE = { '维拉': '1', '伯恩茅斯': '3', '切尔西': '0', '热刺': '3', '埃尔沃斯贝格': '0', '法兰克福': '3', '勒沃库森': '3', '门兴格拉德巴赫': '0', '塞维利亚': '1' };
let rsM = 0;
for (const t of d.zucai310.rensuan9.tuo) { const [name, pick] = t.split(' '); const act = RS_SCORE[name]; if (!act) throw new Error('任九无映射 ' + name); if (!String(pick).includes(act)) rsM++; }
setIf(d.zucai310.rensuan9, 'result', rsM ? 'miss' : 'hit');
if (rsM !== 1) throw new Error('任九应 1 黑, 实 ' + rsM);

/* ⑦ 比分 3 场×3 */
let scoreHits = 0;
for (const l of d.score3.legs) {
  const m = findM(l.match);
  if (!m || !m.finalScore) { setIf(l, 'result', null); continue; }
  const hit = l.pick.some(p => normScore(p) === m.finalScore);
  if (hit) scoreHits++;
  setIf(l, 'finalScore', m.finalScore); setIf(l, 'result', hit ? 'hit' : 'miss');
}
setIf(d.score3, 'result', scoreHits === 3 ? 'hit' : scoreHits ? 'half' : 'miss');
if (scoreHits !== 1) throw new Error('比分应 1/3, 实 ' + scoreHits);

/* ⑧ 梦想 3 关 */
let dreamH = 0, dreamN = 0;
for (const l of d.dream7.legs) {
  const m = findM(l.match);
  if (!m || !m.finalScore) { setIf(l, 'result', null); continue; }
  const s = S.parseScore(m.finalScore);
  const pickTeamIsHome = String(l.pick).includes(m.home);
  const h = Number(m.spHandicap) || 0;
  const adjHome = pickTeamIsHome ? s.home + h : s.home;
  const adjAway = pickTeamIsHome ? s.away : s.away - h;
  const hit = /让球主胜/.test(l.pick) ? adjHome > adjAway : /让球客胜/.test(l.pick) ? adjAway > adjHome : null;
  if (hit === null) throw new Error('梦想腿口径不明 ' + l.pick);
  dreamN++; if (hit) dreamH++;
  setIf(l, 'finalScore', m.finalScore); setIf(l, 'result', hit ? 'hit' : 'miss');
}
setIf(d.dream7, 'result', dreamH === dreamN ? 'hit' : 'miss');
if (dreamH !== 1) throw new Error('梦想应 1/3, 实 ' + dreamH);

/* ⑨ bank: 仅早场亚盘走水退 20 */
const ret = 20;
setIf(d.bank, 'stake', 220);
setIf(d.bank, 'ret', ret);
setIf(d.bank, 'net', +(ret - 220).toFixed(2));
setIf(d.bank, 'detail', '早场亚盘 004 布里斯班-0(0-0 平手)**走水退本 20 元**, 是全天唯一回收; 北单 26117 期 3 关 24 元断在 185 纽卡(让+1 选 1/0, 2-2 打成让球主胜)=灭; 夜场北单 9 关 32 元**首腿 186 塞维利亚 1-1 平即灭**; 足彩 26167 期 64 注 128 元+任九 16 元, 11红3黑票灭(黑=切尔西 1-4/柏林联 1-5/沙尔克 0-0)。');
setIf(d.bank, 'summary', '方向 4/7、双选 5/7 其实不差, 但三张复式票(北单×2+足彩)全灭, 单腿死一次就归零');

/* ⑩ betPlan 行 */
for (const r of (d.betPlan && d.betPlan.rows) || []) {
  if (/亚盘/.test(r.name)) setIf(r, 'result', 'push');
  else setIf(r, 'result', 'miss');
}

/* ⑪ plan 卡 */
setCard('🎯 胜平负', 'half');
setCard('🔵 双选方向', 'half');
setCard('🌏 亚洲让球', 'push');
setCard('🟣 大小盘', 'push');
setCard('🏅 比分', 'half');
setCard('🀄 北单310', 'miss');
setCard('🌍 胜负彩', 'miss');
setCard('💰 投注建议', 'miss');

/* ⑫ review 正文 */
const review = '【11-21 终审】19 场已赛 18 场(022 摩纳哥 03:45 场未完, 当前 0-1 欧塞尔, 赛果稍后补)。方向 **4红3黑**(红=007 科莫 2-0/010 法兰克福 1-0/013 热刺 2-0/015 考文垂 3-2; 黑=004 布里斯班 0-0/006 米尔沃尔 0-1/011 柏林联 1-5)·**双选 5红2黑(71.4%)**·0 胆 0 单选。' +
  '主产品: 🌏早场亚盘 004 布里斯班-0 **0-0 走水退本**; 🀄北单 3 关 24 元断在 185 纽卡(2-2 打成让球主胜); 🀄夜场北单 9 关 32 元**首腿 186 塞维利亚 1-1 平即灭**; 🌍足彩 26167 期 **11红3黑票灭+任九 1 黑灭**(黑=切尔西 1-4/柏林联 1-5/沙尔克 0-0); 🏅比分 1/3(012 2:0 精确)、梦想 1/3(013 热刺让-1)。' +
  '弃选 11 场已赛解剖: **正确 6 场**(005 曼城 1-1 未胜/008 门兴 0-1/009 埃沃斯堡 0-1/016 切尔西 1-4/017 奈梅亨 1-4/018 帕尔马 1-5——后三场正是资金反转+赔率异常拦下的大屠杀), **代价 5 场**(012 伯恩茅斯 2-0 主胜/014 维拉 0-0/019 纽卡 2-2/020 沙尔克 0-0/021 塞维利亚 1-1——四场平局若按双选都会红)。' +
  '亚盘腿池 18 腿 10赢 2走水 1赢半 5输(022 待赛)。' +
  '💰220 回 20(仅走水退本) 净 **-200**。' +
  '★复盘核心: ①**方向与双选本身不差(4/7、5/7), 死在复式票的单腿口径**——北单 3 关断在 185、9 关断在 186、足彩断在切尔西/柏林联/沙尔克, 任何一腿死整票归零, 这是今天 -200 的唯一原因; ②**16/17/18 三场屠杀(切尔西 1-4/奈梅亨 1-4/帕尔马 1-5)被弃选完整躲过**, 22:26 资金反转弃选的价值在防守端兑现; 但同样 5 场(012/014/019/020/021)若按原方向会红, 弃选的代价也不小——**资金反转日弃选是「躲大跌、也躲小涨」的对称结构**, 不该事后只算一边; ③**22:26 撤热刺-1 是明确错误**(2-0 会全赢): 当时互证 3/3→none, 按「依据消失撤腿」执行, 但方向 3/1 仍保留并命中——**教训: 互证消失只说明钱没方向, 不等于比赛判断错, 亚盘腿应降星而非直接撤, 撤腿门槛要高于降星**; ④**北单单选 186 塞维利亚 1-1**, 正是当天起卦「坎为水→地天泰」说的「趋和/守方不败」——卦象已经指向平局, 却仍用单选 3 表达, **卦象指「和」时单腿必须降为双选**; ⑤足彩 3 黑全在单腿(切尔西单 3/柏林联 3/1/沙尔克单 0), 且切尔西那场我们自己标了「资金站利兹」仍单 3, 是纪律自相矛盾。' +
  '★玄学复盘: 己亥日**文曲化忌**主「计划外失误」——011 柏林联 1-5、016 切尔西 1-4、018 帕尔马 1-5 三场崩盘正是典型; 坎卦「求小得」兑现(小注 32/24/20 的票虽灭但可控), 泰卦「趋和」在 6 场平局上兑现。';
setIf(d, 'review', review);

if (process.env.DRY === '1') {
  console.log('DRY ok: 方向', dirH + '/' + dirN, '双选', dblH + '红' + dblM + '黑', '弃选', ditch, '| 北单3关', bd3 + '/3', '| 北单9关', nbH + '/' + nbN, '| 足彩', zcH + '红' + zcM + '黑', '任九黑', rsM, '| 比分', scoreHits + '/3', '梦想', dreamH + '/3', '| 腿池', poolStat, '| net', d.bank.net);
  process.exit(0);
}
fs.writeFileSync(file, '/* data/predictions.js — 每日预测数据（唯一每日变更的文件）\n   规则：新一天的对象插到数组最前（倒序）；赛后只需回填每场 finalScore 与当日 review，命中判定与统计由页面自动完成。 */\nconst PREDICTION_DAYS = ' + JSON.stringify(days, null, 1) + ';\n\nif (typeof module !== "undefined" && module.exports) { module.exports = PREDICTION_DAYS; }\n');
console.log('✓ 终审落地: 方向 ' + dirH + '/' + dirN + ' 双选 ' + dblH + '红' + dblM + '黑 | 北单3关 ' + bd3 + '/3 | 北单9关 ' + nbH + '/' + nbN + ' | 足彩 ' + zcH + '/' + zcM + ' | 比分 ' + scoreHits + '/3 | 梦想 ' + dreamH + '/3 | net ' + d.bank.net);
