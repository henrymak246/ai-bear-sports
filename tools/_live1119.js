/* 11-19 池比分盯梢: 6 场(巴甲 3 + 美职外卡 2 + 丹甲 1, 明晨 11-20 02:00-11:00 开球)
   ESPN 主通道(bra.1 / usa.1 / den.2 待 probe; 开球=北京 11-20 凌晨至午前=当地 11-19, ESPN date=20261119)
   +出奇比分兜底(26116 期 label)。
   用法: node tools/_live1119.js [--probe] */
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const file = path.join(__dirname, '..', 'data', 'predictions.js');
const SKILL = path.join(process.env.HOME || process.env.USERPROFILE, '.agents', 'skills', 'football-result-collect', 'espn_score.js');
const probe = process.argv.includes('--probe');
const LEAGUES = {
  '周四001': 'bra.1', '北单026': 'bra.1', '周四002': 'bra.1',
  '周四003': 'usa.1', '周四004': 'usa.1',
  '北单024': 'den.2'
};
const TEAM = {
  '维多利亚': 'Vitória', '布拉干蒂诺RB': 'Red Bull Bragantino',
  '瓦斯科达伽马': 'Vasco da Gama', '巴西国际': 'Internacional',
  '圣保罗': 'São Paulo', '弗鲁米嫩塞': 'Fluminense',
  '奥兰多城': 'Orlando City', '辛辛那提FC': 'FC Cincinnati',
  '西雅图海湾人': 'Seattle Sounders', '皇家盐湖城': 'Real Salt Lake',
  '弗雷德里西亚': 'Fredericia', '希勒罗德': 'Hillerød'
};
const ESPN_DATE = {};
for (const id of Object.keys(LEAGUES)) ESPN_DATE[id] = '20261119';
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
  const p = path.join(__dirname, 'cq_1119.json');
  if (!fs.existsSync(p) || Date.now() - fs.statSync(p).mtimeMs > 3 * 3600e3) {
    try { execSync('node "' + path.join(__dirname, '_cq_fetch.js') + '" 1119', { timeout: 60000 }); } catch (e) {}
  }
  try { return JSON.parse(fs.readFileSync(p, 'utf8')).matches || []; } catch (e) { return []; }
}
function cqScore(mm) {
  const rows = cqSnap().filter(r => {
    if (String(r.status) !== '30') return false;
    const t = String(r.time || '');
    const dayOk = t.startsWith('2026-11-19') ? Number(t.slice(11, 13)) >= 12 : t.startsWith('2026-11-20') ? Number(t.slice(11, 13)) < 12 : false;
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
  const days = JSON.parse(m[3]), day = days.find(d => d.date === '2026-11-19');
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
