/* 每日发布前自检(V3.2 ★4+ 硬门禁 + V3.3 胆/北单门禁 + V4.1 混选过关门禁):
   扫指定日(默认最新日)数据, 发现以下情形即报错(修正后再发):
     [★4+] ①反向/博冷标记: note/reason 含 诱|反向|魔咒|博冷|防冷|冲突|虚火 ②所选侧受让 ≥1.5 球
     [胆]  combo7(新)/max7(历史) key 腿: 主场胆 SP>1.5(V4.3 起, 原 1.35) / 客场胆 SP>1.5 / 放弃清单联赛胆(沙职等)
     [混选] combo7 腿型(play/pick 与盘口前缀) + 让球腿盘口 ≠ 官方让球线 + 一腿一场 + **上限 7 关(下限放开)**
            + 不让球腿不得落在让球-only 场(sp 缺失=官方没开这一盘, 投不了)
            + **每条腿赔率 ≥1.5 硬地板**(2026-09-21 用户拍板: 超深赔不再入串)
     [倍数] combo7/hc7/max7/asian7 的 totalOdds 必须恰好一段「N倍」(否则实时重算静默失效)
     [北单] beidan310 单选腿(非 a/b 双选)让球 ≠0(让球场一律双选: 让-1用3/1, 让+1用0/1)
     [场次] 0 场=违规; **<15 场只提醒不拦**(2026-09-21 起: 薄日按实际出)
   用法: node tools/check_daily.js [YYYY-MM-DD]   退出码 0=通过, 1=有违规 */
const path = require("path");
// PRED_FILE 可指向副本(与 _reviewMMDD.js 等同款约定), 便于在不碰正式数据的前提下试跑门禁
const days = require(process.env.PRED_FILE
  ? path.resolve(process.env.PRED_FILE)
  : path.join(__dirname, "..", "data", "predictions.js"));

const dateArg = process.argv[2];
const day = dateArg ? days.find(d => d.date === dateArg) : days[0];
if (!day) { console.error("找不到日期 " + dateArg); process.exit(1); }

const BAD = /诱|反向|魔咒|博冷|防冷|冲突|虚火/;
const COLD_LEAGUES = new Set("韩职,韩K联,葡超,瑞超,巴甲,解放者杯,阿甲,美职联,法乙,白俄超,MLS,南俱杯,巴西甲,德乙,沙职".split(","));
const violations = [];

function matchOf(idx3) {
  return (day.matches || []).find(m => String(m.id || "").slice(-3) === idx3) || null;
}
/* 腿 → 场次解析: 双前缀日(周四/周五同号)按队名消歧(2026-10-08 起) */
function matchOfLeg(l) {
  const id3 = String(l.match || "").slice(0, 3);
  const cands = (day.matches || []).filter(m => String(m.id || "").slice(-3) === id3);
  if (cands.length <= 1) return cands[0] || null;
  const names = String(l.match || "").slice(4).split(" vs ");
  return cands.find(m => m.home === names[0] && m.away === names[1]) || cands[0];
}

// ---- V3.2 ★4+ 门禁 ----
function checkAh(tag, pickText, conf, text) {
  if ((conf || 0) < 4) return;
  if (BAD.test(text || "")) {
    violations.push(`[★4+] ${tag} ${pickText} ★${conf}: 含反向/博冷标记(${(text || "").match(BAD)[0]})`);
  }
  const m = String(pickText || "").match(/\+\s*(\d+(?:\.\d+)?)\s*$/);
  if (m && parseFloat(m[1]) >= 1.5) {
    violations.push(`[★4+] ${tag} ${pickText} ★${conf}: 深盘受让 +${m[1]} ≥1.5 不给 ★4+`);
  }
}
(day.matches || []).forEach(m => {
  if (m.ahPick) checkAh(`${m.id} ${m.home}vs${m.away}`, m.ahPick, m.ahConf, m.note);
});
((day.asian7 && day.asian7.legs) || []).forEach(l => {
  const c = parseInt(((l.reason || "").match(/★(\d)/) || [0, 0])[1]);
  checkAh(`asian7 ${l.match}`, l.pick, c, l.reason);
});

