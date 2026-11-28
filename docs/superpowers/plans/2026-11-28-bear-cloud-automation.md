# 小熊云端自动运行 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 在上海腾讯云运行小熊每日 12:00、18:00、24:00 预测批次和 06:00 终审，预测草稿经人工审核后发布，电脑关机不影响采集、复盘和恢复。

**Architecture:** 新增独立 `automation/` Node 22 服务，以“业务日期 + 批次”持久化状态机驱动采集、AI 草稿、门禁、审核和发布。Supabase `prediction_days` 是唯一正式数据源；上海是唯一正式写入方，东京仅保留备用通道。公开网站、小程序和 MT5 不需要改展示或交易配置。

**Tech Stack:** Node.js 22、CommonJS、Node test runner、Ajv、Supabase JS、systemd service/timer、HTTPS。

**设计依据:** `docs/superpowers/specs/2026-11-28-bear-cloud-automation-design.md`。

---

## 文件结构

```text
automation/
  package.json                 # 独立依赖和测试命令
  src/
    batches.js                 # 北京时间四批次及比赛窗口
    store.js                   # 原子 JSON 读写与批次持久化
    pipeline.js                # 状态机与批次编排
    snapshots.js               # 原始快照、校验和、原子落盘
    collectors.js              # 国内源 HTTP 采集
    external.js                # Exa/Forebet 外部预测采集
    input.js                   # 旧解析器适配和真实批次输入
    schema.js                  # AI 输出 JSON Schema
    ai.js                      # OpenAI 兼容大模型客户端
    draft.js                   # 草稿版本与送审
    gates.js                   # 现有业务门禁和离线冒烟
    review-server.js           # 独立 HTTPS 审核页服务
    publish.js                 # 审核版本复核、备份、发布、回读
    results.js                 # ESPN/出奇赛果回填
    review.js                  # 通用结算与终审数据生成
    notify.js                  # 草稿就绪和异常通知
    cli.js                     # collect/review/publish/tick
  public/review.html           # 独立审核页
  prompts/predict.md           # 版本化预测提示词
  test/                        # 新模块离线测试
deploy/bear/                   # systemd 单元与部署说明
.gitignore                     # 忽略环境、运行状态、日志和快照
```

现有 `tools/check_daily.js` 通过 `PRED_FILE` 复用；`tools/sync-data.js` 只保留旧链回退，不作为新发布器。`index.html`、小程序页面和现有 mini RPC 不改。

## 全程约束

- 每个任务先跑测试再提交；工作区已有大量未跟踪历史文件，只 `git add` 本任务明确列出的文件。
- 不在测试中使用真实 `SUPABASE_SERVICE_KEY`、AI key 或审核令牌；外部服务全部注入 mock。
- 不在影子阶段写正式 `prediction_days`；正式切换前必须获得用户明确批准。
- 上海服务运行目录为 `/var/lib/bear-automation`，代码目录为 `/opt/bear-automation`；快照和状态不写 git 工作区。
- 所有时间窗口显式使用 `+08:00`，禁止依赖服务器本地时区。

### Task 1: 建立独立 automation 包和离线测试入口

**Files:**
- Create: `automation/package.json`
- Create: `automation/test/smoke.test.js`
- Modify: `.gitignore`

- [ ] **Step 1: 固定基线并确认现有测试**

Run:

```bash
node --version
node --test test/*.test.js
git status --short
```

Expected: Node 为 22.x；现有测试全部 PASS。若已有失败，记录失败文件并先修复基线，不把失败带入新服务。

- [ ] **Step 2: 新建独立包**

Write `automation/package.json`:

```json
{
  "name": "bear-automation",
  "private": true,
  "version": "0.1.0",
  "type": "commonjs",
  "engines": { "node": ">=22" },
  "scripts": {
    "test": "node --test test/*.test.js"
  },
  "dependencies": {
    "@supabase/supabase-js": "^2.110.9",
    "ajv": "^8.17.1"
  }
}
```

Write `automation/test/smoke.test.js`:

```javascript
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
test('automation runs on Node 22+', () => {
  assert.ok(Number(process.versions.node.split('.')[0]) >= 22);
});
```

Append to `.gitignore`:

```gitignore
automation/node_modules/
automation/.env
automation/state/
automation/logs/
automation/snapshots/
```

- [ ] **Step 3: 安装依赖并验证**

Run:

```bash
cd automation
npm install
npm test
```

Expected: 生成 `automation/package-lock.json`，1 个测试 PASS。

- [ ] **Step 4: 提交本任务**

```bash
git add automation/package.json automation/package-lock.json automation/test/smoke.test.js .gitignore
git commit -m "feat: scaffold bear cloud automation"
```

### Task 2: 用测试固定四批次和跨日比赛窗口

**Files:**
- Create: `automation/src/batches.js`
- Create: `automation/test/batches.test.js`

- [ ] **Step 1: 写失败的批次测试**

Write `automation/test/batches.test.js`:

```javascript
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { scheduleFor, windowFor } = require('../src/batches');

test('four batches use Beijing schedule', () => {
  assert.equal(scheduleFor('noon').collectAt, '11:20');
  assert.equal(scheduleFor('evening').publishAt, '18:00');
  assert.equal(scheduleFor('late').reviewAt, '23:40');
  assert.equal(scheduleFor('final').publishAt, '06:00');
});

test('late batch crosses midnight and ends before noon', () => {
  const w = windowFor('late', '2026-11-28');
  assert.equal(w.start, '2026-11-29T00:00:00+08:00');
  assert.equal(w.end, '2026-11-29T12:00:00+08:00');
});

test('noon and evening partition the same business day', () => {
  assert.equal(windowFor('noon', '2026-11-28').start, '2026-11-28T12:00:00+08:00');
  assert.equal(windowFor('noon', '2026-11-28').end, '2026-11-28T18:00:00+08:00');
  assert.equal(windowFor('evening', '2026-11-28').start, '2026-11-28T18:00:00+08:00');
  assert.equal(windowFor('evening', '2026-11-28').end, '2026-11-29T00:00:00+08:00');
});

test('final batch has no prediction window', () => {
  assert.equal(windowFor('final', '2026-11-28'), null);
  assert.throws(() => windowFor('unknown', '2026-11-28'), /未知批次/);
});
```

- [ ] **Step 2: 运行并确认失败**

Run: `cd automation && node --test test/batches.test.js`
Expected: FAIL，错误为 `Cannot find module '../src/batches'`。

- [ ] **Step 3: 实现最小批次模块**

Write `automation/src/batches.js`:

```javascript
'use strict';
const BATCHES = Object.freeze({
  noon: { collectAt: '11:20', reviewAt: '11:45', publishAt: '12:00' },
  evening: { collectAt: '17:00', reviewAt: '17:40', publishAt: '18:00' },
  late: { collectAt: '23:00', reviewAt: '23:40', publishAt: '00:00' },
  final: { collectAt: '05:00', reviewAt: null, publishAt: '06:00' }
});
function assertDate(date) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error('业务日期须为 YYYY-MM-DD');
}
function scheduleFor(id) {
  if (!BATCHES[id]) throw new Error('未知批次: ' + id);
  return { id, ...BATCHES[id] };
}
function addDays(date, days) {
  const d = new Date(date + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
function windowFor(id, date) {
  assertDate(date);
  scheduleFor(id);
  if (id === 'final') return null;
  const next = addDays(date, 1);
  if (id === 'noon') return { start: `${date}T12:00:00+08:00`, end: `${date}T18:00:00+08:00` };
  if (id === 'evening') return { start: `${date}T18:00:00+08:00`, end: `${next}T00:00:00+08:00` };
  return { start: `${next}T00:00:00+08:00`, end: `${next}T12:00:00+08:00` };
}
module.exports = { BATCHES, scheduleFor, windowFor, addDays };
```

- [ ] **Step 4: 运行并确认通过**

Run: `cd automation && node --test test/batches.test.js`
Expected: 4 个测试 PASS。

- [ ] **Step 5: 提交**

```bash
git add automation/src/batches.js automation/test/batches.test.js
git commit -m "feat: define bear daily batch windows"
```

### Task 3: 实现原子存储和可恢复批次状态机

**Files:**
- Create: `automation/src/store.js`
- Create: `automation/src/pipeline.js`
- Create: `automation/test/store.test.js`
- Create: `automation/test/pipeline.test.js`

- [ ] **Step 1: 写原子写入和状态迁移失败测试**

Write `automation/test/store.test.js`:

```javascript
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { readJson, writeJson, updateJson } = require('../src/store');

test('JSON update is persisted without temporary residue', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'bear-store-'));
  const file = path.join(root, 'nested', 'batch.json');
  writeJson(file, { version: 1, status: 'scheduled' });
  updateJson(file, x => ({ ...x, status: 'collecting' }));
  assert.equal(readJson(file).status, 'collecting');
  assert.deepEqual(fs.readdirSync(path.dirname(file)), ['batch.json']);
});
```

Write `automation/test/pipeline.test.js`:

```javascript
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { transition } = require('../src/pipeline');

test('normal review path is valid', () => {
  let s = { status: 'scheduled', history: [] };
  for (const next of ['collecting', 'validating', 'drafting', 'pending_review', 'approved', 'publishing', 'published', 'settling', 'closed']) {
    s = transition(s, next, 'test');
  }
  assert.equal(s.status, 'closed');
  assert.equal(s.history.length, 9);
});

test('published batch cannot return to draft', () => {
  assert.throws(() => transition({ status: 'published', history: [] }, 'drafting'), /非法状态迁移/);
});

test('failed collection can be retried', () => {
  const blocked = transition({ status: 'collecting', history: [] }, 'blocked', 'timeout');
  assert.equal(transition(blocked, 'collecting', 'retry').status, 'collecting');
});
```

- [ ] **Step 2: 运行并确认失败**

Run: `cd automation && node --test test/store.test.js test/pipeline.test.js`
Expected: FAIL，两个新模块尚不存在。

- [ ] **Step 3: 实现原子 JSON 存储**

Write `automation/src/store.js`:

```javascript
'use strict';
const fs = require('node:fs');
const path = require('node:path');
function readJson(file) { return JSON.parse(fs.readFileSync(file, 'utf8')); }
function writeJson(file, value) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = file + '.' + process.pid + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(value, null, 1) + '\n', 'utf8');
  fs.renameSync(tmp, file);
}
function updateJson(file, fn) {
  const next = fn(readJson(file));
  writeJson(file, next);
  return next;
}
function batchFile(root, date, batch) { return path.join(root, 'batches', date, batch + '.json'); }
module.exports = { readJson, writeJson, updateJson, batchFile };
```

Write `automation/src/pipeline.js`:

```javascript
'use strict';
const NEXT = {
  scheduled: ['collecting'], collecting: ['validating', 'blocked'],
  validating: ['drafting', 'blocked'], drafting: ['pending_review', 'blocked'],
  pending_review: ['approved', 'rejected'], rejected: ['drafting'],
  approved: ['publishing'], publishing: ['published', 'blocked'],
  blocked: ['collecting', 'publishing'], published: ['settling'],
  settling: ['closed'], closed: []
};
function transition(state, next, reason, at = new Date().toISOString()) {
  if (!(NEXT[state.status] || []).includes(next)) throw new Error(`非法状态迁移: ${state.status} -> ${next}`);
  return { ...state, status: next, history: [...state.history, { from: state.status, to: next, reason, at }] };
}
module.exports = { NEXT, transition };
```

- [ ] **Step 4: 运行新测试和全量 automation 测试**

Run: `cd automation && npm test`
Expected: 全部 PASS。

