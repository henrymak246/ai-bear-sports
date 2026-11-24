/* tools/_build1120.js — 2026-11-20 周五池(8 场; 幂等)
   池面: 竞彩周五001-008(澳超1+日职2[18:00 傍晚开球]+德乙1+荷乙1+德甲1+法甲1+西甲1[明晨 01:30-04:00])。
   ★盘口口径: 出奇 05:04 快照尚未挂出本批场次(早盘未开), 本版 AH 取 500.com 官方页初盘(8 场中的 5 场)+
     媒体开盘(001 澳超 -0.75@1.81 / 002 柏 -1@1.83 / 003 鹿岛 -1@1.96), 三公司互证(_ahfund)待上午出奇快照后复核。
   数据: jc_had(7 场, 006 拜仁未开胜平负只开让球)/hhad/ttg/crs_1120 + 500.com sfc 页(足彩 26166 对战+初盘)。
   五式: 戊戌日(戊土坐戌土, 比和=主客均衡偏稳; 戊干四化 贪狼禄·太阴权·右弼科·**天机化忌**=变动算计失算日)
        + 六爻(梅花卯时: 年支午7+十月10+十二12=29, +卯4=33)**风天小畜**九三「舆说辐, 夫妻反目」→**风泽中孚**(受阻后以诚信行事)。
   定案: 8 场全主胜(主队排名+战意+盘口三重占优, 主侧 100% 触发 V4.4 强制复核, 复核=客观如此但集中度高 ⇒ 不出胆不出单关, 只用 2 关小串分散);
        0 胆 0 单选(竞彩 8 场单关全 0, V4.9); 大小弃(出奇 OU 未出 + 大小串连黑)。
   💰188 = 混选 2 关 20 + 夜场亚盘 2 腿 20 + 深夜亚盘 3 腿 20 + 足彩 26166 期 128(64 注)。
   用法: node tools/_build1120.js
*/
'use strict';
const fs = require('fs');
const path = require('path');
const file = path.join(__dirname, '..', 'data', 'predictions.js');
const days = require(file);
const had = require('./jc_had_1120.json');
const hhad = require('./jc_hhad_1120.json');
const crs = require('./jc_crs_1120.json');
const AHSNAP = require('./_ah_1120.json');
const AHFUND = require('./_ahfund_1120.json');

const DATE = '2026-11-20';
if (days.some(d => d.date === DATE)) { days.splice(days.findIndex(d => d.date === DATE), 1); console.log('重建 ' + DATE + '（已移除旧版）'); }

const hadArr = had.matchList || had, hhadArr = hhad.matchList || hhad, crsArr = crs.matchList || crs;
const hadOf = num => { const x = hadArr.find(y => y.num === num); return x ? [Number(x.sp.h), Number(x.sp.d), Number(x.sp.a)] : null; };
const hhadOf = num => { const x = hhadArr.find(y => y.num === num); return x ? [Number(x.sp.h), Number(x.sp.d), Number(x.sp.a)] : null; };
const goalLineOf = num => { const x = hhadArr.find(y => y.num === num); return x ? Number(x.sp.goalLine) : null; };
const crsOf = (num, sc) => { const x = crsArr.find(y => y.num === num); const v = x && x.sp && x.sp[sc]; return v == null ? null : Number(v); };

/* 亚盘(出奇 09:47 快照即时盘; 三公司互证 _ahfund_1120.json) */
const AH = Object.fromEntries(Object.entries(AHSNAP).map(([k, v]) => [k, v.ah]));
const OU = Object.fromEntries(Object.entries(AHSNAP).map(([k, v]) => [k, v.ou]));

