// Reads skills from this repo and from the user-wide skill folders. Never writes to either.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { homedir } from 'node:os'
import { join, relative } from 'node:path'
import { parse } from 'yaml'

// Used until folders.local.json exists. The same on Windows and Mac: only the home folder differs.
export const defaultFolders = [
  { tool: 'Claude', path: '~/.claude/skills' },
  { tool: 'Codex / Gemini CLI', path: '~/.agents/skills' },
  { tool: 'Codex (older folder)', path: '~/.codex/skills' },
  { tool: 'Gemini CLI', path: '~/.gemini/skills' },
  { tool: 'Antigravity', path: '~/.gemini/config/skills' },
  { tool: 'Antigravity (older folder)', path: '~/.gemini/antigravity/skills' },
]

export const expandHome = (path) => path.replace(/^~(?=$|[\\/])/, () => homedir())

function listFiles(folder) {
  return readdirSync(folder)
    .filter((name) => !['.DS_Store', '.git', 'node_modules'].includes(name))
    .flatMap((name) => {
      const path = join(folder, name)
      return statSync(path).isDirectory() ? listFiles(path) : [path]
    })
    .sort()
}

// All files of a skill as one string, ignoring Windows/Mac line endings.
function fingerprint(folder) {
  return JSON.stringify(
    listFiles(folder).map((path) => [
      relative(folder, path).replaceAll('\\', '/'),
      readFileSync(path, 'latin1').replaceAll('\r\n', '\n'),
    ]),
  )
}

export function parseSkill(text) {
  const clean = text.replace(/^﻿/, '').replaceAll('\r\n', '\n')
  const [, header, body] = clean.match(/^---\n([\s\S]*?)\n---(?:\n([\s\S]*))?$/) ?? []
  if (header === undefined) return { description: '', body: clean }
  try {
    return { description: String(parse(header)?.description ?? '').trim(), body: body ?? '' }
  } catch {
    return { description: '', body: clean }
  }
}

function readFolder(place, folder) {
  if (!existsSync(folder)) return []
  return readdirSync(folder)
    .filter((name) => !name.startsWith('.') && existsSync(join(folder, name, 'SKILL.md')))
    .map((name) => {
      const path = join(folder, name)
      try {
        const skill = parseSkill(readFileSync(join(path, 'SKILL.md'), 'utf8'))
        return { name, place, path, ...skill, fingerprint: fingerprint(path) }
      } catch (error) {
        return { name, place, path, description: '', body: `Could not read this skill: ${error.message}`, fingerprint: '' }
      }
    })
}

export function scanSkills(repoSkillsFolder, folders) {
  const copies = [
    ...readFolder('Repo', repoSkillsFolder).map((copy) => ({ ...copy, isRepo: true })),
    ...folders.flatMap(({ tool, path }) => readFolder(tool, expandHome(path))),
  ]
  return Object.entries(Object.groupBy(copies, (copy) => copy.name))
    .map(([name, versions]) => ({
      name,
      general: Boolean(versions[0].isRepo),
      // Every copy is compared with the first one: the repo copy for general skills.
      copies: versions.map(({ place, path, description, body, fingerprint }) => ({
        place, path, description, body, same: fingerprint === versions[0].fingerprint,
      })),
    }))
    .sort((first, second) => first.name.localeCompare(second.name))
}