- [ ] **Step 5: 提交**

```bash
git add automation/src/store.js automation/src/pipeline.js automation/test/store.test.js automation/test/pipeline.test.js
git commit -m "feat: add durable bear batch state machine"
```

### Task 4: 国内源原始快照采集，不带东京中继或正式写入

**Files:**
- Create: `automation/src/snapshots.js`
- Create: `automation/src/collectors.js`
- Create: `automation/test/snapshots.test.js`
- Create: `automation/test/collectors.test.js`

- [ ] **Step 1: 写快照和 HTTP 失败测试**

Write `automation/test/snapshots.test.js`:

```javascript
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { saveSnapshot } = require('../src/snapshots');

test('snapshot saves exact bytes and checksum sidecar', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'bear-snap-'));
  const at = new Date('2026-11-28T03:20:00.000Z');
  const out = saveSnapshot(root, 'sporttery-had', Buffer.from('{"ok":true}'), at);
  assert.match(out.dataFile, /20261128T032000000Z\.json$/);
  assert.equal(fs.readFileSync(out.dataFile, 'utf8'), '{"ok":true}');
  const meta = JSON.parse(fs.readFileSync(out.metaFile, 'utf8'));
  assert.equal(meta.source, 'sporttery-had');
  assert.equal(meta.bytes, 11);
  assert.match(meta.sha256, /^[a-f0-9]{64}$/);
});
```

Write `automation/test/collectors.test.js`:

```javascript
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { collectOne } = require('../src/collectors');

test('HTTP error creates no snapshot', async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'bear-http-'));
  const source = { id: 'x', url: 'https://example.invalid', format: 'json' };
  await assert.rejects(() => collectOne(root, source, new Date(), async () => new Response('bad', { status: 503 })), /HTTP 503/);
  assert.deepEqual(fs.readdirSync(root), []);
});

test('valid response is stored without relay or Supabase', async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'bear-http-'));
  const source = { id: 'x', url: 'https://example.test/data', format: 'json' };
  const out = await collectOne(root, source, new Date('2026-11-28T03:20:00Z'), async () => new Response('{"a":1}'));
  assert.equal(JSON.parse(fs.readFileSync(out.dataFile, 'utf8')).a, 1);
});
```

- [ ] **Step 2: 运行并确认失败**

Run: `cd automation && node --test test/snapshots.test.js test/collectors.test.js`
Expected: FAIL，模块尚不存在。

- [ ] **Step 3: 实现原子快照和单源采集**

Write `automation/src/snapshots.js`:

```javascript
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { writeJson } = require('./store');
function saveSnapshot(root, source, body, at = new Date()) {
  const stamp = at.toISOString().replace(/[-:]/g, '').replace('.', '');
  const dir = path.join(root, 'snapshots', at.toISOString().slice(0, 10), source);
  fs.mkdirSync(dir, { recursive: true });
  const ext = source.endsWith('bjdc') ? 'html' : 'json';
  const dataFile = path.join(dir, stamp + '.' + ext);
  const tmp = dataFile + '.tmp';
  fs.writeFileSync(tmp, body);
  fs.renameSync(tmp, dataFile);
  const metaFile = dataFile + '.meta.json';
  writeJson(metaFile, { source, collectedAt: at.toISOString(), bytes: body.length, sha256: crypto.createHash('sha256').update(body).digest('hex') });
  return { dataFile, metaFile };
}
module.exports = { saveSnapshot };
```

Write `automation/src/collectors.js`:

```javascript
'use strict';
const { saveSnapshot } = require('./snapshots');
const SOURCES = [
  ...['had', 'hhad', 'ttg', 'crs'].map(pool => ({ id: 'sporttery-' + pool, format: 'json', url: 'https://webapi.sporttery.cn/gateway/jc/football/getMatchCalculatorV1.qry?poolCode=' + pool + '&channel=c', referer: 'https://www.sporttery.cn/' })),
  { id: '500-bjdc', format: 'html', url: 'https://trade.500.com/bjdc/', referer: 'https://trade.500.com/bjdc/' },
  { id: 'chuqi-score', format: 'json', url: 'https://d.botidata8.com/score/data?scheme=1&ps=5000&choose=458783&virtual=1&lottery=true', referer: 'https://live.chuqi.com/football/freecall' },
  { id: 'chuqi-odds', format: 'json', url: 'https://d.botidata8.com/odds/data?scheme=1&virtual=1&ps=0&choose=9984&special=true', referer: 'https://live.chuqi.com/football/freecall' }
];
async function collectOne(root, source, at = new Date(), fetchImpl = fetch) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 60000);
  try {
    const response = await fetchImpl(source.url, { headers: { 'User-Agent': 'bear-automation/0.1', Referer: source.referer }, signal: controller.signal });
    if (!response.ok) throw new Error(source.id + ' HTTP ' + response.status);
    return saveSnapshot(root, source.id, Buffer.from(await response.arrayBuffer()), at);
  } finally { clearTimeout(timer); }
}
module.exports = { SOURCES, collectOne };
```

- [ ] **Step 4: 运行测试并检查无旧中继调用**

Run:

```bash
cd automation && npm test
cd ..
grep -nE 'tokyo|sync-data|autoAnalyze' automation/src/collectors.js || true
```

Expected: 测试 PASS；grep 无输出。

- [ ] **Step 5: 提交**

```bash
git add automation/src/snapshots.js automation/src/collectors.js automation/test/snapshots.test.js automation/test/collectors.test.js
git commit -m "feat: collect immutable domestic source snapshots"
```

### Task 5: 适配旧解析器输出目录并迁移 Forebet 采集

**Files:**
- Modify: `tools/_fetch_jc.js`
- Modify: `tools/_bd_fetch.js`
- Modify: `tools/_cq_fetch.js`
- Modify: `tools/_ext_fetch_server.js`
- Create: `automation/src/external.js`
- Create: `automation/test/external.test.js`

- [ ] **Step 1: 先写 main guard 失败测试，禁止加载即联网**

Write `automation/test/external.test.js`:

```javascript
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
test('Forebet collector must not execute on require', () => {
  const file = path.join(__dirname, '../../tools/_ext_fetch_server.js');
  const source = fs.readFileSync(file, 'utf8');
  assert.match(source, /if \(require\.main === module\)/);
  assert.match(source, /module\.exports = \{[^}]*parseForebet/);
});
```

Run: `node --test automation/test/external.test.js`
Expected: FAIL，当前脚本没有 main guard；此测试不导入脚本，不触发外部请求。

- [ ] **Step 2: 给旧采集器增加可选输出目录，默认行为不变**

In `tools/_fetch_jc.js`, immediately after `const path = require("path");` add:

```javascript
const OUT_DIR = process.env.BEAR_OUT_DIR || __dirname;
fs.mkdirSync(OUT_DIR, { recursive: true });
```

Replace `path.join(__dirname, \`jc_${pool}_${mmdd}.json\`)` with:

```javascript
path.join(OUT_DIR, `jc_${pool}_${mmdd}.json`)
```

In `tools/_bd_fetch.js`, add the same `OUT_DIR` block after the `path` import and replace the `OUT` assignment with:

```javascript
const OUT = path.join(OUT_DIR, "bd500_" + mmdd + ".json");
```

In `tools/_cq_fetch.js`, add the same `OUT_DIR` block after the `path` import and replace the `OUT` assignment with:

```javascript
const OUT = path.join(OUT_DIR, "cq_" + mmdd + ".json");
```

Replace the bottom IIFE of `tools/_ext_fetch_server.js` with an importable main function:

```javascript
async function main(mmddArg = process.argv[2]) {
  const target = mmddArg || mmdd;
  const text = await exaFetch('https://www.forebet.com/en/football-tips-and-predictions-for-tomorrow');
  const preds = parseForebet(text);
  const out = preds.map(p => ({ ...p, homeCn: EN2CN[norm(p.home)] || null, awayCn: EN2CN[norm(p.away)] || null, src: 'Forebet' }));
  const dir = process.env.BEAR_OUT_DIR || __dirname;
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, 'ext_preds_' + target + '.json');
  fs.writeFileSync(file, JSON.stringify(out, null, 1));
  console.log('✓ ' + out.length + ' 场 → ' + file);
  return { text, out, file };
}
if (require.main === module) main().catch(e => { console.error('✗', e.message); process.exit(1); });
module.exports = { norm, splitTeams, parseForebet, exaFetch, main };
```

- [ ] **Step 3: 实现原始正文和解析结果双快照**

Write `automation/src/external.js`:

```javascript
'use strict';
const { exaFetch, parseForebet, norm } = require('../../tools/_ext_fetch_server');
const ALIAS = require('../../tools/_ext_teams.json');
const { saveSnapshot } = require('./snapshots');
const EN2CN = {};
for (const [cn, en] of Object.entries(ALIAS)) EN2CN[norm(en)] = cn;
async function collectExternal(root, at = new Date(), fetchText = exaFetch) {
  const text = await fetchText('https://www.forebet.com/en/football-tips-and-predictions-for-tomorrow');
  const raw = saveSnapshot(root, 'forebet-raw', Buffer.from(text, 'utf8'), at);
  const parsed = parseForebet(text).map(p => ({ ...p, homeCn: EN2CN[norm(p.home)] || null, awayCn: EN2CN[norm(p.away)] || null, src: 'Forebet' }));
  const parsedSnap = saveSnapshot(root, 'forebet-parsed', Buffer.from(JSON.stringify(parsed)), at);
  return { raw, parsed: parsedSnap, count: parsed.length };
}
module.exports = { collectExternal };
```

- [ ] **Step 4: 补解析回归并验证默认输出**

Append to `automation/test/external.test.js`:

```javascript
test('Forebet parser keeps probability and exact score rows', () => {
  const { parseForebet } = require('../../tools/_ext_fetch_server');
  const rows = parseForebet('Arsenal Chelsea 28/11/2026 20:00\n55 25 20\n1 2 - 0');
  assert.equal(rows.length, 1);
  assert.equal(rows[0].pH, 55);
  assert.equal(rows[0].side, '主');
  assert.equal(rows[0].pred, '2-0');
});
```

Run:

```bash
node --test automation/test/external.test.js
node --check tools/_fetch_jc.js
node --check tools/_bd_fetch.js
node --check tools/_cq_fetch.js
node --check tools/_ext_fetch_server.js
```

Expected: 测试 PASS，四个脚本语法检查无输出且不联网。

- [ ] **Step 5: 提交**

```bash
git add tools/_fetch_jc.js tools/_bd_fetch.js tools/_cq_fetch.js tools/_ext_fetch_server.js automation/src/external.js automation/test/external.test.js
git commit -m "feat: make bear collectors cloud importable"
```

### Task 6: AI JSON Schema、草稿版本和模型客户端

**Files:**
- Create: `automation/src/schema.js`
- Create: `automation/src/ai.js`
- Create: `automation/src/draft.js`
- Create: `automation/test/schema.test.js`
- Create: `automation/test/ai.test.js`
- Create: `automation/test/draft.test.js`

- [ ] **Step 1: 写 Schema 和模型失败测试**

Write `automation/test/schema.test.js`:

```javascript
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { validateDraft } = require('../src/schema');
function valid() {
  return { date: '2026-11-28', dayPillar: '测试', dayNote: '测试', matches: [{ id: '周六001', time: '13:00', home: '甲', away: '乙', direction: '主胜', confidence: 1, dirTag: '双选' }], plan: [], betPlan: { rows: [] }, bank: { stake: 0, ret: 0, net: 0 }, review: null, updates: [] };
}
test('valid minimal day passes', () => assert.equal(validateDraft(valid()).date, '2026-11-28'));
test('unknown direction and bad date fail closed', () => {
  const x = valid(); x.matches[0].direction = '必胜'; x.date = '明天';
  assert.throws(() => validateDraft(x), /Schema/);
});
```

