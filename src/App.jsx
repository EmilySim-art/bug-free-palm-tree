import { useState } from 'react'

function App() {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [ideas, setIdeas] = useState([])

  const handleSubmit = (e) => {
    e.preventDefault()

    const trimmedTitle = title.trim()
    if (!trimmedTitle) return

    const newIdea = {
      id: Date.now(),
      title: trimmedTitle,
      description: description.trim(),
    }

    setIdeas((prev) => [newIdea, ...prev])
    setTitle('')
    setDescription('')
  }

  return (
    <div className="container">
      <h1>아이디어 목록</h1>

      <form onSubmit={handleSubmit} className="idea-form">
        <input
          type="text"
          placeholder="아이디어 제목"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <textarea
          placeholder="아이디어 설명"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <button type="submit">추가</button>
      </form>

      {ideas.length === 0 ? (
        <p className="empty">아직 등록된 아이디어가 없습니다.</p>
      ) : (
        <ul className="idea-list">
          {ideas.map((idea) => (
            <li key={idea.id} className="idea-item">
              <h3>{idea.title}</h3>
              {idea.description && <p>{idea.description}</p>}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default App
