import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { FruitBowl } from './FruitBowl.jsx'
import { Slice, fruitColors, fruitFor } from './fruits.jsx'

const sentences = new Intl.Segmenter('en', { granularity: 'sentence' })
const firstTwoSentences = (text) =>
  [...sentences.segment(text)].slice(0, 2).map(({ segment }) => segment).join('').trim()

const cardOf = (name) => document.querySelector(`[data-skill="${CSS.escape(name)}"]`)

// Changes the page inside a view transition, so a card can grow into the reader and back.
function morph(update, { from, to } = {}) {
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    flushSync(update)
    to?.()
    return
  }
  if (from) from.style.viewTransitionName = 'skill'
  let target
  const transition = document.startViewTransition(() => {
    if (from) from.style.viewTransitionName = ''
    flushSync(update)
    target = to?.()
    if (target) target.style.viewTransitionName = 'skill'
  })
  transition.finished.finally(() => { if (target) target.style.viewTransitionName = '' })
}

function tilt({ currentTarget: card, clientX, clientY }) {
  const { left, top, width, height } = card.getBoundingClientRect()
  card.style.setProperty('--tilt-x', `${(0.5 - (clientY - top) / height) * 9}deg`)
  card.style.setProperty('--tilt-y', `${((clientX - left) / width - 0.5) * 9}deg`)
}
function untilt({ currentTarget: card }) {
  card.style.removeProperty('--tilt-x')
  card.style.removeProperty('--tilt-y')
}

function Places({ skill: { general, copies } }) {
  const installed = general ? copies.slice(1) : copies
  if (installed.length === 0) return <span className="places"><span className="place empty">Not installed here</span></span>
  return (
    <span className="places">
      {installed.map(({ place, same }, index) => (
        <span className={same ? 'place' : 'place different'} key={place + index}>{place}{!same && ' · different'}</span>
      ))}
    </span>
  )
}

function SkillCard({ skill, onOpen }) {
  const fruit = fruitFor(skill.index)
  return (
    <li>
      <button className="card" data-skill={skill.name} style={fruitColors(fruit)}
        onPointerMove={tilt} onPointerLeave={untilt} onClick={(event) => onOpen(skill.name, event.currentTarget)}>
        <span className="card-name">{skill.name}</span>
        <span className="card-text">{firstTwoSentences(skill.copies[0].description) || 'No description.'}</span>
        <Places skill={skill} />
        <Slice fruit={fruit} />
      </button>
    </li>
  )
}

const pages = {
  general: {
    title: 'General', hint: 'Saved in this repo, shared between computers.', includes: (skill) => skill.general,
    empty: 'Nothing in the repo yet. Add a skill with /marceta-create-skill.',
  },
  local: {
    title: 'Only on this computer', hint: 'Installed here, not in the repo.', includes: (skill) => !skill.general,
    empty: 'Every skill on this computer is already in the repo.',
  },
}
const pageFromAddress = () => (location.hash === '#local' ? 'local' : 'general')

function Pages({ current, skills }) {
  return (
    <nav className="pages" aria-label="Pages">
      {Object.entries(pages).map(([name, { title, includes }]) => (
        <a key={name} href={`#${name}`} aria-current={name === current ? 'page' : undefined}>
          {title} <span>{skills.filter(includes).length}</span>
        </a>
      ))}
    </nav>
  )
}

function Shelf({ title, hint, skills, empty, onOpen }) {
  return (
    <section className="shelf">
      <div className="shelf-title">
        <h2>{title}</h2>
        <span className="count">{skills.length}</span>
        <p>{hint}</p>
      </div>
      {skills.length === 0
        ? <p className="empty-shelf">{empty}</p>
        : <ul className="cards">{skills.map((skill) => <SkillCard key={skill.name} skill={skill} onOpen={onOpen} />)}</ul>}
    </section>
  )
}