Write `automation/test/ai.test.js`:

```javascript
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { requestJson } = require('../src/ai');
test('AI response must contain parseable JSON', async () => {
  const fetchImpl = async () => new Response(JSON.stringify({ choices: [{ message: { content: '{"ok":true}' } }] }));
  assert.deepEqual(await requestJson({ baseUrl: 'https://ai.test', apiKey: 'x', model: 'm', prompt: '{}', fetchImpl }), { ok: true });
});
test('AI non-200 fails without publishing', async () => {
  const fetchImpl = async () => new Response('busy', { status: 503 });
  await assert.rejects(() => requestJson({ baseUrl: 'https://ai.test', apiKey: 'x', model: 'm', prompt: '{}', fetchImpl }), /HTTP 503/);
});
```

Write `automation/test/draft.test.js`:

```javascript
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { saveDraft } = require('../src/draft');
const { writeJson, batchFile } = require('../src/store');
test('first payload gets version one and a content hash', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'bear-draft-'));
  writeJson(batchFile(root, '2026-11-28', 'noon'), { date: '2026-11-28', batch: 'noon', status: 'drafting', history: [], latestVersion: 0 });
  const payload = { date: '2026-11-28', dayPillar: '测试', dayNote: '测试', matches: [], plan: [], betPlan: { rows: [] }, bank: { stake: 0, ret: 0, net: 0 }, review: null, updates: [] };
  const input = { date: '2026-11-28', batch: 'noon', payload, inputHash: 'abc' };
  const a = saveDraft(root, input);
  assert.equal(a.version, 1);
  assert.equal(a.status, 'pending_review');
  assert.match(a.contentHash, /^[a-f0-9]{64}$/);
});
```

- [ ] **Step 2: 运行并确认失败**

Run: `cd automation && node --test test/schema.test.js test/ai.test.js test/draft.test.js`
Expected: FAIL，三个模块尚不存在。

- [ ] **Step 3: 实现严格 Schema**

Write `automation/src/schema.js`:

```javascript
'use strict';
const Ajv = require('ajv');
const ajv = new Ajv({ allErrors: true, strict: true });
const schema = {
  type: 'object', additionalProperties: true,
  required: ['date', 'dayPillar', 'dayNote', 'matches', 'plan', 'betPlan', 'bank', 'review', 'updates'],
  properties: {
    date: { type: 'string', pattern: '^\\d{4}-\\d{2}-\\d{2}$' },
    dayPillar: { type: 'string' }, dayNote: { type: 'string' },
    matches: { type: 'array', items: {
      type: 'object', additionalProperties: true,
      required: ['id', 'time', 'home', 'away', 'direction', 'confidence', 'dirTag'],
      properties: {
        id: { type: 'string', minLength: 1 }, time: { type: 'string', pattern: '^\\d{2}:\\d{2}$' },
        home: { type: 'string', minLength: 1 }, away: { type: 'string', minLength: 1 },
        direction: { enum: ['主胜', '平', '客胜', '放弃', '让球胜', '让球平', '让球负'] },
        confidence: { type: 'integer', minimum: 0, maximum: 3 }, dirTag: { type: 'string' },
        finalScore: { type: ['string', 'null'], pattern: '^\\d+-\\d+$' }
      }
    } },
    plan: { type: 'array' }, betPlan: { type: 'object' },
    bank: { type: 'object' }, review: { type: ['string', 'null'] }, updates: { type: 'array' }
  }
};
const validate = ajv.compile(schema);
function validateDraft(payload) {
  if (!validate(payload)) throw new Error('Schema 校验失败: ' + ajv.errorsText(validate.errors));
  return payload;
}
module.exports = { schema, validateDraft };
```

- [ ] **Step 4: 实现模型客户端和草稿存储**

Write `automation/src/ai.js`:

```javascript
'use strict';
async function requestJson({ baseUrl, apiKey, model, prompt, fetchImpl = fetch }) {
  const response = await fetchImpl(baseUrl.replace(/\/$/, '') + '/chat/completions', {
    method: 'POST', signal: AbortSignal.timeout(90000),
    headers: { Authorization: 'Bearer ' + apiKey, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model, messages: [{ role: 'user', content: prompt }], response_format: { type: 'json_object' }, temperature: 0.2 })
  });
  if (!response.ok) throw new Error('AI HTTP ' + response.status);
  const body = await response.json();
  const text = body.choices && body.choices[0] && body.choices[0].message && body.choices[0].message.content;
  if (!text) throw new Error('AI 响应缺少 content');
  return JSON.parse(text);
}
module.exports = { requestJson };
```

Write `automation/src/draft.js`:

```javascript
'use strict';
const path = require('node:path');
const crypto = require('node:crypto');
const { readJson, writeJson, batchFile } = require('./store');
const { validateDraft } = require('./schema');
function saveDraft(root, { date, batch, payload, inputHash, model = 'deterministic', promptVersion = 'review-v1' }) {
  validateDraft(payload);
  const stateFile = batchFile(root, date, batch);
  const state = readJson(stateFile);
  const version = (state.latestVersion || 0) + 1;
  const contentHash = crypto.createHash('sha256').update(JSON.stringify(payload)).digest('hex');
  const draft = { date, batch, version, status: 'pending_review', payload, inputHash, model, promptVersion, contentHash, createdAt: new Date().toISOString(), review: null };
  const file = path.join(root, 'drafts', date, batch, 'v' + version + '.json');
  writeJson(file, draft);
  writeJson(stateFile, { ...state, latestVersion: version, status: 'pending_review', currentDraft: file });
  return draft;
}
module.exports = { saveDraft };
```

- [ ] **Step 5: 测试并提交**

Run: `cd automation && npm test`
Expected: 全部 PASS。

```bash
git add automation/src/schema.js automation/src/ai.js automation/src/draft.js automation/test/schema.test.js automation/test/ai.test.js automation/test/draft.test.js
git commit -m "feat: add validated AI prediction drafts"
```

### Task 7: 把现有 check_daily 和离线冒烟变成发布硬门禁

**Files:**
- Create: `automation/src/gates.js`
- Create: `automation/test/gates.test.js`

- [ ] **Step 1: 写门禁失败测试**

Write `automation/test/gates.test.js`:

```javascript
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { writeDraftModule, runGates } = require('../src/gates');

test('draft module is CommonJS and check_daily receives PRED_FILE', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'bear-gate-'));
  const draftFile = path.join(root, 'draft.json');
  fs.writeFileSync(draftFile, JSON.stringify({ payload: { date: '2026-11-28', matches: [] } }));
  const moduleFile = writeDraftModule(root, draftFile);
  assert.equal(require(moduleFile)[0].date, '2026-11-28');
  const calls = [];
  const exec = (cmd, args, options) => { calls.push({ cmd, args, options }); return ''; };
  const result = runGates({ repo: path.resolve(__dirname, '../..'), root, draftFile, date: '2026-11-28', exec });
  assert.equal(result.ok, true);
  const check = calls.find(x => x.args.some(a => a.endsWith('check_daily.js')));
  assert.equal(check.options.env.PRED_FILE, moduleFile);
});

test('any failed command blocks publication', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'bear-gate-'));
  const draftFile = path.join(root, 'draft.json');
  fs.writeFileSync(draftFile, JSON.stringify({ payload: { date: '2026-11-28', matches: [] } }));
  const exec = () => { throw new Error('gate failed'); };
  assert.throws(() => runGates({ repo: path.resolve(__dirname, '../..'), root, draftFile, date: '2026-11-28', exec }), /gate failed/);
});
```

- [ ] **Step 2: 运行并确认失败**

Run: `cd automation && node --test test/gates.test.js`
Expected: FAIL，`../src/gates` 不存在。

- [ ] **Step 3: 实现门禁执行器**

Write `automation/src/gates.js`:

```javascript
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { readJson, writeJson } = require('./store');
function writeDraftModule(root, draftFile) {
  const draft = readJson(draftFile);
  const out = path.join(root, 'gates', draft.date + '-' + draft.batch + '-v' + draft.version + '.js');
  const body = 'const PREDICTION_DAYS = ' + JSON.stringify([draft.payload], null, 1) + ';\nmodule.exports = PREDICTION_DAYS;\n';
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out + '.tmp', body, 'utf8');
  fs.renameSync(out + '.tmp', out);
  return out;
}
function runGates({ repo, root, draftFile, date, exec = execFileSync }) {
  const draft = readJson(draftFile);
  const moduleFile = writeDraftModule(root, draftFile);
  const tests = fs.readdirSync(path.join(repo, 'test')).filter(x => x.endsWith('.test.js')).map(x => path.join(repo, 'test', x));
  const commands = [
    { args: ['--test', ...tests] },
    { args: [path.join(repo, 'tools/check_daily.js'), date], env: { PRED_FILE: moduleFile } },
    { args: [path.join(repo, 'tools/_smoke_site_render.js'), '--offline'] },
    { args: [path.join(repo, 'tools/_smoke_live_odds.js'), '--offline'] },
    { args: [path.join(repo, 'tools/_smoke_mini_page.js')] },
    { args: [path.join(repo, 'tools/_smoke_mini_score.js')] },
    { args: [path.join(repo, 'tools/_smoke_mini_settle.js')] }
  ];
  const results = [];
  for (const item of commands) {
    const options = { cwd: repo, env: { ...process.env, ...(item.env || {}) }, encoding: 'utf8', stdio: 'pipe' };
    try {
      const output = exec(process.execPath, item.args, options);
      results.push({ args: item.args, ok: true, output: String(output).slice(-4000) });
    } catch (error) {
      writeJson(draftFile + '.failed.json', { draft: draftFile, failed: item.args, message: error.message, at: new Date().toISOString() });
      throw error;
    }
  }
  const report = { draft: draftFile, contentHash: draft.contentHash, ok: true, results, at: new Date().toISOString() };
  writeJson(draftFile + '.passed.json', report);
  return report;
}
module.exports = { writeDraftModule, runGates };
```

- [ ] **Step 4: 运行测试并提交**

Run: `cd automation && npm test`
Expected: 全部 PASS。

```bash
git add automation/src/gates.js automation/test/gates.test.js
git commit -m "feat: enforce existing gates on cloud drafts"
```

### Task 8: 独立 HTTPS 审核页和草稿就绪通知

**Files:**
- Create: `automation/src/notify.js`
- Create: `automation/src/review-server.js`
- Create: `automation/public/review.html`
- Create: `automation/test/notify.test.js`
- Create: `automation/test/review-server.test.js`

- [ ] **Step 1: 写通知与审核失败测试**

Write `automation/test/notify.test.js`:

```javascript
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { notify } = require('../src/notify');
test('notification posts plain summary without secrets', async () => {
  let body;
  await notify('https://hook.test', '草稿待审', async (url, options) => { body = options.body; return new Response('{"ok":true}'); });
  assert.match(body, /草稿待审/);
  assert.doesNotMatch(body, /service_key|apiKey|BEAR_REVIEW_TOKEN/);
});
```

Write `automation/test/review-server.test.js`:

