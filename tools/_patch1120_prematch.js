/* tools/_patch1120_prematch.js — 11-20 池赛前 16:35 盘路复核(幂等, 2026-11-20 下午)
   动因: 001 16:40 开球前, 002/003 18:00 开球前复核; 出奇 16:35 快照对比 09:47:
     · 003 鹿岛 2/3 站主 → **none**(365 平水 1.90/1.90, 澳彩 1.94/1.90 差 0.04 未达 0.05 门槛, 仅伟德 1 票)
        → 09:47「恢复主胜」的依据消失, 回落到建池判断(500.com 单源客低水+铃木优磨停赛)→ **恢复弃选**, 夜场亚盘撤鹿岛-1
     · 007 特鲁瓦 3/3 → **none**(澳彩主水 1.84→1.98 大升/客水 2.00→1.86 大降=单源反转, 365 主低 1 票, 伟德平水)
        → 方向保留主胜但 ★2→★1(基本面勒阿弗尔 5 连败垫底换帅未变), 登记反转为风险
     · 002 柏 3/3 → 2/3(365 升盘 1→1.25 且客低水 1.77=升级别矛盾 1 票) → 保留主胜 ★2, 注记风险
     · 001 西悉尼 3/3 → 2/3(澳彩 0.75→1.25 主水 1.80→2.04 大涨=已开球, 只登记)
     · 006/008 仍 3/3 升盘; 005 soft 维持; 004 none 维持弃选
     · OU 16:35: 007 线 2.5 小水 1.97 仍 >1.95 门槛 → 大小维持弃(003 小 2.5 水 1.82 达线但单腿不成串+忌日不硬凑)
   用法: node tools/_patch1120_prematch.js  (DRY=1 只打印) */
'use strict';
const fs = require('fs');
const path = require('path');
const { fundMapper } = require('./_ah_multi.js');
const file = path.join(__dirname, '..', 'data', 'predictions.js');
const days = require(file);
const d = days.find(x => x.date === '2026-11-20');
if (!d) throw new Error('无 2026-11-20');
let touched = 0;
const setIf = (o, k, v) => { if (o && JSON.stringify(o[k]) !== JSON.stringify(v)) { o[k] = v; touched++; } };
const appendNote = (m, txt) => { if (!String(m.note || '').includes(txt)) setIf(m, 'note', (m.note ? m.note + ' ' : '') + txt); };

const SNAP = path.join(__dirname, '_cq_odds_snap_1120_1635.json');
const snap = JSON.parse(fs.readFileSync(SNAP, 'utf8'));
const oddsData = snap.data.odds.data, ahData = snap.data['odds.ah'].data;
const ahByOddsId = {}, byEvent = {};
for (const r of ahData) (ahByOddsId[r[0]] = ahByOddsId[r[0]] || []).push(r);
for (const r of oddsData) if (r[4] === 2) (byEvent[r[3]] = byEvent[r[3]] || []).push(r[0]);  /* 澳彩=2 */
const NAME = { 0: '平手', 0.25: '平/半', 0.5: '半球', 0.75: '半/一', 1: '一球', 1.25: '一/球半', 1.5: '球半', 1.75: '球半/两球', 2: '两球', 2.25: '两/两球半', 2.5: '两球半', 2.75: '两球半/三球', 3: '3球' };
const lineName = h => NAME[h] || h + '球';
function aocaiAh(eventId) {
  const rows = [];
  for (const id of byEvent[eventId] || []) for (const a of ahByOddsId[id] || []) rows.push(a);
  const sel = mask => rows.filter(a => (a[4] & ~1) === mask && (a[4] & 1) === 0);
  for (const pool of [sel(0x110), sel(0x130)]) if (pool.length) { const a = pool[pool.length - 1]; return { goals: String(a[1]), name: lineName(a[1]), home: (1 + a[2]).toFixed(2), away: (1 + a[3]).toFixed(2) }; }
  return null;
}
const EV = { '周五001': 14691298, '周五002': 14578440, '周五003': 14578442, '周五004': 14618168, '周五005': 14567570, '周五006': 14617862, '周五007': 14562126, '周五008': 14614643 };
const mapper = fundMapper(SNAP);

/* ① 全场 AH 换 16:35 澳彩即时 + ahFund 刷新 */
const fundNow = {};
for (const m of d.matches) {
  const ev = EV[m.id]; if (!ev) continue;
  const ah = aocaiAh(ev); if (ah) setIf(m, 'ah', ah);
  const f = mapper(ev);
  if (f) {
    fundNow[m.id] = f;
    setIf(m, 'ahFund', { side: f.side, strength: f.strength, move: f.move, signal: f.signal, conflict: f.conflict, soft: f.soft, votes: f.votes, companies: f.companies });
  }
}

