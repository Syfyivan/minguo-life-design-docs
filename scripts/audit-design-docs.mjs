import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const authoritativeDocs = [
  '当前权威设计.md',
  '正式游戏设计圣经.md',
  '完整版内容规模与生产蓝图.md',
  '数值与数据规范.md',
  '十八类出生家庭与四十八人生领域.md',
  '四十八领域转入转出与后半生承接矩阵.md',
  '正式制作交接清单.md',
  '弹性四季时间轴、城埠自由沙盒与危机微距设计.md',
  '经济账本、币制通胀与企业经营数值设计.md',
  '核心玩法节奏、多回合目标与趣味性设计.md',
  '主体自主决策与动态关系网设计.md',
  '内容创作Schema、文本语法与去公文体写作指南.md',
  '文字版与正式版UI-UX信息架构规范.md',
  '平衡模型、随机种子验收与试玩迭代协议.md',
  '旧三家庭完整内容包-苏北江南上海.md',
  '职业阶层流动与企业成长设计.md',
  '具体生活与人物连续性设计.md',
  '性别、婚家与时代处境设计.md',
  '公共生活与政治参与设计.md',
  '完整人生与1949后半生设计.md',
  '千级事件架构与具体生活写作标准.md',
  '一生内容密度与复玩标准.md',
  '史实审校与虚构标记规范.md',
  '文字版可试玩验收规格.md',
];

const errors = [];

function check(condition, message) {
  if (!condition) errors.push(message);
}

// 1. All authoritative docs exist and declare v3.0.0 / v4.0.0 / v5.0.0 / v6.0.0
const v6RequiredDocs = new Set([
  '当前权威设计.md',
  '数值与数据规范.md',
  '正式制作交接清单.md',
  '公共生活与政治参与设计.md',
]);
const v5RequiredDocs = new Set([
  '弹性四季时间轴、城埠自由沙盒与危机微距设计.md',
  '核心玩法节奏、多回合目标与趣味性设计.md',
  '文字版与正式版UI-UX信息架构规范.md',
  '经济账本、币制通胀与企业经营数值设计.md',
  '性别、婚家与时代处境设计.md',
]);
for (const doc of authoritativeDocs) {
  const full = path.join(root, doc);
  check(fs.existsSync(full), `Missing authoritative doc: ${doc}`);
  if (!fs.existsSync(full)) continue;
  const content = fs.readFileSync(full, 'utf8');
  const head = content.split(/\r?\n/).slice(0, 12).join('\n');
  if (v6RequiredDocs.has(doc)) {
    check(/6\.\d+\.\d+|design-v6\.\d/.test(head), `Version header not upgraded to v6.x in ${doc}`);
  } else if (v5RequiredDocs.has(doc)) {
    check(/[56]\.\d+\.\d+|design-v[56]\.\d/.test(head), `Version header not upgraded to v5/v6 in ${doc}`);
  } else {
    check(/[3456]\.\d+\.\d+|design-v[3456]\.\d/.test(head), `Version header not upgraded to v3/v4/v5/v6 in ${doc}`);
  }
  check(!/勝情配乐|史实铆点/.test(content), `Found legacy typo in ${doc}`);
  check(!/current-schema-4|当前文字版\s*`?v0\.7\.1`?/.test(content), `Found stale v0.7.1 / schema-4 claim in ${doc}`);
}

// 2. Check all 18 families and 48 domains are present in key registries
const dataSpec = fs.readFileSync(path.join(root, '数值与数据规范.md'), 'utf8');
for (const key of ['subeipoor', 'subeiartisans', 'jiangnansilkwater', 'jiangnanshen', 'shanghailabor', 'shanghaigongshang', 'northchinadroughtfarm', 'tianjinclerks', 'northeastsettlers', 'northeastrailworkers', 'hankouport', 'hankoucommerce', 'guangdongqiaoxiang', 'guangdongcoastal', 'southwestwarworkers', 'sichuanmedicine', 'guanzhongirrigation', 'xianartisans']) {
  check(dataSpec.includes(key), `数值与数据规范.md missing familyKey: ${key}`);
}
for (const dest of ['mainland', 'hong-kong', 'taiwan', 'macau', 'southeast-asia', 'overseas', 'in-motion', 'unsettled']) {
  check(dataSpec.includes(dest), `数值与数据规范.md missing post1949Choice: ${dest}`);
}
for (const stat of ['knowledge', 'fame', 'relation', 'position']) {
  check(dataSpec.includes('`' + stat + '`'), `数值与数据规范.md missing unified runtime stat key: ${stat}`);
}

const matrix = fs.readFileSync(path.join(root, '四十八领域转入转出与后半生承接矩阵.md'), 'utf8');
for (let i = 1; i <= 48; i += 1) {
  const code = `D${String(i).padStart(2, '0')}`;
  check(matrix.includes(`| ${code} `), `四十八领域转入转出与后半生承接矩阵.md missing row for ${code}`);
}

const handoff = fs.readFileSync(path.join(root, '正式制作交接清单.md'), 'utf8');
for (let i = 1; i <= 18; i += 1) {
  const code = `F${String(i).padStart(2, '0')}`;
  check(handoff.includes(code), `正式制作交接清单.md missing family ${code}`);
}

// 3. Check README.md & design-content.html link integrity
const readme = fs.readFileSync(path.join(root, 'README.md'), 'utf8');
const html = fs.readFileSync(path.join(root, 'design-content.html'), 'utf8');
for (const doc of authoritativeDocs) {
  check(readme.includes(doc), `README.md missing reference to ${doc}`);
  const htmlTarget = doc.replace(/\.md$/, '.html');
  check(html.includes(`href="${htmlTarget}"`), `design-content.html missing card link to ${htmlTarget}`);
}

// Check all markdown relative links in README.md and 当前权威设计.md resolve
for (const indexFile of ['README.md', '当前权威设计.md', '正式制作交接清单.md']) {
  const text = fs.readFileSync(path.join(root, indexFile), 'utf8');
  for (const match of text.matchAll(/\]\(([^)#]+\.md)\)/g)) {
    const target = match[1];
    if (/^https?:\/\//.test(target)) continue;
    check(fs.existsSync(path.join(root, target)), `Broken link in ${indexFile}: ${target}`);
  }
}

// Check all .html links in design-content.html map to existing .md or .html
for (const match of html.matchAll(/href="([^"]+\.html)"/g)) {
  const target = match[1];
  const mdEquivalent = target.replace(/\.html$/, '.md');
  check(fs.existsSync(path.join(root, target)) || fs.existsSync(path.join(root, mdEquivalent)), `Broken site link in design-content.html: ${target}`);
}

if (errors.length) {
  console.error(`Design docs audit FAILED with ${errors.length} issue(s):`);
  for (const err of errors) console.error(' -', err);
  process.exit(1);
}

console.log(`Design docs audit PASSED (${authoritativeDocs.length} authoritative v6.0.0/v5.0.0/v4.0.0/v3.0.0 docs, 18 families, 48 domains, 0 broken links, 0 stale contradictions).`);
