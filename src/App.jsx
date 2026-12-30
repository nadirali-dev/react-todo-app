import { useState, useEffect } from 'react'
import TodoItem from './TodoItem'
import './App.css'

const KEY = 'todoApp.pro'
const CATEGORIES = ['study', 'work', 'personal']
const EMPTY = { text: '', category: 'study', due: '', important: false }

function App() {
  const [tasks, setTasks] = useState(() => JSON.parse(localStorage.getItem(KEY)) || [])
  const [form, setForm] = useState(EMPTY)
  const [view, setView] = useState('all')
  const [search, setSearch] = useState('')
  const [deleted, setDeleted] = useState(null)

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(tasks))
  }, [tasks])

  useEffect(() => {
    if (!deleted) return
    const timer = setTimeout(() => setDeleted(null), 4000)
    return () => clearTimeout(timer)
  }, [deleted])

  const today = new Date().toLocaleDateString('en-CA')
  const update = (field, value) => setForm({ ...form, [field]: value })

  function addTask(e) {
    e.preventDefault()
    if (form.text.trim() === '') return
    setTasks([{ ...form, text: form.text.trim(), id: Date.now(), done: false }, ...tasks])
    setForm(EMPTY)
    setSearch('')
    setView('all')
  }

  const toggle = id => setTasks(prevTasks =>
  prevTasks.map(t =>
    t.id === id ? { ...t, done: !t.done } : t
  )
)
  const edit = (id, text) => setTasks(prevTasks =>
  prevTasks.map(t => t.id === id ? { ...t, text } : t)
)

  function remove(id) {
    setDeleted(tasks.find(t => t.id === id))
    setTasks(tasks.filter(t => t.id !== id))
  }

  function undo() {
    setTasks([deleted, ...tasks])
    setDeleted(null)
  }

  const matches = (t, v) =>
    v === 'all' || (v === 'done' ? t.done : v === 'important' ? t.important : t.category === v)
  const shown = tasks.filter(t => matches(t, view) && t.text.toLowerCase().includes(search.toLowerCase()))
  const done = tasks.filter(t => t.done).length
  const percent = tasks.length ? Math.round((done / tasks.length) * 100) : 0

  return (
    <div className="layout">
      <aside>
        <h1>TaskFlow</h1>
        <div className="ring" style={{ '--p': percent }}><span>{percent}%</span></div>
        <p>{done} of {tasks.length} completed</p>
        <nav>
          {['all', 'important', ...CATEGORIES, 'done'].map(v => (
            <button key={v} className={view === v ? 'on' : ''} onClick={() => setView(v)}>
              {v}<span>{tasks.filter(t => matches(t, v)).length}</span>
            </button>
          ))}
        </nav>
      </aside>

      <main>
        <input className="search" type="search" placeholder="Search tasks" aria-label="Search tasks"
          value={search} onChange={e => setSearch(e.target.value)} />

        <form className="add" onSubmit={addTask}>
          <input className="title" placeholder="What do you need to do?" aria-label="New task"
            value={form.text} onChange={e => update('text', e.target.value)} />
          <select value={form.category} aria-label="Category" onChange={e => update('category', e.target.value)}>
            {CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>
          <input type="date" value={form.due} aria-label="Due date" onChange={e => update('due', e.target.value)} />
          <label>
            <input type="checkbox" checked={form.important} onChange={e => update('important', e.target.checked)} />
            Important
          </label>
          <button type="submit">Add task</button>
        </form>

        <ul>
          {shown.map(t => (
            <TodoItem key={t.id} task={t} today={today} onToggle={toggle} onDelete={remove} onEdit={edit} />
          ))}
        </ul>
        {shown.length === 0 && <p className="none">No tasks to show. Add one above.</p>}

        {deleted && <div className="toast">Task deleted <button onClick={undo}>Undo</button></div>}
      </main>
    </div>
  )
}

export default App
