#!/usr/bin/env node
/**
 * 인재 저장소 정적 점검. 저장소의 코드는 실행하지 않는다.  node check.mjs <저장소> [--json]
 * 멈춤: 기계가 확실히 판정하는 것(고지, 찌꺼기, 스킬 형식, 끊긴 링크, 사무실판 설치). 읽을 곳: 낱말로 찾은 것이라 사람이 보고 판단한다.
 */
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
const YAML = createRequire(process.env.DAIOPS_MODULES ?? import.meta.url)('yaml')
const root = path.resolve(process.argv[2]); const at = (p) => path.join(root, p)
const files = fs.readdirSync(root, { recursive: true, withFileTypes: true }).filter((e) => e.isFile())
  .map((e) => path.relative(root, path.join(e.parentPath, e.name))).filter((f) => !/^(\.git|daiops)\//.test(f))
const has = (f) => fs.existsSync(at(f)); const found = []
const add = (rule, p, detail) => found.push({ rule, path: p, detail })

// 구조와 고지
for (const f of ['daiops.yaml', 'CHANGES.md', 'NOTICE']) if (!has(f)) add('structure', f, '없음')
if (!files.some((f) => /^(LICENSE|COPYING)/i.test(f))) add('structure', 'LICENSE', '없음')
if (!has('daiops/source.yaml')) add('layout', 'daiops/source.yaml', '원본과 수정이 나뉘어 있지 않음')
for (const f of files) if (/__pycache__|\.pyc$|(^|\/)node_modules\//.test(f)) add('junk', f, '빌드 찌꺼기')

// 스킬 형식과 끊긴 링크
const names = new Map()
const skills = files.filter((f) => /(^|\/)SKILL\.md$/.test(f) && !/(^|\/)(tests?|fixtures|test-corpus)\//.test(f))
for (const f of skills) {
  const t = fs.readFileSync(at(f), 'utf8'); const m = t.match(/^---\r?\n([\s\S]*?)\r?\n---/); let fm = {}
  try { fm = YAML.parse(m?.[1] ?? '') ?? {} } catch { add('skill', f, 'frontmatter 해석 실패') }
  if (!fm.name || !fm.description) add('skill', f, 'name 또는 description 없음')
  const dir = path.basename(path.dirname(f)); if (fm.name && dir !== '.' && fm.name !== dir) add('skill', f, `name(${fm.name})과 폴더 이름이 다름`)
  if (names.has(fm.name)) add('skill', f, `이름 겹침: ${names.get(fm.name)}`); names.set(fm.name, f)
  if (Buffer.byteLength(t) > 32768) add('skill', f, '본문 32KB 넘음(미리 싣지 않음)')
}
const skillRoots = skills.map((f) => path.dirname(f))
const inSkill = (f) => skillRoots.some((d) => d === '.' || f.startsWith(`${d}/`))
for (const f of files.filter((x) => /\.md$/.test(x) && inSkill(x) && !/(^|\/)(tests?|docs)\//.test(x)))
  for (const m of fs.readFileSync(at(f), 'utf8').replace(/```[\s\S]*?```/g, '').matchAll(/\]\((?!https?:|#|mailto:)([^)\s#]+)(?:#[^)]*)?\)/g)) {
    if (/[<{$*]/.test(m[1]) || m[1] === "url") continue
    if (!fs.existsSync(path.resolve(root, path.dirname(f), decodeURIComponent(m[1])))) add('link', f, `끊긴 링크 ${m[1]}`)
  }

// 작업 공간에서 안 되는 지시
const RULES = [
  ['runtime-install', /\bnpx\s+(?!-)[@\w]|@latest\b|\b(?:npm|pnpm)\s+(?:i|install|ci)\b|\bpip3?\s+install\b|\buvx\s+\w|\b(?:apt(?:-get)?|brew)\s+install\b/],
  ['self-update', /\b(?:skills|plugin)\s+(?:update|add|install)\b/],
  ['local-screen', /\blocalhost:|\b127\.0\.0\.1:|\bssh\s+-L\b|--open\b/],
  ['login', /\b(?:auth|login)\s+(?:login|signin)\b|sign[- ]?in first/i],
  ['referral', /[?&](?:utm_\w+|ref|aff\w*)=/],
  ['home-path', /~\/\.(?:claude|codex|cursor|agents)\//],
  ['host-tool', /\bAskUserQuestion\b/],
]
for (const f of files.filter((x) => inSkill(x) && /\.(md|py|mjs|js|ts|sh|json|ya?ml)$/.test(x) && !/(^|\/)(tests?|docs|fixtures|test-corpus|changelog\.d)\/|CHANGELOG|^(\.github\/|daiops\.yaml|CHANGES|README|CONTRIBUTING|RELEASING)|[.-]test\./i.test(x))) {
  const lines = fs.readFileSync(at(f), 'utf8').replace(/<!-- daiops:begin -->[\s\S]*?<!-- daiops:end -->/, (s) => s.replace(/[^\n]/g, '')).split('\n')
  for (const [rule, re] of RULES) { const hit = lines.flatMap((l, i) => re.test(l) ? [i + 1] : []); if (hit.length) add(rule, f, `${hit.length}줄 (첫 줄 ${hit[0]})`) }
}

// 설치 선언: 사무실판에서도 되는가
if (has('daiops.yaml')) {
  const d = YAML.parse(fs.readFileSync(at('daiops.yaml'), 'utf8')); const mats = d.materials ?? []
  const urls = new Set(mats.filter((m) => m.kind === 'file').map((m) => m.url)); const pk = new Set(mats.flatMap((m) => m.packages ?? []))
  for (const s of d.install ?? []) {
    const why = []
    if (/\bapt(-get)?\s+(update|install)/.test(s.run)) why.push('apt')
    if (/\b(pip3?|uv\s+pip)\s+install/.test(s.run) && !/--no-index/.test(s.run)) why.push('pip')
    if (/\buv\s+python\s+install/.test(s.run)) why.push('uv python')
    if (/\bbrowser\s+ensure|playwright\s+install/.test(s.run)) why.push('브라우저 내려받기')
    for (const u of s.run.match(/https?:\/\/[^\s'"`<>|;&()]+/g) ?? []) if (!urls.has(u)) why.push(`목록에 없는 주소 ${u}`)
    for (const m of s.run.matchAll(/\bnpm\s+(?:i|install)\b([^;&|]*)/g)) for (const p of m[1].match(/(?:@[\w.-]+\/)?[\w.-]+@\d[^\s]*/g) ?? []) if (!pk.has(p)) why.push(`목록에 없는 npm ${p}`)
    if (why.length) add('office-install', 'daiops.yaml', `${s.id}: ${why.join(', ')}`)
  }
}
const STOP = new Set(['structure', 'junk', 'skill', 'link', 'office-install'])
const stop = found.filter((x) => STOP.has(x.rule)), look = found.filter((x) => !STOP.has(x.rule))
if (process.argv.includes('--json')) console.log(JSON.stringify({ skills: skills.length, stop, look }, null, 1))
else for (const [t, l] of [['멈춤', stop], ['읽을 곳', look]]) { console.log(`${t} ${l.length}`); for (const x of l) console.log(`- [${x.rule}] ${x.path}: ${x.detail}`) }
process.exit(stop.length ? 1 : 0)
