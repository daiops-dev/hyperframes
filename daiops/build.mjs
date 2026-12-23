#!/usr/bin/env node
/**
 * 원본 + daiops/ 덧댐 → 인재 저장소 트리. 모든 fork 가 같은 파일을 쓴다(저장소마다 다른 것은 daiops/ 안의 선언뿐).
 *   node build.mjs <원본 체크아웃> <daiops 폴더> <결과 폴더>
 * 원본을 고치지 않고 새 폴더에 만든다. 하나라도 어긋나면 멈춘다: 원본 커밋, 고칠 문장의 맞은 수, 덧붙일 파일의 충돌.
 */
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { createRequire } from 'node:module'
const YAML = createRequire(process.env.DAIOPS_MODULES ?? import.meta.url)('yaml')

const [up, ours, out] = process.argv.slice(2).map((p) => path.resolve(p))
if (!out) { console.error('usage: build.mjs <upstream> <daiops dir> <out>'); process.exit(2) }
const read = (p) => fs.readFileSync(p, 'utf8')
const src = YAML.parse(read(path.join(ours, 'source.yaml')))
const patches = fs.existsSync(path.join(ours, 'patches.yaml')) ? YAML.parse(read(path.join(ours, 'patches.yaml'))) : []
const problems = []

const head = execFileSync('git', ['-C', up, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim()
if (head !== src.commit) problems.push(`원본 커밋이 다름: ${head} (선언 ${src.commit})`)

// 1. 남길 것만 복사. git 이 아는 파일만 본다(작업 찌꺼기, __pycache__ 가 섞이지 않게)
fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true })
const all = execFileSync('git', ['-C', up, 'ls-files', '-z'], { encoding: 'utf8' }).split('\0').filter(Boolean)
const under = (f, dirs) => dirs.some((d) => f === d || f.startsWith(`${d.replace(/\/$/, '')}/`))
for (const k of src.keep) if (!all.some((f) => under(f, [k]))) problems.push(`keep 이 원본에 없음: ${k}`)
const kept = all.filter((f) => under(f, src.keep) && !under(f, src.drop ?? []))
for (const f of kept) {
  if (fs.lstatSync(path.join(up, f)).isSymbolicLink()) { problems.push(`심볼릭 링크는 옮기지 않음: ${f}`); continue }
  fs.mkdirSync(path.dirname(path.join(out, f)), { recursive: true }); fs.copyFileSync(path.join(up, f), path.join(out, f))
}

// 2. 고칠 문장. find 는 글자 그대로, regex 는 정규식. file 은 맞은 수가 expect 와 같아야 하고,
//    files(폴더)는 여러 파일을 한꺼번에 고친다. 맞은 수가 0 이면 멈춘다
const rows = []
const TEXT = /\.(md|mjs|js|cjs|ts|sh|py|txt|json|ya?ml|html)$/
for (const p of patches) {
  const re = p.regex ? new RegExp(p.regex, p.flags ?? 'gm') : null
  const swap = (t) => re ? [t.match(re)?.length ?? 0, t.replace(re, () => p.replace)] : [t.split(p.find).length - 1, t.split(p.find).join(p.replace)]
  const targets = p.files ? kept.filter((f) => under(f, [p.files]) && TEXT.test(f)) : [p.file]
  let n = 0, touched = 0
  for (const f of targets) {
    const file = path.join(out, f)
    if (!fs.existsSync(file)) { problems.push(`${p.id}: 파일 없음 ${f}`); continue }
    const [k, text] = swap(read(file)); if (!k) continue
    fs.writeFileSync(file, text); n += k; touched++
  }
  if (p.files && p.expect === undefined ? n === 0 : n !== (p.expect ?? 1)) problems.push(`${p.id}: ${n}곳 맞음, 기대 ${p.expect ?? (p.files ? '1 이상' : 1)} (${p.files ?? p.file})`)
  rows.push({ ...p, n, touched })
}
for (const x of src.forbid ?? []) for (const f of kept.filter((k) => TEXT.test(k))) if (new RegExp(x.regex, 'i').test(read(path.join(out, f)))) problems.push(`남으면 안 되는 문장: ${x.why} (${f})`)

