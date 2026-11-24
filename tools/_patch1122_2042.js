/* tools/_patch1122_2042.js — 11-22 20:42 临场复核(幂等)
   核心: 011 桑坦德 soft 主低水, 但竞彩客 1.86→1.70/主 2.95→3.30 明显逆向;
         按 11-21「受让低水≠弱队不败」教训, 改弃选并撤夜场亚盘+北单腿, 足彩 20:30 已锁只登记。
   其余实投腿资金同向, 💰236→220。DRY=1 只校验。 */
'use strict';
const fs = require('fs');
const path = require('path');
const { fundMapper } = require('./_ah_multi.js');
const J = require(path.join(__dirname, '..', 'miniprogram', 'utils', 'judge.js'));
const file = path.join(__dirname, '..', 'data', 'predictions.js');
const days = require(file);
const d = days.find(x => x.date === '2026-11-22');
if (!d) throw new Error('无 2026-11-22');
const AHOLD = require('./_ah_1122.json');
const mapper = fundMapper('./tools/_cq_odds_snap_1122_2042.json');
const had = require('./jc_had_1122.json');
const hhad = require('./jc_hhad_1122.json');
const crs = require('./jc_crs_1122.json');
let touched = 0;
const setIf = (o, k, v) => { if (o && JSON.stringify(o[k]) !== JSON.stringify(v)) { o[k] = v; touched++; } };
const findM = id => d.matches.find(m => m.id === id);
const NAME = { 0: '平手', 0.25: '平/半', 0.5: '半球', 0.75: '半/一', 1: '一球', 1.25: '一/球半', 1.5: '球半', 1.75: '球半/两球', 2: '两球', 2.25: '两/两球半', 2.5: '两球半', 2.75: '两球半/三球', 3: '三球' };
const lineName = h => h === 0 ? '平手' : (h < 0 ? '受' : '') + (NAME[Math.abs(h)] || Math.abs(h) + '球');
const fdesc = f => !f ? '无互证' : `${f.signal} ${f.side || '无方向'} ${f.strength}(票${JSON.stringify(f.votes)}/动${JSON.stringify(f.moves)})`;

/* 未开赛场次更新三公司互证与澳彩即时盘; 003/004/005 已开赛锁票面, 只在 updates 登记 */
const PICK = {
  '周日006': '巴塞罗那-2.25', '周日007': '鹿特丹斯巴达+0.75', '周日008': '乌迪内斯+0.75',
  '周日009': '热那亚-0', '周日010': '奥格斯堡-0', '周日011': '桑坦德竞技+0.5',
  '周日012': '利物浦-0.75', '周日013': '汉堡+1', '周日014': '弗罗西诺内+1',
  '周日015': '萨普斯堡-0.25', '周日016': '国际米兰-1', '周日017': '勒芒+1.25', '周日018': '赫塔费+1'
};
const STAR = { '周日006': 1, '周日007': 1, '周日008': 1, '周日009': 2, '周日010': 1, '周日011': 1, '周日012': 2, '周日013': 2, '周日014': 2, '周日015': 2, '周日016': 2, '周日017': 2, '周日018': 1 };
for (const [id, pick] of Object.entries(PICK)) {
  const m = findM(id), f = mapper(AHOLD[id].eventId), aus = f && f.companies && f.companies['澳彩'];
  if (aus && aus.line != null) setIf(m, 'ah', { goals: String(aus.line), name: lineName(aus.line), home: String(aus.home), away: String(aus.away) });
  setIf(m, 'ahFund', f ? { side: f.side, strength: f.strength, move: f.move, signal: f.signal, conflict: f.conflict, soft: f.soft, votes: f.votes, moves: f.moves, companies: f.companies } : null);
  setIf(m, 'ahPick', pick); setIf(m, 'ahConf', STAR[id]);
  if (m.dirTag !== '弃选') setIf(m, 'confidence', Math.min(Number(m.confidence) || 1, STAR[id]));
}

/* 官方 SP 快照(开赛后下架的场保留原 SP) */
for (const m of d.matches) {
  const h = had.find(x => x.num === m.id), hh = hhad.find(x => x.num === m.id);
  if (h && h.sp && h.sp.h != null) setIf(m, 'sp', [Number(h.sp.h), Number(h.sp.d), Number(h.sp.a)]);
  if (hh && hh.sp && hh.sp.h != null) {
    setIf(m, 'spHandicap', Number(hh.sp.goalLine));
    setIf(m, 'hhad', [Number(hh.sp.h), Number(hh.sp.d), Number(hh.sp.a)]);
  }
}

/* 011 改弃选: soft 低水不等于主不败, 官方 SP 明确站皇社 */
const m11 = findM('周日011');
setIf(m11, 'direction', '放弃'); setIf(m11, 'dirTag', '弃选'); setIf(m11, 'confidence', 1);
setIf(m11, 'synthesis', '**弃选(20:42 官方 SP 与受让低水背离)**——原主不败依据是主场 6 场 11 分+皇社欧联轮换+受半球主低水; 但竞彩官方主胜 **2.95→3.30**、客胜 **1.86→1.70**, 明显站皇社。soft 主低水只表示桑坦德受让便宜, 不等于主不败; 按 11-21 柏林联教训撤销实投敞口。亚盘仍留桑坦德+0.5 作观察, 不进任何实投票。');

