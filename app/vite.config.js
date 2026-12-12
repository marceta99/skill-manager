import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { defaultFolders, expandHome, scanSkills } from './skills.js'

const repoSkillsFolder = fileURLToPath(new URL('../skills', import.meta.url))
// The AI tools on this computer, written by the agent (see README.md). Gitignored.
const foldersFile = fileURLToPath(new URL('../folders.local.json', import.meta.url))

const readFolders = () =>
  existsSync(foldersFile) ? JSON.parse(readFileSync(foldersFile, 'utf8')) : defaultFolders

async function saveFolders(request) {
  // Saving the defaults would claim that every tool is on this computer.
  if (!existsSync(foldersFile)) throw new Error('folders.local.json does not exist yet')
  let text = ''
  for await (const chunk of request) text += chunk
  const folders = JSON.parse(text)
  const valid = Array.isArray(folders) && folders.every(({ tool, path }) => typeof tool === 'string' && typeof path === 'string')
  if (!valid) throw new Error('Expected a list of { tool, path }')
  writeFileSync(foldersFile, JSON.stringify(folders.map(({ tool, path }) => ({ tool, path })), null, 2) + '\n')
}

const skillsApi = {
  name: 'skills-api',
  configureServer(server) {
    server.middlewares.use('/api/skills', async (request, response) => {
      response.setHeader('Content-Type', 'application/json')
      try {
        if (request.method === 'POST') {
          // Only this page may change the folders, not another website open in the browser.
          if (request.headers.origin !== `http://${request.headers.host}`) {
            response.statusCode = 403
            return response.end(JSON.stringify({ error: 'Not allowed' }))
          }
          await saveFolders(request)
        }
        const folders = readFolders()
        response.end(JSON.stringify({
          system: { win32: 'Windows', darwin: 'Mac' }[process.platform] ?? 'Linux',
          foldersKnown: existsSync(foldersFile),
          folders: folders.map((folder) => ({ ...folder, found: existsSync(expandHome(folder.path)) })),
          skills: scanSkills(repoSkillsFolder, folders),
        }))
      } catch (error) {
        response.statusCode = 500
        response.end(JSON.stringify({ error: error.message }))
      }
    })
  },
}

export default defineConfig({
  plugins: [react(), skillsApi],
  server: { host: 'localhost', port: 5050, cors: false },
})