// ---- V3.3 胆门禁 (2026-09-21 起同时扫 combo7 —— 竞彩混选过关, 胆腿字段与之同构) ----
//   ★让球腿的 pick 是「让-1 主胜」这种盘口前缀式, isHome/isAway 都按整词判, 不会串位;
//     让球腿当胆时用同门槛(其 odds 就是让球 SP —— 胆必须是短赔, 这一点与盘口无关)。
[].concat((day.combo7 && day.combo7.legs) || [], (day.max7 && day.max7.legs) || []).forEach(l => {
  if (!l.key) return;
  const odds = parseFloat(l.odds) || 0;
  const isHome = /主胜/.test(l.pick || "") || (/让/.test(l.pick || "") && /主/.test(l.pick || ""));
  const isAway = /客胜/.test(l.pick || "");
  const m = matchOfLeg(l);
  const lg = m ? m.league : null;
  if (lg && COLD_LEAGUES.has(lg)) {
    violations.push(`[胆] ${l.match} ${l.pick}@${l.odds}: 放弃清单联赛(${lg})不当胆`);
  }
  if (isAway && odds > 1.5) {
    violations.push(`[胆] ${l.match} 客场胆 SP ${odds} >1.5(客场胆须 ≤1.5 且双证)`);
  }
  if (isHome && odds > 1.5 && odds < 3) { // odds<3 排除解析异常; V4.3(2026-10-30 用户拍板)主场胆线 1.35→1.5
    violations.push(`[胆] ${l.match} 主场胆 SP ${odds} >1.5(主场胆须 ≤1.5, V4.3 起由 1.35 放宽)`);
  }
});

// ---- V4.1 (2026-09-21) 竞彩混选过关 combo7: 腿型 / 盘口自洽 / 一腿一场 / 关数 ----
//   合并前的 hc7(让球)与 max7(不让球)混在一个串里, 脚上不再有"整块一个盘"的隐式约束 ——
//   这些约束只能靠本门禁显式卡住。★让球腿的盘口**唯一来源 = pick 前缀**(match 里不再写 (-1)),
//   所以这里与官方让球线 spHandicap 比对, 把「读错让球盘」变成机器能拦的错(9-19 一天错 5 处)。
const PLAY_OK = new Set(["胜平负", "让球胜平负"]);
const PICK_HAD = new Set(["主胜", "平", "客胜"]);
const HC_PICK = /^让([+-]?\d+)\s+(主胜|平|客胜)$/;
const c7legs = (day.combo7 && day.combo7.legs) || [];
c7legs.forEach(l => {
  const play = String(l.play || "");
  const pick = String(l.pick || "");
  const m = matchOfLeg(l);
  // ★1.5 硬地板(2026-09-21 用户拍板): 超深赔(1.14/1.19 这类)不再当"低赔底盘"入串 ——
  //   它们把整串压到 7.83 倍却没有赔率价值。命中率最高的那盘若 <1.5, 须改用该场另一盘(≥1.5), 两盘都 <1.5 则换场。
  //   放在最前面: 下面两条分支各有 return, 地板必须对所有腿生效。
  const odds = parseFloat(l.odds);
  if (!isFinite(odds) || odds < 1.5) {
    violations.push(`[混选] ${l.match} 赔率 "${l.odds}" 低于 1.5 硬地板(改取该场另一盘, 或换场)`);
  }
  if (!PLAY_OK.has(play)) {
    violations.push(`[混选] ${l.match} 玩法 "${l.play}" 不在 {胜平负, 让球胜平负}(play 决定这腿取哪个彩池)`);
    return;
  }
  if (play === "胜平负") {
    if (!PICK_HAD.has(pick)) violations.push(`[混选] ${l.match} 不让球腿选项 "${pick}" 须为 主胜/平/客胜`);
    // 让球-only 场(官方只开让球、未开胜平负; 静态数据里就是 sp: null, 见 live-odds noHadOf):
    // 写不让球腿 = 投不了的市场 —— 面板只能拿构建赔率充数(实时池里根本没有这一盘), 用户照着买是买不到的。
    // 该类场要么改写成让球腿(盘口前缀式), 要么换场。
    if (m && !Array.isArray(m.sp)) {
      violations.push(`[混选] ${l.match} 不让球腿落在让球-only 场(官方未开胜平负, sp 缺失): 请改让球腿或换场`);
    }
    return;
  }
  const g = pick.match(HC_PICK);
  if (!g) { violations.push(`[混选] ${l.match} 让球腿选项 "${pick}" 须写成盘口前缀式(如 "让-1 主胜")`); return; }
  // spHandicap 缺字段时不能比(parseInt(undefined) = NaN, NaN !== NaN 会让整条腿无差别报红)
  if (m && m.spHandicap != null && parseInt(g[1], 10) !== parseInt(m.spHandicap, 10)) {
    violations.push(`[混选] ${l.match} 让球腿盘口 ${g[1]} ≠ 官方让球线 ${m.spHandicap}`);
  }
});
if (day.combo7) {
  // ★关数(2026-09-21 修订): 上限 7 关不变; **下限放开** —— 合格腿不够就按实际数量出
  //   ("如果场次不够不一定要 7 场, 有多少就推荐多少")。只拦"超 7"与"空串"。
  //   ★这两条必须在 `if (c7legs.length)` 之外 —— 空串时 length=0, 放里面永远走不到。
  if (!c7legs.length) violations.push(`[混选] combo7 有块无腿: 合格腿为 0 时不应写 combo7 这一块`);
  else if (c7legs.length > 7) violations.push(`[混选] ${c7legs.length} 关: 竞彩过关上限 7 关(docs/推荐逻辑.md)`);
}
if (c7legs.length) {
  const seen = {};
  c7legs.forEach(l => {
    const m = matchOfLeg(l);
    const t = m ? String(m.id) : String(l.match || "").slice(0, 3); // 双前缀日按消歧后的整场 id 判重
    if (seen[t]) violations.push(`[混选] 场次 ${t} 在同一条串里出现两次(整串相关性过强, 一腿一场)`);
    seen[t] = 1;
  });
}