function Reader({ skill, onClose, onMove }) {
  const dialog = useRef(null)
  useLayoutEffect(() => { dialog.current.showModal() }, [])
  // Focus the text of every newly opened skill, so the arrow keys scroll it and switch skills.
  useLayoutEffect(() => {
    dialog.current.style.setProperty('--read', 0)
    dialog.current.querySelector('.page').focus({ preventScroll: true })
  }, [skill.name])
  const fruit = fruitFor(skill.index)

  // The juice in the side panel rises as you read.
  function pour({ target }) {
    if (!target.matches('.page, .sheet')) return
    const distance = target.scrollHeight - target.clientHeight
    if (distance > 0) dialog.current.style.setProperty('--read', target.scrollTop / distance)
  }
  function pressKey(event) {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    if (event.key === 'ArrowRight') onMove(1)
    if (event.key === 'ArrowLeft') onMove(-1)
  }

  return (
    <dialog ref={dialog} className="reader" style={fruitColors(fruit)} aria-labelledby="reader-title"
      onCancel={(event) => { event.preventDefault(); onClose() }}
      onClick={(event) => { if (event.target === dialog.current) onClose() }}
      onKeyDown={pressKey} onScrollCapture={pour}>
      <div className="sheet" key={skill.name}>
        <SkillContent skill={skill} fruit={fruit} onClose={onClose} onMove={onMove} />
      </div>
    </dialog>
  )
}

function SkillContent({ skill, fruit, onClose, onMove }) {
  const [copyIndex, setCopyIndex] = useState(0)
  const copy = skill.copies[copyIndex] ?? skill.copies[0]
  return (
    <>
      <aside>
        <div className="juice" aria-hidden="true">
          <svg viewBox="0 0 1200 40" preserveAspectRatio="none"><path d="M0 20 Q75 0 150 20 T300 20 T450 20 T600 20 T750 20 T900 20 T1050 20 T1200 20 V40 H0 Z" /></svg>
        </div>
        <Slice fruit={fruit} />
        <div className="about">
          <h2 id="reader-title">{skill.name}</h2>
          <p>{copy.description || 'No description.'}</p>
          {skill.copies.length > 1 && (
            <div className="versions" role="group" aria-label="Version">
              {skill.copies.map(({ place, same }, index) => (
                <button key={place + index} aria-pressed={skill.copies[index] === copy} onClick={() => setCopyIndex(index)}>
                  {place}{!same && ' · different'}
                </button>
              ))}
            </div>
          )}
          <p className="path">{copy.path}</p>
        </div>
      </aside>
      <div className="page" tabIndex={0} role="region" aria-label="Skill file">
        <div className="markdown"><Markdown remarkPlugins={[remarkGfm]}>{copy.body}</Markdown></div>
      </div>
      <div className="reader-buttons">
        <button onClick={() => onMove(-1)} aria-label="Previous skill">←</button>
        <button onClick={() => onMove(1)} aria-label="Next skill">→</button>
        <button onClick={onClose}>Close</button>
      </div>
    </>
  )
}

function FolderSettings({ folders, known, onSave, onClose }) {
  const dialog = useRef(null)
  useLayoutEffect(() => { dialog.current.showModal() }, [])
  const [paths, setPaths] = useState(folders.map(({ path }) => path))
  const save = async (event) => {
    event.preventDefault()
    if (await onSave(folders.map(({ tool }, index) => ({ tool, path: paths[index].trim() })))) onClose()
  }
  return (
    <dialog ref={dialog} className="folders" aria-labelledby="folders-title" onClose={onClose}
      onClick={(event) => { if (event.target === dialog.current) onClose() }}>
      <form onSubmit={save}>
        <h2 id="folders-title">Folders</h2>
        <p>
          {known
            ? 'The AI tools on this computer. ~ is your home folder. Changes are saved only here.'
            : 'These are the usual folders. Tell your agent to “set up my folders” (see README.md) so this list matches this computer.'}
        </p>
        {folders.map(({ tool, found }, index) => (
          <label key={tool}>
            <span>{tool} <small className={found ? 'found' : ''}>{found ? 'found' : 'no skills folder yet'}</small></span>
            <input required readOnly={!known} spellCheck="false" value={paths[index]} onChange={(event) => setPaths(paths.with(index, event.target.value))} />
          </label>
        ))}
        <div className="form-buttons">
          {known && <button className="primary">Save folders</button>}
          <button type="button" onClick={onClose}>{known ? 'Cancel' : 'Close'}</button>
        </div>
      </form>
    </dialog>
  )
}