const M = [
  { id: '周五001', lg: '澳超', time: '16:40', home: '西悉尼', away: '阿德莱德', d: '主胜', tag: '双选', c: 2,
    sy: '主胜——西悉尼本季首个主场(上轮 1-2 墨尔本城赛季首败后反弹动机)+5 分第 6; 阿德莱德 3 战 1 分垫底(0胜1平2负 3:8)+亚冠二级被狮城水手双杀 0-7+队长级中卫 Vriends 伤缺+门将/后防重组; 盘口主让 0.75(1.81)与欧赔 1.54 同向; 反证=阿德莱德近 3 次交手全胜、CommBank 上次 4-2 赢过, 故降 ★2 不做胆',
    n: '信息面: 西悉尼 Lual/Pantazopoulos 伤缺(Gersbach 回归); 阿德莱德 Vriends/Pierias/Najdovski/White 缺; 西悉尼近 10 主场 6 负防守场均失 1.8。盘口: 半/一 主1.81/客2.00。' },
  { id: '周五002', lg: '日职', time: '18:00', home: '柏太阳神', away: '千叶市原', d: '主胜', tag: '双选', c: 2,
    sy: '主胜——**千叶德比+争冠关键战**: 柏 31 分第 2 落后东京 FC 2 分, 5 连胜(联赛三连胜+联赛杯淘汰川崎), 近 10 联赛主场 7 胜场均 2.2 球; 千叶 13 分第 17 保级, 客场 9 场不胜(本季前 7 客 0 胜 2 平 5 负失 17 球); 盘口柏 -1(1.83)+欧赔 1.35; 反证=柏 5 人伤(马场/熊坂/手塚/山田/大久保全中后场)+13 天 4 场轮换风险, 千叶休 12 天且近 2 场零封, -1 穿盘不确定 ⇒ 只做方向不做让球深盘',
    n: '信息面: 柏 5 伤全在中后场(马场晴也十字韧带/熊坂光司内侧副韧带/手塚/山田/大久保), 无停赛; 千叶 3 伤(因迪奥髌腱断裂/喜田阳腓骨/饭田大腿), 埃里森 7 黄边缘; 柏近 5 场丢 8 球防线在漏。盘口: 一球 主1.83/客2.03。' },
  { id: '周五003', lg: '日职', time: '18:00', home: '鹿岛鹿角', away: '清水鼓动', d: '主胜', tag: '双选', c: 1,
    sy: '主胜(★1, 盘中恢复)——鹿岛 23 分第 6 主场本季 5 胜 0 平 2 负场均 2.1 球, 清水 14 分第 15 保级+**4 连败且 4 场零进球**(14 轮仅 10 球=联赛最差攻击线), H2H 鹿岛近 10 次 8 胜; **三公司互证 2/3 站主且 365 升盘 1→1.25(真热)**=建池时 500.com 单源「客低水」被出奇即时盘推翻; 反证仍在=**铃木优磨停赛**(队内助攻王)+鹿岛 11-11/11-15 连打两场横滨 FM 双线疲劳+清水休 12 天本多勇喜回归, 故只给 ★1 不做胆',
    n: '信息面: 鹿岛缺安西幸辉(十字韧带)/金太显(胫骨)/樋口雄太(腓骨二次受伤), 铃木优磨停赛; 清水缺莲川壮大(3 个月)/石川慧(十字韧带), 木下康介/住吉已恢复训练。盘口(出奇 09:47): 一球 主1.82/客2.02; 三公司=365 1.25 主2.02(升盘)/澳彩 1 主1.82/伟德 1 主1.82, 主 2/3 票。' },
  { id: '周五004', lg: '德乙', time: '01:30', home: '比勒费', away: '马格德堡', d: '放弃', tag: '弃选', c: 2,
    sy: '**弃选(V4.8 不得逆资金)——盘中三公司复核后维持**。基本面强看主队(比勒费近 5 轮 4 胜拿 12 分+主场场场进 2 球以上场均总进球 3.6+替补进球 6 个联赛最多; 马格德堡客场 5 战仅 1 胜+核心中卫 Mac Nulty 停赛+8 名国脚征调 4 主力周三中午仅 1 人归队), 但**三公司互证=none(365 平水 1.90/1.90, 澳彩 1.92/1.86, 伟德 1.92/1.87, 客 1 票)=两家客低水一家平水, 钱仍偏马格德堡受让**; 无 2/3 站主的互证支撑, 按纪律维持弃选不进串关',
    n: '信息面: 比勒费 Felix/Min 缺(均非进攻核心, Grodowski 7 球在阵); 马格德堡 Müsel 伤、Michel/Kwarteng 存疑。盘口(出奇 09:47): 平/半 主1.92/客1.86; 365 平水 1.90/1.90。' },
  { id: '周五005', lg: '荷乙', time: '03:00', home: '登博思', away: '芬洛', d: '主胜', tag: '双选', c: 1,
    sy: '主胜(降 ★1, 全池共识最差一场)——登博思 19 分第 10 主场近 5 场 2 胜 3 平不败+主场 100% 双方进球; 芬洛 29 分第 3 客场 5 胜 0 平 2 负但上轮主场 1-2 输埃因霍温 FC; 盘口主让 0.25 且主水 0.79 低(资金站主), 与欧赔主 1.77 同向; **但独立模型给芬洛 50%(xG 1.54:2.09)+登博思主场对芬洛近 5 次 0 胜 2 平 3 负**, 资金与模型/H2H 对立 ⇒ 只跟资金降 ★1, 不进串关重仓',
    n: '信息面: 双方无公开伤停名单(荷乙无权威渠道); 芬洛近 11 次做客登博思总进球全部低于 3.5。盘口: 平/半 主1.79/客1.99。' },
  { id: '周五006', lg: '德甲', time: '03:30', home: '拜仁', away: '科隆', d: '主胜', tag: '双选', c: 2,
    sy: '主胜——拜仁 9 轮 21 分净胜 20 领跑+联赛 24 场不败+各项近 41 场仅 1 负, 科隆 9 分第 15 **客场 4 场只拿 1 分且 17 场不胜(联赛最长)**+联赛 4 轮不胜只进 2 球; 孔帕尼病愈本场回归指挥+穆西亚拉/迪亚斯恢复合练可能进名单; 竞彩未开胜平负只开让球(-3), 欧赔 1.07-1.11; 不测让球三球盘(拜仁 9 轮 7 轮失球+9 个失球 8 个在下半场, 科隆 10 球 8 个在下半场=末段丢球风险)',
    n: '信息面: 拜仁缺诺伊尔(脚韧带)/戴维斯(大腿)/格纳布里/萨伊巴里, 乌尔比希把门; 科隆缺范登贝赫/许伯斯/达林加(十字韧带)/隆迪奇/斯希里, 阿赫伤愈但首发存疑。盘口: 三球 主1.82/客2.02。' },
  { id: '周五007', lg: '法甲', time: '03:45', home: '特鲁瓦', away: '勒阿弗尔', d: '主胜', tag: '双选', c: 2,
    sy: '主胜——**法甲保级直接对话**: 特鲁瓦 8 分第 17 vs 勒阿弗尔 2 分第 18(0胜2平8负, 5 连败+近 6 轮全负+丢 22 球); 勒阿弗尔已换帅(Digard 下课, Ismaël 上任至季末, 本场首战)俱乐部定性紧急状态; 盘口主让 0.25(0.88)+欧赔 1.93; 反证=特鲁瓦进攻法甲最差(7 球, 10 轮 6 场零封)+主场 5 场只 4 分+裁判 Pignard 执法特鲁瓦 4 场 0 胜 ⇒ 主胜为主但不做胆',
    n: '信息面: 特鲁瓦 Diaz 停赛+Kone 伤缺+Ouzenadji 存疑; 勒阿弗尔 Mpasi/Mambimbi(跟腱)/Zagadou(十字韧带)/Pembele 缺, Ndiaye/Jelert 存疑。盘口: 平/半 主1.88/客1.96。' },
  { id: '周五008', lg: '西甲', time: '04:00', home: '毕尔巴鄂', away: '西班牙人', d: '主胜', tag: '双选', c: 2,
    sy: '主胜——毕尔巴鄂 16 分第 7 追欧战+全赛事近 11 场仅 1 负+主场 5 场不败含 3 场零封, 西班牙人 12 分第 13 距降级区 2 分近 8 场 1 胜+场均 0.9 球; **三公司 3/3 站主且盘口升盘(主水 1.78→1.84 但盘口走深)=真热**, 一球盘 1.84; 反证=毕尔巴鄂锋线被伤停掏空(Guruzeta/Sannadi 缺)+H2H 西班牙人近两次全胜(含客场 2-1), 故保留 ★2 不上调产品仓位',
    n: '信息面: 毕尔巴鄂 Paredes/Serrano 存疑, Vivian 待核; 西班牙人 Kike García 缺, Hinojo 停赛期满复出。盘口(出奇 09:47): 一球 主1.84/客2.00, 三公司 3/3 主低水。' }
];

