import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import './style.css'

const sentences = new Intl.Segmenter('en', { granularity: 'sentence' })
const firstTwoSentences = (text) =>
  [...sentences.segment(text)].slice(0, 2).map(({ segment }) => segment).join('').trim()

function SkillList({ title, hint, skills, selectedName, onSelect }) {
  return (
    <section>
      <h2>{title} <span className="count">{skills.length}</span></h2>
      <p className="muted">{hint}</p>
      {skills.length === 0 && <p>None.</p>}
      <ul>
        {skills.map((skill) => (
          <li key={skill.name}>
            <button className="skill" aria-current={skill.name === selectedName} onClick={() => onSelect(skill.name)}>
              <strong>{skill.name}</strong>
              <span>{firstTwoSentences(skill.copies[0].description) || 'No description.'}</span>
              <small>{installedText(skill)}</small>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}

function installedText({ general, copies }) {
  const installed = general ? copies.slice(1) : copies
  if (installed.length === 0) return 'Not installed on this computer'
  const places = installed.map(({ place, same }) =>
    same ? place : `${place} (different from ${general ? 'the repo' : copies[0].place})`)
  return `Installed in: ${places.join(', ')}`
}

function SkillReader({ skill }) {
  const [copyIndex, setCopyIndex] = useState(0)
  const copy = skill.copies[copyIndex] ?? skill.copies[0]
  const article = useRef(null)
  useEffect(() => {
    const { top } = article.current.getBoundingClientRect()
    if (top < 0 || top > window.innerHeight / 2) article.current.scrollIntoView()
  }, [])
  return (
    <article ref={article}>
      <h2>{skill.name}</h2>
      {skill.copies.length > 1 && (
        <div className="versions" role="group" aria-label="Version">
          {skill.copies.map(({ place, same }, index) => (
            <button key={place + index} aria-pressed={skill.copies[index] === copy} onClick={() => setCopyIndex(index)}>
              {place}{!same && ' (different)'}
            </button>
          ))}
        </div>
      )}
      <p>{copy.description || 'No description.'}</p>
      <p className="muted path">{copy.path}</p>
      <hr />
      <div className="markdown"><Markdown remarkPlugins={[remarkGfm]}>{copy.body}</Markdown></div>
    </article>
  )
}

function FolderSettings({ folders, onSave }) {
  const [paths, setPaths] = useState(folders.map(({ path }) => path))
  const save = (event) => {
    event.preventDefault()
    onSave(folders.map(({ tool }, index) => ({ tool, path: paths[index].trim() })))
  }
  return (
    <form onSubmit={save}>
      <p className="muted">~ is your home folder. Changes are saved only on this computer.</p>
      {folders.map(({ tool, found }, index) => (
        <label key={tool}>
          <span>{tool} <small>{found ? 'found' : 'not on this computer'}</small></span>
          <input required value={paths[index]} onChange={(event) => setPaths(paths.with(index, event.target.value))} />
        </label>
      ))}
      <button>Save folders</button>
    </form>
  )
}

function App() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [selectedName, setSelectedName] = useState('')

  async function load(options) {
    try {
      const response = await fetch('/api/skills', options)
      const result = await response.json()
      if (!response.ok) throw new Error(result.error)
      setData(result)
      setError('')
    } catch (problem) {
      setError(problem.message)
    }
  }
  useEffect(() => { load() }, [])

  const saveFolders = (folders) =>
    load({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(folders) })

  if (!data) return <main><p role="status">{error ? `Could not load skills: ${error}` : 'Loading…'}</p></main>

  const selected = data.skills.find(({ name }) => name === selectedName)
  const listProps = { selectedName, onSelect: setSelectedName }
  return (
    <main>
      <header>
        <h1>My agent skills</h1>
        <span className="muted">{data.system}</span>
        <button onClick={() => load()}>Refresh</button>
      </header>
      {error && <p role="alert">Something went wrong: {error}</p>}
      <details>
        <summary>Folders</summary>
        <FolderSettings folders={data.folders} onSave={saveFolders} />
      </details>
      <div className="columns">
        <nav aria-label="Skills">
          <SkillList title="General" hint="Saved in this repo, shared between computers."
            skills={data.skills.filter(({ general }) => general)} {...listProps} />
          <SkillList title="Only on this computer" hint="Installed here, not in the repo."
            skills={data.skills.filter(({ general }) => !general)} {...listProps} />
        </nav>
        {selected ? <SkillReader key={selected.name} skill={selected} /> : <p className="muted">Pick a skill to read it.</p>}
      </div>
    </main>
  )
}

createRoot(document.getElementById('root')).render(<App />)
