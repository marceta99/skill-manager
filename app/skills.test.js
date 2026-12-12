import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { parseSkill, scanSkills } from './skills.js'

const skill = (body) => `---\nname: x\ndescription: >\n  First line\n  second line.\n---\n${body}\n`

test('groups skills into general and local, and spots different versions', (context) => {
  const root = mkdtempSync(join(tmpdir(), 'skills-'))
  context.after(() => rmSync(root, { recursive: true }))
  const add = (place, name, text) => {
    mkdirSync(join(root, place, name), { recursive: true })
    writeFileSync(join(root, place, name, 'SKILL.md'), text)
  }
  add('repo', 'shared', skill('one'))
  add('claude', 'shared', skill('one').replaceAll('\n', '\r\n'))
  add('codex', 'shared', skill('two'))
  add('claude', 'only-here', skill('one'))
  mkdirSync(join(root, 'claude', 'not-a-skill'))

  const result = scanSkills(join(root, 'repo'), [
    { tool: 'Claude', path: join(root, 'claude') },
    { tool: 'Codex', path: join(root, 'codex') },
    { tool: 'Missing', path: join(root, 'missing') },
  ])
  assert.deepEqual(result.map(({ name, general }) => [name, general]), [['only-here', false], ['shared', true]])
  assert.deepEqual(result[1].copies.map(({ place, same }) => [place, same]), [['Repo', true], ['Claude', true], ['Codex', false]])
})

test('reads the description, also with a BOM or without a header', () => {
  assert.deepEqual(parseSkill('﻿' + skill('text')), { description: 'First line second line.', body: 'text\n' })
  assert.deepEqual(parseSkill('# Plain'), { description: '', body: '# Plain' })
})