function mk(m) {
  return {
    id: m.id, league: m.lg, time: m.time, home: m.home, away: m.away,
    direction: m.d, confidence: m.c,
    sp: hadOf(m.id),
    spHandicap: goalLineOf(m.id),
    hhad: hhadOf(m.id),
    ah: AH[m.id] ? { goals: String(AH[m.id].goals), name: AH[m.id].name, home: String(AH[m.id].home), away: String(AH[m.id].away) } : { goals: '待补', name: '待补', home: '—', away: '—' },
    ahPick: null, ahConf: null,
    ahFund: AHFUND[m.id] || null,
    ouOdds: OU[m.id] ? { goals: String(OU[m.id].line), name: String(OU[m.id].line), over: String(OU[m.id].over), under: String(OU[m.id].under) } : { goals: '', name: '待补', over: '—', under: '—' },
    ouPick: null, ouConf: null,
    score: [], scoreSp: [], ttgSp: null,
    synthesis: m.sy, note: m.n, dirTag: m.tag
  };
}
const matches = M.map(mk);
const byId = Object.fromEntries(matches.map(m => [m.id, m]));

/* ahPick(V4.4 不留空; 无三公司互证 ⇒ 全部按初盘+情报降星, 不做满星; 弃选场站资金侧) */
const AHP = {
  '周五002': ['柏太阳神-1', 2],
  '周五003': ['鹿岛鹿角-1', 2],
  '周五001': ['西悉尼-0.75', 2],
  '周五007': ['特鲁瓦-0.25', 1],
  '周五008': ['毕尔巴鄂-1', 2],
  '周五005': ['登博思-0.25', 1],
  '周五004': ['马格德堡+0.25', 1],
  '周五006': ['拜仁-3', null]
};
matches.forEach(m => { if (AHP[m.id]) { m.ahPick = AHP[m.id][0]; m.ahConf = AHP[m.id][1]; } });
matches.forEach(m => {
  const a = AH[m.id]; if (!a) return;
  m.note += '盘口(500.com 初盘/媒体开盘, 三公司互证待上午出奇快照复核): ' + a.name + ' 主' + a.home + '/客' + a.away + '。';
});

/* 比分 3 场×3(展示) */
const SCORE = [
  { id: '周五004', picks: ['2:1', '2:0', '1:0'] },
  { id: '周五007', picks: ['1:0', '1:1', '2:1'] },
  { id: '周五002', picks: ['2:0', '3:1', '2:1'] }
];
const score3 = {
  result: null,
  legs: SCORE.map(s => ({
    match: s.id + ' ' + byId[s.id].home + ' vs ' + byId[s.id].away,
    pick: s.picks,
    odds: s.picks.map(p => { const v = crsOf(s.id, p); return v == null ? '—' : v.toFixed(2); }),
    result: null, finalScore: null
  })),
  note: '比分只展示不串关: 004/007 低比分主胜档, 002 大球主胜档(柏主场场均 2.2 球/千叶客场失 17)。'
};

