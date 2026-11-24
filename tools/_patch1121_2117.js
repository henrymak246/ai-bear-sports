/* tools/_patch1121_2117.js — 21:17 盘路重审(22:26 快照)临场调整(幂等)
   新盘口(出奇 22:26, 41299 行)三公司互证 vs 13:54 建池版, 未开赛场次的实质变化:
     ◆012 伯恩茅斯 none → **strong 客 2**(资金翻客) + 竞彩主 1.61→1.71 降温 / 平 3.35 / 客 3.90 加热 → 方向主胜逆资金, 改弃选
     ◆019 纽卡 none → **strong 主 2**(钱站纽卡受让) → 方向客胜逆资金, 改弃选
     ◆013 热刺 strong 主 3 → **none**(互证消失, 非单家反转) → 方向 3/1 保留, 夜场亚盘热刺-1 撤腿
     ◆010 法兰克福 soft 主 3 → none, 但竞彩主 2.23→2.06 明显走热 → 方向 ★2 维持
     ○008 门兴 strong 主→none / 020 沙尔克 strong 主→conflict 客 → 两场均已是弃选, 维持
     ○021 塞维利亚 soft 主→strong 主 2 / 022 摩纳哥 none→strong 主 2 → 足彩 22:00 已停售锁定
   处置(按 11-20 教训: 单家反转只降星, 多家同向消失才撤依据):
     ① 012/019 改弃选; ② 混选 2 关(012×019)两条腿依据全废 → **整票撤**(20 元退回);
     ③ 夜场亚盘热刺-1(20 元)依据消失 → **撤腿**(夜场空票); ④ 北单 3 关 22:30 随 116 开赛整票锁定, 票面不动只标注风险;
     ⑤ 💰 228 → **188**(早场亚盘 20 已走水 + 北单 24 + 足彩 144); ⑥ 已赛回填 005 曼城 1-1/006 米尔沃尔 0-1。
   DRY=1 只校验打印。 */
'use strict';
const fs = require('fs');
const path = require('path');
const file = path.join(__dirname, '..', 'data', 'predictions.js');
const days = require(file);
const d = days.find(x => x.date === '2026-11-21');
if (!d) throw new Error('无 2026-11-21');
let touched = 0;
const setIf = (o, k, v) => { if (o && JSON.stringify(o[k]) !== JSON.stringify(v)) { o[k] = v; touched++; } };
const findM = id => d.matches.find(m => m.id === id);

/* ① 012 / 019 改弃选(资金反转) */
for (const id of ['周六012', '周六019']) {
  const m = findM(id); if (!m) throw new Error('无 ' + id);
  setIf(m, 'direction', '放弃'); setIf(m, 'dirTag', '弃选');
}
const m012 = findM('周六012'), m019 = findM('周六019');
setIf(m012, 'synthesis', String(m012.synthesis).replace(/^主胜\(★2\)/, '**弃选(22:26 资金翻客)**') + ' ★22:26 盘路重审: 三公司由 none 变 **strong 客 2**(受半球客队低水)+竞彩主 1.61→1.71 降温/平 3.35/客 3.90 加热, 两项同向 ⇒ 按 V4.8 不得逆资金改弃选(22:26 登记)。');
setIf(m019, 'synthesis', String(m019.synthesis).replace(/^客胜\(★2\)/, '**弃选(22:26 资金翻主)**') + ' ★22:26 盘路重审: 三公司由 none 变 **strong 主 2**(受一球主队低水=钱站纽卡受让), 方向客胜逆资金 ⇒ 按 V4.8 改弃选(22:26 登记); 竞彩阿森纳客 1.33 未动。');

/* ② 混选整票撤 */
const rows = d.betPlan.rows;
const mixIdx = rows.findIndex(r => /混选/.test(r.name));
if (mixIdx >= 0) rows.splice(mixIdx, 1);

