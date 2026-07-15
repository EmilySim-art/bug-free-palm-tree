import { useEffect, useState } from 'react'
import { recipes, allTags, quickAddIngredients } from './recipes'
import './App.css'

const STORAGE_KEY = 'fridge-recipe:fridge'

const startOfDay = (date) => {
  const d = new Date(date)
  d.setHours(0, 0, 0, 0)
  return d
}

// expiresAt은 <input type="date">에서 온 'YYYY-MM-DD' 문자열이라
// 타임존 이슈를 피하기 위해 UTC 파싱 대신 연/월/일을 직접 분해한다.
const parseDateOnly = (value) => {
  const [year, month, day] = value.slice(0, 10).split('-').map(Number)
  return new Date(year, month - 1, day)
}

const todayInputValue = () => {
  const d = new Date()
  const yyyy = d.getFullYear()
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${yyyy}-${mm}-${dd}`
}

const daysLeft = (expiresAt) => {
  if (!expiresAt) return null
  const diff = parseDateOnly(expiresAt) - startOfDay(new Date())
  return Math.round(diff / 86400000)
}

const urgencyWeight = (expiresAt) => {
  const days = daysLeft(expiresAt)
  if (days === null) return 0
  if (days <= 0) return 5
  if (days === 1) return 4
  if (days === 2) return 3
  if (days === 3) return 2
  if (days <= 5) return 1
  return 0
}

const expiryLabel = (expiresAt) => {
  const days = daysLeft(expiresAt)
  if (days === null) return '기한 미입력'
  if (days < 0) return '기한 지남'
  if (days === 0) return 'D-day'
  return `D-${days}`
}

// urgent: 내일까지(D-1 이하) / soon: 2~3일 이내 / no-date: 유통기한을 안 넣은 재료
const expiryClass = (expiresAt) => {
  const days = daysLeft(expiresAt)
  if (days === null) return 'no-date'
  if (days <= 1) return 'urgent'
  if (days <= 3) return 'soon'
  return ''
}

const loadFridge = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function App() {
  const [fridge, setFridge] = useState(loadFridge)
  const [inputName, setInputName] = useState('')
  const [inputExpiry, setInputExpiry] = useState('')
  const [activeTag, setActiveTag] = useState(null)
  const [sortMode, setSortMode] = useState('match')
  const [expandedId, setExpandedId] = useState(null)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fridge))
  }, [fridge])

  const addIngredient = (name, expiryDate) => {
    const value = name.trim()
    if (!value) return
    if (fridge.some((item) => item.name === value)) return

    setFridge((prev) => [
      ...prev,
      { id: crypto.randomUUID(), name: value, expiresAt: expiryDate || null },
    ])
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    addIngredient(inputName, inputExpiry)
    setInputName('')
    setInputExpiry('')
  }

  const handleRemoveIngredient = (id) => {
    setFridge((prev) => prev.filter((item) => item.id !== id))
  }

  const toggleTag = (tag) => {
    setActiveTag((prev) => (prev === tag ? null : tag))
  }

  const toggleExpanded = (id) => {
    setExpandedId((prev) => (prev === id ? null : id))
  }

  const scoredRecipes = recipes
    .filter((recipe) => !activeTag || recipe.tags.includes(activeTag))
    .map((recipe) => {
      const matchedItems = recipe.ingredients
        .map((name) => fridge.find((item) => item.name === name))
        .filter(Boolean)
      const missing = recipe.ingredients.filter(
        (name) => !fridge.some((item) => item.name === name),
      )
      const urgencyScore = matchedItems.reduce(
        (sum, item) => sum + urgencyWeight(item.expiresAt),
        0,
      )
      return { ...recipe, matchedCount: matchedItems.length, missing, urgencyScore }
    })
    .filter((recipe) => recipe.matchedCount > 0)
    .sort((a, b) => {
      if (sortMode === 'urgency' && b.urgencyScore !== a.urgencyScore) {
        return b.urgencyScore - a.urgencyScore
      }
      if (b.matchedCount !== a.matchedCount) return b.matchedCount - a.matchedCount
      return a.missing.length - b.missing.length
    })

  return (
    <div className="container">
      <h1>냉장고 재료로 오늘 뭐 먹지?</h1>
      <p className="subtitle">
        재료와 유통기한을 기억해뒀다가, 다음에 들어와도 다시 물어보지 않고 바로 추천해드려요.
      </p>

      <form onSubmit={handleSubmit} className="ingredient-form">
        <input
          type="text"
          placeholder="재료명 (예: 계란)"
          value={inputName}
          onChange={(e) => setInputName(e.target.value)}
        />
        <label className="expiry-field">
          <span className="expiry-field-label">유통기한</span>
          <input
            type="date"
            aria-label="유통기한 선택"
            min={todayInputValue()}
            className="expiry-input"
            value={inputExpiry}
            onChange={(e) => setInputExpiry(e.target.value)}
          />
        </label>
        <button type="submit">추가</button>
      </form>

      <div className="quick-add">
        <span className="quick-add-label">자주 쓰는 재료</span>
        {quickAddIngredients.map((name) => {
          const alreadyAdded = fridge.some((item) => item.name === name)
          return (
            <button
              key={name}
              type="button"
              className={`quick-add-button ${alreadyAdded ? 'added' : ''}`}
              disabled={alreadyAdded}
              onClick={() => addIngredient(name, '')}
            >
              {alreadyAdded ? `✓ ${name}` : `+ ${name}`}
            </button>
          )
        })}
      </div>

      {fridge.length > 0 && (
        <>
          <p className="fridge-legend">
            <span className="legend-dot urgent" /> 오늘~내일 마감
            <span className="legend-dot soon" /> 2~3일 남음
            <span className="legend-dot no-date" /> 유통기한 미입력
          </p>
          <ul className="fridge-list">
            {fridge.map((item) => (
              <li key={item.id} className={`chip ${expiryClass(item.expiresAt)}`}>
                {item.name}
                <span className="expiry-badge">{expiryLabel(item.expiresAt)}</span>
                <button
                  type="button"
                  className="chip-remove"
                  onClick={() => handleRemoveIngredient(item.id)}
                  aria-label={`${item.name} 삭제`}
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        </>
      )}

      <div className="tag-filter">
        {allTags.map((tag) => (
          <button
            key={tag}
            type="button"
            className={`tag-button ${activeTag === tag ? 'active' : ''}`}
            onClick={() => toggleTag(tag)}
          >
            {tag}
          </button>
        ))}
      </div>

      <div className="recipe-header-row">
        <h2>추천 레시피</h2>
        <div className="sort-toggle">
          <button
            type="button"
            className={sortMode === 'match' ? 'active' : ''}
            onClick={() => setSortMode('match')}
          >
            재료 보유순
          </button>
          <button
            type="button"
            className={sortMode === 'urgency' ? 'active' : ''}
            onClick={() => setSortMode('urgency')}
          >
            유통기한 임박순
          </button>
        </div>
      </div>

      {fridge.length === 0 ? (
        <p className="empty">냉장고에 재료를 추가하면 추천을 받을 수 있어요.</p>
      ) : scoredRecipes.length === 0 ? (
        <p className="empty">가진 재료로 만들 수 있는 레시피가 아직 없어요. 재료를 더 추가해보세요.</p>
      ) : (
        <ul className="recipe-list">
          {scoredRecipes.map((recipe) => (
            <li key={recipe.id} className="recipe-card">
              <div className="recipe-header">
                <h3>{recipe.name}</h3>
                <span className="match-badge">
                  {recipe.matchedCount}/{recipe.ingredients.length} 재료 보유
                </span>
              </div>
              <p className="recipe-desc">{recipe.description}</p>
              <div className="recipe-tags">
                {recipe.tags.map((tag) => (
                  <span key={tag} className="recipe-tag">
                    #{tag}
                  </span>
                ))}
                <span className="recipe-time">⏱ {recipe.time}분</span>
                {recipe.urgencyScore > 0 && (
                  <span className="urgent-badge">⏰ 임박 재료 사용</span>
                )}
              </div>
              {recipe.missing.length > 0 && (
                <p className="missing">
                  🛒 <strong>{recipe.missing.join(', ')}</strong> 있으면 만들 수 있어요
                </p>
              )}

              {expandedId === recipe.id && (
                <div className="recipe-detail">
                  <p className="nutrition">
                    칼로리 {recipe.calories}kcal · 단백질 {recipe.protein}g
                  </p>
                  <ol className="steps">
                    {recipe.steps.map((step, idx) => (
                      <li key={idx}>{step}</li>
                    ))}
                  </ol>
                </div>
              )}
              <button
                type="button"
                className="toggle-detail"
                onClick={() => toggleExpanded(recipe.id)}
              >
                {expandedId === recipe.id ? '조리법 접기 ▲' : '조리법 보기 ▼'}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default App
