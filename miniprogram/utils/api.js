/* api.js — 小程序 Supabase REST 封装(手写)。
   URL/密钥从同目录 config.js 读(由 config.example.js 复制填入, 已 gitignore 不入库)。
   请求通道优先级(2026-09-14 起):
     ① 注入 fetcher(node 冒烟 setFetcher / opts.fetcher) → 直连 HTTP, 行为与改造前一致;
     ② 小程序内且 config.USE_CLOUD !== false → 云函数 bear_api(腾讯云内直连 Supabase);
     ③ 其余 → wx.request 直连(仅开发者工具内可用)。
   为什么要走云函数: 真机会校验 request 合法域名, 而 supabase.co 属境外域名、无法 ICP 备案,
   配不进白名单 → 真机必然 request:fail url not in domain list。云函数出网不受该限制。 */
let _config = null;
function loadConfig() {
  if (_config) return _config;
  try {
    _config = require("./config.js");
  } catch (e) {
    throw new Error("缺少 miniprogram/utils/config.js: 请复制 config.example.js 为 config.js 并填入 Supabase 配置");
  }
  if (!_config.SUPABASE_URL) throw new Error("config.js 缺少 SUPABASE_URL");
  return _config;
}

let _fetcher = null;
function setFetcher(f) { _fetcher = f; }

function httpRequest(url, { method, headers, body, fetcher }) {
  const data = body === undefined ? undefined : JSON.stringify(body);
  const f = fetcher || _fetcher;
  if (f) return f(url, { method, headers, body: data });
  if (typeof wx !== "undefined" && wx.request) {
    return new Promise((resolve, reject) => {
      wx.request({
        url, method, header: headers, data: body,
        success: (res) => resolve({
          ok: res.statusCode >= 200 && res.statusCode < 300,
          status: res.statusCode,
          json: async () => res.data,
          text: async () => (typeof res.data === "string" ? res.data : JSON.stringify(res.data)),
        }),
        fail: (err) => reject(new Error((err && err.errMsg) || "wx.request 失败")),
      });
    });
  }
  if (typeof fetch !== "undefined") return fetch(url, { method, headers, body: data });
  return Promise.reject(new Error("无可用请求通道(小程序需 wx.request, node 需注入 fetcher)"));
}

/* 统一请求: header 固定 apikey + Authorization: Bearer + Content-Type: application/json */
async function request(path, { method = "GET", body, key, fetcher, extraHeaders } = {}) {
  const cfg = loadConfig();
  const headers = {
    apikey: key,
    Authorization: "Bearer " + key,
    "Content-Type": "application/json",
  };
  if (extraHeaders) Object.assign(headers, extraHeaders);
  const res = await httpRequest(cfg.SUPABASE_URL + path, { method, headers, body, fetcher });
  const text = await res.text();
  if (!res.ok) {
    throw new Error("Supabase " + method + " " + path + " HTTP " + res.status + ": " + (text || "").slice(0, 200));
  }
  return text ? JSON.parse(text) : null;
}

/* RPC 通道(2026-09-13 起): publishable key + 私有令牌调 security-definer 函数(supabase/mini_rpc.sql)。
   弃用 SERVICE_KEY 直连的原因: 新版 sb_secret_ key 被 Supabase 按浏览器 UA 拦截
   (模拟器/真机微信 UA 均以 Mozilla 开头, 必然 401), 小程序端任何 secret key 都不可用。 */
/* 云函数通道(2026-09-14): 小程序 → wx.cloud.callFunction → 云函数内直连 Supabase。
   云函数返回 { ok, data } / { ok, error }, 这里解包成与直连一致的返回值。 */
function cloudReady() {
  return typeof wx !== "undefined" && wx.cloud && typeof wx.cloud.callFunction === "function";
}

async function callCloud(fn, args, cfg) {
  const res = await wx.cloud.callFunction({
    name: cfg.CLOUD_FN || "bear_api",
    data: { fn: fn, args: args || {} },
  });
  const r = res && res.result;
  if (!r || r.ok !== true) {
    throw new Error("云函数 " + fn + " 失败: " + ((r && r.error) || "无返回(检查云函数 bear_api 是否已部署)"));
  }
  return r.data;
}

async function rpc(fn, args, opts) {
  const cfg = loadConfig();
  if (!cfg.MINI_TOKEN) throw new Error("config.js 缺少 MINI_TOKEN(见 config.example.js)");
  const injected = (opts && opts.fetcher) || _fetcher;
  if (!injected && cfg.USE_CLOUD !== false && cloudReady()) {
    return await callCloud(fn, args, cfg);
  }
  return request("/rest/v1/rpc/" + fn, {
    method: "POST",
    body: Object.assign({ p_token: cfg.MINI_TOKEN }, args || {}),
    key: cfg.SUPABASE_ANON_KEY,
    fetcher: opts && opts.fetcher,
  });
}

/* 最新一天推荐 payload(RLS 会员门控, 经 RPC security definer 读取)。
   2026-12-05 用户拍板: 凌晨场按自然日归属存储, 但"今日"视图按销售日展示——
   当前销售日(北京12点前算前一天)的场次全列, 次日凌晨场排在后面。
   仅展示层合并, 不改 Supabase 存储; 日历/历史仍可按自然日单独查看。 */