```javascript
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { writeJson } = require('../src/store');
const { approveDraft, rejectDraft } = require('../src/review-server');
function fixture() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'bear-review-'));
  const draft = { date: '2026-11-28', batch: 'noon', version: 1, status: 'pending_review', contentHash: 'abc', payload: { date: '2026-11-28', matches: [] } };
  const file = path.join(root, 'drafts', '2026-11-28', 'noon', 'v1.json');
  writeJson(file, draft);
  writeJson(file + '.passed.json', { ok: true, contentHash: 'abc' });
  writeJson(path.join(root, 'batches', '2026-11-28', 'noon.json'), { status: 'pending_review', history: [] });
  return { root, file };
}
test('approval requires passed gate and records token identity', () => {
  const { root, file } = fixture();
  const out = approveDraft(root, { date: '2026-11-28', batch: 'noon', version: 1, token: 'secret' });
  assert.equal(out.status, 'approved');
  assert.notEqual(out.review.tokenId, 'secret');
  assert.equal(JSON.parse(fs.readFileSync(file, 'utf8')).status, 'approved');
});
test('missing gate cannot be approved', () => {
  const { root, file } = fixture();
  fs.unlinkSync(file + '.passed.json');
  assert.throws(() => approveDraft(root, { date: '2026-11-28', batch: 'noon', version: 1, token: 'secret' }), /门禁/);
});
test('rejection keeps draft for a new version', () => {
  const { root } = fixture();
  assert.equal(rejectDraft(root, { date: '2026-11-28', batch: 'noon', version: 1, token: 'secret', reason: '重修' }).status, 'rejected');
});
```

- [ ] **Step 2: 运行并确认失败**

Run: `cd automation && node --test test/notify.test.js test/review-server.test.js`
Expected: FAIL，模块尚不存在。

- [ ] **Step 3: 实现 webhook 通知和审核操作**

Write `automation/src/notify.js`:

```javascript
'use strict';
async function notify(webhook, text, fetchImpl = fetch) {
  if (!webhook) return { skipped: true };
  const response = await fetchImpl(webhook, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ msg_type: 'text', content: { text } }), signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error('通知 HTTP ' + response.status);
  return { skipped: false };
}
module.exports = { notify };
```

Write `automation/src/review-server.js`:

```javascript
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const https = require('node:https');
const crypto = require('node:crypto');
const { readJson, writeJson, batchFile } = require('./store');
function draftPath(root, x) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(x.date) || !['noon', 'evening', 'late'].includes(x.batch) || !Number.isInteger(x.version)) throw new Error('非法草稿定位');
  return path.join(root, 'drafts', x.date, x.batch, 'v' + x.version + '.json');
}
function decide(root, x, decision) {
  const file = draftPath(root, x);
  const draft = readJson(file);
  if (draft.status !== 'pending_review') throw new Error('草稿不是待审状态');
  const gate = file + '.passed.json';
  if (decision === 'approved' && !fs.existsSync(gate)) throw new Error('门禁报告不存在，禁止审核通过');
  if (decision === 'approved' && readJson(gate).contentHash !== draft.contentHash) throw new Error('门禁报告与草稿版本不一致');
  const next = { ...draft, status: decision, review: { tokenId: crypto.createHash('sha256').update(x.token).digest('hex').slice(0, 12), reason: x.reason || '', at: new Date().toISOString() } };
  writeJson(file, next);
  const stateFile = batchFile(root, x.date, x.batch);
  const state = readJson(stateFile);
  writeJson(stateFile, { ...state, status: decision, history: [...state.history, { from: state.status, to: decision, reason: x.reason || 'review', at: new Date().toISOString() }] });
  return next;
}
function approveDraft(root, x) { return decide(root, x, 'approved'); }
function rejectDraft(root, x) { return decide(root, x, 'rejected'); }
function authorized(req, token) {
  const expected = 'Bearer ' + token;
  const actual = req.headers.authorization || '';
  return actual.length === expected.length && crypto.timingSafeEqual(Buffer.from(actual), Buffer.from(expected));
}
function createReviewServer({ root, token, keyFile, certFile }) {
  if (!token || token.length < 32) throw new Error('审核令牌至少 32 字符');
  return https.createServer({ key: fs.readFileSync(keyFile), cert: fs.readFileSync(certFile) }, async (req, res) => {
    const send = (code, body) => { res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' }); res.end(JSON.stringify(body)); };
    if (!authorized(req, token)) return send(401, { error: 'unauthorized' });
    const url = new URL(req.url, 'https://localhost');
    try {
      if (req.method === 'GET' && url.pathname === '/') {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
        return res.end(fs.readFileSync(path.join(__dirname, '../public/review.html')));
      }
      if (req.method === 'GET' && url.pathname === '/api/drafts') {
        const date = url.searchParams.get('date');
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '')) return send(400, { error: 'date required' });
        const dir = path.join(root, 'drafts', date);
        const rows = fs.existsSync(dir) ? fs.readdirSync(dir, { recursive: true }).filter(x => /v\d+\.json$/.test(x)).map(x => readJson(path.join(dir, x))) : [];
        return send(200, rows);
      }
      if (req.method === 'POST' && ['/api/approve', '/api/reject'].includes(url.pathname)) {
        let raw = ''; for await (const chunk of req) raw += chunk;
        if (Buffer.byteLength(raw) > 16384) return send(413, { error: 'too large' });
        const input = { ...JSON.parse(raw), token };
        const out = url.pathname === '/api/approve' ? approveDraft(root, input) : rejectDraft(root, input);
        return send(200, out);
      }
      return send(404, { error: 'not found' });
    } catch (error) { return send(400, { error: error.message }); }
  });
}
module.exports = { draftPath, approveDraft, rejectDraft, authorized, createReviewServer };
```

- [ ] **Step 4: 写最小审核页**

Write `automation/public/review.html`:

```html
<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>小熊草稿审核</title>
<body><main><h1>小熊草稿审核</h1><input id="date" type="date"><button id="load">读取</button><div id="list"></div></main>
<script>
const token = sessionStorage.bearReviewToken || prompt('请输入审核令牌'); sessionStorage.bearReviewToken = token;
const headers = { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' };
document.querySelector('#date').value = new Date(Date.now() + 28800000).toISOString().slice(0, 10);
let rows = [];
async function load() {
  const r = await fetch('/api/drafts?date=' + document.querySelector('#date').value, { headers });
  rows = await r.json(); if (!r.ok) return alert(rows.error || '读取失败');
  const list = document.querySelector('#list'); list.replaceChildren();
  if (!rows.length) { list.textContent = '暂无草稿'; return; }
  rows.forEach((x, i) => {
    const section = document.createElement('section');
    const title = document.createElement('h2'); title.textContent = `${x.batch} v${x.version} · ${x.status}`;
    const pre = document.createElement('pre'); pre.textContent = JSON.stringify(x.payload, null, 1);
    const approve = document.createElement('button'); approve.textContent = '确认发布'; approve.onclick = () => decide(i, true);
    const reject = document.createElement('button'); reject.textContent = '退回重修'; reject.onclick = () => decide(i, false);
    section.append(title, pre, approve, reject); list.append(section);
  });
}
async function decide(i, ok) {
  const x = rows[i]; const reason = ok ? '' : prompt('退回原因') || '';
  const r = await fetch(ok ? '/api/approve' : '/api/reject', { method: 'POST', headers, body: JSON.stringify({ date: x.date, batch: x.batch, version: x.version, reason }) });
  const out = await r.json(); if (!r.ok) return alert(out.error); load();
}
document.querySelector('#load').onclick = load; load();
</script></body></html>
```

- [ ] **Step 5: 测试并提交**

Run: `cd automation && npm test`
Expected: 全部 PASS。

```bash
git add automation/src/notify.js automation/src/review-server.js automation/public/review.html automation/test/notify.test.js automation/test/review-server.test.js
git commit -m "feat: add secure bear draft review"
```

### Task 9: 审核版本发布、旧版保存和 Supabase 回读

**Files:**
- Create: `automation/src/publish.js`
- Create: `automation/test/publish.test.js`

- [ ] **Step 1: 写发布、历史比分保留和错误回读测试**

Write `automation/test/publish.test.js`:

```javascript
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { mergeDay, verifyPublished } = require('../src/publish');
test('new batch cannot erase old finalScore', () => {
  const previous = { date: '2026-11-28', matches: [{ id: '周六001', home: '甲', away: '乙', finalScore: '2-1', direction: '主胜' }] };
  const next = { date: '2026-11-28', matches: [{ id: '周六001', home: '甲', away: '乙', direction: '主胜' }, { id: '周六002', home: '丙', away: '丁', direction: '客胜' }] };
  const merged = mergeDay(previous, next);
  assert.equal(merged.matches[0].finalScore, '2-1');
  assert.equal(merged.matches.length, 2);
});
test('team mismatch is rejected instead of copying a score', () => {
  const previous = { date: '2026-11-28', matches: [{ id: '周六001', home: '甲', away: '乙', finalScore: '2-1' }] };
  const next = { date: '2026-11-28', matches: [{ id: '周六001', home: '另一队', away: '乙' }] };
  assert.throws(() => mergeDay(previous, next), /场次身份冲突/);
});
test('readback must contain the same payload', () => {
  assert.equal(verifyPublished({ a: 1 }, { a: 1 }), true);
  assert.throws(() => verifyPublished({ a: 1 }, { a: 2 }), /回读不一致/);
});
```

- [ ] **Step 2: 运行并确认失败**

Run: `cd automation && node --test test/publish.test.js`
Expected: FAIL，`../src/publish` 不存在。

- [ ] **Step 3: 实现合并、备份、发布和回读**

Write `automation/src/publish.js`:

```javascript
'use strict';
const path = require('node:path');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const { createClient } = require('@supabase/supabase-js');
const { readJson, writeJson, batchFile } = require('./store');
const { runGates } = require('./gates');
function keyOf(m) { return [m.id, m.home, m.away].join('|'); }
function mergeDay(previous, next) {
  if (!previous) return next;
  assert.equal(previous.date, next.date, '发布日期不一致');
  const old = new Map(previous.matches.map(m => [m.id, m]));
  const seen = new Set();
  const matches = next.matches.map(m => {
    const before = old.get(m.id);
    if (before && (before.home !== m.home || before.away !== m.away)) throw new Error('场次身份冲突: ' + m.id);
    seen.add(m.id);
    return before && before.finalScore && !m.finalScore ? { ...m, finalScore: before.finalScore } : m;
  });
  for (const m of previous.matches) if (!seen.has(m.id)) matches.push(m);
  return { ...previous, ...next, matches };
}
function verifyPublished(expected, actual) { assert.deepEqual(actual, expected, 'Supabase 回读不一致'); return true; }
async function publishApproved({ root, repo, date, batch, version, supabase, exec }) {
  const draftFile = path.join(root, 'drafts', date, batch, 'v' + version + '.json');
  const draft = readJson(draftFile);
  if (draft.status !== 'approved') throw new Error('只准发布已审核草稿');
  const hash = crypto.createHash('sha256').update(JSON.stringify(draft.payload)).digest('hex');
  if (hash !== draft.contentHash) throw new Error('审核后草稿内容已变化');
  runGates({ repo, root, draftFile, date, exec });
  const sb = supabase || createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY);
  const old = await sb.from('prediction_days').select('date,payload').eq('date', date).maybeSingle();
  if (old.error) throw old.error;
  const backupFile = path.join(root, 'publications', date, batch + '-v' + version + '.before.json');
  writeJson(backupFile, old.data || null);
  const payload = mergeDay(old.data && old.data.payload, draft.payload);
  const row = { date, payload, updated_at: new Date().toISOString() };
  const written = await sb.from('prediction_days').upsert(row, { onConflict: 'date' });
  if (written.error) throw written.error;
  const check = await sb.from('prediction_days').select('payload').eq('date', date).single();
  if (check.error) throw check.error;
  verifyPublished(payload, check.data.payload);
  const publishedAt = new Date().toISOString();
  writeJson(path.join(root, 'publications', date, batch + '-v' + version + '.published.json'), { row, draftFile, publishedAt });
  writeJson(draftFile, { ...draft, status: 'published', publishedAt });
  const stateFile = batchFile(root, date, batch);
  const state = readJson(stateFile);
  writeJson(stateFile, { ...state, status: 'published', publishedVersion: version, history: [...state.history, { from: state.status, to: 'published', reason: 'readback passed', at: publishedAt }] });
  return payload;
}
module.exports = { mergeDay, verifyPublished, publishApproved };
```

