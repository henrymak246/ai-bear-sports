/* 11-23 池比分盯梢: 15 场(竞彩周一001-008 + 北单 7 场补足)
   ESPN 主通道(date=20261123, ESPN 赛历日) + 出奇比分兜底；周一002 官方仅开让球盘。
   用法: node tools/_live1123.js [--probe] */
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const file = path.join(__dirname, '..', 'data', 'predictions.js');
const SKILL = path.join(process.env.HOME || process.env.USERPROFILE, '.agents', 'skills', 'football-result-collect', 'espn_score.js');
const probe = process.argv.includes('--probe');
const LEAGUES = {
  '周一001': 'swe.1', '周一002': 'swe.1', '周一003': 'ita.1', '周一004': 'fra.2',
  '周一005': 'eng.1', '周一006': 'esp.1', '周一007': 'bra.1', '周一008': 'usa.1',
  '北单314': 'den.1', '北单317': 'rou.1', '北单321': 'esp.2', '北单323': 'fra.2',
  '北单327': 'arg.1', '北单328': 'bra.1', '北单330': 'bra.1'
};
const TEAM = {
  '厄格里特': 'Örgryte', '卡尔马': 'Kalmar', '哈马比': 'Hammarby', '哥德堡': 'IFK Göteborg',
  '蒙扎': 'Monza', '佛罗伦萨': 'Fiorentina', '索肖': 'Sochaux', '敦刻尔克': 'Dunkerque',
  '布伦特福德': 'Brentford', '埃弗顿': 'Everton', '莱万特': 'Levante', '埃尔切': 'Elche',
  '博塔弗戈': 'Botafogo', '圣保罗': 'São Paulo', '圣路易斯城': 'St. Louis', '洛杉矶FC': 'LAFC',
  '布隆德比': 'Brøndby', '中日德兰': 'FC Midtjylland', '塞普西': 'Sepsi', '布加勒斯特快速': 'Rapid Bucuresti',
  '休达': 'Ceuta', '阿尔梅里亚': 'Almería', '南特': 'Nantes', '格勒诺布尔': 'Grenoble',
  '拉普拉塔体操': 'Gimnasia La Plata', '纽维尔老男孩': "Newell's Old Boys",
  '巴西国际': 'Internacional', '维多利亚': 'Vitória', '桑托斯': 'Santos', '格雷米奥': 'Grêmio'
};
const ESPN_DATE = {};
for (const id of Object.keys(LEAGUES)) ESPN_DATE[id] = '20261123';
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
  const p = path.join(__dirname, 'cq_1123.json');
  if (!fs.existsSync(p) || Date.now() - fs.statSync(p).mtimeMs > 3 * 3600e3) {
    try { execSync('node "' + path.join(__dirname, '_cq_fetch.js') + '" 1123', { timeout: 60000 }); } catch (e) {}
  }
  try { return JSON.parse(fs.readFileSync(p, 'utf8')).matches || []; } catch (e) { return []; }
}
function cqScore(mm) {
  const rows = cqSnap().filter(r => {
    if (String(r.status) !== '30') return false;
    const t = String(r.time || '');
    const dayOk = t.startsWith('2026-11-23') ? Number(t.slice(11, 13)) >= 12 : t.startsWith('2026-11-24') ? Number(t.slice(11, 13)) < 12 : false;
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
  const days = JSON.parse(m[3]), day = days.find(d => d.date === '2026-11-23');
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