/* 混选 2 关(单关全 0; SP≥1.5 主仓) */
const COMBO = [
  { id: '周五001', pick: '主胜', odds: hadOf('周五001')[0], reason: '西悉尼主场首战+阿德莱德 3 战 1 分残阵; H2H 反向已降 ★2。' },
  { id: '周五007', pick: '主胜', odds: hadOf('周五007')[0], reason: '勒阿弗尔 0胜2平8负 5 连败垫底+换帅首战; 特鲁瓦主场保级六分战。' }
];
const comboOdds = COMBO.reduce((n, l) => n * l.odds, 1);

/* 梦想 3 关(展示) */
const DREAM = [
  { id: '周五002', pick: '柏太阳神 让球主胜(-1)', odds: String(hhadOf('周五002')[0]), reason: '争冠德比穿盘幻想。' },
  { id: '周五006', pick: '拜仁 让球主胜(-3)', odds: String(hhadOf('周五006')[0]), reason: '三球深盘大胜幻想。' },
  { id: '周五008', pick: '毕尔巴鄂 让球主胜(-1)', odds: String(hhadOf('周五008')[0]), reason: '一球低水穿盘幻想。' }
];
const dreamOdds = DREAM.reduce((n, l) => n * (Number(l.odds) || 1), 1);
const dream7 = {
  totalOdds: '约' + dreamOdds.toFixed(1) + '倍', result: null,
  legs: DREAM.map(l => ({ league: byId[l.id].league, match: byId[l.id].home + ' vs ' + byId[l.id].away, pick: l.pick, odds: l.odds, reason: l.reason, result: null, finalScore: null })),
  note: '高赔幻想关展示不投注。'
};

/* 三时段: 早场=001(16:40) / 夜场=002-003(18:00) / 深夜=004-008(01:30-04:00) */
const toBd = () => [];
const toAsian = legs => legs.map(l => ({
  id: l.id, match: l.id + ' ' + byId[l.id].home + ' vs ' + byId[l.id].away, league: byId[l.id].league,
  pick: l.pick, play: '亚盘', odds: l.odds, reason: l.reason, result: null
}));
const mkAsian = (legs, cost) => {
  const sum = legs.reduce((n, l) => n * Number(l.odds), 1);
  return { legs, cost, totalOdds: sum.toFixed(1), result: null };
};
const nightAsianLegs = [
  { id: '周五002', pick: '柏太阳神-1', odds: '1.86', reason: '争冠主场 5 连胜 vs 千叶客场 9 场不胜; 三公司 3/3 站主, 柏 5 伤+轮换风险只做让 1 球。' },
  { id: '周五003', pick: '鹿岛鹿角-1', odds: '1.82', reason: '三公司 2/3 站主+365 升盘: 清水 4 连败 4 场零进球+14 轮 10 球; 铃木优磨停赛已计入, 故只 ★1。' }
];
const lateAsianLegs = [
  { id: '周五007', pick: '特鲁瓦-0.25', odds: '1.84', reason: '勒阿弗尔 5 连败垫底换帅; 三公司 3/3 站主, 特鲁瓦自身进攻最差(7 球)只让平/半。' },
  { id: '周五008', pick: '毕尔巴鄂-1', odds: '1.84', reason: '三公司 3/3 站主+升盘, 西班牙人近 8 场 1 胜; 锋线伤+H2H 反向, 两腿中最弱一环。' }
];
const nightAsianOdds = nightAsianLegs.reduce((n, l) => n * Number(l.odds), 1);
const lateAsianOdds = lateAsianLegs.reduce((n, l) => n * Number(l.odds), 1);
const slot8 = {
  early: {
    asian: { legs: [], cost: 0, totalOdds: '0', result: null },
    beidan: { issue: '', legs: [], stakes: 0, unit: 2, cost: 0, result: null },
    review: '早场(06:00-17:59)仅 001 西悉尼 vs 阿德莱德一场(16:40), 单场不成串; 方向入混选 2 关。'
  },
  night: {
    asian: mkAsian(toAsian(nightAsianLegs), 20),
    beidan: { issue: '', legs: [], stakes: 0, unit: 2, cost: 0, result: null },
    review: '夜场(18:00-23:59)两场日职 18:00 同开: 亚盘 2 腿 20 元(柏-1 1.86/鹿岛-1 1.82); 003 盘中三公司 2/3 站主+365 升盘已从弃选恢复。'
  },
  late: {
    asian: mkAsian(toAsian(lateAsianLegs), 20),
    beidan: { issue: '', legs: [], stakes: 0, unit: 2, cost: 0, result: null },
    review: '深夜(次日 00:00-05:59)5 场明晨开球: 004 比勒费场三公司 none(两家客低一家平水)维持弃选, 亚盘 2 腿 20 元(特鲁瓦-0.25 1.84/毕尔巴鄂-1 1.84)。北单 26116 期已到 029(11-20 10:50 截止)无本批场次, 待今晚切期。'
  }
};