/* ③ 夜场亚盘撤腿 */
const night = d.slot8.night.asian;
setIf(night, 'legs', []);
setIf(night, 'cost', 0);
setIf(night, 'totalOdds', '0');
setIf(night, 'result', null);
const nightRow = rows.findIndex(r => /托特纳姆热刺-1/.test(String(r.detail)));
if (nightRow >= 0) rows.splice(nightRow, 1);
setIf(d.slot8.night, 'review', '夜场(18:00-23:59)12 场: 005/008/009/014/016/017 弃选 + **22:26 复核 012/019 资金反转改弃选**; 唯一实下腿热刺-1 的互证由 3/3 掉到 none(依据消失), 按纪律撤腿 → **夜场亚盘空票**。');

/* ④ 北单票面锁定(116 22:30 开赛), 只标注风险 */
setIf(d.beidan310, 'note', '北单 26117 期 3 关 8 注 24 元: 116 法兰克福 让0 3/1 / 124 伯恩茅斯 让0 3/1 / 185 纽卡场 让+1 1/0。★22:26 复核: 124(012 场)资金翻客、185(019 场)资金翻主, 两腿依据弱化, 但 116 随 22:30 开赛整票已锁定, 票面不动, 风险已登记。');

/* ⑤ 账目 228 → 188 */
setIf(d.bank, 'stake', 188);
setIf(d.betPlan, 'total', 188);
setIf(d.betPlan, 'note', '足彩按建票日挂账(26167 期 128 元 + 任九 16 元)；22:26 盘路重审撤混选 2 关(20)与夜场亚盘(20)，💰228→188；北单 3 关 24 元随 116 开赛锁定。');
const sum = rows.reduce((n, r) => n + Number(r.stake || 0), 0);
if (sum !== 188) throw new Error('行合计应 188, 实 ' + sum);

/* ⑥ plan 文案 */
const card = n => (d.plan || []).find(p => p.name === n);
const c1 = card('🎯 胜平负');
if (c1) {
  setIf(c1, 'pct', '0胆0单选 6主侧 12弃选');
  setIf(c1, 'text', String(c1.text).split('★22:26')[0] + '★**22:26 盘路重审(出奇 41299 行)再添两场弃选**: 012 伯恩茅斯(三公司 none→strong 客 2, 钱翻森林+竞彩主 1.61→1.71 降温)、019 纽卡场(三公司 none→strong 主 2, 钱站纽卡受让) —— 均按 V4.8 不得逆资金改弃选。**弃选合计 12 场**, 有效 7 场(004 已完 0-0/005 已完 1-1/006 已完 0-1/007 进行中 1-0 + 010/011/013/015 待赛)。');
}
const c2 = card('🔵 双选方向');
if (c2) setIf(c2, 'text', String(c2.text).split('★22:26')[0] + '★22:26 复核: **012 与 019 双双改弃选**(资金反转), 现仅剩 010/011/013/015 四场待赛双选, 方向层实质已无重仓, 与己亥文曲忌+坎卦「求小得」一致。');
const c3 = card('🌏 亚洲让球');
if (c3) {
  setIf(c3, 'pct', '腿池19腿 实下0腿(热刺已撤)');
  setIf(c3, 'text', '亚盘腿池 19 腿全留档: 早场 004 布里斯班-0 已走水(0-0); **夜场热刺-1 已撤**(22:26 三公司互证 3/3→none, 依据消失); 深夜原就空票 ⇒ **22:26 后无实下亚盘腿**, 腿池只作留档。');
}
const c6 = card('🀄 北单310');
if (c6) setIf(c6, 'text', String(c6.text).split('★22:26')[0] + '★22:26 复核: 124(012 场)/185(019 场)两腿依据弱化(资金反转), 但 116 随 22:30 开赛整票已锁定, 票面不动, 风险登记。');
const c8 = card('💰 投注建议');
if (c8) {
  setIf(c8, 'pct', '方案188元(22:26 撤混选+夜场亚盘)');
  setIf(c8, 'text', '💰**228→188**: 撤混选 2 关(012 伯恩茅斯/019 阿森纳, 两腿资金均反转, 20 元退回)+撤夜场亚盘(热刺-1, 互证消失, 20 元退回); 保留=早场亚盘 20(004 已走水)+北单 26117 期 24(已随 116 开赛锁定)+足彩 26167 期 128+任九 16(22:00 停售锁定)。0 胆 0 单关 12 弃选 大小弃; 比分/梦想只展示。');
}

