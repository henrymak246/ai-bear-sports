/* tools/_build1121.js — 2026-11-21 周六池(19 场; 幂等)
   池面: 竞彩周六004-022(澳超1+英冠1+英超5+德甲4+荷甲1+意甲2+西甲1+法甲1+意甲/德甲深夜 4);
         **003 大阪钢巴 15:00 开球, 建池时距开球不足 1 小时, 按「近开赛场次补建无操作价值」先例剔除**。
   数据: jc_had/hhad/ttg/crs_1121 + 北单 bd500_1121(26117 期) + 出奇 13:54 快照(_ah_1121.json)+三公司互证 _ahfund_1121.json
        + 三组 explore 情报(2026-11-18 之后来源)。
   五式: 己亥日(己土克亥水=干克支=主克客, 主队得利; 己干四化 武曲禄·贪狼权·天梁科·**文曲化忌**=计划外失误/文书差错日)
        + 六爻(梅花未时: 年支午7+十月10+十三13=30 → 30 mod 8=6 坎; +未8=38 → 38 mod 8=6 坎; 38 mod 6=2 九二)
        **坎为水**九二「坎有险, 求小得」=险中求小, 忌大仓位大串关。
   定案: 有效 9 场(主不败 7+主胜 1+客不败 1)+弃选 10 场(conflict 级 3 + 资金与基本面对立 4 + 赔率异常 1 + 线不一致 1 + 门禁拦下的逆资金 2: 塞维利亚/摩纳哥);
        0 胆 0 单选(文曲忌+多场伤停反证); 主侧 9/11=82% 触发 V4.4 复核=客观占优但集中度高 ⇒ 小串分散。
   💰228 = 混选 2 关 20 + 早场亚盘 1 腿 20 + 夜场亚盘 1 腿 20 + 北单 26117 期 3 关 24 + 足彩 26167 期 128 + 任九 16。
   用法: node tools/_build1121.js
*/
'use strict';
const fs = require('fs');
const path = require('path');
const file = path.join(__dirname, '..', 'data', 'predictions.js');
const days = require(file);
const had = require('./jc_had_1121.json');
const hhad = require('./jc_hhad_1121.json');
const crs = require('./jc_crs_1121.json');
const AHSNAP = require('./_ah_1121.json');
const AHFUND = require('./_ahfund_1121.json');
const BD = JSON.parse(fs.readFileSync(path.join(__dirname, 'bd500_1121.json'), 'utf8').replace(/^[^\[]*/, ''));

const DATE = '2026-11-21';
if (days.some(d => d.date === DATE)) { days.splice(days.findIndex(d => d.date === DATE), 1); console.log('重建 ' + DATE + '（已移除旧版）'); }

const hadArr = had.matchList || had, hhadArr = hhad.matchList || hhad, crsArr = crs.matchList || crs;
const pickJc = (arr, id) => arr.find(y => String(y.num) === id);
const hadOf = id => { const x = pickJc(hadArr, id); return x ? [Number(x.sp.h), Number(x.sp.d), Number(x.sp.a)] : null; };
const hhadOf = id => { const x = pickJc(hhadArr, id); return x ? [Number(x.sp.h), Number(x.sp.d), Number(x.sp.a)] : null; };
const goalLineOf = id => { const x = pickJc(hhadArr, id); return x ? Number(x.sp.goalLine) : null; };
const crsOf = (id, sc) => { const x = pickJc(crsArr, id); const v = x && x.sp && x.sp[sc]; return v == null ? null : Number(v); };
const bdOf = n => BD.find(x => x.num === n) || null;

const AH = Object.fromEntries(Object.entries(AHSNAP).map(([k, v]) => [k, v.ah]));
const OU = Object.fromEntries(Object.entries(AHSNAP).map(([k, v]) => [k, v.ou]));

const M = [
  { id: '周六004', lg: '澳超', time: '16:40', home: '布里斯班狮吼', away: '悉尼FC', d: '主胜', tag: '双选', c: 1,
    sy: '主胜(★1)——同分卡位战: 狮吼 3 战 2 胜 1 平 7 分(少赛一场)+上轮客场 2-1 麦克阿瑟, 悉尼 4 战 2 胜 1 平 1 负同 7 分+上轮 4-1 中央海岸(图雷帽子戏法); **三公司 3/3 站主且升盘=钱在狮吼**; 反证=本场移师红崖 Kayo Stadium(非 Suncorp, 主场气氛降级)+2026-08 澳洲杯悉尼客场 4-2 淘汰狮吼+悉尼近 7 次交手仅 1 负+媒体推 2-2 平 ⇒ 只给 ★1',
    n: '信息面: 狮吼 Valcanis 腿伤缺+肖被澳大利亚 U17 征召; 悉尼 Varati 脚踝/Holman 腿筋缺+两人 U17 征召。盘口(出奇 13:54): 平手 主1.84/客1.94, 三公司 3/3 主低水+升盘。' },
  { id: '周六005', lg: '英超', time: '20:30', home: '曼城', away: '富勒姆', d: '放弃', tag: '弃选', c: 2,
    sy: '**弃选(V4.12 conflict 级)**——曼城 1.21 超深热但联赛 3 连败(维拉/布莱顿/森林)+近 8 场各项失 17 球+失误丢球 4 次; 富勒姆近 4 轮不败(2 胜 2 平)+控球 57.7%(第 5)/准确传球 493 次(第 3); **三公司 3/3 客低水且升盘=conflict 弃选级**(升盘+客低水=诱下盘); 反证=曼城对富勒姆各项 20 连胜/英超 17 连胜',
    n: '信息面: 曼城 Semenyo 膝缺, Nunes/Husanov 存疑, Gvardiol 伤愈; 富勒姆 Smith-Rowe 髋/门将 Leno 跟腱缺。盘口(出奇 13:54): 球半 主1.98/客1.86, 三公司 3/3 客低水+升盘=conflict。' },
  { id: '周六006', lg: '英冠', time: '20:30', home: '米尔沃尔', away: '女王公园巡游者', d: '主胜', tag: '双选', c: 1,
    sy: '主胜(★1)——米尔沃尔 18 分第 16 vs QPR 24 分第 8, 市场客赔 2.35 低于主 2.48(把排名差异定价进客队); 但**米尔沃尔近 5 次交锋 3 胜+近 20 次 7 胜 7 平 6 负占优**, 主场场均进 2.0; 三公司 none(平手均水)=无资金互证; 反证=米尔沃尔伤停 8 人(4 缺+1 停+3 存疑)+QPR 伤停集中在中前场 ⇒ 只给 ★1 双选',
    n: '信息面: 米尔沃尔 Krama/Leonard/Marshall/Serwe 缺+Marzu-Sako 停赛+Denore/Jensen/Luang 存疑(8 人); QPR Burrell/Lamptey/Lloyd/Madsen/Mbengue 缺。盘口(出奇 13:54): 平手 主1.88/客1.90, 三公司 none。' },
  { id: '周六007', lg: '意甲', time: '22:00', home: '科莫', away: '卡利亚里', d: '主胜', tag: '双选', c: 1,
    sy: '主胜(★1, 超深热防平)——科莫 23 分第 5+近 5 场 4 胜(欧冠 9-1 朗斯/客场 0-2 负国米), 卡利亚里 16 分第 9+近 5 场 1 胜 4 负; 意甲 10 次交锋科莫 8 场不败(5 胜 3 平)+卡利亚里上次联赛胜科莫是 1982 年; **但科莫 4 名攻击手同时缺阵(基恩/迪奥/罗德里格斯/阿达伊)=锋线只剩杜维卡斯单点**, 1.15 超深热+三公司 strong 主仅 2 票 ⇒ 只给 ★1, 球半深盘不碰',
    n: '信息面: 科莫 Kean(数月)/Diao/J.Rodriguez/Adai 缺, Chalobah 伤愈替补; 卡利亚里 Felici/Enzola/Idrissi/Aurelio/Winks 缺, Mina 存疑, Obette/Fadera/Mendy 回归。盘口(出奇 13:54): 球半 主1.84/客2.00, strong 主 2。' },
  { id: '周六008', lg: '德甲', time: '22:30', home: '门兴格拉德巴赫', away: '多特蒙德', d: '放弃', tag: '弃选', c: 2,
    sy: '**弃选(资金 3/3 与实力冲突)**——门兴 4 分垫底+失 25 球联赛最差+板仓滉停赛, 多特 21 分第 2+联赛不败(6 胜 3 平)+失 7 球最佳防守; 但**三公司 3/3 门兴低水(受一球 1.88/1.96)=钱站门兴受让**, 且多特近 6 次做客门兴仅 1 胜+吉拉西腿筋存疑/安东体能未达标 ⇒ 资金与基本面对立, 按纪律弃选',
    n: '信息面: 门兴 Kleindienst/Leopold/Leszczynski/Hashigawa/Ulrich 缺+板仓滉停赛; 多特 Can/Konstantelias/Chukwuemeka/Lerma 缺, Guirassy 与 Anton 赛前抢时间。盘口(出奇 13:54): 受一球 主1.88/客1.96, strong 主 3。' },
  { id: '周六009', lg: '德甲', time: '22:30', home: '埃尔沃斯贝格', away: '弗赖堡', d: '放弃', tag: '弃选', c: 2,
    sy: '**弃选(资金与基本面对立)**——埃沃斯堡 13 分第 7(升班马最佳)但失 18 球上半区最差+后防 3 人伤(米克尔森/平克特/塞弗特), 弗赖堡 19 分第 3+各项 4 连胜+联赛进 20 球仅次于拜仁莱比锡; **三公司 3/3 埃沃斯堡低水(受半球 1.88/1.96)=钱站主队受让**, 媒体一边 1-3/1-2 弗赖堡、Sportsgambler 又推埃+0.5 ⇒ 信号互撕, 弃选',
    n: '信息面: 埃沃斯堡 Mikkelsen(内侧副韧带)/Pinkert/Seifert 缺, 中卫临时拼凑; 弗赖堡 Yilmaz 停赛, Makengo 打左路。盘口(出奇 13:54): 受半球 主1.88/客1.96, strong 主 3。' },
  { id: '周六010', lg: '德甲', time: '22:30', home: '法兰克福', away: '霍芬海姆', d: '主胜', tag: '双选', c: 2,
    sy: '主胜(★2, 全场最硬基本面)——**霍芬海姆 7-8 人伤停**: 维默(腿筋)/普拉斯(腿筋, 上轮首发)/赫拉纳茨(膝)/哈伊达里(半月板)/德卡特(半月板)/根德雷(腓骨)/孔特(内收肌), 等于丢整条左路+两名中卫; 法兰克福主场联赛两连胜 3 场不败+许特执教对霍芬海姆 8 战 7 胜 1 平+近 10 个主场 9 场不败; 反证=法兰克福 9 轮丢 20 球+10-11 客场 0-6 莱比锡+fund soft(降盘+主低水)=禁胆禁单选 ⇒ 双选主不败不进重仓',
    n: '信息面: 法兰克福只缺 Ngankam(腿筋); 霍芬海姆 7-8 人伤(见 synthesis)+Engelns 无参赛资格。盘口(出奇 13:54): 平手 主1.84/客2.00, soft(降盘+主低水)。' },
  { id: '周六011', lg: '德甲', time: '22:30', home: '柏林联合', away: 'RB莱比锡', d: '主胜', tag: '双选', c: 1,
    sy: '主胜(★1, 受让保护)——柏林联 7 分第 16(攻击力倒数第二)+近 5 场不胜, 但**主场 3 场不败(2 平 2 零封)+本季唯一胜绩在主场+2025-12 主场 3-1 赢过莱比锡**; 莱比锡 18 分第 4+27 球 4 场 1 负, 但**全季 0 平**=市场把「从不打平」直接定价(平 4.80 偏长); 弗赖堡式客场近 6 次对柏林联 4 次被零封; fund soft(降盘+主低水)=禁胆 ⇒ 只在受让一球/球半下做双选',
    n: '信息面: 柏林联 Udokhai(腿筋)/Juranovic(病)/Nsoki/Skov 缺, Baumgartl 存疑, Trimmel 复出; 莱比锡 Ouédraogo 缺(1 月复出), El Anaui 可首发。盘口(出奇 13:54): 受一/球半 主1.82/客2.02, soft。' },
  { id: '周六012', lg: '英超', time: '23:00', home: '伯恩茅斯', away: '诺丁汉森林', d: '主胜', tag: '双选', c: 2,
    sy: '主胜(★2)——伯恩茅斯 15 分第 7+联赛 4 连胜+各项近 9 场 8 胜+**主场连续 5 场零封、场均仅失 0.17 球/场均进 2.17 球**; 森林 9 分第 16+客场 3 场不胜场均失 1.80(上轮 3-1 爆冷曼城是主场); 媒体 Forebet/FootballPredictions 双 2-0; 反证=森林刚赢曼城+德拉普两球, 森林客场 BTTS 80% vs 伯恩茅斯主场 BTTS 0%, 「零封+小球」是最脆一环 ⇒ ★2 但不做胆',
    n: '信息面: 伯恩茅斯 Araujo(大腿)/Toth(肌肉)缺+Sanchez 存疑+A.Scott 缺; 森林 Dominguez/Savona 缺+Schlager 存疑。盘口(出奇 13:54): 半球 主1.90/客1.94, none(降盘)。' },
  { id: '周六013', lg: '英超', time: '23:00', home: '托特纳姆热刺', away: '伊普斯维奇', d: '主胜', tag: '双选', c: 1,
    sy: '主胜(★1, 伤停最重的一场)——热刺 12 分第 11/12+上轮 0-1 负利兹, **7 人伤疑 3 人定缺(萨维奥/哈维·西蒙斯/奥多贝尔定缺, 穆德里克/杜布拉夫卡/特尔/贝里瓦尔/麦迪逊/托辛待评估), 队内联赛射手是中卫范赫克(2 球)**; 伊普斯 11 分第 14+全队健康+**近 5 次交锋 3 胜热刺**; 三公司 3/3 站主; 反证=伊普斯客场场均失 2 球+5 客场 4 场丢 2+ ⇒ ★1 双选, 一球盘不追',
    n: '信息面: 热刺 7 人伤疑/3 定缺(见 synthesis); 伊普斯无伤停。盘口(出奇 13:54): 一球 主1.88/客1.96, strong 主 3。' },
  { id: '周六014', lg: '英超', time: '23:00', home: '阿斯顿维拉', away: '桑德兰', d: '放弃', tag: '弃选', c: 2,
    sy: '**弃选(V4.12 conflict 级)**——基本面一边倒: 桑德兰**队长扎卡(小腿)+头号射手布罗贝伊(8 球)确定缺阵+休姆与丹索双停赛+巴拉德伤**, 维拉 2 胜 3 平 5 轮不败+3 家媒体全 2-1/3-1/2-0; 但**三公司 3/3 客低水且升盘(半/一 2.00/1.84)=conflict 弃选级**(升盘+客低水=诱下盘), 按 V4.12 纪律硬拦, 不为「阵容差」破例',
    n: '信息面: 维拉 Ruggeri/Onana 缺+Cash/Wan-Bissaka/Manzambi 存疑; 桑德兰 Xhaka/Brobbey 缺+休姆/丹索停赛+巴拉德伤, Mukiele 存疑。盘口(出奇 13:54): 半/一 主2.00/客1.84, conflict(客 3/3+升盘)。' },
  { id: '周六015', lg: '英超', time: '23:00', home: '考文垂', away: '水晶宫', d: '主胜', tag: '双选', c: 1,
    sy: '主胜(★1)——**保级六分战**: 考文垂 9 分第 17(全联赛唯一零平局)+主场近 3 场进 7 球(4-1 纽卡/3-1 桑德兰); 水晶宫垫底 20 位 7 分+**4 连败总比分 1-12+防守全联赛最差(失 24)+新帅弗兰克本周上任首秀不足一周合练**+马特塔停赛/萨尔缺/富安健洋不踢; 但竞彩 2.42/3.20/2.42 近平手+平局 3.20 偏短=机构忌惮新帅效应, fund soft(降盘+主低水)禁胆 ⇒ ★1 双选',
    n: '信息面: 考文垂 Woolfenden/Eccles 缺+Amenda/Wright/Mason-Clark 存疑+Ilengi 带伤; 水晶宫 Mateta 停赛(第 2 场)+Sarr 缺+Tomiyasu 不踢+Riad 伤至 2027, Strand Larsen 复出。盘口(出奇 13:54): 平手 主1.77/客2.07, soft。' },
  { id: '周六016', lg: '英超', time: '23:00', home: '切尔西', away: '利兹联', d: '放弃', tag: '弃选', c: 2,
    sy: '**弃选(资金 3/3 与基本面冲突)**——切尔西 20 分第 5+主场 13 球联赛第二多, 但**若昂·佩德罗(头号射手)+哈托/里斯·詹姆斯/拉克鲁瓦/吉滕斯 5 人缺阵**; 利兹第 9+客场近 8 战 1 胜+连打四个魔鬼客场; **三公司 3/3 客低水且两家降盘(0.75→0.5)=钱站利兹受让**, 与 11-20 比勒费同型 ⇒ 按 V4.8 弃选',
    n: '信息面: 切尔西 J.Pedro(大腿)/Hato/James/Lacroix/Gittens 缺, 门将 Martinez 伤愈可首发; 利兹 Joseph 缺+Stach 存疑。盘口(出奇 13:54): 半球 主2.00/客1.84, strong 客 3+两家降盘。' },
  { id: '周六017', lg: '荷甲', time: '23:30', home: '奈梅亨', away: '埃因霍温', d: '放弃', tag: '弃选', c: 2,
    sy: '**弃选(V4.12 conflict 级 + 欧冠轮换)**——PSV 26 分第 1+12 轮 40 球, 但**下周二欧冠客场对皇马必定轮换**; 奈梅亨主场本季未胜但近 6 个主场 5 平+主帅 Schreuder 2026 年已两次击败 Bosz+PSV 近 4 次做客奈梅亨仅 1 胜共失 12 球; 三公司 3/3 客低水+升盘=conflict 弃选级; 媒体 2-3/1-2 一致 PSV 但平局 4.55 被系统性低估 ⇒ 弃选',
    n: '信息面: 奈梅亨 Emre Mor(腹股沟)/Nuytinck(脚踝)缺+Schuurs 存疑; PSV Oaissa(肌肉)缺+Nagalo/Schouten/Playa 长期缺。盘口(出奇 13:54): 受半/一 主1.92/客1.86, conflict(客 3/3+升盘)。' },
  { id: '周六018', lg: '意甲', time: '01:00', home: '帕尔马', away: '罗马', d: '放弃', tag: '弃选', c: 2,
    sy: '**弃选(赔率异常)**——罗马 11 轮不败(8 胜 3 平)+31 球 65 年来第 4 支 11 轮 30 球队+近 16 场 15 场至少 2 球; 帕尔马 8 分高出降级区 1 分+换帅吉拉迪诺; **但竞彩 1.12(隐含 89%)与欧美盘罗马 -122(约 1.82/55%)严重背离=本批最突出异常**, 叠加罗马下周二欧冠客场巴黎轮换风险 ⇒ 按「赔率异常不参与」弃选',
    n: '信息面: 帕尔马 D.Romero(肩)/Diego Carlos(大腿)缺+Bernabe 存疑+Ndiaye 停赛; 罗马 Rensch/Pellegrini 缺, Dybala 与 Svilar 伤愈复出。盘口(出奇 13:54): 受球半/两球 主1.98/客1.86, strong 客 2+三家降盘。' },
  { id: '周六019', lg: '英超', time: '01:30', home: '纽卡斯尔联', away: '阿森纳', d: '客胜', tag: '双选', c: 2,
    sy: '客胜(★2)——阿森纳 27 分领跑 5 分+客场 4 胜 1 负 4 场零封+**联赛 4 连零封**, 纽卡正赛 3 场不胜+**最近两个主场 0-1、0-1 连败且零进球**; 媒体 Sports Mole 0-1/FotMob 同判; 反证=阿森纳**苏比门迪(腿筋)+萨卡(股四头肌)+多曼停赛同时缺阵**, 圣詹姆斯公园历来是阿森纳失分重地(2023-24 曾 3 连败), 竞彩 1.33 把「5 连零封」当确定项 ⇒ ★2 双选不追让球',
    n: '信息面: 纽卡 Joelinton(大腿)大概率缺+门将 Pope 腿筋缺, Ramsey 复出, N.Gonzalez/Willock 病愈; 阿森纳 Zubimendi/Saka 缺+Doeman 停赛。盘口(出奇 13:54): 受一球 主1.94/客1.90, none。' },
  { id: '周六020', lg: '德甲', time: '01:30', home: '沙尔克04', away: '斯图加特', d: '放弃', tag: '弃选', c: 2,
    sy: '**弃选(资金与基本面冲突+盘口线不一致)**——沙尔克 6 分倒数第二+7 场不胜+近 3 连败+主场 4 场不胜; 斯图加特 12 分+连胜勒沃库森(4-2)与不来梅+近 15 场仅 1 平; 但斯图加特**核心中场斯蒂勒(内收肌)+施特吉乌/卡拉佐尔双停赛**; **三家盘口线不一致(365/伟德 -0.75 vs 澳彩 -0.5)**, 资金票 2/3 站主但基准线都不统一 ⇒ 弃选',
    n: '信息面: 沙尔克 Gosens(体能)/Schallenberg/Becker/Wöber/Vozar 缺; 斯图加特 Stiller 缺+Stjgiu/Karazor 停赛。盘口(出奇 13:54): 受半球 主2.04/客1.80, 但 365/伟德 为 -0.75, strong 主 2(线不一致)。' },
  { id: '周六021', lg: '西甲', time: '01:30', home: '塞维利亚', away: '皇家贝蒂斯', d: '放弃', tag: '弃选', c: 1,
    sy: '**弃选(资金与基本面相反, 门禁拦下)**——基本面条: 贝蒂斯 26 分第 4+近 3 轮不败两连胜, 塞维利亚近 5 轮仅 1 胜+近两轮 1 分+主场创造力枯竭(0-1 负赫塔菲/0-0 平阿拉维斯), 三家媒体 Sports Mole 1-1/RotoWire 1-2/WhoScored 2-2 全不看好主胜; 但**澳彩受平/半主水 1.80 低=钱站塞维利亚不败**(塞维利亚主场德比 135 战 61 胜+贝蒂斯直到 2025-11 才取得 2018 年以来首次客胜皮斯胡安); 方向与资金相反按 V4.8 弃选, 不硬选',
    n: '信息面: 塞维利亚 Alfon(赛季报销)/Carmona/Sierra/Morante 缺+Peque/Macau 存疑+布埃诺停赛期满; 贝蒂斯 Cucho 大概率缺+Llorente 存疑, Bernal 停赛两源冲突。盘口(出奇 13:54): 受平/半 主1.80/客2.04, soft(降盘+主低水)。' },
  { id: '周六022', lg: '法甲', time: '03:45', home: '摩纳哥', away: '欧塞尔', d: '放弃', tag: '弃选', c: 1,
    sy: '**弃选(资金与基本面相反, 门禁拦下)**——基本面条: 摩纳哥主场 4 战 13 球占 7 球, 欧塞尔失 24 球联赛最多+客场 5 战 4 负失 18 球, 媒体 2-1 一致(主胜 70%); 但**澳彩一/球半客水 1.88 低于主 1.96=钱站欧塞尔受让**(三公司票数不足 2 为 none), 叠加摩纳哥联赛 5 轮不胜+连续 8 场不零封+下周四欧协联客战哈茨轮换+欧塞尔近 9 个联赛客场均有进球, 方向与资金相反 ⇒ 弃选',
    n: '信息面: 摩纳哥 Ansu Fati(腿筋, 圣诞节后)/Idumbo-Muzambo 缺+Marvisa 存疑, Golovin 存疑; 欧塞尔 Diouusse/Okou/S.Fofana/Zadi 长期缺, Namaso 赛前体测。盘口(出奇 13:54): 一/球半 主1.96/客1.88, none(澳彩客低水)。' }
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

/* ahPick(V4.4 不留空; 弃选场按资金侧留档) */
const AHP = {
  '周六004': ['布里斯班狮吼-0', 2],
  '周六005': ['富勒姆+1.5', 1],
  '周六006': ['米尔沃尔-0', 1],
  '周六007': ['科莫-1.5', 2],
  '周六008': ['门兴格拉德巴赫+1', 2],
  '周六009': ['埃尔沃斯贝格+0.5', 2],
  '周六010': ['法兰克福-0', 1],
  '周六011': ['柏林联合+1.25', 1],
  '周六012': ['伯恩茅斯-0.5', 1],
  '周六013': ['托特纳姆热刺-1', 2],
  '周六014': ['桑德兰+0.75', 2],
  '周六015': ['考文垂-0', 1],
  '周六016': ['利兹联+0.5', 2],
  '周六017': ['埃因霍温-0.75', 1],
  '周六018': ['罗马-1.75', 1],
  '周六019': ['阿森纳-1', 1],
  '周六020': ['斯图加特-0.5', 1],
  '周六021': ['塞维利亚+0.25', 1],
  '周六022': ['摩纳哥-1.25', 1]
};
matches.forEach(m => { if (AHP[m.id]) { m.ahPick = AHP[m.id][0]; m.ahConf = AHP[m.id][1]; } });

/* 比分 3 场×3(展示) */
const SCORE = [
  { id: '周六010', picks: ['2:0', '2:1', '3:1'] },
  { id: '周六012', picks: ['1:0', '2:0', '2:1'] },
  { id: '周六019', picks: ['0:1', '1:2', '0:2'] }
];
const score3 = {
  result: null,
  legs: SCORE.map(s => ({
    match: s.id + ' ' + byId[s.id].home + ' vs ' + byId[s.id].away,
    pick: s.picks,
    odds: s.picks.map(p => { const v = crsOf(s.id, p); return v == null ? '—' : v.toFixed(2); }),
    result: null, finalScore: null
  })),
  note: '比分只展示不串关: 010/012 低比分主胜档(法兰克福主场/伯恩茅斯主场 5 场零封), 019 阿森纳小胜档。'
};

/* 混选 2 关(单关全 0; 只收单腿明显占优) */
const COMBO = [
  { id: '周六012', pick: '主胜', odds: hadOf('周六012')[0], reason: '伯恩茅斯 4 连胜+主场 5 场零封场均失 0.17; 森林客场 3 场不胜场均失 1.8。' },
  { id: '周六019', pick: '客胜', odds: hadOf('周六019')[2], reason: '阿森纳领跑+联赛 4 连零封, 纽卡两个主场 0-1 连败零进球; 缺萨卡已降 ★2。' }
];
const comboOdds = COMBO.reduce((n, l) => n * l.odds, 1);

/* 梦想 3 关(展示) */
const DREAM = [
  { id: '周六010', pick: '法兰克福 让球主胜(-1)', odds: String(hhadOf('周六010')[0]), reason: '霍芬海姆 7-8 伤, 主场穿盘幻想。' },
  { id: '周六013', pick: '热刺 让球主胜(-1)', odds: String(hhadOf('周六013')[0]), reason: '伊普斯客场场均失 2 球, 一球穿盘幻想。' },
  { id: '周六012', pick: '伯恩茅斯 让球主胜(-1)', odds: String(hhadOf('周六012')[0]), reason: '主场 5 场零封 vs 森林客场 3 场不胜, 让一球穿盘幻想。' }
];
const dreamOdds = DREAM.reduce((n, l) => n * (Number(l.odds) || 1), 1);
const dream7 = {
  totalOdds: '约' + dreamOdds.toFixed(1) + '倍', result: null,
  legs: DREAM.map(l => ({ league: byId[l.id].league, match: byId[l.id].home + ' vs ' + byId[l.id].away, pick: l.pick, odds: l.odds, reason: l.reason, result: null, finalScore: null })),
  note: '高赔幻想关展示不投注。'
};

/* 三时段: 早场=004(16:40) / 夜场=005-016(20:30-23:00) / 深夜=017-022(01:00-03:45) */
const toAsian = legs => legs.map(l => ({
  id: l.id, match: l.id + ' ' + byId[l.id].home + ' vs ' + byId[l.id].away, league: byId[l.id].league,
  pick: l.pick, play: '亚盘', odds: l.odds, reason: l.reason, result: null
}));
const mkAsian = (legs, cost) => {
  const sum = legs.reduce((n, l) => n * Number(l.odds), 1);
  return { legs, cost, totalOdds: sum.toFixed(1), result: null };
};
const earlyAsianLegs = [
  { id: '周六004', pick: '布里斯班狮吼-0', odds: '1.84', reason: '三公司 3/3 主低水+升盘; 同分卡位战, 狮吼主场移师红崖但钱在主队, H2H 悉尼占优故只单腿 20。' }
];
const nightAsianLegs = [
  { id: '周六013', pick: '托特纳姆热刺-1', odds: '1.88', reason: '三公司 3/3 站主; 伊普斯客场场均失 2 球+5 客场 4 场丢 2+, 热刺 7 人伤疑故只让一球单腿。' }
];
const earlyAsianOdds = earlyAsianLegs.reduce((n, l) => n * Number(l.odds), 1);
const nightAsianOdds = nightAsianLegs.reduce((n, l) => n * Number(l.odds), 1);
const slot8 = {
  early: {
    asian: mkAsian(toAsian(earlyAsianLegs), 20),
    beidan: { issue: '', legs: [], stakes: 0, unit: 2, cost: 0, result: null },
    review: '早场(06:00-17:59)只有 004 布里斯班 vs 悉尼FC 一场(16:40), 单场不成串, 亚盘 1 腿 20 元(布里斯班-0 1.84); 003 大阪钢巴 15:00 开球, 建池时不足 1 小时按先例剔除。'
  },
  night: {
    asian: mkAsian(toAsian(nightAsianLegs), 20),
    beidan: { issue: '', legs: [], stakes: 0, unit: 2, cost: 0, result: null },
    review: '夜场(18:00-23:59)12 场同开: 005/008/009/014/016/017 弃选全场不碰; 亚盘只做 1 腿 20 元(热刺-1 1.88), 三公司 3/3 站主里唯一让球+基本面同向的一条。'
  },
  late: {
    asian: { legs: [], cost: 0, totalOdds: '0', result: null },
    beidan: { issue: '', legs: [], stakes: 0, unit: 2, cost: 0, result: null },
    review: '深夜(次日 00:00-05:59)6 场: 018/020 弃选, 017 冲突级, 019/021 强队客让或德比无干净水位, 022 一/球半超深——**无合格亚盘腿, 空票**(不硬凑, 11-20 两腿全黑后收紧)。'
  }
};

/* asianPool(按信心, 19 场全留档) */
const asianPool = {
  note: '亚盘腿池(19 场按信心排名; 出奇 13:54 即时盘+三公司互证 _ahfund_1121; 实下=早场 1 腿 20+夜场 1 腿 20):',
  legs: [
    { rank: 1, conf: 2, play: '亚盘让球', match: '周六010 法兰克福 vs 霍芬海姆', pick: '法兰克福-0', odds: '1.84', note: '霍芬海姆 7-8 伤丢整条左路+两中卫; 但 soft(降盘+主低水)禁主仓, 只留档不下注。', result: null },
    { rank: 2, conf: 2, play: '亚盘让球', match: '周六013 托特纳姆热刺 vs 伊普斯维奇', pick: '托特纳姆热刺-1', odds: '1.88', note: '三公司 3/3 站主; 伊普斯客场场均失 2 球, 热刺 7 人伤疑只让一球。实下 20。', result: null },
    { rank: 3, conf: 2, play: '亚盘让球', match: '周六004 布里斯班狮吼 vs 悉尼FC', pick: '布里斯班狮吼-0', odds: '1.84', note: '三公司 3/3 主低水+升盘; 同分卡位战。实下 20。', result: null },
    { rank: 4, conf: 2, play: '亚盘让球', match: '周六008 门兴格拉德巴赫 vs 多特蒙德(弃选场站资金侧)', pick: '门兴格拉德巴赫+1', odds: '1.88', note: '资金 3/3 站门兴受让但多特实力碾压, 弃选场只留档。', result: null },
    { rank: 5, conf: 2, play: '亚盘让球', match: '周六016 切尔西 vs 利兹联(弃选场站资金侧)', pick: '利兹联+0.5', odds: '1.84', note: '三公司 3/3 客低水+两家降盘, 与 11-20 比勒费同型。', result: null },
    { rank: 6, conf: 2, play: '亚盘让球', match: '周六007 科莫 vs 卡利亚里', pick: '科莫-1.5', odds: '1.84', note: 'strong 主 2 但科莫 4 攻击手伤+球半深盘, 不碰。', result: null },
    { rank: 7, conf: 1, play: '亚盘让球', match: '周六012 伯恩茅斯 vs 诺丁汉森林', pick: '伯恩茅斯-0.5', odds: '1.90', note: 'none 无资金互证, 主场 5 场零封是唯一理由。', result: null },
    { rank: 8, conf: 1, play: '亚盘让球', match: '周六019 纽卡斯尔联 vs 阿森纳', pick: '阿森纳-1', odds: '1.90', note: 'none; 阿森纳缺萨卡/苏比门迪, 一球盘不追。', result: null },
    { rank: 9, conf: 1, play: '亚盘让球', match: '周六021 塞维利亚 vs 皇家贝蒂斯', pick: '塞维利亚+0.25', odds: '1.80', note: 'soft(降盘+主低水)禁主仓, 德比只留档。', result: null },
    { rank: 10, conf: 1, play: '亚盘让球', match: '周六022 摩纳哥 vs 欧塞尔', pick: '摩纳哥-1.25', odds: '1.96', note: 'none; 摩纳哥 5 轮不胜+8 场不零封, 深盘不碰。', result: null },
    { rank: 11, conf: 1, play: '亚盘让球', match: '周六005 曼城 vs 富勒姆(弃选场站资金侧)', pick: '富勒姆+1.5', odds: '1.86', note: 'conflict 弃选级, 只留档。', result: null },
    { rank: 12, conf: 1, play: '亚盘让球', match: '周六009 埃尔沃斯贝格 vs 弗赖堡(弃选场站资金侧)', pick: '埃尔沃斯贝格+0.5', odds: '1.88', note: '资金 3/3 站主受让与弗赖堡 4 连胜对立, 弃选留档。', result: null },
    { rank: 13, conf: 1, play: '亚盘让球', match: '周六011 柏林联合 vs RB莱比锡', pick: '柏林联合+1.25', odds: '1.82', note: 'soft 禁主仓; 主场 3 场不败 2 零封+莱比锡全季 0 平。', result: null },
    { rank: 14, conf: 1, play: '亚盘让球', match: '周六014 阿斯顿维拉 vs 桑德兰(弃选场站资金侧)', pick: '桑德兰+0.75', odds: '1.84', note: 'conflict 弃选级但桑德兰扎卡/布罗贝伊缺+两停赛, 只留档。', result: null },
    { rank: 15, conf: 1, play: '亚盘让球', match: '周六015 考文垂 vs 水晶宫', pick: '考文垂-0', odds: '1.77', note: 'soft 禁主仓; 保级六分战+新帅首秀不确定性高。', result: null },
    { rank: 16, conf: 1, play: '亚盘让球', match: '周六017 奈梅亨 vs 埃因霍温(弃选场站资金侧)', pick: '埃因霍温-0.75', odds: '1.86', note: 'conflict+欧冠轮换, 只留档。', result: null },
    { rank: 17, conf: 1, play: '亚盘让球', match: '周六018 帕尔马 vs 罗马(弃选场站资金侧)', pick: '罗马-1.75', odds: '1.86', note: '赔率异常+欧冠轮换, 只留档。', result: null },
    { rank: 18, conf: 1, play: '亚盘让球', match: '周六020 沙尔克04 vs 斯图加特(弃选场站资金侧)', pick: '斯图加特-0.5', odds: '1.80', note: '三家线不一致(-0.5/-0.75), 只留档。', result: null },
    { rank: 19, conf: null, play: '亚盘让球', match: '周六006 米尔沃尔 vs 女王公园巡游者', pick: '米尔沃尔-0', odds: '1.88', note: 'none 均水无星; 米尔沃尔 8 人伤停。', result: null }
  ]
};

/* 北单 26117 期 3 关(★2 腿, 8 注 24 元) */
const BDLEGS = [
  { id: '周六010', bd: '116', pick: '3/1', note: '法兰克福 让0 主不败: 霍芬海姆 7-8 伤, 主场两连胜; soft 不碰主仓只做双选。' },
  { id: '周六012', bd: '124', pick: '3/1', note: '伯恩茅斯 让0 主不败: 4 连胜+主场 5 场零封 vs 森林客场 3 场不胜。' },
  { id: '周六019', bd: '185', pick: '1/0', note: '纽卡 让+1 → 阿森纳不败(含赢 1 球让平): 阿森纳 4 连零封+纽卡主场两连败零进球。' }
];
const beidan310 = {
  issue: '26117',
  result: null,
  legs: BDLEGS.map(l => {
    const m = byId[l.id], b = bdOf(l.bd);
    return {
      bdNum: l.bd, match: l.id + ' ' + m.home + ' vs ' + m.away, league: m.league,
      pick: l.pick, odds: b ? b.sp.join('/') : '—', handicap: b ? b.handicap : null,
      note: l.note, result: null, finalScore: null
    };
  }),
  stakes: 8, unit: 2, cost: 24
};
const bdOdds = {};

/* 足彩 26167 期(500.com 官方页实证: 14 场, 今晚 22:00 停售; 第 9 场勒沃不在竞彩池) */
const ZUCAI = [
  { pick: '3/1', match: '维拉 vs 桑德兰', note: '主不败。桑德兰队长扎卡+射手布罗贝伊(8 球)缺+休姆/丹索双停, 维拉 5 轮不败; 但三公司 conflict 级(升盘+客低水)故留 1。' },
  { pick: '3', match: '伯恩茅斯 vs 诺丁汉森林', note: '主胜。4 连胜+主场 5 场零封场均失 0.17; 森林客场 3 场不胜。' },
  { pick: '3', match: '切尔西 vs 利兹联', note: '主胜。主场 13 球联赛第二多 vs 利兹客场 8 战 1 胜; 反证=切尔西 5 人伤(含头号射手)已计入风险但仍取主。' },
  { pick: '3/1', match: '考文垂 vs 水晶宫', note: '主不败。水晶宫垫底 4 连败 1-12+新帅首秀, 考文垂主场近 3 场 7 球; 新帅效应留 1。' },
  { pick: '3', match: '热刺 vs 伊普斯维奇', note: '主胜。伊普斯客场场均失 2 球+5 客场 4 场丢 2+; 热刺 7 人伤疑是风险, 控注数取单 3。' },
  { pick: '1/0', match: '纽卡斯尔联 vs 阿森纳', note: '客不败。阿森纳领跑+4 连零封, 纽卡两个主场 0-1 连败零进球; 缺萨卡/苏比门迪留平。' },
  { pick: '0', match: '埃尔沃斯贝格 vs 弗赖堡', note: '客胜。弗赖堡 19 分第 3+各项 4 连胜, 埃沃斯堡后防 3 人伤+失 18 球上半区最差。' },
  { pick: '3', match: '法兰克福 vs 霍芬海姆', note: '主胜。霍芬海姆 7-8 伤丢整条左路+两中卫, 法兰克福主场两连胜 3 场不败。' },
  { pick: '3', match: '勒沃库森 vs 帕德博恩', note: '主胜。勒沃 16 分第 5 vs 帕德博恩 10 分第 13, 近 7 次交手 6 胜 1 平; 勒沃 6 人伤但厚度足够。' },
  { pick: '0', match: '门兴格拉德巴赫 vs 多特蒙德', note: '客胜。多特 21 分第 2+联赛不败失 7 球最佳防守 vs 门兴垫底失 25 球; 反证=多特近 6 次做客门兴仅 1 胜+吉拉西存疑, 控注数取单 0。' },
  { pick: '3/1', match: '柏林联合 vs RB莱比锡', note: '主不败。柏林联主场 3 场不败 2 零封+2025-12 主场 3-1 赢过莱比锡; 莱比锡全季 0 平但客场近 6 次对柏林联 4 次被零封。' },
  { pick: '0', match: '沙尔克04 vs 斯图加特', note: '客胜。斯图加特连胜勒沃库森/不来梅 vs 沙尔克 6 分倒数第二 7 场不胜; 斯图缺斯蒂勒+两停赛留风险。' },
  { pick: '1/0', match: '帕尔马 vs 罗马', note: '客不败。罗马 11 轮不败+31 球 vs 帕尔马 8 分保级; 竞彩 1.12 与欧美盘严重背离+罗马欧冠轮换, 故不敢取单 0。' },
  { pick: '1/0', match: '塞维利亚 vs 皇家贝蒂斯', note: '客不败(德比留平)。贝蒂斯 26 分第 4 两连胜 vs 塞维利亚近 5 轮 1 胜主场哑火; 贝蒂斯欧冠轮换+库乔缺, 三家媒体全不看好主胜。' }
];
const zuDbl = ZUCAI.filter(l => l.pick.includes('/')).length;
const zuStakes = Math.pow(2, zuDbl);
const zucai310 = {
  period: '26167',
  result: null,
  legs: ZUCAI.map(l => ({ pick: l.pick, match: l.match, note: l.note, result: null, finalScore: null })),
  rensuan9: {
    dan: [],
    tuo: ['维拉 3/1', '伯恩茅斯 3', '切尔西 3', '热刺 3/1', '埃尔沃斯贝格 0', '法兰克福 3', '勒沃库森 3', '门兴格拉德巴赫 0', '塞维利亚 1/0'],
    note: '任九 0胆 9 拖(3 双 6 单)=8 注 16 元; 全部取自主票腿, 与 14 场票同向。',
    result: null
  },
  note: '胜负彩 26167 期(500.com 官方页实证当前期, 停售 11-21 22:00; 14 场: 英超 6+德甲 6+意甲 1+西甲 1): 8 单 6 双=' + zuStakes + ' 注 ' + (zuStakes * 2) + ' 元 + 任九 8 注 16 元。与竞彩重叠 13 场, 全部同向; 第 9 场勒沃库森 vs 帕德博恩为竞彩未开售场(德甲 22:30)。'
};

const betPlan = {
  total: 228,
  note: '足彩按建票日挂账(26167 期 128 元); 亚盘为 13:54 即时盘口径, 实际下单以临场为准; 比分与梦想 3 关只展示不计投入。',
  rows: [
    { rank: 1, tier: '稳定', name: '混选 2 关', detail: '012 伯恩茅斯 主胜 1.61 / 019 阿森纳 客胜 1.33', stake: 20, odds: comboOdds.toFixed(1), payout: (20 * comboOdds).toFixed(1), result: null },
    { rank: 2, tier: '早场', name: '亚盘 1 腿', detail: '布里斯班狮吼-0 (1.84)', stake: 20, odds: earlyAsianOdds.toFixed(1), payout: (20 * earlyAsianOdds).toFixed(1), result: null },
    { rank: 3, tier: '夜场', name: '亚盘 1 腿', detail: '托特纳姆热刺-1 (1.88)', stake: 20, odds: nightAsianOdds.toFixed(1), payout: (20 * nightAsianOdds).toFixed(1), result: null },
    { rank: 4, tier: '北单', name: '北单 26117 期 3 关', detail: '116 法兰克福 让0 3/1 / 124 伯恩茅斯 让0 3/1 / 185 纽卡场 让+1 1/0', stake: 24, odds: '8注', payout: '以开奖 SP 为准', result: null },
    { rank: 5, tier: '足彩', name: '胜负彩 26167', detail: '14 场 8 单 6 双=' + zuStakes + ' 注(128 元) + 任九 8 注(16 元, 计入本行)', stake: 144, odds: '—', payout: '以开奖为准', result: null }
  ]
};

const plan = [
  { market: 'jc', name: '🎯 胜平负', pct: '0胆0单选 9主侧1客侧 10弃选', result: null,
    text: '**己亥日文曲化忌+坎为水九二「求小得」=计划外失误日, 出小不出大**: 0 胆 0 单选(竞彩单关全 0, V4.9)。有效 9 场=主不败 7(004/006/010/011/012/013/015)+主胜 2(007/022)+客不败 2(019/021); **弃选 10 场**: 005 曼城(conflict: 升盘+客低水)/008 门兴(资金 3/3 站门兴受让 vs 多特实力)/009 埃沃斯堡(资金站主 vs 弗赖堡 4 连胜)/014 维拉(conflict 级硬拦)/016 切尔西(资金 3/3 站利兹)/017 奈梅亨(conflict+欧冠轮换)/018 帕尔马(竞彩 1.12 vs 欧美 1.82 赔率异常)/020 沙尔克(三家盘口线不一致)/021 塞维利亚(门禁: 澳彩主低水 vs 基本面贝蒂斯)/022 摩纳哥(门禁: 澳彩客低水 vs 摩纳哥主场)。有效 9 场里主侧 8=89%, 触发 V4.4 复核=客观占优但集中度高, 小串分散不出重仓。' },
  { market: 'jc', name: '🔵 双选方向', pct: '有效 9 场全双选表达', result: null,
    text: '有效 9 场全部用双选表达(胜平负单腿只出现在混选/足彩): ★2=010 法兰克福(霍芬海姆 7-8 伤)/012 伯恩茅斯(4 连胜+主场 5 场零封)/019 阿森纳(4 连零封, 缺萨卡降 ★2); ★1=004 布里斯班(主场移师红崖+H2H 反证)/006 米尔沃尔(8 人伤停)/007 科莫(超深热 4 攻击手伤)/011 柏林联(受让保护)/013 热刺(7 人伤疑)/015 考文垂(新帅首秀不确定)。021/022 由门禁改弃选。' },
  { market: 'jc', name: '🌏 亚洲让球', pct: '腿池19腿 实下2腿', result: null,
    text: '亚盘腿池 19 腿全留档(V4.4 不留空): 实下只有 2 腿 20+20——**早场 004 布里斯班-0 1.84**(三公司 3/3 主低水+升盘)、**夜场 013 热刺-1 1.88**(3/3 站主+伊普斯客场场均失 2); 深夜**空票**(018/020 弃选、017 冲突级、019/021 无干净水位、022 一/球半超深, 不硬凑)。其余★2 腿(010 法兰克福 soft 禁主仓/007 科莫球半深盘/008-009-016 弃选场)全部只留档。' },
  { market: 'jc', name: '🟣 大小盘', pct: '弃', result: null,
    text: '大小弃: 012 伯恩茅斯场线 2.5 小水 1.94 虽达 1.95 门槛, 但森林客场 BTTS 80% vs 伯恩茅斯主场 BTTS 0% 的逻辑最脆; 016 切尔西场 2.5 大水 1.80 达线但 016 已弃选; 其余线位 2.75-3.75 偏高。**大小双证连黑四日(11-17/18/19/20), 今日不硬凑**。' },
  { market: 'jc', name: '🏅 比分', pct: '3场×3', result: null,
    text: '比分只展示: 010 法兰克福 2:0/2:1/3:1; 012 伯恩茅斯 1:0/2:0/2:1; 019 纽卡 0:1/1:2/0:2。' },
  { market: 'bd', name: '🀄 北单310', pct: '26117 期 3 关 8注24元', result: null,
    text: '北单 26117 期(500.com 当前在售): **3 关只收 ★2 腿**(11-19 教训: 3 关票断在最低信心腿)=116 法兰克福 让0 3/1 + 124 伯恩茅斯 让0 3/1 + 185 纽卡场 让+1 1/0(阿森纳不败含赢 1 球让平), 8 注×3 元=24 元。全部与方向层/亚盘同向, 无反向腿。' },
  { market: 'jc', name: '🌍 胜负彩', pct: '26167 期 64注128元', result: null,
    text: '足彩 26167 期(今晚 22:00 停售): 14 场 8 单 6 双=64 注 128 元 + 任九 8 注 16 元。与竞彩重叠 13 场全部同向; 第 9 场勒沃库森 vs 帕德博恩(竞彩未开售)按积分/往绩取单 3; 弃选场在足彩里的表达: 014 维拉→3/1、016 切尔西→单 3(主场 13 球)、018 帕尔马→1/0(赔率异常不敢单 0)、020 沙尔克→单 0、008 门兴→单 0。' },
  { market: 'jc', name: '💰 投注建议', pct: '方案228元', result: null,
    text: '💰228 元 = 混选 2 关 20(伯恩茅斯 1.61×阿森纳 1.33≈' + comboOdds.toFixed(1) + ')+早场亚盘 1 腿 20(布里斯班-0 1.84)+夜场亚盘 1 腿 20(热刺-1 1.88)+北单 26117 期 3 关 24+足彩 26167 期 128(64 注)+任九 16。0 胆 0 单关 8 弃选 大小弃; 比分/梦想只展示。★单队敞口: 伯恩茅斯 40/阿森纳 20/法兰克福 24/热刺 40/布里斯班 20(均 ≤44)。' }
];

const dayNote = '★11-21 周六池=**19 场**(竞彩周六004-022: 澳超 1 场 16:40+英冠 1+英超 5+德甲 4+荷甲 1+意甲 2+西甲 1+法甲 1, 20:30 起至明晨 03:45; **003 大阪钢巴 15:00 开球, 建池时不足 1 小时按「近开赛场次补建无操作价值」先例剔除**)。五式: **己亥日**(己土克亥水=干克支=主克客, 主队得利; 己干四化 武曲禄·贪狼权·天梁科·**文曲化忌**=计划外失误/文书差错日)+六爻(梅花未时: 年支午 7+十月 10+十三 13=30→坎, +未 8=38→坎, 38 mod 6=2 九二)**坎为水**九二「坎有险, 求小得」=险中求小、忌大仓位。**定案=有效 9 场(主不败 7+主胜 1+客不败 1)+弃选 10 场**(conflict 级 3: 曼城/维拉/奈梅亨, 资金与基本面对立 4: 门兴/埃沃斯堡/切尔西/沙尔克线不一致, 赔率异常 1: 帕尔马 1.12 vs 欧美 1.82, 门禁拦下逆资金 2: 塞维利亚/摩纳哥); **0 胆 0 单选**(文曲忌+多场伤停反证), 主侧 89% 按 V4.4 复核后仍不出重仓。**💰228 = 混选 2 关 20(伯恩茅斯×阿森纳)+早场亚盘 20(布里斯班-0)+夜场亚盘 20(热刺-1)+北单 26117 期 3 关 24+足彩 26167 期 128+任九 16**; 深夜亚盘空票不硬凑, 大小球连黑四日继续放弃。⚠️仅供娱乐参考, 不构成投注建议。';

const dailyPost = {
  title: '周六 19 场: 曼城三连败遇富勒姆, 阿森纳缺萨卡做客圣詹姆斯',
  content: '今天的池子厚但**弃选特别多(8 场)**, 原因很统一: 钱和基本面打架。\n\n**先看最大的两个矛盾**: 曼城主场打富勒姆, 竞彩 1.21 超深热, 可曼城联赛已经三连败、近 8 场各项失 17 球, 而三家公司盘口全是升盘+客队低水——按纪律直接弃选, 不因为「曼城对富勒姆 20 连胜」破例。维拉打桑德兰是反面教材: 桑德兰队长扎卡和 8 球射手布罗贝伊同时缺阵、两人停赛, 三家媒体全推维拉, 但盘口是升盘+客低水, 按 V4.12 硬拦弃选。这类场今天还有门兴(钱站门兴受让 vs 多特实力)、切尔西(钱站利兹)、埃沃斯堡(钱站主队 vs 弗赖堡 4 连胜)。\n\n**能做的**: 法兰克福主场对霍芬海姆是全场最硬的一条基本面——霍芬海姆 7-8 人伤停, 整条左路加两名中卫都没了, 法兰克福主场两连胜、许特执教对霍芬海姆 8 战 7 胜; 但盘口是降盘+主低水, 只能双选不进重仓。伯恩茅斯 4 连胜、主场连续 5 场零封场均失 0.17 球, 森林客场 3 场不胜——★2。阿森纳领跑、联赛 4 连零封, 纽卡两个主场 0-1 连败且零进球; 不过阿森纳同时缺萨卡和苏比门迪, 圣詹姆斯公园又是历史失分地, ★2 双选不做胆。\n\n**方案 228 元**: 混选 2 关 20(伯恩茅斯×阿森纳≈2.1)+早场亚盘 20(布里斯班平手)+夜场亚盘 20(热刺-1)+北单 26117 期 3 关 24(法兰克福/伯恩茅斯/阿森纳不败)+足彩 26167 期 128(14 场 64 注)+任九 16。**深夜 6 场一张亚盘都没出**——帕尔马 vs 罗马 1.12 与欧美盘 1.82 严重背离、奈梅亨遇欧冠轮换的 PSV、沙尔克场三家盘口线都不统一, 上周四深夜两腿全黑的教训还在, 今天不硬凑。\n\n仅供娱乐参考, 不构成投注建议。'
};

const day = {
  date: DATE,
  dayPillar: '丙午年·己亥月·己亥日',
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
  beidan310,
  zucai310,
  bank: { stake: 228, ret: null, net: null },
  review: '',
  updates: [
    {
      tag: '11-21 13:54 建池(出奇即时盘首版)',
      text: '出奇 13:54 快照 31522 行, 20 场全有盘(003-022)。三公司互证: strong 3/3=004 布里斯班(升盘)/005 曼城(客低+升=conflict)/008 门兴(受让主低)/009 埃沃斯堡(受让主低)/010 法兰克福(soft 降)/011 柏林联(soft 降)/013 热刺/014 维拉(客低+升=conflict)/016 利兹(客低+降)/017 PSV(客低+升=conflict)/018 罗马(客低+降); strong 2/3=007 科莫(主)/020 沙尔克(主, 线不一致); soft=015 考文垂/021 塞维利亚; none=003/006/012/019/022。★003 大阪钢巴 15:00 开球, 建池时不足 1 小时, 按先例剔除(北单 075 同步不出)。弃选 8 场依据=conflict 级 3+资金与实力对立 3+赔率异常 1+线不一致 1。💰228。'
    },
    {
      tag: '11-21 14:1x 门禁复核(逆资金两场改弃选)',
      text: 'check_daily 抓出 2 条方向与资金相反: 021 塞维利亚(澳彩受平/半主水 1.80 低=钱站主队, 原方向客胜)、022 摩纳哥(澳彩一/球半客水 1.88 低=钱站欧塞尔受让, 原方向主胜), 按 V4.8 一律改弃选(不改成逆基本面的跟资金)。弃选自 8 场增至 10 场, 有效 9 场(主不败 7+主胜 1+客不败 1), 主侧 89% 仍按 V4.4 出小串不出重仓; 💰228 与所有票面不变(两场均不在混选/亚盘/北单票内; 足彩 26167 第 14 腿仍留 1/0 客不败作德比风险表达)。'
    }
  ]
};

days.unshift(day);

const header = '/* data/predictions.js — 每日预测数据（唯一每日变更的文件）\n   规则：新一天的对象插到数组最前（倒序）；赛后只需回填每场 finalScore 与当日 review，命中判定与统计由页面自动完成。 */\n';
fs.writeFileSync(file, header + 'const PREDICTION_DAYS = ' + JSON.stringify(days, null, 1) + ';\n\nif (typeof module !== "undefined" && module.exports) { module.exports = PREDICTION_DAYS; }\n', 'utf8');
console.log('✓ 已写入 ' + DATE + ' 池, ' + matches.length + ' 场: ' + matches.map(m => m.id).join(','));
console.log('混选 2 关约 ' + comboOdds.toFixed(1) + ' 倍 / 早场亚盘 1 腿(' + earlyAsianOdds.toFixed(1) + ')/ 夜场亚盘 1 腿(' + nightAsianOdds.toFixed(1) + ')/ 北单 3 关 8 注 24 元 / 足彩 26167 ' + zuStakes + ' 注 128 元 / 💰228');