// ---- 实时可替换性门禁(2026-09-20 踩过): totalOdds 必须写成「…约N倍」且**恰好一段** ----
//   substTotal 用 /[\d.]+(?=倍)/ 匹配并要求全串只有一段: 写成 "7.83"(无「倍」字)或两段
//   都会**静默不替换** → 页面上"一列新赔率配一个旧倍数", 用户拿计算器一乘就说不对。
//   ★dream7/score3 故意不含可替换段(百倍级/万倍级, 见其构建注释), 是设计, 不在这条门禁内。
[["combo7", day.combo7], ["hc7", day.hc7], ["max7", day.max7], ["asian7", day.asian7]].forEach(([k, b]) => {
  if (!b || b.totalOdds === undefined) return;
  const n = (String(b.totalOdds).match(/\d+(?:\.\d+)?\s*倍/g) || []).length;
  if (n !== 1) {
    violations.push(`[倍数] ${k}.totalOdds "${b.totalOdds}" 含 ${n} 段「N倍」: 必须恰好一段, 否则实时重算静默失效`);
  }
});

// ---- V3.3 北单门禁 ----
((day.beidan310 && day.beidan310.legs) || []).forEach(l => {
  const single = !String(l.pick).includes("/");
  const hcp = String(l.handicap == null ? "0" : l.handicap);
  if (single && hcp !== "0") {
    violations.push(`[北单] ${l.match} 单选 ${l.pick} 但让球 ${hcp}≠0(让球场一律双选: 让-1用3/1, 让+1用0/1)`);
  }
});