- [ ] **Step 4: 运行测试并提交**

Run: `cd automation && npm test`
Expected: 全部 PASS。

```bash
git add automation/src/publish.js automation/test/publish.test.js
git commit -m "feat: publish approved bear drafts with readback"
```

- [ ] **Step 5: 增加一键回退命令**

Add to `automation/src/publish.js` before `module.exports`:

```javascript
async function rollbackPublication({ root, date, publicationFile, supabase }) {
  const publication = readJson(publicationFile);
  const beforeFile = path.join(root, 'publications', date, path.basename(publicationFile).replace('.published.json', '.before.json'));
  const before = readJson(beforeFile);
  if (!before) throw new Error('该日前无正式版本，需人工核对后删除，不自动删除');
  const sb = supabase || createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY);
  const restored = { date, payload: before.payload, updated_at: new Date().toISOString() };
  const result = await sb.from('prediction_days').upsert(restored, { onConflict: 'date' });
  if (result.error) throw result.error;
  const check = await sb.from('prediction_days').select('payload').eq('date', date).single();
  if (check.error) throw check.error;
  verifyPublished(before.payload, check.data.payload);
  return restored;
}
```

Change the final export to:

```javascript
module.exports = { mergeDay, verifyPublished, publishApproved, rollbackPublication };
```

Run: `cd automation && npm test`
Expected: 全部 PASS。

Commit only the rollback increment when requested:

```bash
git add automation/src/publish.js
git commit -m "feat: add bear publication rollback"
```

### Task 10: 通用赛果回填、产品结算与 06:00 终审

**Files:**
- Create: `automation/src/results.js`
- Create: `automation/src/review.js`
- Create: `automation/test/results.test.js`
- Create: `automation/test/review.test.js`

- [ ] **Step 1: 写跨期撞号、赛果冲突和奖金待补测试**

Write `automation/test/results.test.js`:

```javascript
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { applyChuqiResults } = require('../src/results');
function day() { return { date: '2026-11-28', matches: [{ id: '周六001', home: '甲队', away: '乙队' }] }; }
test('played match with both team anchors fills score', () => {
  const d = day();
  const out = applyChuqiResults(d, [{ matches: [{ label: '周六001', home: '甲队', away: '乙队', played: true, hs: 2, as: 1 }] }]);
  assert.equal(out.changed, 1); assert.equal(d.matches[0].finalScore, '2-1');
});
test('same number with different teams cannot fill', () => {
  const d = day();
  const out = applyChuqiResults(d, [{ matches: [{ label: '周六001', home: '另一队', away: '乙队', played: true, hs: 2, as: 1 }] }]);
  assert.equal(out.changed, 0); assert.equal(d.matches[0].finalScore, undefined);
});
test('conflicting finished scores block the match', () => {
  const d = day();
  assert.throws(() => applyChuqiResults(d, [{ matches: [
    { label: '周六001', home: '甲队', away: '乙队', played: true, hs: 2, as: 1 },
    { label: '周六001', home: '甲队', away: '乙队', played: true, hs: 1, as: 1 }
  ] }]), /赛果冲突/);
});
test('ESPN fallback fills only completed mapped matches', async () => {
  const { applyEspnResults } = require('../src/results');
  const d = day();
  const mapping = { LEAGUES: { '周六001': 'ger.2' }, TEAM: { '甲队': 'Alpha', '乙队': 'Beta' } };
  const fetchImpl = async () => new Response(JSON.stringify({ events: [{ status: { type: { state: 'post' } }, competitions: [{ competitors: [{ homeAway: 'home', team: { displayName: 'Alpha' }, score: '3' }, { homeAway: 'away', team: { displayName: 'Beta' }, score: '2' }] }] }] }));
  const out = await applyEspnResults(d, mapping, fetchImpl);
  assert.equal(out.changed, 1); assert.equal(d.matches[0].finalScore, '3-2');
});
```

Write `automation/test/review.test.js`:

```javascript
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { settleDay } = require('../src/review');
test('known all-miss ticket settles to zero return', () => {
  const day = { date: '2026-11-28', matches: [{ id: '周六001', home: '甲', away: '乙', direction: '主胜', finalScore: '0-1' }], beidan310: { legs: [{ match: '甲 vs 乙', pick: '3', handicap: '0' }] }, betPlan: { rows: [{ stake: 20, resultRef: 'beidan310' }] }, bank: { stake: 20 }, plan: [] };
  const out = settleDay(day);
  assert.equal(out.beidan310.result, 'miss');
  assert.equal(out.bank.ret, 0); assert.equal(out.bank.net, -20);
  assert.match(out.review, /方向 0\/1/);
});
test('unknown official prize remains pending instead of zero', () => {
  const day = { date: '2026-11-28', matches: [{ id: '周六001', home: '甲', away: '乙', direction: '主胜', finalScore: '2-0' }], beidan310: { legs: [{ match: '甲 vs 乙', pick: '3', handicap: '0' }] }, betPlan: { rows: [{ stake: 8, resultRef: 'beidan310', payout: '以开奖 SP 为准' }] }, bank: { stake: 8 }, plan: [] };
  const out = settleDay(day);
  assert.equal(out.beidan310.result, 'hit'); assert.equal(out.bank.ret, null); assert.equal(out.bank.net, null);
  assert.match(out.review, /奖金待补/);
});
```

- [ ] **Step 2: 运行并确认失败**

Run: `cd automation && node --test test/results.test.js test/review.test.js`
Expected: FAIL，模块尚不存在。

- [ ] **Step 3: 实现出奇双锚赛果回填**

Write `automation/src/results.js`:

```javascript
'use strict';
function sameMatch(a, m) { return a.home.includes(m.home) || m.home.includes(a.home) ? (a.away.includes(m.away) || m.away.includes(a.away)) : false; }
function applyChuqiResults(day, snapshots) {
  const rows = snapshots.flatMap(x => x.matches || []);
  let changed = 0;
  for (const m of day.matches || []) {
    if (m.finalScore) continue;
    const labels = [m.id, m.bdNum ? '北单' + Number(m.bdNum) : null].filter(Boolean);
    const found = rows.filter(x => labels.includes(x.label) && x.played && sameMatch(x, m));
    const scores = [...new Set(found.map(x => `${Number(x.hs)}-${Number(x.as)}`))];
    if (scores.length > 1) throw new Error('赛果冲突: ' + m.id);
    if (scores.length === 1) { m.finalScore = scores[0]; changed++; }
  }
  return { changed, pending: day.matches.filter(m => !m.finalScore).map(m => m.id) };
}
async function applyEspnResults(day, mapping, fetchImpl = fetch) {
  const { addDays } = require('./batches');
  const norm = s => String(s || '').toLowerCase().replace(/[^a-z0-9\u4e00-\u9fa5]/g, '');
  const matches = (day.matches || []).filter(m => !m.finalScore && mapping.LEAGUES[m.id]);
  const leagues = [...new Set(matches.map(m => mapping.LEAGUES[m.id]))];
  const events = [];
  for (const league of leagues) for (const date of [day.date, addDays(day.date, 1)]) {
    const url = `https://site.web.api.espn.com/apis/site/v2/sports/soccer/${league}/scoreboard?dates=${date.replaceAll('-', '')}`;
    const response = await fetchImpl(url, { signal: AbortSignal.timeout(30000) });
    if (!response.ok) throw new Error('ESPN HTTP ' + response.status + ' ' + league);
    events.push(...(await response.json()).events || []);
  }
  let changed = 0;
  for (const m of matches) {
    const home = norm(mapping.TEAM[m.home] || m.home), away = norm(mapping.TEAM[m.away] || m.away);
    const scores = new Set();
    for (const event of events) {
      if (!(event.status && (event.status.type.state === 'post' || event.status.type.completed === true))) continue;
      const competitors = event.competitions[0].competitors;
      const h = competitors.find(x => x.homeAway === 'home'), a = competitors.find(x => x.homeAway === 'away');
      const hn = norm(h.team.displayName), an = norm(a.team.displayName);
      if ((hn.includes(home) || home.includes(hn)) && (an.includes(away) || away.includes(an))) scores.add(`${Number(h.score)}-${Number(a.score)}`);
    }
    if (scores.size > 1) throw new Error('ESPN 赛果冲突: ' + m.id);
    if (scores.size === 1) { m.finalScore = [...scores][0]; changed++; }
  }
  return { changed, pending: day.matches.filter(m => !m.finalScore).map(m => m.id) };
}
module.exports = { applyChuqiResults, applyEspnResults };
```

- [ ] **Step 4: 实现通用结算，未知奖金保持 null**

Write `automation/src/review.js`:

```javascript
'use strict';
const path = require('node:path');
const S = require(path.join(__dirname, '../../stats.js'));
const J = require(path.join(__dirname, '../../miniprogram/utils/judge.js'));
const { settleSlot8 } = require(path.join(__dirname, '../../tools/_slot8.js'));
function findMatch(day, ref) {
  const text = typeof ref === 'string' ? ref : ref.match;
  return day.matches.find(m => text.includes(m.home) && text.includes(m.away)) || day.matches.find(m => text.startsWith(m.id));
}
function settleLegs(day, block, judge) {
  if (!block || !Array.isArray(block.legs) || !block.legs.length) return null;
  for (const leg of block.legs) {
    const m = findMatch(day, leg);
    if (!m || !m.finalScore) { leg.result = null; continue; }
    leg.finalScore = m.finalScore; leg.result = judge(leg, m);
  }
  const results = block.legs.map(x => x.result);
  if (results.some(x => !x)) block.result = null;
  else if (results.every(x => ['hit', 'win'].includes(x))) block.result = 'hit';
  else if (results.every(x => x === 'push')) block.result = 'push';
  else if (results.some(x => ['miss', 'lose', 'loseHalf'].includes(x))) block.result = 'miss';
  else block.result = 'half';
  return block;
}
function settleBank(day) {
  const rows = day.betPlan && day.betPlan.rows || [];
  for (const row of rows) if (row.resultRef && day[row.resultRef]) row.result = day[row.resultRef].result;
  if (!rows.length || rows.some(x => !x.result || ['push', 'half'].includes(x.result))) { day.bank.ret = null; day.bank.net = null; return; }
  let ret = 0;
  for (const row of rows) {
    if (row.result === 'miss') continue;
    const payout = Number(row.payout);
    if (!Number.isFinite(payout)) { day.bank.ret = null; day.bank.net = null; return; }
    ret += payout;
  }
  day.bank.stake = rows.reduce((n, x) => n + Number(x.stake || 0), 0);
  day.bank.ret = ret; day.bank.net = +(ret - day.bank.stake).toFixed(2);
}
function settleDay(day, { final = true } = {}) {
  let doubleHit = 0, doubleMiss = 0;
  for (const m of day.matches || []) if (m.finalScore) {
    m.directionResult = S.judgeDirection(m.direction, m.finalScore, m.spHandicap);
    if (String(m.dirTag || '').includes('双选') && m.directionResult !== null) {
      const score = S.parseScore(m.finalScore);
      if (m.directionResult === 1 || score.home === score.away) doubleHit++; else doubleMiss++;
    }
  }
  const judgeAh = (l, m) => { const team = J.ahTeamOf(l.pick); return J.judgeAh(l.pick, m.finalScore, m.home.includes(team) || team.includes(m.home) ? 'home' : 'away'); };
  const judgeOu = (l, m) => { const v = S.judgeOverUnder(l.pick, m.finalScore); return v === 1 ? 'hit' : v === 0 ? 'miss' : v === 0.5 ? 'half' : null; };
  settleLegs(day, day.beidan310, (l, m) => J.judgeBd310(l.pick, l.handicap, m.finalScore));
  settleLegs(day, day.zucai310, (l, m) => J.judgeBd310(l.pick, 0, m.finalScore));
  settleLegs(day, day.asianPool, judgeAh);
  settleLegs(day, day.asian7, (l, m) => /^[大小]/.test(l.pick) ? judgeOu(l, m) : judgeAh(l, m));
  settleLegs(day, day.ou2, judgeOu);
  settleLegs(day, day.score3, (l, m) => S.judgeScore(l.pick, m.finalScore) === 1 ? 'hit' : 'miss');
  if (day.zucai310 && day.zucai310.rensuan9 && Array.isArray(day.zucai310.rensuan9.tuo)) {
    let misses = 0;
    for (const item of day.zucai310.rensuan9.tuo) {
      const [name, pick] = item.split(' ');
      const leg = day.zucai310.legs.find(x => x.match.includes(name));
      if (!leg || !leg.finalScore) { day.zucai310.rensuan9.result = null; continue; }
      const actual = J.judgeBd310(pick, 0, leg.finalScore);
      if (actual === 'miss') misses++;
    }
    if (day.zucai310.rensuan9.result !== null) day.zucai310.rensuan9.result = misses ? 'miss' : 'hit';
  }
  if (day.slot8) settleSlot8(day);
  settleBank(day);
  const stats = S.computeDayStats(day);
  const pending = day.matches.filter(m => !m.finalScore).map(m => m.id);
  const parts = [`方向 ${stats.direction.score}/${stats.direction.total}`, `双选 ${doubleHit}红${doubleMiss}黑`, `比分 ${stats.score.score}/${stats.score.total}`];
  if (pending.length) parts.push('待补赛果: ' + pending.join(','));
  if (day.bank.ret === null) parts.push('奖金待补');
  else parts.push(`投入 ${day.bank.stake}，回收 ${day.bank.ret}，净 ${day.bank.net}`);
  day.review = `【${day.date.slice(5)} ${final ? '终审' : '阶段复盘'}】` + parts.join('；') + '。';
  const setCard = (name, result) => { const card = (day.plan || []).find(x => x.name === name); if (card) card.result = result; };
  setCard('🎯 胜平负', stats.direction.total ? (stats.direction.score === stats.direction.total ? 'hit' : stats.direction.score > 0 ? 'half' : 'miss') : 'push');
  setCard('🔵 双选方向', doubleHit + doubleMiss ? (doubleMiss ? (doubleHit ? 'half' : 'miss') : 'hit') : 'push');
  for (const [name, key] of [['🌏 亚洲让球', 'asian7'], ['🟣 大小盘', 'ou2'], ['🏅 比分', 'score3'], ['🀄 北单310', 'beidan310'], ['🌍 胜负彩', 'zucai310']]) if (day[key]) setCard(name, day[key].result);
  setCard('💰 投注建议', day.bank.ret === null ? 'push' : day.bank.net > 0 ? 'hit' : 'miss');
  return day;
}
module.exports = { findMatch, settleLegs, settleBank, settleDay };
```

- [ ] **Step 5: 用历史日做 golden 回归**

Run:

```bash
cd automation && npm test
cd ..
node - <<'NODE'
const fs = require('fs');
const days = require('./data/predictions.js');
const { settleDay } = require('./automation/src/review.js');
const source = days.find(x => x.date === '2026-11-26');
if (!source) throw new Error('缺 2026-11-26 golden fixture');
const copy = JSON.parse(JSON.stringify(source));
settleDay(copy);
if (copy.beidan310.result !== 'miss' || copy.zucai310.result !== 'miss') throw new Error('golden 回归失败');
console.log('golden PASS: 2026-11-26 北单/足彩均为 miss');
NODE
```

Expected: 新测试 PASS；golden 输出 `golden PASS`。此命令只操作内存副本，不写 `data/predictions.js`。

- [ ] **Step 6: 提交**

```bash
git add automation/src/results.js automation/src/review.js automation/test/results.test.js automation/test/review.test.js
git commit -m "feat: settle bear results and final review"
```

### Task 11: 串联批次编排、真实比赛池输入、CLI 和调度入口

**Files:**
- Modify: `automation/src/batches.js`
- Modify: `automation/src/pipeline.js`
- Create: `automation/src/input.js`
- Create: `automation/src/cli.js`
- Create: `automation/prompts/predict.md`
- Create: `automation/test/due.test.js`
- Create: `automation/test/orchestration.test.js`
- Create: `automation/test/input.test.js`

- [ ] **Step 1: 写调度、持久编排和输入过滤的失败测试**

Write `automation/test/due.test.js`:

```javascript
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { dueJobs } = require('../src/batches');
test('23:00 late batch belongs to current business day', () => {
  assert.deepEqual(dueJobs(new Date('2026-11-28T15:00:00Z')), [{ date: '2026-11-28', batch: 'late' }]);
});
test('05:00 final reviews previous business day', () => {
  assert.deepEqual(dueJobs(new Date('2026-11-28T21:00:00Z')), [{ date: '2026-11-28', batch: 'final' }]);
});
test('other minute has no due job', () => assert.deepEqual(dueJobs(new Date('2026-11-28T15:01:00Z')), []));
```

Write `automation/test/orchestration.test.js`:

```javascript
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { runBatch, retryJobs } = require('../src/pipeline');
const { readJson, writeJson, batchFile } = require('../src/store');
test('prediction batch persists every transition and stops at review', async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'bear-run-'));
  const calls = [];
  const deps = {
    collect: async () => calls.push('collect'), validate: async () => calls.push('validate'),
    generate: async () => { calls.push('generate'); return { payload: { date: '2026-11-28' } }; },
    save: async (generated, state) => { calls.push('save'); return generated; }, gates: async () => calls.push('gates'), notify: async () => calls.push('notify')
  };
  const out = await runBatch({ root, date: '2026-11-28', batch: 'noon', deps });
  assert.equal(out.status, 'pending_review');
  assert.deepEqual(calls, ['collect', 'validate', 'generate', 'save', 'gates', 'notify']);
  assert.equal(readJson(batchFile(root, '2026-11-28', 'noon')).status, 'pending_review');
  const again = await runBatch({ root, date: '2026-11-28', batch: 'noon', deps });
  assert.equal(again.status, 'pending_review');
  assert.equal(calls.length, 6);
});
test('blocked batches retry only after ten minutes', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'bear-retry-'));
  const now = new Date('2026-11-28T04:00:00Z');
  const file = batchFile(root, '2026-11-28', 'noon');
  writeJson(file, { date: '2026-11-28', batch: 'noon', status: 'blocked', history: [{ at: '2026-11-28T03:49:59.000Z' }] });
  assert.deepEqual(retryJobs(root, now), [{ date: '2026-11-28', batch: 'noon' }]);
  assert.deepEqual(retryJobs(root, new Date('2026-11-28T03:50:00Z')), []);
});
```

Write `automation/test/input.test.js`:

```javascript
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { filterPool } = require('../src/input');
test('pool filter uses actual kickoff and excludes boundary end', () => {
  const rows = [{ num: '周六001', time: '2026-11-28T12:00:00+08:00' }, { num: '周六002', time: '2026-11-28T18:00:00+08:00' }];
  assert.deepEqual(filterPool(rows, 'noon', '2026-11-28').map(x => x.num), ['周六001']);
});
```

- [ ] **Step 2: 运行并确认失败**

Run: `cd automation && node --test test/due.test.js test/orchestration.test.js test/input.test.js`
Expected: FAIL，`dueJobs`、`runBatch` 和 `input.js` 尚不存在。

- [ ] **Step 3: 实现北京时间 dueJobs**

Append to `automation/src/batches.js` before `module.exports`:

```javascript
function dueJobs(now) {
  const bj = new Date(now.getTime() + 28800000);
  const hm = String(bj.getUTCHours()).padStart(2, '0') + ':' + String(bj.getUTCMinutes()).padStart(2, '0');
  const today = bj.toISOString().slice(0, 10);
  const jobs = [];
  for (const id of ['noon', 'evening', 'late']) if (BATCHES[id].collectAt === hm) jobs.push({ date: today, batch: id });
  if (BATCHES.final.collectAt === hm) jobs.push({ date: addDays(today, -1), batch: 'final' });
  return jobs;
}
```

Change the export to:

```javascript
module.exports = { BATCHES, scheduleFor, windowFor, addDays, dueJobs };
```

- [ ] **Step 4: 实现落盘且幂等的依赖注入编排**

At the top of `automation/src/pipeline.js` add:

```javascript
const fs = require('node:fs');
const path = require('node:path');
const { readJson, writeJson, batchFile } = require('./store');
```

Change `pending_review` and `rejected` in `NEXT` to allow a blocked gate and a full rejected-draft rebuild:

```javascript
  pending_review: ['approved', 'rejected', 'blocked'],
  rejected: ['drafting', 'collecting'],