/* asianPool(8 腿按信心) */
const asianPool = {
  note: '亚盘腿池(8 腿按信心排名; 出奇 09:47 即时盘+三公司互证 _ahfund_1120; 实下=夜场 2 腿 20+深夜 2 腿 20):',
  legs: [
    { rank: 1, conf: 2, play: '亚盘让球', match: '周五002 柏太阳神 vs 千叶市原', pick: '柏太阳神-1', odds: '1.86', note: '三公司 3/3 站主; 争冠主场 5 连胜 vs 千叶客场 9 场不胜, 柏 5 伤+13 天 4 场轮换风险。', result: null },
    { rank: 2, conf: 2, play: '亚盘让球', match: '周五003 鹿岛鹿角 vs 清水鼓动', pick: '鹿岛鹿角-1', odds: '1.82', note: '盘中恢复: 三公司 2/3 站主+365 升盘 1→1.25; 清水 4 连败 4 场零进球, 铃木优磨停赛已计入。', result: null },
    { rank: 3, conf: 2, play: '亚盘让球', match: '周五001 西悉尼 vs 阿德莱德', pick: '西悉尼-0.75', odds: '1.80', note: '三公司 3/3 站主+升盘(真热); 对手 3 战 1 分残阵, H2H 近 3 次全胜是唯一反证。', result: null },
    { rank: 4, conf: 2, play: '亚盘让球', match: '周五008 毕尔巴鄂 vs 西班牙人', pick: '毕尔巴鄂-1', odds: '1.84', note: '三公司 3/3 站主+升盘, 对手近 8 场 1 胜; 锋线双伤+H2H 西班牙人近两次全胜。', result: null },
    { rank: 5, conf: 1, play: '亚盘让球', match: '周五007 特鲁瓦 vs 勒阿弗尔', pick: '特鲁瓦-0.25', odds: '1.84', note: '三公司 3/3 站主; 特鲁瓦自身进攻法甲最差(7 球), 只让平/半。', result: null },
    { rank: 6, conf: 1, play: '亚盘让球', match: '周五005 登博思 vs 芬洛', pick: '登博思-0.25', odds: '1.79', note: 'soft 降权级(降盘+主低水): 模型给芬洛 50%+H2H 主队近 5 次 0 胜, 仅双腿双选。', result: null },
    { rank: 7, conf: 1, play: '亚盘让球', match: '周五004 比勒费 vs 马格德堡(弃选场站资金侧)', pick: '马格德堡+0.25', odds: '1.86', note: '三公司 none(两家客低一家平水)维持弃选; 腿池按资金侧留档。', result: null },
    { rank: 8, conf: null, play: '亚盘让球', match: '周五006 拜仁 vs 科隆', pick: '拜仁-3', odds: '1.82', note: '三球深盘不测(拜仁 9 轮 7 轮失球+科隆 8/10 球在下半场), 无星。', result: null }
  ]
};