// ---- V4.7 胆专项纪律(2026-11-11, 用户「以后重点保证胆的命中率」) ----
//   回测(tools/_research_banker1111.js, 95 天): 胆 23/26=88.5%, 单选 14/36=38.9%;
//   3 个黑胆全部落在区间外: 主 1.12(超深赔)、客 1.26(客场超深)、客 1.56(客场浅赔)。
//   区间内 20/20 全红 ⇒ 机器可校验的三条: ①每日 ≤2 胆 ②胆不做平 ③主场胆 SP 1.20-1.50 / 客场胆 1.30-1.50
//   ④盘路 verdict 出现「诱上盘/资金反向下盘/真冷」的场不作胆(人工可覆盖: ALLOW_BANKER_CONTRA=1)
if (day.date >= "2026-11-12") {
  const bankers = (day.matches || []).filter(m => /胆/.test(String(m.dirTag || "")));
  if (bankers.length > 2) violations.push(`[胆] 当日 ${bankers.length} 个胆场: V4.7 上限 2`);
  bankers.forEach(m => {
    const isHome = m.direction === "主胜";
    if (m.direction === "平") violations.push(`[胆] ${m.id} 胆不得做平局`);
    const sp = Array.isArray(m.sp) ? Number(m.sp[m.direction === "主胜" ? 0 : m.direction === "客胜" ? 2 : 1]) : null;
    if (sp != null) {
      const lo = isHome ? 1.2 : 1.3, hi = 1.5;
      if (sp < lo || sp > hi) violations.push(`[胆] ${m.id} ${m.direction} SP ${sp} 不在${isHome ? "主场 1.20-1.50" : "客场 1.30-1.50"} 胆区间`);
    }
    if (process.env.ALLOW_BANKER_CONTRA !== "1" && m.ahMoves && /诱上盘|资金反向下盘|真冷/.test(String(m.ahMoves.verdict || ""))) {
      violations.push(`[胆] ${m.id} 胆场盘路与方向相反(${m.ahMoves.verdict})`);
    }
  });
}

// ---- V4.10 主仓 SP 下限(2026-11-13, 用户拍板「只卡主仓≥1.5, 胆留小仓」) ----
//   动因=11-12 黑山: 1.20 单选投 100 元(赢也只 +20)且胜平负实际未开售, 双输。
//   ① 单选(dirTag 或 betPlan 单选行)所选 SP 必须 ≥1.5 —— 低于 1.5 的场只能做胆(1.20-1.50 区间, 仓位≤10 元)或方向层展示;
//   ② betPlan 胆行仓位 ≤10 元; ③ 北单让 0 腿所选 SP(sp3)≥1.5(让球腿实际 SP 在 spv 未存腿面, 由建池纪律把关)。
if (day.date >= "2026-11-13") {
  (day.matches || []).forEach(m => {
    if (!/单选/.test(String(m.dirTag || ""))) return;
    if (!Array.isArray(m.sp)) return; // 让球-only 场(sp:null)由混选门禁管
    const sp = Number(m.sp[m.direction === "主胜" ? 0 : m.direction === "客胜" ? 2 : 1]);
    if (isFinite(sp) && sp < 1.5) violations.push(`[SP下限] ${m.id} 单选 ${m.direction} SP ${sp} <1.5(主仓下限; 该档只能做胆[≤10元]或方向展示)`);
  });
  ((day.betPlan && day.betPlan.rows) || []).forEach(r => {
    if (/单选/.test(String(r.name || ""))) {
      const o = Number(r.odds);
      if (isFinite(o) && o < 1.5) violations.push(`[SP下限] betPlan 单选行赔率 ${r.odds} <1.5(主仓下限)`);
    }
    if (/胆/.test(String(r.name || ""))) {
      const s = Number(r.stake);
      if (isFinite(s) && s > 10) violations.push(`[SP下限] betPlan 胆行仓位 ${r.stake} 元 >10(胆档小仓上限)`);
    }
  });
  const bdLegs = [
    ...(((day.beidan310 || {}).legs) || []),
    ...Object.values(day.slot8 || {}).flatMap(s => (((s || {}).beidan || {}).legs) || []),
  ];
  bdLegs.forEach(l => {
    const hcp = String(l.handicap == null ? "0" : l.handicap);
    if (hcp !== "0" || !Array.isArray(l.sp3)) return;
    String(l.pick).split("/").forEach(x => {
      const i = { "3": 0, "1": 1, "0": 2 }[x];
      if (i == null) return;
      const v = Number(l.sp3[i]);
      if (isFinite(v) && v < 1.5) violations.push(`[SP下限] 北单腿 ${l.match} ${l.pick} 所选 SP ${v} <1.5`);
    });
  });
}