export function App() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [openName, setOpenName] = useState('')
  const [page, setPage] = useState(pageFromAddress)
  const [search, setSearch] = useState('')
  const [editingFolders, setEditingFolders] = useState(false)
  const origin = useRef(null)
  const searchBox = useRef(null)

  async function load(options) {
    try {
      const response = await fetch('/api/skills', options)
      const result = await response.json()
      if (!response.ok) throw new Error(result.error)
      setData({ ...result, skills: result.skills.map((skill, index) => ({ ...skill, index })) })
      setError('')
      return true
    } catch (problem) {
      setError(problem.message)
      return false
    }
  }
  useEffect(() => { load() }, [])
  useEffect(() => {
    const changePage = () => {
      setOpenName('')
      setPage(pageFromAddress())
      scrollTo({ top: 0, behavior: 'instant' })
    }
    addEventListener('hashchange', changePage)
    return () => removeEventListener('hashchange', changePage)
  }, [])
  useEffect(() => {
    const focusSearch = (event) => {
      if (event.key !== '/' || event.target.matches('input') || document.querySelector('dialog[open]')) return
      event.preventDefault()
      searchBox.current?.focus()
    }
    addEventListener('keydown', focusSearch)
    return () => removeEventListener('keydown', focusSearch)
  }, [])

  const saveFolders = (folders) =>
    load({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(folders) })

  if (!data) return <p className="loading" role="status">{error ? `Could not load skills: ${error}` : 'Squeezing…'}</p>

  const words = search.toLowerCase().split(/\s+/).filter(Boolean)
  const found = data.skills.filter(({ name, copies: [{ description, body }] }) => {
    const text = `${name} ${description} ${body}`.toLowerCase()
    return words.every((word) => text.includes(word))
  })
  const { title, hint, empty, includes } = pages[page]
  const shown = found.filter(includes)
  const foundElsewhere = found.length - shown.length
  const openSkill = data.skills.find(({ name }) => name === openName)

  function open(name, element) {
    origin.current = element
    morph(() => setOpenName(name), { from: element })
  }
  function close() {
    const back = origin.current
    morph(() => setOpenName(''), {
      to: () => {
        cardOf(openName)?.focus({ preventScroll: true })
        return back
      },
    })
  }
  function move(direction) {
    const position = shown.findIndex(({ name }) => name === openName)
    const next = shown[(position + direction + shown.length) % shown.length]
    if (!next || next.name === openName) return
    morph(() => setOpenName(next.name))
    origin.current = cardOf(next.name)
    origin.current?.scrollIntoView({ block: 'center', behavior: 'instant' })
  }

  const otherPage = page === 'general' ? 'local' : 'general'
  const nothing = words.length > 0 && (
    <>
      No skill here matches “{search.trim()}”.{' '}
      {foundElsewhere > 0 && <a href={`#${otherPage}`}>See {foundElsewhere} in {pages[otherPage].title}</a>}
    </>
  )
  return (
    <>
      <Pages current={page} skills={data.skills} />
      <header className="hero">
        <h1 aria-label="Skills">{[...'SKILLS'].map((letter, index) => <span key={index} aria-hidden="true">{letter}</span>)}</h1>
        <FruitBowl skills={data.skills.filter(includes)} onOpen={open} />
        <div className="drips" aria-hidden="true">
          {[34, 92, 50, 138, 70, 28, 112, 58, 168, 84, 40, 124, 62, 30].map((length, index) => <i key={index} style={{ '--length': `${length}px`, '--order': index }} />)}
        </div>
      </header>
      <main>
        <div className="tools">
          <input ref={searchBox} type="search" placeholder="Search skills" aria-label="Search skills" value={search} onChange={(event) => setSearch(event.target.value)} />
          <button onClick={() => setEditingFolders(true)}>{data.system} folders</button>
          <button onClick={() => load()}>Refresh</button>
        </div>
        {error && <p className="problem" role="alert">Something went wrong: {error}</p>}
        <Shelf key={page} title={title} hint={hint} skills={shown} empty={nothing || empty} onOpen={open} />
      </main>
      {openSkill && <Reader skill={openSkill} onClose={close} onMove={move} />}
      {editingFolders && <FolderSettings folders={data.folders} known={data.foldersKnown} onSave={saveFolders} onClose={() => setEditingFolders(false)} />}
      <svg width="0" height="0" className="filters" aria-hidden="true">
        <filter id="goo">
          <feGaussianBlur in="SourceGraphic" stdDeviation="9" />
          <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -11" />
        </filter>
      </svg>
    </>
  )
}
