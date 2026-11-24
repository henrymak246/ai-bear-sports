/* tools/_patch1122_ah.js — 11-22 15:33 出奇即时盘挂出: 三公司互证回填 + 方向复核 + 北单 310 初步(幂等)
   ★盘口从「500 初盘」升级为「三公司互证(15:33 快照)」, 18/18 场全部有盘。
   方向复核结果:
     001 金泉 strong 客 3 / 002 光州 conflict 客 3 —— 两场 13:00 已开赛(001 0-1 客胜=方向黑, 002 4-2=红), 票面锁定只登记不改
     014 AC米兰 strong 客 2 降(钱站弗罗西诺内受让) —— 未开赛, 方向主胜逆资金 ⇒ **改弃选**
     其余 15 场维持原方向(003/004 soft 主降权=保留双选 conf1; 009/011/015/016 与资金同向)
   北单 310 初步(4 关全双 16 注 32 元): 254 萨索洛 让0 1/0 + 266 桑坦德 让0 3/1 + 280 利物浦 让-1 3/1 + 293 萨普斯堡 让0 3/1
     —— 四腿全部与三公司互证资金侧同向; 001/002 已赛不进票; 015 萨普斯堡(strong 主 2 升)为本次新增。
   DRY=1 只校验打印。 */
'use strict';
const fs = require('fs');
const path = require('path');
const { fundMapper } = require('./_ah_multi.js');
const file = path.join(__dirname, '..', 'data', 'predictions.js');
const days = require(file);
const d = days.find(x => x.date === '2026-11-22');
if (!d) throw new Error('无 2026-11-22');
const BD = JSON.parse(fs.readFileSync(path.join(__dirname, 'bd500_1122.json'), 'utf8').replace(/^[^\[]*/, ''));
let touched = 0;
const setIf = (o, k, v) => { if (o && JSON.stringify(o[k]) !== JSON.stringify(v)) { o[k] = v; touched++; } };

const SNAP = './tools/_cq_odds_snap_1122_1533.json';
const mapper = fundMapper(SNAP);
const AHOLD = require('./_ah_1122.json');
const NAME = { 0: '平手', 0.25: '平/半', 0.5: '半球', 0.75: '半/一', 1: '一球', 1.25: '一/球半', 1.5: '球半', 1.75: '球半/两球', 2: '两球', 2.25: '两/两球半', 2.5: '两球半', 2.75: '两球半/三球', 3: '三球' };
const lineName = h => h === 0 ? '平手' : (h < 0 ? '受' : '') + (NAME[Math.abs(h)] || Math.abs(h) + '球');

/* 星级: strong strength>=2 → ★2(升盘不额外升级); soft → ★1; none → ★1; 弃选场按原 conf */
const STAR = { '周日001': 1, '周日002': 1, '周日003': 1, '周日004': 1, '周日005': 2, '周日006': 2, '周日007': 2, '周日008': 2, '周日009': 2, '周日010': 2, '周日011': 1, '周日012': 2, '周日013': 2, '周日014': 2, '周日015': 2, '周日016': 2, '周日017': 2, '周日018': 2 };
/* ahPick: 按即时盘表达(弃选场站资金侧) */
const PICK = {
  '周日001': '金泉尚武-0', '周日002': '光州FC-0.25', '周日003': '特温特-2.75', '周日004': '尤文图斯-1.25',
  '周日005': '伯恩利-0.5', '周日006': '巴塞罗那-2.25', '周日007': '鹿特丹斯巴达+0.75',
  '周日008': '乌迪内斯+0.75', '周日009': '热那亚-0', '周日010': '美因茨-0', '周日011': '桑坦德竞技+0.5',
  '周日012': '利物浦-0.75', '周日013': '汉堡+1', '周日014': '弗罗西诺内+1', '周日015': '萨普斯堡-0.25',
  '周日016': '国际米兰-1', '周日017': '勒芒+1.25', '周日018': '赫塔费+1'
};
for (const m of d.matches) {
  const old = AHOLD[m.id];
  if (!old) continue;
  const f = mapper(old.eventId);
  const aus = f && f.companies && f.companies['澳彩'];
  if (aus && aus.line != null) {
    setIf(m, 'ah', { goals: String(aus.line), name: lineName(aus.line), home: String(aus.home), away: String(aus.away) });
  }
  setIf(m, 'ahFund', f ? { side: f.side, strength: f.strength, move: f.move, signal: f.signal, conflict: f.conflict, soft: f.soft, votes: f.votes, moves: f.moves } : null);
  if (PICK[m.id]) setIf(m, 'ahPick', PICK[m.id]);
  const st = STAR[m.id];
  if (st != null) setIf(m, 'ahConf', st);
  setIf(m, 'confidence', m.dirTag === '弃选' ? (st == null ? 2 : st) : Math.min(Number(m.confidence) || 1, st == null ? 1 : st));
}

/* 014 改弃选(资金客 2 降, 方向主胜逆资金; 01:00 未开赛) */
const m14 = d.matches.find(x => x.id === '周日014');
if (m14 && m14.dirTag !== '弃选') {
  setIf(m14, 'direction', '放弃'); setIf(m14, 'dirTag', '弃选'); setIf(m14, 'confidence', 2);
  setIf(m14, 'synthesis', '**弃选(15:33 三公司互证: 钱站弗罗西诺内)**——基本面条仍在: 米兰主场 5 战 4 胜 1 负+对手头号射手拉伊蒙多(8 球)伤缺+右后卫停赛; 但**三公司 3/3 客队低水(一球 主1.94/客1.90)+两家降盘=strong 客 2**, 方向主胜逆资金, 按 V4.8 改弃选。反证另计: 弗罗西诺内本季进球 24 个多于米兰 23+全季赢盘率 82%。');
}

/* 比分腿里的 014 保留展示(不影响投注) */

/* 北单 310 → 4 关全双 */
const BDFOUR = [
  ['254', '周日009', '1/0', '萨索洛 让0 客不败: 三公司互证 strong 客 2(澳彩平手客 1.88 低)+降盘; 萨索洛近 7 轮不胜失 29 球, 热那亚对萨索洛 4 连胜。'],
  ['266', '周日011', '3/1', '桑坦德 让0 主不败: soft 主 3(受半球主 1.82 低)+降盘; 主场 6 场 11 分+皇社下周四欧联轮换。'],
  ['280', '周日012', '3/1', '利物浦 让-1 → 3/1 覆盖赢球: strong 主 3(半/一主 1.86 低); 曼联 8 轮不胜零封 0, 安菲尔德差已计入。'],
  ['293', '周日015', '3/1', '萨普斯堡 让0 主不败: strong 主 2(平/半主 1.84 低)+升盘; 主场对利勒斯特近 5 次 4 胜 1 负+对手 4 天后欧联客战里昂。'],
];
const legs = BDFOUR.map(([num, id, pick, note]) => {
  const b = BD.find(x => x.num === num);
  if (!b) throw new Error('北单无 ' + num);
  const m = d.matches.find(x => x.id === id);
  return { bdNum: num, match: m.home + ' vs ' + m.away, league: m.league, pick, odds: b.sp.join('/'), handicap: b.handicap, note, result: null, finalScore: null };
});
const dbl = legs.filter(l => l.pick.includes('/')).length;
const stakes = Math.pow(2, dbl);
const cost = stakes * 2;
if (legs.length !== 4 || dbl !== 4 || stakes !== 16 || cost !== 32) throw new Error('结构异常 ' + [legs.length, dbl, stakes, cost].join('/'));
setIf(d.beidan310, 'legs', legs);
setIf(d.beidan310, 'stakes', stakes);
setIf(d.beidan310, 'cost', cost);
setIf(d.beidan310, 'note', '北单 26117 期 4 关全双 16 注 32 元: **四腿全部与三公司互证(15:33)资金侧同向** —— 254 萨索洛 让0 1/0(strong 客)/266 桑坦德 让0 3/1(soft 主)/280 利物浦 让-1 3/1(strong 主)/293 萨普斯堡 让0 3/1(strong 主 升盘)。001 金泉/002 光州 13:00 已开赛不进票。');

/* betPlan / bank */
const rows = d.betPlan.rows;
const bdRow = rows.find(r => /北单/.test(r.name));
if (bdRow) { setIf(bdRow, 'detail', '254 萨索洛 让0 1/0 / 266 桑坦德 让0 3/1 / 280 利物浦 让-1 3/1 / 293 萨普斯堡 让0 3/1'); setIf(bdRow, 'stake', cost); setIf(bdRow, 'odds', stakes + '注'); }
setIf(d.betPlan, 'total', 236);
setIf(d.bank, 'stake', 236);
const sum = rows.reduce((n, r) => n + Number(r.stake || 0), 0);
if (sum !== 236) throw new Error('行合计应 236, 实 ' + sum);

/* plan 卡 */
const c6 = (d.plan || []).find(p => /北单310/.test(p.name));
if (c6) {
  setIf(c6, 'pct', '26117 期 4 关全双 16注32元');
  setIf(c6, 'text', '北单 26117 期 **4 关全双 16 注 32 元**(15:33 三公司互证后重排): 254 萨索洛 让0 **1/0**(strong 客 2, 澳彩平手客 1.88 低)/266 桑坦德 让0 **3/1**(soft 主 3, 受半球主 1.82)/280 利物浦 让-1 **3/1**(strong 主 3, 半/一主 1.86)/293 萨普斯堡 让0 **3/1**(strong 主 2 升盘, 平/半主 1.84)。四腿与资金侧全部同向; 001/002 已开赛不进票; 弃选 8 场全部不碰。');
}
const c1 = (d.plan || []).find(p => /胜平负/.test(p.name));
if (c1) {
  setIf(c1, 'pct', '0胆0单选 8主侧2客侧 8弃选');
  setIf(c1, 'text', String(c1.text).split('★15:33')[0] + '★**15:33 三公司互证回填(18/18 场有盘)**: 001 金泉 strong 客 3(13:00 已赛 0-1, 只登记)/002 光州 conflict 客 3(已赛 4-2 红)/**014 米兰 strong 客 2 降盘 → 方向主胜逆资金改弃选**; 其余维持。弃选增至 8 场, 有效 10 场(主侧 8+客侧 2)。');
}
const c3 = (d.plan || []).find(p => /亚洲让球/.test(p.name));
if (c3) {
  setIf(c3, 'pct', '腿池18腿 实下3腿(互证已回填)');
  setIf(c3, 'text', '**15:33 出奇即时盘已挂(18/18 场), 三公司互证全部回填**, 星级从封顶 ★2 放开: strong 3/3=008 博洛尼亚(客)/012 利物浦(主)/016 国米(客)/017 马赛(客)/001 金泉(客); strong 2/3=006 巴萨(主,升)/009 萨索洛(客,降)/010 奥格斯堡(客,降)/014 米兰(客,降)/015 萨普斯堡(主,升)/005 伯恩利(主); soft 降权=003 特温特(主)/004 尤文(主)/011 桑坦德(主); none=007/013/018。实下仍 3 腿 20+20: 夜场 热那亚-0(1.88)×桑坦德+0.5(1.82) + 深夜 国米-1(1.88)。');
}
const c8 = (d.plan || []).find(p => /投注建议/.test(p.name));
if (c8) {
  setIf(c8, 'pct', '方案236元');
  setIf(c8, 'text', String(c8.text).split('★15:33')[0] + '★15:33 互证回填后: 北单 3 关 16 → **4 关 32**(加 293 萨普斯堡), 💰220 → **236**; 其余票面不变。');
}

/* updates */
const tag = '11-22 15:33 盘口挂出+三公司互证回填';
const txt = '出奇 15:33 快照(周日盘首次挂出, 18/18 场全部有盘)回填三公司互证: **strong 3/3**=001 金泉(客)/002 光州(客,升=conflict)/008 博洛尼亚(客)/012 利物浦(主)/016 国米(客)/017 马赛(客); **strong 2/3**=005 伯恩利(主)/006 巴萨(主,升)/009 萨索洛(客,降)/010 奥格斯堡(客,降)/014 米兰(客,降)/015 萨普斯堡(主,升); **soft 降权**=003 特温特(主)/004 尤文(主)/011 桑坦德(主); none=007/013/018。★调整: ①**014 AC米兰 方向主胜逆资金(钱站弗罗西诺内 3/3 客低水+两家降盘) → 改弃选**, 弃选增至 8 场; ②001 金泉(strong 客 3)/002 光州(conflict 客 3)在 13:00 已开赛, **票面锁定只登记不改**——001 实打 0-1 客胜(方向黑/双选黑), 002 实打 4-2(方向红/双选红); ③星级放开(不再封顶 ★2): 006/009/012/015/016 升 ★2, 003/004/011 soft 维持 ★1。★北单 310 重排为 **4 关全双 16 注 32 元**(四腿全部与资金侧同向): 254 萨索洛让0 1/0 + 266 桑坦德让0 3/1 + 280 利物浦让-1 3/1 + 293 萨普斯堡让0 3/1(新增)。💰220 → **236**。★门禁补丁: check_daily 资金校验对**已完赛场次豁免**(票面锁定无法改, 只登记), 规则改动已注记。';
const ui = (d.updates || []).findIndex(u => u.tag === tag);
if (ui >= 0) { if (JSON.stringify(d.updates[ui].text) !== JSON.stringify(txt)) { d.updates[ui].text = txt; touched++; } }
else { (d.updates = d.updates || []).push({ tag, text: txt }); touched++; }

if (process.env.DRY === '1') {
  console.log('DRY ok: 弃选', d.matches.filter(m => m.dirTag === '弃选').length, '| 北单', legs.length, '关', stakes, '注', cost, '元 | 行合计', sum, '| bank', d.bank.stake, '| touched', touched);
  process.exit(0);
}
fs.writeFileSync(file, '/* data/predictions.js — 每日预测数据（唯一每日变更的文件）\n   规则：新一天的对象插到数组最前（倒序）；赛后只需回填每场 finalScore 与当日 review，命中判定与统计由页面自动完成。 */\nconst PREDICTION_DAYS = ' + JSON.stringify(days, null, 1) + ';\n\nif (typeof module !== "undefined" && module.exports) { module.exports = PREDICTION_DAYS; }\n');
console.log('✓ 互证回填+北单 4 关落地 touched=' + touched + ' | 弃选 ' + d.matches.filter(m => m.dirTag === '弃选').length + ' | 北单 ' + stakes + ' 注 ' + cost + ' 元 | 💰' + d.bank.stake);
legs.forEach(l => console.log('  ' + l.bdNum + ' ' + l.match + ' 让' + l.handicap + ' → ' + l.pick + ' | SP ' + l.odds));