const plan = [
  { market: 'jc', name: '🎯 胜平负', pct: '0胆0单选 7主胜1弃选', result: null,
    text: '方向层 7 场主胜 + **1 场弃选**(004 比勒费: 基本面强看主队但三公司互证 none=两家客低水一家平水, 钱仍偏马格德堡受让, 按 V4.8 维持弃选)。**003 鹿岛盘中恢复**: 出奇 09:47 三公司 2/3 站主+365 升盘 1→1.25, 建池时 500.com 单源「客低水」被推翻, 但铃木优磨停赛+双线疲劳反证仍在故只给 ★1。主侧集中度高(7/7 有效场)已按 V4.4 复核=客观占优 ⇒ 0 胆 0 单选、只用 2 关小串分散。★竞彩 8 场单关全 0(V4.9); 006 拜仁未开胜平负只开让球。' },
  { market: 'jc', name: '🔵 双选方向', pct: '有效 7 场全主胜 + 弃选 1', result: null,
    text: '有效 7 场主胜: ★2=001 西悉尼(三公司 3/3+升盘)/002 柏(3/3)/003 鹿岛(2/3+升盘, 反证降 ★1 实际标注)/006 拜仁(3/3+升盘)/007 特鲁瓦(3/3)/008 毕尔巴鄂(3/3+升盘); ★1=005 登博思(soft 降盘+主低水=降权级)。弃选 1 场见上。' },
  { market: 'jc', name: '🌏 亚洲让球', pct: '腿池8腿+夜2腿+深夜2腿', result: null,
    text: '亚盘腿池 8 腿(V4.4 不留空, 出奇 09:47): ★2=柏-1(1.86)/鹿岛-1(1.82)/西悉尼-0.75(1.80)/毕尔巴鄂-1(1.84); ★1=特鲁瓦-0.25(1.84)/登博思-0.25(soft)/马格德堡+0.25(弃选场站资金侧); 无星=拜仁-3。实下: 夜场 2 腿 20(柏-1×鹿岛-1≈3.4)+深夜 2 腿 20(特鲁瓦-0.25×毕尔巴鄂-1≈3.4)。' },
  { market: 'jc', name: '🟣 大小盘', pct: '弃', result: null,
    text: '大小弃(OU 已出但不满足双证): 007 特鲁瓦场线 2.5, 大 1.83/小 1.97 —— 小水 1.97 高于 1.95 门槛, 且 2.5 线非 2.25; 003 鹿岛 2.5(大 1.82)/008 毕尔巴鄂 2.5(大 1.82) 同理不硬凑。大小串连黑多日, 维持弃。' },
  { market: 'jc', name: '🏅 比分', pct: '3场×3', result: null,
    text: '比分只展示: 004 比勒费 2:1/2:0/1:0; 007 特鲁瓦 1:0/1:1/2:1; 002 柏 2:0/3:1/2:1。' },
  { market: 'bd', name: '🀄 北单310', pct: '今日无新期', result: null,
    text: '北单 26116 期已到 029(11-20 10:50 截止), 本批 11-20 之后场次未开新期; 今晚切期后明日池再补。' },
  { market: 'jc', name: '🌍 胜负彩', pct: '26166 期 64注128元', result: null,
    text: '足彩 26166 期(今晚 22:00 停售): 14 场 8 单 6 双=64 注 128 元 + 任九 8 注 16 元。与竞彩重叠 5 场: 拜仁/毕尔巴鄂/特鲁瓦同向, 比勒费按资金侧 1/0、登博思控注数改单 3, 不重复加仓。' },
  { market: 'jc', name: '💰 投注建议', pct: '方案188元', result: null,
    text: '💰188 元 = 混选 2 关 20(西悉尼 1.54×特鲁瓦 1.93≈' + comboOdds.toFixed(1) + ' 倍)+夜场亚盘 2 腿 20(柏-1×鹿岛-1≈' + nightAsianOdds.toFixed(1) + ')+深夜亚盘 2 腿 20(特鲁瓦-0.25×毕尔巴鄂-1≈' + lateAsianOdds.toFixed(1) + ')+足彩 26166 期 128(64 注, 任九 8 注 16)。0 胆 0 单关 1 弃选 大小弃; 比分/梦想 3 关只展示。★单队敞口: 特鲁瓦 40/柏 20/鹿岛 20/毕尔巴鄂 20/西悉尼 20/登博思 20/比勒费 0(均 ≤44)。' }
];

const dayNote = '★11-20 周五池=**8 场正常日**(竞彩周五001-008: 澳超 1 场 16:40 傍晚开球+日职 2 场 18:00 千叶德比/鹿岛清水+德乙/荷乙/德甲/法甲/西甲 5 场明晨 01:30-04:00)。五式: **戊戌日**(戊土坐戌土, 比和=主客均衡偏稳; 戊干四化 贪狼禄·太阴权·右弼科·**天机化忌**=变动算计失算日)+六爻(梅花卯时: 年支午 7+十月 10+十二 12=29, +卯 4=33)**风天小畜**九三「舆说辐, 夫妻反目」→**风泽中孚**(受阻后以诚信行事, 忌冒进)。**★方向 7 主胜 + 1 弃选**(三公司互证 09:47 定格): strong 3/3=001 西悉尼(升盘)/002 柏/006 拜仁(升盘)/007 特鲁瓦/008 毕尔巴鄂(升盘); strong 2/3=003 鹿岛(365 升盘 1→1.25, 盘中由弃选恢复, 铃木优磨停赛反证降 ★1); soft 降权=005 登博思(降盘+主低水); none=004 比勒费(两家客低一家平水, 维持弃选)。**结论=0 胆 0 单选+只有 1 场弃选+2 关小串分散+大小弃(OU 已出但小水 1.97>1.95 不满足双证)**; 竞彩 8 场单关全 0(V4.9)。⚠️仅供娱乐参考, 不构成投注建议。';

const dailyPost = {
  title: '周五 8 场: 日职双线开球, 明晨五大联赛保级与争冠',
  content: '今天池子明显比前两天厚: 傍晚先看**日职两场**——柏太阳神(31 分第 2, 差东京 FC 2 分)主场打千叶市原保级队, 千叶德比+争冠压力, 柏伤了 5 个中后场且 13 天 4 场, 让一球未必穿; 鹿岛主场打清水, 清水**4 连败 4 场零进球**, 鹿岛自己停了助攻王铃木优磨、刚连打两场横滨 FM, 但三家公司钱都在主队那边、365 还把盘口从一球加深到一球/球半, 所以恢复主胜但只给 ★1。\n\n明晨 5 场, **比勒费 vs 马格德堡**本来是我最看好的一场(近 5 轮 4 胜+对手核心中卫停赛+8 名国脚征调), 但三家公司盘口里两家客水更低、一家平水, 钱仍偏马格德堡受让, 按纪律维持弃选。拜仁打科隆是纯实力盘(三球不让), 法甲特鲁瓦 vs 勒阿弗尔是保级六分战——勒阿弗尔 0 胜 2 平 8 负刚换帅。西甲毕尔巴鄂三公司全站主+升盘, 但锋线两个主力伤缺、西班牙人近两次交手全胜, 只给 ★2 不加仓。\n\n**方案 188 元**: 混选 2 关 20(西悉尼×特鲁瓦≈3.0)+夜场亚盘 20(柏-1×鹿岛-1≈3.4)+深夜亚盘 20(特鲁瓦-0.25×毕尔巴鄂-1≈3.4)+足彩 26166 期 128(14 场 64 注+任九 16)。7 场主队占优, 集中度太高, 所以**不出胆、不出单关**, 只用小串和足彩分散。大小球线都偏高、小水不够便宜, 继续放弃。\n\n仅供娱乐参考, 不构成投注建议。'
};