/* ② 003 鹿岛: 恢复弃选(2/3→none, 恢复依据消失) */
const m3 = d.matches.find(x => x.id === '周五003');
if (!m3) throw new Error('无周五003');
if (fundNow['周五003'] && fundNow['周五003'].signal !== 'none') throw new Error('003 信号已非 none: ' + JSON.stringify(fundNow['周五003']));
setIf(m3, 'direction', '放弃');
setIf(m3, 'dirTag', '弃选');
setIf(m3, 'confidence', 1);
setIf(m3, 'ahPick', '清水鼓动+1');
setIf(m3, 'ahConf', 1);
appendNote(m3, '★16:35 复核: 三公司 2/3 站主已消失(365 平水 1.90/1.90/澳彩 1.94-1.90 差 0.04 未达门槛/仅伟德 1 票)=none, 09:47 恢复依据消失 → 回落实体判断: 500.com 单源客低水+铃木优磨停赛+双线疲劳, 恢复弃选(亚盘按资金侧只留清水+1 展示)。');

/* ③ 007 特鲁瓦: 澳彩资金侧翻客 → 按 V4.8 不得逆资金改弃选(基本面偏主 vs 资金翻客=冲突) */
const m7 = d.matches.find(x => x.id === '周五007');
setIf(m7, 'direction', '放弃');
setIf(m7, 'dirTag', '弃选');
setIf(m7, 'confidence', 1);
setIf(m7, 'ahPick', '勒阿弗尔+0.25');
setIf(m7, 'ahConf', 1);
appendNote(m7, '★16:35 复核: 澳彩主水 1.84→1.98 大涨/客水 2.00→1.86 大降=资金翻客, 365 主低 1 票+伟德平水=none → 基本面(勒阿弗尔 5 连败垫底换帅)与资金侧冲突, 按 V4.8 不得逆资金 → **弃选**, 深夜亚盘撤特鲁瓦-0.25; 混选腿已随 001 开球锁定, 票面保留待结算。');

/* ④ 002 柏: 保留主胜 ★2, 注记 365 升级别矛盾 */
const m2 = d.matches.find(x => x.id === '周五002');
appendNote(m2, '★16:35 复核: 365 升盘 1→1.25 且客低水 1.77=该家升级别矛盾, 主票降为 2/3(澳彩 1.88/1.96+伟德 1.84/1.96 仍站主) → 保留主胜 ★2, 视为本场最大风险。');

/* ⑤ 001 西悉尼: 已开球, 只登记 */
const m1 = d.matches.find(x => x.id === '周五001');
appendNote(m1, '★16:35 复核(已开球): 澳彩 0.75→1.25 主水 1.80→2.04 大涨=上盘加深但水位转客, 主票 3/3→2/3, 票面已锁定只登记。');

/* ⑥ 夜场亚盘撤鹿岛腿 → 1 腿(柏-1) */
const night = d.slot8 && d.slot8.night;
if (!night) throw new Error('无 slot8.night');
const before = (night.asian.legs || []).length;
night.asian.legs = (night.asian.legs || []).filter(l => l.id !== '周五003');
if (night.asian.legs.length !== before) touched++;
setIf(night.asian, 'cost', 20);
setIf(night.asian, 'totalOdds', '1.9');
setIf(night, 'review', '夜场(18:00-23:59)两场日职 18:00 同开: 亚盘 1 腿 20 元(柏-1 1.86)。★16:35 复核撤鹿岛-1: 三公司由 2/3 站主回落 none, 恢复弃选(依据消失), 夜场票从 2 腿 3.4 倍降为单腿。');

/* ⑦ 深夜亚盘撤特鲁瓦腿 → 1 腿(毕尔巴鄂-1); betPlan 第 3 行同步 */
const late = d.slot8 && d.slot8.late;
if (!late) throw new Error('无 slot8.late');
const lateBefore = (late.asian.legs || []).length;
late.asian.legs = (late.asian.legs || []).filter(l => l.id !== '周五007');
if (late.asian.legs.length !== lateBefore) touched++;
setIf(late.asian, 'cost', 20);
setIf(late.asian, 'totalOdds', '1.8');
setIf(late, 'review', '深夜(次日 00:00-05:59)5 场明晨开球: 004 比勒费场 none 维持弃选, 亚盘 1 腿 20 元(毕尔巴鄂-1 1.84)。★16:35 复核撤特鲁瓦-0.25(澳彩资金翻客, 007 转弃选)。北单 26116 期已到 029(11-20 10:50 截止)无本批场次, 待今晚切期。');
for (const r of (d.betPlan && d.betPlan.rows) || []) {
  if (r.tier === '夜场' && /亚盘/.test(r.name)) {
    setIf(r, 'name', '亚盘 1 腿');
    setIf(r, 'detail', '柏太阳神-1 (1.86) — 鹿岛-1 已撤(16:35 资金互证消失)');
    setIf(r, 'odds', '1.9');
    setIf(r, 'payout', '37.2');
  }
  if (r.tier === '深夜' && /亚盘/.test(r.name)) {
    setIf(r, 'name', '亚盘 1 腿');
    setIf(r, 'detail', '毕尔巴鄂-1 (1.84) — 特鲁瓦-0.25 已撤(16:35 澳彩资金翻客)');
    setIf(r, 'odds', '1.8');
    setIf(r, 'payout', '36.8');
  }
  if (/混选/.test(r.name)) {
    setIf(r, 'detail', '001 西悉尼 主胜 1.54 / 007 特鲁瓦 主胜 1.93 — 007 16:35 已转弃选, 票面随 001(16:40)开球锁定');
  }
}

