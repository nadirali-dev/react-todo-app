import { useState } from 'react'

function TodoItem({ task, today, onToggle, onDelete, onEdit }) {
  const [editing, setEditing] = useState(false)
  const [text, setText] = useState('')
  const late = !task.done && task.due && task.due < today

  function save(e) {
    e.preventDefault()
    if (text.trim() === '') return
    onEdit(task.id, text.trim())
    setEditing(false)
  }

  return (
    <li className={'item ' + task.category + (task.done ? ' done' : '')}>
      <input type="checkbox" checked={task.done} onChange={() => onToggle(task.id)} aria-label={'Done: ' + task.text} />
      <div className="body">
        {editing ? (
          <form onSubmit={save}>
            <input className="edit" autoFocus value={text} aria-label="Edit task" onChange={e => setText(e.target.value)} />
          </form>
        ) : <strong>{task.text}</strong>}
        <div className="tags">
          <span className="tag">{task.category}</span>
          {task.important && <span className="tag hot">Important</span>}
          {task.due && <span className={late ? 'tag hot' : 'tag'}>{late ? 'Overdue ' : 'Due '}{task.due}</span>}
        </div>
      </div>
      {editing
        ? <button className="act" onClick={save}>Save</button>
        : <button className="act" onClick={() => { setText(task.text); setEditing(true) }}>Edit</button>}
      <button className="act red" onClick={() => onDelete(task.id)}>Delete</button>
    </li>
  )
}

export default TodoItem