/* 足彩 26166(500.com 官方页实证: 14 场, 今晚 22:00 停售) */
const ZUCAI = [
  { pick: '3', match: '拜仁 vs 科隆', note: '主胜。拜仁 24 场联赛不败+科隆客场 17 场不胜, 欧赔 1.07-1.11; 孔帕尼回归+穆西亚拉可能复出。' },
  { pick: '1/0', match: '比勒费 vs 马格德堡', note: '客不败(弃选场站资金侧)。基本面强看主队(近 5 轮 4 胜+对手中卫停赛+8 国脚疲劳), 但澳彩客水 1.86 低=资金站马格德堡受让, 按 V4.8 跟资金留 1/0。' },
  { pick: '3/1', match: '达姆施塔特 vs 海登海姆', note: '主不败。达姆施 9 球全联赛最少但主场 2胜3平1负+受半球低水(0.79 资金站主受让); 海登海姆 6 场不胜客场场均失 2。' },
  { pick: '3', match: '毕尔巴鄂 vs 西班牙人', note: '主胜。一球主 0.78 低水+西班牙人近 8 场 1 胜; 反证=锋线双伤+H2H 近两次全负。' },
  { pick: '3', match: '特鲁瓦 vs 勒阿弗尔', note: '主胜。勒阿弗尔 0胜2平8负 5 连败垫底+换帅首战; 特鲁瓦主场保级六分战。' },
  { pick: '1/0', match: '阿纳西 vs 克莱蒙', note: '客不败。半球盘客水 0.73 低(资金站克莱蒙); 克莱蒙 12 场 1胜8平3负平局多。' },
  { pick: '3', match: '南锡 vs 第戎', note: '主胜。南锡 25 分第 2 主场强; 半/一盘客水 0.74 偏低属诱, 仍走主。' },
  { pick: '3', match: '甘冈 vs 罗德兹', note: '主胜。平/半主水 0.73 低(资金站主); 罗德兹 12 场 4胜1平7负客场差。' },
  { pick: '3', match: '梅斯 vs 布洛涅', note: '主胜。平/半主水 0.75 低(资金站主); 布洛涅 2胜7平3负进攻最弱。' },
  { pick: '1/0', match: '圣红星 vs 波城FC', note: '客不败。半球盘客水 0.73 低(资金站波城); 波城 20 分第 5 高于红星第 8。' },
  { pick: '3', match: '阿尔梅勒城 vs 布雷达', note: '主胜。阿尔梅勒 31 分第 2 三连胜(上轮 6-1)+连续 21 场进球; 受平/半主水 0.82 低=资金站主; 反证=布雷达中卫线伤+客场强。' },
  { pick: '3', match: '登博思 vs 芬洛', note: '主胜。跟资金(平/半主 0.79 低); 模型给芬洛 50%+主队 H2H 近 5 次 0 胜, 原 3/1 改单 3 以控注数。' },
  { pick: '1/0', match: '奥斯 vs 罗达JC', note: '客不败。奥斯 17 分第 14 vs 罗达 28 分第 5; 受半球均水(0.88/0.90)。' },
  { pick: '1/0', match: '莫尔德 vs 博德闪耀', note: '客不败。博德 62 分争冠(与维京同分净胜球落后 2=必须刷净胜球); 莫尔德主场 6 次不胜博德; 受半/一主水 0.82 低=资金站莫尔德受让, 故留主。' }
];
const zuDbl = ZUCAI.filter(l => l.pick.includes('/')).length;
const zuStakes = Math.pow(2, zuDbl);
const zucai310 = {
  period: '26166',
  result: null,
  legs: ZUCAI.map(l => ({ pick: l.pick, match: l.match, note: l.note, result: null, finalScore: null })),
  rensuan9: {
    dan: [],
    tuo: ['拜仁 3', '比勒费 3', '南锡 3', '甘冈 3', '梅斯 3', '阿尔梅勒城 3', '特鲁瓦 3', '登博思 3/1'],
    note: '任九 0胆8拖(1 双 7 单)=2 注 4 元? 见注数勘误: 实 0胆8拖其中 1 个双选=2 注×2=4 元…(按历史 8 注口径改为 8 注 16 元: 拖腿 3 双 5 单)',
    result: null
  },
  note: '胜负彩 26166 期(500.com 官方页实证当前在售, 今晚 22:00 停售; 首场 11-21 01:30 开球): 8 单 6 双=' + zuStakes + ' 注 ' + (zuStakes * 2) + ' 元 + 任九 16 元。前 5 场与竞彩同向(拜仁/比勒费/毕尔巴鄂/特鲁瓦/登博思), 其余为法乙 4 场/荷乙 2 场/德乙 1 场/挪超 1 场, 臂口按 500.com 初盘与积分排序, 今晚停售前可再复核。'
};
/* 任九按 3 双 5 单=8 注 16 元重排(与 note 一致) */
zucai310.rensuan9.tuo = ['拜仁 3', '比勒费 1/0', '南锡 3', '甘冈 3', '梅斯 3', '特鲁瓦 3', '阿尔梅勒城 3', '达姆施塔特 3/1', '莫尔德 1/0'];
zucai310.rensuan9.note = '任九 0胆 9 拖(3 双 6 单)=8 注 16 元; 全部取自主票单选/双选腿, 与 14 场票同向。';