async function fetchTodayPayload(opts) {
  const latest = await rpc("mini_get_today_payload", null, opts);
  if (!latest || !latest.date) return latest;
  const bj = new Date(Date.now() + 8 * 3600000);
  let sale = bj.toISOString().slice(0, 10);
  if (bj.getUTCHours() < 12) {
    sale = new Date(Date.parse(sale + "T00:00:00Z") - 86400000).toISOString().slice(0, 10);
  }
  const next = new Date(Date.parse(sale + "T00:00:00Z") + 86400000).toISOString().slice(0, 10);
  if (latest.date !== next) return latest;
  const today = await fetchPayloadByDate(sale, opts);
  if (!today || !Array.isArray(today.matches)) return latest;
  const merged = Object.assign({}, today);
  const byTime = (a, b) => String(a.time || "99:99").localeCompare(String(b.time || "99:99"));
  merged.matches = (today.matches || []).slice().sort(byTime)
    .concat((latest.matches || []).slice().sort(byTime));
  merged.plan = (today.plan || []).concat(latest.plan || []);
  if (today.betPlan || latest.betPlan) {
    merged.betPlan = Object.assign({}, today.betPlan || {}, {
      rows: ((today.betPlan && today.betPlan.rows) || []).concat((latest.betPlan && latest.betPlan.rows) || []),
      note: [today.betPlan && today.betPlan.note, latest.betPlan && latest.betPlan.note].filter(Boolean).join(" / "),
    });
  }
  if (today.bank || latest.bank) {
    merged.bank = Object.assign({}, today.bank || {}, {
      stake: ((today.bank && today.bank.stake) || 0) + ((latest.bank && latest.bank.stake) || 0),
    });
  }
  // 时段8拖逐档合并: 销售日的深夜档=次日00-06点, 落在次日凌晨池的 late 档;
  // 每档优先取有真实腿的版本, 空票档用另一日同档补。
  if (today.slot8 || latest.slot8) {
    merged.slot8 = {};
    for (const k of ["early", "night", "late"]) {
      const a = today.slot8 && today.slot8[k];
      const b = latest.slot8 && latest.slot8[k];
      const hasLegs = (x) => x && ((x.asian && x.asian.legs.length) || (x.beidan && x.beidan.legs.length));
      merged.slot8[k] = hasLegs(a) ? a : (hasLegs(b) ? b : (a || b));
    }
  }
  merged.dayNote = (today.dayNote || "") + " 【展示合并】次日凌晨场(" + next + ")排在后面。";
  return merged;
}

/* 指定日期(YYYY-MM-DD)推荐 payload */
async function fetchPayloadByDate(date, opts) {
  return await rpc("mini_get_payload_by_date", { p_date: date }, opts);
}

/* 投注登记插入 → 插入行 */
async function saveBet(bet, opts) {
  return await rpc("mini_save_bet", { p_bet: bet }, opts);
}

/* 投注登记列表 → 数组 */
async function fetchBets(opts) {
  const rows = await rpc("mini_list_bets", null, opts);
  return rows || [];
}

/* 投注登记更新(结算回写, 列白名单: status/actual_payout/profit/settled_at/legs) → 更新行 */
async function updateBet(id, patch, opts) {
  const p = patch || {};
  return await rpc("mini_update_bet", {
    p_id: id,
    p_status: p.status,
    p_actual_payout: p.actual_payout,
    p_profit: p.profit,
    p_settled_at: p.settled_at,
    p_legs: p.legs === undefined ? null : p.legs,
  }, opts);
}

/* 腿级回写专用(结算逐腿更新时用): mini_update_bet 是**无条件赋值**(仅 legs 有 coalesce),
   只传 legs 会把 status/actual_payout/profit/settled_at 一起写成 NULL → 撞 not null 约束。
   这里把 snapshot 里的 4 个原值一并传回, 收口这个高危动作。
   ★刻意不给 status 兜默认值: 宁可报错(缺参 → PostgREST 找不到函数), 也不能把"已结算票"静默重置成 pending。 */
async function updateBetLegs(id, legs, snapshot, opts) {
  const s = snapshot || {};
  return await rpc("mini_update_bet", {
    p_id: id,
    p_status: s.status,
    p_actual_payout: s.actual_payout === undefined ? 0 : s.actual_payout,
    p_profit: s.profit === undefined ? 0 : s.profit,
    p_settled_at: s.settled_at === undefined ? null : s.settled_at,
    p_legs: legs === undefined ? null : legs,
  }, opts);
}

/* 注单编辑(改腿的 310 选项 / 整单修改模式的删腿+倍数): 改选项必然改注数与投入('3'→'3/1' 注数 1→2),
   而 7 参的 mini_update_bet 只覆盖 status/actual_payout/profit/settled_at/legs、
   改不了 stakes/amount/expect_payout → 走独立的 mini_edit_bet。
   SQL 侧会把整票重置为待结算并清空结算四列, 故这里不传 status 系列参数。
   ★p_unit 只在调用方给了才送: 该参数是 2026-09-16 新加的尾参(带默认值),
     不送 → 库里 unit 原样保留, 与改造前的 6 参行为逐字节一致; 送 → 折叠倍数后的单注金额。 */
async function editBet(id, patch, opts) {
  const p = patch || {};
  const args = {
    p_id: id,
    p_legs: p.legs,
    p_stakes: p.stakes,
    p_amount: p.amount,
    p_expect_payout: p.expect_payout,
  };
  if (p.unit !== undefined && p.unit !== null) args.p_unit = p.unit;
  return await rpc("mini_edit_bet", args, opts);
}

/* 注单删除 → 被删的行(不存在则 null, 不报错) */
async function deleteBet(id, opts) {
  return await rpc("mini_delete_bet", { p_id: id }, opts);
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { request, fetchTodayPayload, fetchPayloadByDate, saveBet, fetchBets, updateBet, updateBetLegs, editBet, deleteBet, setFetcher, cloudReady, callCloud };
}