/* ⑧ plan 卡文案 */
const card = n => (d.plan || []).find(p => p.name === n);
const setCardText = (n, o) => { const c = card(n); if (!c) return; for (const k of Object.keys(o)) setIf(c, k, o[k]); };
setCardText('🌏 亚洲让球', {
  pct: '腿池6腿+夜场1腿/深夜1腿',
  text: '亚盘腿池(V4.4 不留空): ★2=柏-1/毕尔巴鄂-1; ★1=登博思-0.25(soft 降权)/清水+1(003 弃选按资金侧)/勒阿弗尔+0.25(007 弃选按资金侧)/马格德堡+0.25(004 弃选按资金侧)。实下: 夜场 1 腿 20(柏-1)+深夜 1 腿 20(毕尔巴鄂-1)。',
});
setCardText('🔵 双选方向', {
  pct: '5主胜3弃选',
  text: '有效方向 5 场全主胜: 001 西悉尼(★2, 已开球)/002 柏(★2)/005 登博思(★1, soft 降权)/006 拜仁(★2)/008 毕尔巴鄂(★2); 弃选 3 场=003 鹿岛(16:35 资金互证消失)/004 比勒费(none)/007 特鲁瓦(16:35 澳彩资金翻客, 基本面冲突)。主侧 100% 触发 V4.4 强制复核=客观占优但集中度高, 故不出胆不出单关。',
});
setCardText('🟣 大小盘', {
  pct: '弃(线位/水位不达标)',
  text: '大小弃: 16:35 复核 007 线 2.5 小水 1.97 仍高于 1.95 门槛; 003 小 2.5 水 1.82 虽达线但单腿不成串+忌日不硬凑; 001 线 3.5/006 线 4.5 偏高大水。维持不出票。',
});

/* ⑨ day.updates 登记盘中调整 */
const UPDATE = {
  tag: '11-20 16:35 盘路复核(赛前)',
  text: '出奇 16:35 快照 vs 09:47 复核(001 16:40 开球前): ★**003 鹿岛由主胜 ★1 回弃选** —— 09:47 的「三公司 2/3 站主」已消失(365 平水 1.90/1.90, 澳彩 1.94/1.90 差 0.04 未达 0.05 门槛, 仅伟德 1 票), 恢复依据消失即回落实体判断(500.com 单源客低水+铃木优磨停赛+双线疲劳), **夜场亚盘撤鹿岛-1 → 1 腿 20 元(柏-1 1.86)**; ★**007 特鲁瓦由主胜 ★2 转弃选** —— 澳彩主水 1.84→1.98 大涨/客水 2.00→1.86 大降=资金翻客(365 主低 1 票+伟德平水=none), 基本面(勒阿弗尔 5 连败垫底换帅)与资金侧冲突, 按 V4.8 不得逆资金弃选, **深夜亚盘撤特鲁瓦-0.25 → 1 腿 20 元(毕尔巴鄂-1)**, 混选腿已随 001 开球锁定仅登记; ★002 柏主票 3/3→2/3(365 升盘 1→1.25 且客低水 1.77=该家升级别矛盾), 保留 ★2 视为本场最大风险; ★001 西悉尼已开球(16:40): 澳彩 0.75→1.25 主水 1.80→2.04 大涨, 主票 3/3→2/3, 票面锁定只登记。006/008 仍 3/3 升盘, 005 soft 维持。大小维持弃(007 小水 1.97 仍超门槛; 003 小 2.5 1.82 达线但单腿不成串不硬凑)。方向定格 **5 主胜 3 弃选**; 💰188 不变(混选 20+夜亚 20+深夜亚 20+足彩 128)。',
};
const ups = Array.isArray(d.updates) ? d.updates : [];
if (!ups.some(u => u.tag === UPDATE.tag)) { ups.push(UPDATE); d.updates = ups; touched++; }

console.log('场次信号:', Object.entries(fundNow).map(([k, v]) => k + '=' + v.signal + '/' + v.side + '/' + v.strength).join(' '));
console.log('夜场亚盘腿:', night.asian.legs.map(l => l.pick).join(', '), '| 方向:', d.matches.map(m => m.id.slice(-3) + ':' + m.direction + '★' + m.confidence).join(' '));
console.log('touched=' + touched);

if (process.env.DRY === '1') { console.log('DRY 未写入'); process.exit(0); }
fs.writeFileSync(file, '/* data/predictions.js — 每日预测数据（唯一每日变更的文件）\n   规则：新一天的对象插到数组最前（倒序）；赛后只需回填每场 finalScore 与当日 review，命中判定与统计由页面自动完成。 */\nconst PREDICTION_DAYS = ' + JSON.stringify(days, null, 1) + ';\n\nif (typeof module !== "undefined" && module.exports) { module.exports = PREDICTION_DAYS; }\n');
console.log('✓ 16:35 赛前复核落地');