```

Append:

```javascript
async function runBatch({ root, date, batch, deps }) {
  const file = batchFile(root, date, batch);
  let state = fs.existsSync(file) ? readJson(file) : { date, batch, status: 'scheduled', history: [], latestVersion: 0 };
  if (['pending_review', 'approved', 'publishing', 'published', 'settling', 'closed'].includes(state.status)) return state;
  const move = next => { state = transition(state, next, 'pipeline'); writeJson(file, state); };
  try {
    move('collecting'); await deps.collect();
    move('validating'); await deps.validate();
    move('drafting'); const generated = await deps.generate();
    move('pending_review'); await deps.save(generated, state);
    await deps.gates(); await deps.notify();
    return state;
  } catch (error) {
    move('blocked');
    if (deps.notifyError) await deps.notifyError(error);
    throw error;
  }
}
function retryJobs(root, now = new Date()) {
  const base = path.join(root, 'batches');
  if (!fs.existsSync(base)) return [];
  const jobs = [];
  for (const dateEntry of fs.readdirSync(base, { withFileTypes: true })) {
    if (!dateEntry.isDirectory()) continue;
    for (const file of fs.readdirSync(path.join(base, dateEntry.name)).filter(x => x.endsWith('.json'))) {
      const state = readJson(path.join(base, dateEntry.name, file));
      const last = state.history && state.history[state.history.length - 1];
      if (state.status === 'blocked' && last && now.getTime() - new Date(last.at).getTime() >= 600000) jobs.push({ date: state.date, batch: state.batch });
    }
  }
  return jobs.sort((a, b) => (a.date + a.batch).localeCompare(b.date + b.batch));
}
```

Change the export to:

```javascript
module.exports = { NEXT, transition, runBatch, retryJobs };
```

- [ ] **Step 5: 实现旧解析器适配和真实批次输入**

Write `automation/src/input.js`:

```javascript
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');
const { windowFor } = require('./batches');
function filterPool(rows, batch, date) {
  const w = windowFor(batch, date);
  const start = new Date(w.start).getTime(), end = new Date(w.end).getTime();
  return rows.filter(x => { const t = new Date(String(x.time).replace(' ', 'T')).getTime(); return Number.isFinite(t) && t >= start && t < end; });
}
function runLegacyParsers({ root, repo, date, includeExternal = false }) {
  const derived = path.join(root, 'derived');
  fs.mkdirSync(derived, { recursive: true });
  const scripts = ['_fetch_jc.js', '_bd_fetch.js', '_cq_fetch.js'];
  if (includeExternal) scripts.push('_ext_fetch_server.js');
  for (const script of scripts) {
    execFileSync(process.execPath, [path.join(repo, 'tools', script), date.slice(5).replace('-', '')], { cwd: repo, env: { ...process.env, BEAR_OUT_DIR: derived }, stdio: 'pipe' });
  }
  return derived;
}
function readRows(file) {
  const text = fs.readFileSync(file, 'utf8');
  try { return JSON.parse(text); } catch (_) { return JSON.parse(text.slice(text.indexOf('\n') + 1)); }
}
function prepareInput({ root, repo, date, batch, snapshotHashes }) {
  const derived = runLegacyParsers({ root, repo, date, includeExternal: true });
  const suffix = date.slice(5).replace('-', '');
  const had = readRows(path.join(derived, 'jc_had_' + suffix + '.json'));
  const matches = filterPool(had, batch, date);
  if (!matches.length) throw new Error('该批次官方池为零或未开售: ' + date + ' ' + batch);
  const nums = new Set(matches.map(x => x.num));
  const names = matches.flatMap(x => [x.home, x.away]).filter(Boolean);
  const sources = {};
  for (const file of fs.readdirSync(derived).filter(x => x.endsWith('.json'))) {
    const rows = readRows(path.join(derived, file));
    sources[file] = Array.isArray(rows) ? rows.filter(row => nums.has(row.num) || names.some(name => JSON.stringify(row).includes(name))) : rows;
  }
  const input = { date, batch, window: windowFor(batch, date), matches, sources };
  const material = JSON.stringify(input) + '\n' + snapshotHashes.slice().sort().join('\n');
  return { input, inputHash: crypto.createHash('sha256').update(material).digest('hex'), derived };
}
module.exports = { filterPool, runLegacyParsers, prepareInput };
```

Write `automation/prompts/predict.md`:

```text
你是小熊预测草稿生成器。只根据输入 JSON 中真实存在的场次和字段工作，不编造比赛、赔率、赛果或伤停。
输出一个符合既定日对象 Schema 的 JSON，date 必须等于输入 date。
预测方向只能使用主胜、平、客胜、放弃、让球胜、让球平、让球负；信息不足时使用双选或弃选。
不得输出未审核已发布的措辞，不得修改 finalScore，不得自动增加投注金额。
保留 matches、plan、betPlan、bank、review、updates 等必需字段。没有已完赛场次时 review 为 null；有阶段复盘输入时保留其事实和数字，未完赛不得写成终审。
输入 JSON：
{{INPUT}}
```

- [ ] **Step 6: 写真实 CLI，含 06:00 自动终审**

Write `automation/src/cli.js`:

```javascript
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { createClient } = require('@supabase/supabase-js');
const { dueJobs } = require('./batches');
const { runBatch, retryJobs } = require('./pipeline');
const { SOURCES, collectOne } = require('./collectors');
const { collectExternal } = require('./external');
const { prepareInput, runLegacyParsers } = require('./input');
const { requestJson } = require('./ai');
const { saveDraft } = require('./draft');
const { runGates } = require('./gates');
const { notify } = require('./notify');
const { publishApproved } = require('./publish');
const { readJson, writeJson, batchFile } = require('./store');
const { applyChuqiResults, applyEspnResults } = require('./results');
const { settleDay } = require('./review');
const ESPN_MAP = require('../../miniprogram/utils/espn_matches.js');
const ROOT = process.env.BEAR_ROOT || '/var/lib/bear-automation';
const REPO = path.resolve(__dirname, '../..');
async function collectAll(includeExternal = true) {
  const hashes = [], errors = [];
  for (const source of SOURCES) {
    try { const out = await collectOne(ROOT, source); hashes.push(readJson(out.metaFile).sha256); }
    catch (error) { errors.push(source.id + ': ' + error.message); }
  }
  if (includeExternal) try {
    const ext = await collectExternal(ROOT);
    hashes.push(readJson(ext.raw.metaFile).sha256, readJson(ext.parsed.metaFile).sha256);
  } catch (error) { errors.push('forebet: ' + error.message); }
  return { hashes, errors };
}
function currentDraft(date, batch) { return readJson(batchFile(ROOT, date, batch)).currentDraft; }
async function runFinal(date) {
  const collection = await collectAll();
  const derived = runLegacyParsers({ root: ROOT, repo: REPO, date });
  const sb = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY);
  const result = await sb.from('prediction_days').select('payload').eq('date', date).single();
  if (result.error || !result.data) throw new Error('终审找不到正式日: ' + date);
  const day = result.data.payload;
  const cqFile = path.join(derived, 'cq_' + date.slice(5).replace('-', '') + '.json');
  const cq = readJson(cqFile);
  applyChuqiResults(day, [cq]);
  await applyEspnResults(day, ESPN_MAP);
  settleDay(day);
  const inputHash = crypto.createHash('sha256').update(fs.readFileSync(cqFile)).update(collection.hashes.slice().sort().join('\n')).digest('hex');
  const stateFile = batchFile(ROOT, date, 'final');
  const previousState = fs.existsSync(stateFile) ? readJson(stateFile) : { date, batch: 'final', history: [], latestVersion: 0 };
  writeJson(stateFile, { ...previousState, status: 'drafting' });
  const draft = saveDraft(ROOT, { date, batch: 'final', payload: day, inputHash });
  const file = currentDraft(date, 'final');
  writeJson(file, { ...draft, status: 'approved', review: { tokenId: 'system-final', at: new Date().toISOString() } });
  writeJson(stateFile, { ...readJson(stateFile), status: 'approved' });
  await publishApproved({ root: ROOT, repo: REPO, date, batch: 'final', version: draft.version });
}
async function main() {
  const [command, date, batch, versionText] = process.argv.slice(2);
  if (command === 'collect') { const result = await collectAll(false); console.log(JSON.stringify({ collected: result.hashes.length, errors: result.errors })); return; }
  if (command === 'publish') { await publishApproved({ root: ROOT, repo: REPO, date, batch, version: Number(versionText) }); console.log('发布并回读完成'); return; }
  if (command === 'tick') {
    const now = new Date();
    const unique = new Map([...dueJobs(now), ...retryJobs(ROOT, now)].map(x => [x.date + '|' + x.batch, x]));
    for (const job of unique.values()) {
      if (job.batch === 'final') {
        try { await runFinal(job.date); }
        catch (error) {
          const stateFile = batchFile(ROOT, job.date, 'final');
          const previous = fs.existsSync(stateFile) ? readJson(stateFile) : { date: job.date, batch: 'final', history: [] };
          writeJson(stateFile, { ...previous, status: 'blocked', history: [...previous.history, { from: previous.status || 'scheduled', to: 'blocked', reason: error.message, at: new Date().toISOString() }] });
          await notify(process.env.BEAR_NOTIFY_WEBHOOK, `小熊 ${job.date} final 失败: ${error.message}`); throw error;
        }
        continue;
      }
      let collection, prepared;
      await runBatch({ root: ROOT, ...job, deps: {
        collect: async () => {
          collection = await collectAll();
          if (collection.errors.length) await notify(process.env.BEAR_NOTIFY_WEBHOOK, '部分来源失败: ' + collection.errors.join('; '));
        },
        validate: async () => {
          prepared = prepareInput({ root: ROOT, repo: REPO, date: job.date, batch: job.batch, snapshotHashes: collection.hashes });
          const sb = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY);
          const existing = await sb.from('prediction_days').select('payload').eq('date', job.date).maybeSingle();
          if (existing.error) throw existing.error;
          if (existing.data) {
            const previousDay = existing.data.payload;
            const cq = readJson(path.join(prepared.derived, 'cq_' + job.date.slice(5).replace('-', '') + '.json'));
            applyChuqiResults(previousDay, [cq]);
            await applyEspnResults(previousDay, ESPN_MAP);
            settleDay(previousDay, { final: false });
            prepared.input.existingDay = previousDay;
            prepared.inputHash = crypto.createHash('sha256').update(JSON.stringify(prepared.input)).update(collection.hashes.slice().sort().join('\n')).digest('hex');
          }
        },
        generate: async () => {
          const template = fs.readFileSync(path.join(__dirname, '../prompts/predict.md'), 'utf8');
          const prompt = template.replace('{{INPUT}}', JSON.stringify(prepared.input));
          return { payload: await requestJson({ baseUrl: process.env.BEAR_AI_BASE_URL, apiKey: process.env.BEAR_AI_API_KEY, model: process.env.BEAR_AI_MODEL, prompt }) };
        },
        save: async generated => saveDraft(ROOT, { date: job.date, batch: job.batch, payload: generated.payload, inputHash: prepared.inputHash, model: process.env.BEAR_AI_MODEL, promptVersion: 'predict-v1' }),
        gates: async () => runGates({ repo: REPO, root: ROOT, draftFile: currentDraft(job.date, job.batch), date: job.date }),
        notify: async () => notify(process.env.BEAR_NOTIFY_WEBHOOK, `小熊 ${job.date} ${job.batch} 草稿待审`),
        notifyError: async error => notify(process.env.BEAR_NOTIFY_WEBHOOK, `小熊 ${job.date} ${job.batch} 失败: ${error.message}`)
      } });
    }
    return;
  }
  throw new Error('用法: cli.js collect | publish YYYY-MM-DD noon|evening|late|final VERSION | tick');
}
if (require.main === module) main().catch(error => { console.error(error.message); process.exit(1); });
module.exports = { main, collectAll, runFinal };
```

Run:

```bash
cd automation && npm test
node --check src/cli.js
```

Expected: 全部 PASS，CLI 语法检查通过。`tick` 不在本机直接运行，避免真实 AI/Supabase 调用。

- [ ] **Step 7: 提交**

```bash
git add automation/src/batches.js automation/src/pipeline.js automation/src/input.js automation/src/cli.js automation/prompts/predict.md automation/test/due.test.js automation/test/orchestration.test.js automation/test/input.test.js
git commit -m "feat: orchestrate bear cloud batches"
```

### Task 12: 上海 systemd 常驻、HTTPS 审核服务与重启恢复

**Files:**
- Create: `deploy/bear/bear-review.service`
- Create: `deploy/bear/bear-scheduler.service`
- Create: `deploy/bear/bear-scheduler.timer`
- Create: `deploy/bear/bear-collect.service`
- Create: `deploy/bear/bear-collect.timer`
- Create: `deploy/bear/bear.env.example`
- Modify: `automation/src/cli.js`

- [ ] **Step 1: 写 systemd 单元**

Write `deploy/bear/bear-review.service`:

```ini
[Unit]
Description=AI Bear HTTPS draft review
After=network-online.target
Wants=network-online.target

[Service]
Type=simple
User=bear
Group=bear
WorkingDirectory=/opt/bear-automation
Environment=NODE_ENV=production
Environment=BEAR_ROOT=/var/lib/bear-automation
EnvironmentFile=/etc/bear-automation/bear.env
ExecStart=/usr/local/bin/node /opt/bear-automation/automation/src/cli.js review
Restart=on-failure
RestartSec=5
NoNewPrivileges=true
PrivateTmp=true
ReadWritePaths=/var/lib/bear-automation