// ---- V4.8 方向层不得逆资金(2026-11-12, 用户拍板「按新规则重新输出」) ----
//   动因=11-11 北单017 阿蒂斯: note 写「资金站受让方主队」, 方向仍推客胜 1/0, 结果 2-1 主胜 ——
//   同一场两套口径同时出票, 方向与北单双黑、只有亚盘红。
//   资金侧 = 澳彩让球盘(ah)水位低的一侧; 水位差 <0.05 视为平水不判(噪声)。
//   规则: 方向与资金侧相反 ⇒ 必须改跟资金, 或 dirTag='弃选' 且 direction='放弃';
//         弃选场不得进 beidan310 / dream7 / slot8 北单。
// ---- V4.12 三公司互证(2026-11-16, 用户拍板「资金面不应该开出与盘口完全相反的方向」) ----
//   动因=11-15 跟资金 1红2黑: 单公司(澳彩)单时点水位当资金, 004(365平水/伟德反向)/008(盘口连升与
//   受让低水矛盾)/010(降盘+主低水)三黑均可被多维口径拦下。
//   match.ahFund(_ah_multi.fundMapper 产出)存在时优先于单公司口径:
//     signal=strong   → 方向不得与 ahFund.side 相反(否则改跟资金或弃选)
//     signal=conflict → 升盘矛盾, 弃选级: 必须 dirTag=弃选 且 direction=放弃
//     signal=soft     → 降盘矛盾, 降权级: 不得作胆/单选(dirTag 不得为 胆/单选)
//     signal=none     → 无互证信号, 方向自由但不得声称「跟资金」
if (day.date >= "2026-11-12") {
  const moneySideOf = (m) => {
    if (m.ahFund) return m.ahFund.side ? (m.ahFund.side === "主" ? "主胜" : "客胜") : null; // none=无多数互证, 不回退单公司低水
    const h = Number(m.ah && m.ah.home), a = Number(m.ah && m.ah.away);
    if (!isFinite(h) || !isFinite(a) || Math.abs(h - a) < 0.05) return null;
    return h < a ? "主胜" : "客胜";
  };
  (day.matches || []).forEach(m => {
    if (m.finalScore) return;   /* 已完赛场次票面锁定, 资金校验只对未开赛场次生效(2026-11-22 加) */
    const pick = String(m.direction || "");
    const f = m.ahFund;
    if (f && f.signal === "conflict") {
      if (m.dirTag !== "弃选" || pick !== "放弃")
        violations.push(`[资金] ${m.id} ${m.home}vs${m.away} 升盘矛盾(三公司低水站${f.side}但盘口连升)=诱下预警, 必须弃选`);
      return;
    }
    if (f && f.signal === "soft") {
      if (m.dirTag === "胆" || m.dirTag === "单选")
        violations.push(`[资金] ${m.id} ${m.home}vs${m.away} 降盘矛盾=降权级, 不得作胆/单选(仅可双选 conf≤1)`);
    }
    const side = moneySideOf(m);
    if (!side) return;
    if (pick !== "主胜" && pick !== "客胜") return;
    if (pick === side) return;
    if (m.dirTag === "弃选" || pick === "放弃") return;
    violations.push(`[资金] ${m.id} ${m.home}vs${m.away} 方向 ${pick} 与${f && f.side ? "三公司互证" : "澳彩"}资金侧(${side})相反: 改跟资金或 dirTag=弃选/direction=放弃`);
  });
  const ditched = (day.matches || []).filter(m => m.dirTag === "弃选");
  if (ditched.length) {
    const hitDitch = (l) => {
      const t = String(l.match || "");
      return ditched.some(m => t.indexOf(m.home) !== -1 && t.indexOf(m.away) !== -1);
    };
    // 弃选场可以进北单/时段北单, 但腿必须站资金侧(让 0 场: 资金主→含3, 资金客→含0; 让球场本身是不输盘表达, 放行)
    // locked=true=前腿已开赛导致整票锁定, 后腿只能登记风险不能拆票, 不再按自由改票口径拦截
    const ditchLegOk = (l, tag) => {
      if (l.locked) return;
      const m = ditched.find(x => String(l.match || "").indexOf(x.home) !== -1 && String(l.match || "").indexOf(x.away) !== -1);
      if (!m) return;
      if (String(l.handicap == null ? "0" : l.handicap) !== "0") return;
      const side = moneySideOf(m);
      if (!side) return;
      const need = side === "主胜" ? "3" : "0";
      if (String(l.pick || "").indexOf(need) === -1) {
        violations.push(`[资金] 弃选场 ${l.match} ${tag}腿 ${l.pick} 未站资金侧(${side})`);
      }
    };
    ((day.beidan310 && day.beidan310.legs) || []).forEach(l => ditchLegOk(l, "北单310"));
    ["early", "night", "late"].forEach(s => {
      const b = day.slot8 && day.slot8[s];
      ((b && b.beidan && b.beidan.legs) || []).forEach(l => ditchLegOk(l, s + "北单"));
    });
    ((day.dream7 && day.dream7.legs) || []).filter(hitDitch)
      .forEach(l => violations.push(`[资金] 弃选场 ${l.match} 不得进梦想7关`));
    if (ditched.some(m => String(m.direction || "") !== "放弃")) {
      violations.push(`[资金] 弃选场 direction 必须写「放弃」(否则仍计入方向层统计)`);
    }
  }
}