/* 夜场亚盘撤 011, 保留 009 单腿 20 */
const na = d.slot8.night.asian;
setIf(na, 'legs', na.legs.filter(l => l.id !== '周日011'));
setIf(na, 'cost', 20); setIf(na, 'totalOdds', '1.9'); setIf(na, 'result', null);
setIf(d.slot8.night, 'review', '夜场 20:42 复核: 011 桑坦德官方 SP 主 2.95→3.30/客 1.86→1.70, 与 soft 主低水背离, 撤桑坦德+0.5; 仅保留 009 热那亚-0 单腿 20 元(三公司 strong 客 3+竞彩客 2.42→2.30)。');

/* 北单撤 266, 余 3 关全双 8 注 16 元 */
setIf(d.beidan310, 'legs', d.beidan310.legs.filter(l => l.bdNum !== '266'));
setIf(d.beidan310, 'stakes', 8); setIf(d.beidan310, 'cost', 16); setIf(d.beidan310, 'result', null);
setIf(d.beidan310, 'note', '北单 26117 期 20:42 撤 266 桑坦德(官方 SP 明显站皇社), 调整为 3 关全双 8 注 16 元: 254 萨索洛让0 1/0(strong 客3+竞彩客降) + 280 利物浦让-1 3/1(strong 主2) + 293 萨普斯堡让0 3/1(strong 主2升盘)。');

/* betPlan/bank */
const rows = d.betPlan.rows;
const ar = rows.find(r => /亚盘/.test(r.name) && /热那亚/.test(r.detail));
if (ar) { setIf(ar, 'name', '亚盘 1 腿'); setIf(ar, 'detail', '热那亚-0 (1.88)'); setIf(ar, 'stake', 20); setIf(ar, 'odds', '1.9'); setIf(ar, 'payout', '37.6'); }
const br = rows.find(r => /北单/.test(r.name));
if (br) { setIf(br, 'name', '北单 26117 期 3 关'); setIf(br, 'detail', '254 萨索洛 让0 1/0 / 280 利物浦 让-1 3/1 / 293 萨普斯堡 让0 3/1'); setIf(br, 'stake', 16); setIf(br, 'odds', '8注'); }
const mix = rows.find(r => /混选/.test(r.name));
if (mix) { setIf(mix, 'detail', '015 萨普斯堡 主胜 2.01 / 012 利物浦 主胜 1.59'); setIf(mix, 'odds', '3.2'); setIf(mix, 'payout', '63.9'); }
setIf(d.betPlan, 'total', 220); setIf(d.bank, 'stake', 220);
setIf(d.betPlan, 'note', '20:42 撤 011 桑坦德夜场亚盘与北单腿; 夜场亚盘改热那亚单腿 20, 北单改 3 关 16, 💰236→220。足彩 26168 期 20:30 已停售锁定, 011/014 风险只登记不改票。');
const sum = rows.reduce((n, r) => n + Number(r.stake || 0), 0);
if (sum !== 220) throw new Error('行合计应 220, 实 ' + sum);

/* 展示层同步: 梦想腿与比分腿的 011 换 015, 避免弃选场在其他栏目复活 */
const m15 = findM('周日015');
const dl = d.dream7.legs.find(l => /桑坦德/.test(l.match));
if (dl) { setIf(dl, 'league', m15.league); setIf(dl, 'match', m15.home + ' vs ' + m15.away); setIf(dl, 'pick', '萨普斯堡 让球主胜(-1)'); setIf(dl, 'odds', String(m15.hhad[0])); setIf(dl, 'reason', 'strong 主2升盘+主场交锋优势, 让一球穿盘幻想。'); setIf(dl, 'result', null); }
const sl = d.score3.legs.find(l => /桑坦德/.test(l.match));
if (sl) {
  const c = crs.find(x => x.num === '周日015');
  const picks = ['2:1', '2:0', '1:1'];
  setIf(sl, 'match', '周日015 萨普斯堡 vs 利勒斯特罗姆'); setIf(sl, 'pick', picks);
  setIf(sl, 'odds', picks.map(p => c && c.sp[p] != null ? Number(c.sp[p]).toFixed(2) : '—')); setIf(sl, 'result', null); setIf(sl, 'finalScore', null);
}