[Install]
WantedBy=multi-user.target
```

Write `deploy/bear/bear-scheduler.service`:

```ini
[Unit]
Description=AI Bear four-batch scheduler
After=network-online.target
Wants=network-online.target

[Service]
Type=oneshot
User=bear
Group=bear
WorkingDirectory=/opt/bear-automation
Environment=BEAR_ROOT=/var/lib/bear-automation
EnvironmentFile=/etc/bear-automation/bear.env
ExecStart=/usr/bin/flock -n /var/lib/bear-automation/scheduler.lock /usr/local/bin/node /opt/bear-automation/automation/src/cli.js tick
NoNewPrivileges=true
PrivateTmp=true
ReadWritePaths=/var/lib/bear-automation
```

Write `deploy/bear/bear-scheduler.timer`:

```ini
[Unit]
Description=Run bear scheduler every minute

[Timer]
OnCalendar=*-*-* *:*:00
Persistent=true
Unit=bear-scheduler.service

[Install]
WantedBy=timers.target
```

Write `deploy/bear/bear-collect.service`:

```ini
[Unit]
Description=AI Bear continuous source collection
After=network-online.target
Wants=network-online.target

[Service]
Type=oneshot
User=bear
Group=bear
WorkingDirectory=/opt/bear-automation
Environment=BEAR_ROOT=/var/lib/bear-automation
EnvironmentFile=/etc/bear-automation/bear.env
ExecStart=/usr/bin/flock -n /var/lib/bear-automation/collect.lock /usr/local/bin/node /opt/bear-automation/automation/src/cli.js collect
NoNewPrivileges=true
PrivateTmp=true
ReadWritePaths=/var/lib/bear-automation
```

Write `deploy/bear/bear-collect.timer`:

```ini
[Unit]
Description=Collect bear sources every ten minutes

[Timer]
OnCalendar=*-*-* *:0/10:00
Persistent=true
Unit=bear-collect.service

[Install]
WantedBy=timers.target
```

Write `deploy/bear/bear.env.example`:

```bash
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_KEY=replace-at-deploy
BEAR_AI_BASE_URL=https://your-openai-compatible-endpoint/v1
BEAR_AI_API_KEY=replace-at-deploy
BEAR_AI_MODEL=replace-at-deploy
BEAR_NOTIFY_WEBHOOK=
BEAR_REVIEW_TOKEN=replace-with-openssl-rand-hex-32
BEAR_REVIEW_TLS_KEY=/etc/bear-automation/review.key
BEAR_REVIEW_TLS_CERT=/etc/bear-automation/review.crt
BEAR_REVIEW_PORT=3443
```

- [ ] **Step 2: 给 CLI 增加 review 启动分支**

Add these imports to `automation/src/cli.js`:

```javascript
const { createReviewServer } = require('./review-server');
```

Add before the `publish` branch in `main()`:

```javascript
  if (command === 'review') {
    const server = createReviewServer({ root: ROOT, token: process.env.BEAR_REVIEW_TOKEN, keyFile: process.env.BEAR_REVIEW_TLS_KEY, certFile: process.env.BEAR_REVIEW_TLS_CERT });
    const port = Number(process.env.BEAR_REVIEW_PORT || 3443);
    server.listen(port, '0.0.0.0', () => console.log('HTTPS 审核服务监听 ' + port));
    return;
  }
```

Run: `cd automation && node --check src/cli.js && npm test`
Expected: 语法及全部离线测试 PASS；不启动真实服务。

- [ ] **Step 3: 在本机静态验证单元**

Run:

```bash
for f in deploy/bear/*.service deploy/bear/*.timer; do grep -q '^\[Unit\]' "$f" || exit 1; done
node --check automation/src/cli.js
```

Expected: 无输出且退出码 0。`systemd-analyze verify` 必须在上海主机执行，不能把本机无 systemd 当作验证通过。

- [ ] **Step 4: 上海预检与部署**

获得用户对远端变更的明确批准后执行：

```bash
ssh root@43.143.88.104 'node --version; command -v flock; command -v openssl; systemctl --version | head -1; df -h /var/lib; systemctl is-active mt5-engine-live bear-proxy'
```

Expected: Node 22.x、`flock/openssl/systemd` 存在、磁盘空间充足；记录 MT5 和 bear-proxy 原状态。若 Node 不是 22，先在 `/opt/node22` 安装 Node 22 并把单元中的 `/usr/local/bin/node` 改成实际绝对路径。

Then:

```bash
ssh root@43.143.88.104 'set -e; id bear >/dev/null 2>&1 || useradd --system --home /var/lib/bear-automation --shell /usr/sbin/nologin bear; mkdir -p /opt/bear-automation /var/lib/bear-automation /etc/bear-automation; chown -R bear:bear /var/lib/bear-automation; chmod 750 /var/lib/bear-automation; chmod 750 /etc/bear-automation'
```

Deploy only tracked source files plus the enumerated current tools, then run `cd /opt/bear-automation/automation && npm ci && npm test`。从 `bear.env.example` 创建 `/etc/bear-automation/bear.env`，填入独立凭据，`chmod 600`，且不把文件内容输出到日志。

Create a private review certificate:

```bash
ssh root@43.143.88.104 'openssl req -x509 -newkey rsa:3072 -nodes -days 825 -subj "/CN=43.143.88.104" -keyout /etc/bear-automation/review.key -out /etc/bear-automation/review.crt; chmod 600 /etc/bear-automation/review.key'
```

Only open the review port to the user's current management IP in the cloud security group; do not use `0.0.0.0/0` inbound.

- [ ] **Step 5: 启动、杀进程和整机恢复演练**

Copy the unit files from the deployed absolute directory; any copy or verification error must stop the deployment:

```bash
ssh root@43.143.88.104 'set -e; cp /opt/bear-automation/deploy/bear/bear-*.service /opt/bear-automation/deploy/bear/bear-*.timer /etc/systemd/system/; systemd-analyze verify /etc/systemd/system/bear-*.service /etc/systemd/system/bear-*.timer; systemctl daemon-reload; systemctl enable --now bear-review.service bear-scheduler.timer bear-collect.timer; systemctl is-active bear-review.service bear-scheduler.timer bear-collect.timer'
```

Expected: 三项均为 `active`。随后执行：

```bash
ssh root@43.143.88.104 'pid=$(systemctl show -p MainPID --value bear-review.service); kill "$pid"; sleep 7; systemctl is-active bear-review.service; systemctl show -p MainPID,NRestarts bear-review.service; systemctl is-active mt5-engine-live bear-proxy'
```

Expected: review 服务自动恢复且 NRestarts 增加；MT5/bear-proxy 保持 active。整机重启只在用户另行批准维护窗口后执行。

- [ ] **Step 6: 提交部署文件**

```bash
git add deploy/bear automation/src/cli.js
git commit -m "ops: add bear cloud systemd services"
```

### Task 13: 两日影子运行、单写入方切换和回退验收

**Files:**
- Modify: `tools/_suite_run.sh`
- Modify outside the git repository: `C:/Users/Administrator/AGENTS/08-football.md`
- Modify outside the git repository: `C:/Users/Administrator/AGENTS.md`

- [ ] **Step 1: 补齐总测试套件中的现有漏项和 automation**

Replace the loop list in `tools/_suite_run.sh` with:

```bash
for t in test/stats.test.js test/mini_judge.test.js test/slot8.test.js test/ah_multi.test.js test/ah_moves.test.js \
         test/check_daily_locked.test.js test/check_daily_fund_none.test.js test/check_daily_locked_handicap.test.js \
         tools/check_daily.js tools/_smoke_ne.js tools/_smoke_parity.js tools/_smoke_stars.js \
         tools/_smoke_site_render.js tools/_smoke_live_odds.js tools/check_lq.js \
         tools/_smoke_basket_isolate.js tools/_smoke_basket_direction.js tools/_smoke_mini_page.js \
         tools/_smoke_mini_score.js tools/_smoke_mini_settle.js tools/_smoke_mini_slip.js tools/_smoke_mini_betsedit.js; do
```

Keep the existing result collection and exit-code logic unchanged. Run the online-dependent `_smoke_mini_api.js` and `_smoke_mini_cloudfn.js` separately in staging, not as offline gates.

Run:

```bash
bash tools/_suite_run.sh
cd automation && npm test
```

Expected: `SUITE_FAIL=0` 且 automation 全部 PASS；若 `test/ah_moves.test.js` 因快照保留窗跳过，记录跳过原因，并单独提供固定 fixture 后重跑。

- [ ] **Step 2: 启动影子运行，不开放正式发布**

On Shanghai, keep `bear-review.service`, `bear-scheduler.timer`, `bear-collect.timer` active，但只使用独立测试 Supabase 项目或不执行 `publish`。连续覆盖至少两个完整运行日，逐批保存：

```bash
ssh root@43.143.88.104 'find /var/lib/bear-automation/drafts -name "*.json" -printf "%p %s bytes\n"; journalctl -u bear-scheduler.service -u bear-collect.service --since "2 days ago" --no-pager | grep -E "失败|Error|blocked" || true'
```

Expected: 每日 noon/evening/late/final 四批均有记录；失败有明确原因，不存在空 payload 或手工日期脚本。将草稿与人工同日版本对照，核对场次、方向、双选、产品、金额和复盘数字。

- [ ] **Step 3: 验收审核和正式发布隔离**

- 未点审核前，公开网站和小程序不得出现草稿。
- 审核后 `publishApproved` 必须重跑门禁并回读。
- 人为修改已审核草稿内容，发布必须因 hash 不一致失败。
- 对测试日执行一次 `rollbackPublication`，回读必须与发布前版本一致。
- 模拟 AI 503、国内源 503、Supabase 失败和重复 `tick`，均不得发布或重复生成版本。

- [ ] **Step 4: 经用户批准后切换唯一写入方**

先备份本机任务定义、东京 crontab、`watch.sh` 和当前 Supabase 日数据。随后：

1. 停用本机 `FootballCqRelay` 的写回/自动分析部分。
2. 停用东京 `watch.sh` 的 Supabase 正式同步，保留只读快照或备用赛果采集。
3. 启用上海正式发布命令和审核入口。
4. 用一个非公开测试日验证“审核 → 发布 → 回读 → 回滚”全链。
5. 再用当日真实批次切换，观察公开网站、小程序和 Supabase 数据一致。

不得在旧本机/东京写入仍运行时宣布单写入方完成。

- [ ] **Step 5: 记录项目状态和回退入口**

Update `C:/Users/Administrator/AGENTS/08-football.md` with the actual deployed unit names, server paths, four-batch schedule, verification results and rollback command. Refresh the project status row in `C:/Users/Administrator/AGENTS.md` only with verified results. These two memory files are outside the site git repository and are not included in its commit. Do not record secrets or review tokens.

Rollback:

```bash
ssh root@43.143.88.104 'systemctl disable --now bear-scheduler.timer bear-collect.timer; systemctl stop bear-review.service'
```

Restore the previously backed-up local/Tokyo jobs only after confirming Shanghai has stopped writing. Restore a formal day only with `rollbackPublication` and a successful Supabase readback.

- [ ] **Step 6: 提交仓库内测试入口**

```bash
git add tools/_suite_run.sh
git commit -m "test: complete bear regression suite"
```

## 最终验收命令

```bash
node --test test/*.test.js
cd automation && npm test
cd .. && node --check automation/src/cli.js
```

Expected: 全部 PASS。云端另行验证四批时间表、审核隔离、正式发布回读、杀进程恢复、整机重启恢复、回滚和旧链停用；本机离线测试绿不等于这些云端验收已经完成。