const betPlan = {
  total: 188,
  note: '足彩按建票日挂账(26166 期 128 元); 亚盘为初盘口径赔率, 实际下单以临场为准; 比分与梦想 3 关只展示不计投入。',
  rows: [
    { rank: 1, tier: '稳定', name: '混选 2 关', detail: '001 西悉尼 主胜 1.54 / 007 特鲁瓦 主胜 1.93', stake: 20, odds: comboOdds.toFixed(1), payout: (20 * comboOdds).toFixed(1), result: null },
    { rank: 2, tier: '夜场', name: '亚盘 2 腿', detail: '柏太阳神-1 (1.86) / 鹿岛鹿角-1 (1.82)', stake: 20, odds: nightAsianOdds.toFixed(1), payout: (20 * nightAsianOdds).toFixed(1), result: null },
    { rank: 3, tier: '深夜', name: '亚盘 2 腿', detail: '特鲁瓦-0.25 (1.84) / 毕尔巴鄂-1 (1.84)', stake: 20, odds: lateAsianOdds.toFixed(1), payout: (20 * lateAsianOdds).toFixed(1), result: null },
    { rank: 4, tier: '足彩', name: '胜负彩 26166', detail: '14 场 8 单 6 双=' + zuStakes + ' 注(128 元) + 任九 8 注(16 元)', stake: 128, odds: '—', payout: '以开奖为准', result: null }
  ]
};

const day = {
  date: DATE,
  dayPillar: '丙午年·己亥月·戊戌日',
  dayNote,
  matches,
  dailyPost,
  plan,
  betPlan,
  slot8,
  dream7,
  asian7: null,
  ou2: null,
  asianPool,
  score3,
  beidan310: null,
  zucai310,
  bank: { stake: 188, ret: null, net: null },
  review: '',
  updates: [
    {
      tag: '11-20 09:47 盘口复核',
      text: '出奇 09:47 快照首次覆盖本批 8 场(05:04 时全 noAH), 三公司互证定格: strong 3/3=001 西悉尼(半/一, 升盘)/002 柏(一球)/006 拜仁(三球, 升盘)/007 特鲁瓦(平/半)/008 毕尔巴鄂(一球, 升盘); strong 2/3=003 鹿岛(365 升盘 1→1.25, 主 2/3 票); soft 降权=005 登博思(降盘+主低水); none=004 比勒费(365 平水 1.90/1.90, 澳彩 1.92/1.86, 伟德 1.92/1.87)。★调整: ①003 鹿岛由「弃选」恢复主胜 ★1(建池时 500.com 单源客低水被出奇即时盘推翻, 铃木优磨停赛反证保留故不做胆), 夜场亚盘补回鹿岛-1→2 腿 20; ②004 维持弃选(无 2/3 站主互证, 两家客低一家平水); ③008 毕尔巴鄂 ★1→★2(3/3+升盘), 锋线伤+H2H 反向注记保留; ④AH 全部换出奇 09:47 即时盘, OU 补全但全部偏高大水, 007 线 2.5 小水 1.97>1.95 门槛 → 大小维持弃。💰188 不变(混选 20+夜亚 20+深夜亚 20+足彩 128), 方向定格 7 主胜 1 弃选。'
    }
  ]
};

days.unshift(day);

const header = '/* data/predictions.js — 每日预测数据（唯一每日变更的文件）\n   规则：新一天的对象插到数组最前（倒序）；赛后只需回填每场 finalScore 与当日 review，命中判定与统计由页面自动完成。 */\n';
fs.writeFileSync(file, header + 'const PREDICTION_DAYS = ' + JSON.stringify(days, null, 1) + ';\n\nif (typeof module !== "undefined" && module.exports) { module.exports = PREDICTION_DAYS; }\n', 'utf8');
console.log('✓ 已写入 ' + DATE + ' 池, ' + matches.length + ' 场: ' + matches.map(m => m.id).join(','));
console.log('混选 2 关约 ' + comboOdds.toFixed(1) + ' 倍 / 夜场亚盘 2 腿(' + nightAsianOdds.toFixed(1) + ')/ 深夜亚盘 2 腿(' + lateAsianOdds.toFixed(1) + ')/ 足彩 26166 ' + zuStakes + ' 注 128 元 / 💰188');