/* ⑦ updates */
const tag = '11-21 22:26 盘路重审(21:17 cron)';
if (!(d.updates || []).some(u => u.tag === tag)) {
  (d.updates = d.updates || []).push({
    tag,
    text: '出奇 22:26 快照(41299 行, relay 成功)重算三公司互证, 未赛场次四处实质变化: **①012 伯恩茅斯 none→strong 客 2**(受半球客低水)+竞彩主 1.61→1.71 降温/客 3.90 加热 ⇒ 方向改弃选; **②019 纽卡场 none→strong 主 2**(受一球主低水, 钱站纽卡受让) ⇒ 方向改弃选; **③013 热刺 strong 主 3→none**(多家同向消失, 非单家反转) ⇒ 方向 3/1 保留、夜场亚盘热刺-1 撤腿; **④010 法兰克福 soft 主→none 但竞彩主 2.23→2.06 明显走热** ⇒ ★2 维持。另 008/020 已是弃选维持, 021/022 资金转主但足彩 22:00 已停售锁定。**处置=撤混选 2 关 20 元+撤夜场亚盘 20 元, 💰228→188**; 北单 3 关随 116 开赛锁定票面不动只标风险。已赛回填: 005 曼城 1-1 富勒姆(弃选正确, 曼城三连败后仍不胜)/006 米尔沃尔 0-1 QPR(方向主胜黑, 市场客赔 2.35 低兑现)。'
  });
  touched++;
}

/* ⑦b 梦想 3 关第 3 腿 012(已改弃选) → 015 考文垂(让球主胜) */
const dream = d.dream7.legs;
const iDream = dream.findIndex(l => /伯恩茅斯/.test(String(l.match)));
if (iDream >= 0) {
  const m15 = findM('周六015');
  setIf(dream[iDream], 'league', m15.league);
  setIf(dream[iDream], 'match', m15.home + ' vs ' + m15.away);
  setIf(dream[iDream], 'pick', '考文垂 让球主胜(-1)');
  setIf(dream[iDream], 'odds', String(m15.hhad ? m15.hhad[0] : '5.30'));
  setIf(dream[iDream], 'reason', '水晶宫垫底 4 连败 1-12+新帅首秀, 主场让一球穿盘幻想。');
}

/* ⑧ 自检 */
if (findM('周六012').direction !== '放弃' || findM('周六019').direction !== '放弃') throw new Error('012/019 应弃选');
if (d.slot8.night.asian.legs.length !== 0) throw new Error('夜场亚盘应空');
if (d.bank.stake !== 188) throw new Error('bank 应 188');

if (process.env.DRY === '1') {
  console.log('DRY ok: 弃选', d.matches.filter(m => m.dirTag === '弃选').length, '| 夜场腿', d.slot8.night.asian.legs.length, '| 行合计', sum, '| bank', d.bank.stake, '| touched', touched);
  process.exit(0);
}
fs.writeFileSync(file, '/* data/predictions.js — 每日预测数据（唯一每日变更的文件）\n   规则：新一天的对象插到数组最前（倒序）；赛后只需回填每场 finalScore 与当日 review，命中判定与统计由页面自动完成。 */\nconst PREDICTION_DAYS = ' + JSON.stringify(days, null, 1) + ';\n\nif (typeof module !== "undefined" && module.exports) { module.exports = PREDICTION_DAYS; }\n');
console.log('✓ 22:26 调整落地 touched=' + touched + ' | 弃选 ' + d.matches.filter(m => m.dirTag === '弃选').length + ' | 夜场腿 ' + d.slot8.night.asian.legs.length + ' | 行合计 ' + sum + ' | 💰' + d.bank.stake);