/* 亚盘腿池补齐 18 场并同步最新观点, 已赛 001/002 即时结算 */
const poolLegs = d.matches.map((m, i) => {
  const isHome = String(m.ahPick).includes(m.home);
  const f = m.ahFund;
  let status = '留档';
  if (m.finalScore) status = '已赛'; else if (['周日003', '周日004', '周日005'].includes(m.id)) status = '已开赛锁票面';
  else if (m.id === '周日009' || m.id === '周日016') status = '实下';
  else if (m.dirTag === '弃选') status = '弃选观察';
  let result = null;
  if (m.finalScore) result = J.judgeAh(m.ahPick, m.finalScore, isHome ? 'home' : 'away');
  return { rank: i + 1, conf: m.ahConf, play: '亚盘让球', match: m.id + ' ' + m.home + ' vs ' + m.away, pick: m.ahPick, odds: isHome ? m.ah.home : m.ah.away, note: fdesc(f) + '; ' + status + '。', result, finalScore: m.finalScore || null };
});
setIf(d.asianPool, 'legs', poolLegs);
setIf(d.asianPool, 'note', '亚盘腿池 18 场(20:42 口径): 实下仅 009 热那亚-0+016 国际米兰-1 各20; 011 撤实投; 003/004/005 已开赛锁票面; 其余只观察。');

/* plan 卡 */
const card = n => (d.plan || []).find(p => p.name === n);
const c1 = card('🎯 胜平负');
if (c1) { setIf(c1, 'pct', '0胆0单选 7主侧2客侧 9弃选'); setIf(c1, 'text', String(c1.text).split('★20:42')[0] + '★20:42: 011 桑坦德因官方 SP 主2.95→3.30/客1.86→1.70改弃选; 有效9场(主7客2), 弃选9场。003/004/005 已开赛锁票面。'); }
const c3 = card('🌏 亚洲让球');
if (c3) { setIf(c3, 'pct', '腿池18腿 实下2腿'); setIf(c3, 'text', '20:42 实下仅 009 热那亚-0(strong 客3)与016 国际米兰-1(strong 客3)各20。011 桑坦德+0.5撤腿; 006 巴萨互证 strong主2→none只留档不追; 008互证消失/010资金翻主/018转soft主均为原弃选场, 不二次追反转。'); }
const c6 = card('🀄 北单310');
if (c6) { setIf(c6, 'pct', '26117期 3关全双 8注16元'); setIf(c6, 'text', '20:42 撤266桑坦德, 保留254萨索洛1/0+280利物浦让-1 3/1+293萨普斯堡3/1, 3关全双8注16元。'); }
const c7 = card('🌍 胜负彩');
if (c7) setIf(c7, 'text', String(c7.text).split('★20:42')[0] + '★20:42: 足彩20:30已停售锁定。011桑坦德3/1与014米兰单3均在票内, 虽方向层已弃选也无法修改, 风险如实登记。');
const c8 = card('💰 投注建议');
if (c8) { setIf(c8, 'pct', '方案220元'); setIf(c8, 'text', '💰236→220: 混选2关20(萨普斯堡2.01×利物浦1.59≈3.2)+夜场热那亚-0单腿20+深夜国米-1单腿20+北单3关16+足彩128+任九16。011桑坦德实投敞口清零; 大小弃, 0胆0单关。'); }
const c5 = card('🏅 比分');
if (c5) setIf(c5, 'text', '比分只展示: 015萨普斯堡2:1/2:0/1:1; 014米兰2:0/2:1/1:0; 009萨索洛0:1/1:2/0:2。');

/* updates */
const tag = '11-22 20:42 临场复核(撤桑坦德实投)';
const text = '出奇20:42快照29814行+竞彩官方20:4x SP复核。★实投调整: 011桑坦德虽仍soft主3低水, 但竞彩主2.95→3.30/客1.86→1.70明确站皇社; 按11-21「受让低水≠弱队不败」教训改弃选, 撤夜场亚盘+北单266, 梦想/比分展示腿换015。💰236→220。保留009热那亚(strong客3+竞彩客2.42→2.30)、012利物浦(strong主2)、015萨普斯堡(strong主2升盘)、016国米(strong客3+竞彩客1.45→1.32)。其余变化: 003互证消失、004翻strong客2、005转conflict客2均已开赛锁票面; 006 strong主2→none方向双选保留但深盘不碰; 008 strong客3→none仍弃选; 010 strong客2→soft主2不二次追反转; 013 none→conflict客2、018 none→soft主3均维持弃选; 014 strong客2不变。足彩20:30已停售, 011/014风险只登记。';
const ui = (d.updates || []).findIndex(u => u.tag === tag);
if (ui >= 0) setIf(d.updates[ui], 'text', text); else { (d.updates = d.updates || []).push({ tag, text }); touched++; }

if (process.env.DRY === '1') { console.log('DRY ok', { touched, ditch: d.matches.filter(m => m.dirTag === '弃选').length, nightLegs: na.legs.length, bdLegs: d.beidan310.legs.length, pool: poolLegs.length, sum, bank: d.bank.stake }); process.exit(0); }
fs.writeFileSync(file, '/* data/predictions.js — 每日预测数据（唯一每日变更的文件）\n   规则：新一天的对象插到数组最前（倒序）；赛后只需回填每场 finalScore 与当日 review，命中判定与统计由页面自动完成。 */\nconst PREDICTION_DAYS = ' + JSON.stringify(days, null, 1) + ';\n\nif (typeof module !== "undefined" && module.exports) { module.exports = PREDICTION_DAYS; }\n', 'utf8');
console.log('✓ 20:42 临场调整落地 touched=' + touched + ' | 💰' + d.bank.stake);