// ---- 场次下限(2026-09-18 立, **2026-09-21 修订: 薄日按实际出**) ----
//   原规则「每日 ≥15 场」= 竞彩全盘 + 北单补足。9-21 是它第一次真的卡住: 全球赛程就那么多
//   (竞彩在售仅 1 场 + 北单窗口 11 场, 去重后 11 场, 一支五大联赛球队都没有), 硬卡会把整天挡死。
//   用户拍板「薄日按实际出」→ 下限不再是硬门禁, 只保留两条:
//     ① 0 场 = 违规(取数根本没跑通); ② <15 场 = 打提醒(仍要跑 _bd_gap 确认北单没漏, 但不拦发布)。
const FLOOR = 15;
const nMatch = (day.matches || []).length;
if (day.date >= "2026-09-18" && nMatch === 0) {
  violations.push(`[场次] 当日 0 场: 取数未跑通(见文件头 _fetch_jc.js / _bd_fetch.js)`);
} else if (day.date >= "2026-09-18" && nMatch < FLOOR) {
  console.warn(`⚠ ${day.date} 薄日: ${nMatch} 场 < ${FLOOR} 场(下限已放开, 不拦发布)` +
    ` —— 请确认已跑 node tools/_bd_fetch.js → node tools/_bd_gap.js ${day.date} 把北单未覆盖场补完`);
}

// ---- V4.0 (2026-09-18 起) 北单让球深度门禁: 放开让-2(只可做双选腿), 让-3 及以上仍剔除 ----
if (day.date >= "2026-09-18") {
  ((day.beidan310 && day.beidan310.legs) || []).forEach(l => {
    const n = parseFloat(String(l.handicap == null ? "0" : l.handicap)) || 0;
    if (n <= -3) {
      violations.push(`[北单] ${l.match} 让球 ${l.handicap} ≤ -3(深度超两球剔除, 深盘下限=让-2)`);
    }
  });
}

// ---- 2026-11-08 页面重整: 新日取消综合过关; 比分3场×3项; 三时段8拖结构门禁 ----
if (day.date >= "2026-11-08") {
  if (day.combo7 || (day.plan || []).some(p => String(p.name || "").includes("综合过关"))) {
    violations.push("[页面重整] 新日不得再出综合过关卡/ combo7 块");
  }
  if (day.score3) {
    const legs = day.score3.legs || [];
    if (legs.length !== 3 || legs.some(l => !Array.isArray(l.pick) || l.pick.length !== 3 || !Array.isArray(l.odds) || l.odds.length !== 3)) {
      violations.push("[比分] 幸福比分必须恰好3场, 每场pick/odds各3项");
    }
  }
  const slotErrors = require("./_slot8.js").validateSlot8(day);
  slotErrors.forEach(e => violations.push("[三时段8拖] " + e));
}

if (violations.length === 0) {
  console.log(`✓ ${day.date} 发布前门禁全部通过`);
  process.exit(0);
}
console.error(`✗ ${day.date} 发现 ${violations.length} 条违规:`);
violations.forEach(v => console.error("  - " + v));
console.error("处理: ★4+ 压 ★2 / 胆换场或降双选 / 北单单选改双选后重跑本脚本");
process.exit(1);