// 3. 스킬마다 작업 공간 규칙(frontmatter 바로 뒤)
const rules = path.join(ours, 'rules.md'); let ruled = 0
const skills = kept.filter((f) => /(^|\/)SKILL\.md$/.test(f))
if (fs.existsSync(rules)) for (const f of skills) {
  const t = read(path.join(out, f)); const fm = t.match(/^---\n[\s\S]*?\n---\n/)
  if (!fm) { problems.push(`frontmatter 없음: ${f}`); continue }
  fs.writeFileSync(path.join(out, f), `${fm[0]}\n${read(rules).trim()}\n\n${t.slice(fm[0].length).replace(/^\n+/, '')}`); ruled++
}

// 4. 덧붙일 파일. 원본에 같은 경로가 있으면 멈춘다
const extras = []; const extra = path.join(ours, 'extra')
if (fs.existsSync(extra)) for (const e of fs.readdirSync(extra, { recursive: true, withFileTypes: true })) {
  if (!e.isFile()) continue
  const rel = path.relative(extra, path.join(e.parentPath, e.name))
  if (all.includes(rel)) { problems.push(`덧붙일 파일이 원본과 겹침: ${rel}`); continue }
  fs.mkdirSync(path.dirname(path.join(out, rel)), { recursive: true }); fs.copyFileSync(path.join(extra, rel), path.join(out, rel)); extras.push(rel)
}

// 5. 뿌리 파일과 고지
const link = `https://github.com/${src.repo}`
const install = path.join(ours, 'install.yaml')
if (fs.existsSync(install)) fs.writeFileSync(path.join(out, 'daiops.yaml'), `# Built from daiops/install.yaml. Do not edit here.\nschema: 1\nupstream:\n  repo: ${src.repo}\n  ref: ${src.ref ?? src.commit}\n${read(install).replaceAll('{{VERSION}}', (src.ref ?? '').replace(/^v/, ''))}`)
fs.writeFileSync(path.join(out, 'NOTICE'), `${src.repo.split('/')[1]} (DAIOps copy)
Copyright 2026 Gemmy Studio Inc. (additions and modifications)

This repository is a copy of ${src.repo} (commit ${src.commit}),
${src.copyright}, licensed under the ${src.license} (see LICENSE, unchanged).
Original: ${link}
${src.notice ? `\n${src.notice.trim()}\n` : ''}
Added, removed and modified files are listed in CHANGES.md.
`)
fs.writeFileSync(path.join(out, 'README.md'), `# ${src.repo.split('/')[1]} (DAIOps copy)\n\nBuilt from [${src.repo}](${link}) commit \`${src.commit}\`. ${src.license}, see \`LICENSE\`.\nEdit only \`daiops/\`. See \`CHANGES.md\` for what differs from the original.\n`)
fs.cpSync(ours, path.join(out, 'daiops'), { recursive: true })
const dropped = [...new Set(all.filter((f) => !kept.includes(f)).map((f) => under(f, src.keep) ? f : f.split('/')[0]))].sort()
fs.writeFileSync(path.join(out, 'CHANGES.md'), `# Changes from ${src.repo}

Built from [${src.repo}](https://github.com/${src.repo}) ${src.ref ? `\`${src.ref}\` ` : ''}commit \`${src.commit}\` by \`daiops/\`. Do not edit the built files by hand.

## Removed

${dropped.map((d) => `\`${d}\``).join(', ')}

## Added

\`daiops.yaml\`, \`NOTICE\`, this file, \`daiops/\`${extras.length ? `, ${extras.map((e) => `\`${e}\``).join(', ')}` : ''}

## Modified

${ruled ? `A DAIOps workspace rules block after the frontmatter of ${ruled} \`SKILL.md\` files. ` : ''}\`README.md\` is replaced.

| Id | File | Why | For upstream |
|---|---|---|---|
${rows.map((p) => `| ${p.id} | ${p.files ? `\`${p.files}\` (${p.touched} files, ${p.n} places)` : `\`${p.file}\``} | ${p.why} | ${p.forwarded} |`).join('\n')}
`)
console.log(JSON.stringify({ upstream: all.length, kept: kept.length, skills: skills.length, patches: rows.length, ruled, extras: extras.length }))
if (problems.length) { console.error(`멈춤:\n- ${problems.join('\n- ')}`); process.exit(1) }
