/* 11-21 池比分盯梢: 19 场(周六004-022; 003 大阪 15:00 建池时已近开球剔除)
   ESPN 主通道(aus.1/eng.1/eng.2/ita.1/ger.1/ned.1/esp.1/fra.1, date=20261121) + 出奇比分兜底。
   用法: node tools/_live1121.js [--probe] */
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const file = path.join(__dirname, '..', 'data', 'predictions.js');
const SKILL = path.join(process.env.HOME || process.env.USERPROFILE, '.agents', 'skills', 'football-result-collect', 'espn_score.js');
const probe = process.argv.includes('--probe');
const LEAGUES = {
  '周六004': 'aus.1',
  '周六005': 'eng.1',
  '周六006': 'eng.2',
  '周六007': 'ita.1',
  '周六008': 'ger.1',
  '周六009': 'ger.1',
  '周六010': 'ger.1',
  '周六011': 'ger.1',
  '周六012': 'eng.1',
  '周六013': 'eng.1',
  '周六014': 'eng.1',
  '周六015': 'eng.1',
  '周六016': 'eng.1',
  '周六017': 'ned.1',
  '周六018': 'ita.1',
  '周六019': 'eng.1',
  '周六020': 'ger.1',
  '周六021': 'esp.1',
  '周六022': 'fra.1'
};
const TEAM = {
  '布里斯班狮吼': 'Brisbane Roar',
  '悉尼FC': 'Sydney FC',
  '曼城': 'Manchester City',
  '富勒姆': 'Fulham',
  '米尔沃尔': 'Millwall',
  '女王公园巡游者': 'Queens Park Rangers',
  '科莫': 'Como',
  '卡利亚里': 'Cagliari',
  '门兴格拉德巴赫': 'Gladbach',
  '多特蒙德': 'Borussia Dortmund',
  '埃尔沃斯贝格': 'Elversberg',
  '弗赖堡': 'Freiburg',
  '法兰克福': 'Eintracht Frankfurt',
  '霍芬海姆': 'Hoffenheim',
  '柏林联合': 'Union Berlin',
  'RB莱比锡': 'RB Leipzig',
  '伯恩茅斯': 'Bournemouth',
  '诺丁汉森林': 'Nottingham Forest',
  '托特纳姆热刺': 'Tottenham Hotspur',
  '伊普斯维奇': 'Ipswich Town',
  '阿斯顿维拉': 'Aston Villa',
  '桑德兰': 'Sunderland',
  '考文垂': 'Coventry City',
  '水晶宫': 'Crystal Palace',
  '切尔西': 'Chelsea',
  '利兹联': 'Leeds United',
  '奈梅亨': 'NEC Nijmegen',
  '埃因霍温': 'PSV Eindhoven',
  '帕尔马': 'Parma',
  '罗马': 'Roma',
  '纽卡斯尔联': 'Newcastle United',
  '阿森纳': 'Arsenal',
  '沙尔克04': 'Schalke 04',
  '斯图加特': 'Stuttgart',
  '塞维利亚': 'Sevilla',
  '皇家贝蒂斯': 'Real Betis',
  '摩纳哥': 'Monaco',
  '欧塞尔': 'Auxerre'
};
const ESPN_DATE = {};
for (const id of Object.keys(LEAGUES)) ESPN_DATE[id] = '20261121';
function runEspn(lg, date, home, away) {
  if (!lg) return null;
  try {
    const out = execSync(`node "${SKILL}" find ${lg} ${date} "${home}" "${away}"`, { encoding: 'utf8', timeout: 30000 });
    const m = out.match(/(\d+)\s*-\s*(\d+)/);
    if (/FULL_TIME|FT|FINAL/.test(out) && m) return { home: +m[1], away: +m[2] };
    return null;
  } catch (e) { return null; }
}
function cqSnap() {
  const p = path.join(__dirname, 'cq_1121.json');
  if (!fs.existsSync(p) || Date.now() - fs.statSync(p).mtimeMs > 3 * 3600e3) {
    try { execSync('node "' + path.join(__dirname, '_cq_fetch.js') + '" 1120', { timeout: 60000 }); } catch (e) {}
  }
  try { return JSON.parse(fs.readFileSync(p, 'utf8')).matches || []; } catch (e) { return []; }
}
function cqScore(mm) {
  const rows = cqSnap().filter(r => {
    if (String(r.status) !== '30') return false;
    const t = String(r.time || '');
    const dayOk = t.startsWith('2026-11-21') ? Number(t.slice(11, 13)) >= 12 : t.startsWith('2026-11-21') ? Number(t.slice(11, 13)) < 12 : false;
    if (!dayOk) return false;
    const sc = r.score || (r.hs != null && r.as != null ? r.hs + '-' + r.as : null);
    if (!sc || !/^\d+-\d+$/.test(String(sc))) return false;
    return String(r.label) === mm.id || (String(r.home).indexOf(mm.home) >= 0 && String(r.away).indexOf(mm.away) >= 0);
  });
  for (const r of rows) {
    const sc = r.score || (r.hs + '-' + r.as);
    return { home: +String(sc).split('-')[0], away: +String(sc).split('-')[1] };
  }
  return null;
}
function main() {
  const code = fs.readFileSync(file, 'utf8');
  const m = code.match(/^([\s\S]*?)(const PREDICTION_DAYS\s*=\s*)([\s\S]*?)(;\s*\n\s*if \(typeof module[\s\S]*)$/);
  if (!m) { console.error('parse failed'); process.exit(1); }
  const days = JSON.parse(m[3]), day = days.find(d => d.date === '2026-11-21');
  if (!day) { console.error('no day'); process.exit(1); }
  let filled = 0;
  for (const mm of day.matches) {
    if (mm.finalScore) continue;
    const lg = LEAGUES[mm.id];
    let sc = null;
    if (lg && TEAM[mm.home] && TEAM[mm.away]) sc = runEspn(lg, ESPN_DATE[mm.id], TEAM[mm.home], TEAM[mm.away]);
    if (!sc) sc = cqScore(mm);
    if (sc) { mm.finalScore = sc.home + '-' + sc.away; filled++; console.log(mm.id, mm.home, 'vs', mm.away, '=>', sc.home + '-' + sc.away); }
    else if (probe) console.log('[probe]', mm.id, mm.home, 'vs', mm.away);
  }
  if (filled) {
    fs.writeFileSync(file, m[1] + m[2] + JSON.stringify(days, null, 1) + m[4], 'utf8');
    console.log('✓ 回填 ' + filled + ' 场');
  } else console.log('无新赛果');
}
main();
