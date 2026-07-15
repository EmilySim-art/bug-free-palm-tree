import { useEffect, useMemo, useRef, useState } from 'react'
import { EXERCISES } from './exercises.jsx'
import './App.css'

const RECORDS_KEY = 'hamstring-rehab-records'
const ALARM_KEY = 'hamstring-rehab-alarm'

function todayKey(d = new Date()) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function loadRecords() {
  try {
    return JSON.parse(localStorage.getItem(RECORDS_KEY)) ?? {}
  } catch {
    return {}
  }
}

function painLevel(pain) {
  if (pain <= 3) return 'good'
  if (pain <= 6) return 'warn'
  return 'bad'
}

const PAIN_LABELS = ['전혀 안 아픔', '살짝 뻐근함', '가벼운 통증', '신경 쓰이는 통증', '뚜렷한 통증', '꽤 아픔', '많이 아픔', '심한 통증', '매우 심함', '움직이기 힘듦', '극심한 통증']
const CONDITIONS = ['아주 좋음', '괜찮음', '보통', '불편함', '나쁨']

function beep() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.frequency.value = 880
    gain.gain.setValueAtTime(0.25, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.2)
    osc.start()
    osc.stop(ctx.currentTime + 1.2)
  } catch {
    // 오디오를 지원하지 않는 환경에서는 배너만 표시
  }
}

export default function App() {
  // 앱을 열면 항상 운동 화면부터 시작. 홈은 사용자가 탭했을 때만 보여준다.
  const [view, setView] = useState('workout')
  const [records, setRecords] = useState(loadRecords)
  const [alarmTime, setAlarmTime] = useState(() => localStorage.getItem(ALARM_KEY) ?? '')
  const [alarmRinging, setAlarmRinging] = useState(false)
  const lastFiredRef = useRef(null)

  // 운동 세션 상태
  const [exerciseIdx, setExerciseIdx] = useState(0)
  const [secondsLeft, setSecondsLeft] = useState(EXERCISES[0].duration)
  const [timerRunning, setTimerRunning] = useState(false)

  // 기록 폼 상태
  const [pain, setPain] = useState(2)
  const [condition, setCondition] = useState(CONDITIONS[1])
  const [memo, setMemo] = useState('')

  // 캘린더 상태
  const [calCursor, setCalCursor] = useState(() => {
    const now = new Date()
    return { year: now.getFullYear(), month: now.getMonth() }
  })
  const [popupDate, setPopupDate] = useState(null)

  useEffect(() => {
    localStorage.setItem(RECORDS_KEY, JSON.stringify(records))
  }, [records])

  // 알람 체크: 매초 현재 시각과 비교
  useEffect(() => {
    if (!alarmTime) return
    const id = setInterval(() => {
      const now = new Date()
      const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
      const fireKey = `${todayKey(now)} ${hhmm}`
      if (hhmm === alarmTime && lastFiredRef.current !== fireKey) {
        lastFiredRef.current = fireKey
        setAlarmRinging(true)
        beep()
        if ('Notification' in window && Notification.permission === 'granted') {
          new Notification('햄스트링 재활 시간입니다', { body: '오늘의 재활 운동을 시작해 보세요.' })
        }
      }
    }, 1000)
    return () => clearInterval(id)
  }, [alarmTime])

  // 운동 타이머
  useEffect(() => {
    if (!timerRunning) return
    if (secondsLeft <= 0) {
      setTimerRunning(false)
      return
    }
    const id = setTimeout(() => setSecondsLeft((s) => s - 1), 1000)
    return () => clearTimeout(id)
  }, [timerRunning, secondsLeft])

  const saveAlarm = (t) => {
    setAlarmTime(t)
    if (t) localStorage.setItem(ALARM_KEY, t)
    else localStorage.removeItem(ALARM_KEY)
    if (t && 'Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission()
    }
  }

  const startWorkout = () => {
    setAlarmRinging(false)
    setExerciseIdx(0)
    setSecondsLeft(EXERCISES[0].duration)
    setTimerRunning(false)
    setView('workout')
  }

  const gotoExercise = (idx) => {
    setExerciseIdx(idx)
    setSecondsLeft(EXERCISES[idx].duration)
    setTimerRunning(false)
  }

  const finishWorkout = () => {
    const existing = records[todayKey()]
    setPain(existing?.pain ?? 2)
    setCondition(existing?.condition ?? CONDITIONS[1])
    setMemo(existing?.memo ?? '')
    setView('record')
  }

  const saveRecord = () => {
    setRecords((prev) => ({
      ...prev,
      [todayKey()]: { pain, condition, memo, exercises: EXERCISES.length },
    }))
    setView('calendar')
  }

  const calendarCells = useMemo(() => {
    const { year, month } = calCursor
    const first = new Date(year, month, 1)
    const daysInMonth = new Date(year, month + 1, 0).getDate()
    const cells = []
    for (let i = 0; i < first.getDay(); i++) cells.push(null)
    for (let d = 1; d <= daysInMonth; d++) cells.push(d)
    return cells
  }, [calCursor])

  const moveMonth = (delta) => {
    setCalCursor(({ year, month }) => {
      const d = new Date(year, month + delta, 1)
      return { year: d.getFullYear(), month: d.getMonth() }
    })
  }

  const todayRecord = records[todayKey()]
  const currentExercise = EXERCISES[exerciseIdx]
  const { Illustration } = currentExercise

  return (
    <div className="app">
      <header className="app-header">
        <div className="wordmark">
          <span className="wordmark-eyebrow">Hamstring Rehabilitation</span>
          <h1>햄스트링 재활 트래커</h1>
        </div>
      </header>

      <div className="view-area">
      {alarmRinging && (
        <div className="alarm-banner" role="alert">
          <span>재활 운동 시간입니다. 오늘도 회복 한 걸음.</span>
          <div>
            <button className="primary" onClick={startWorkout}>지금 시작</button>
            <button onClick={() => setAlarmRinging(false)}>나중에</button>
          </div>
        </div>
      )}

      {view === 'home' && (
        <main className="panel">
          <section className="card hero">
            <h2>오늘도 천천히, 꾸준히 회복해요</h2>
            <p>매일 정해진 시간에 재활 운동을 하고, 통증과 컨디션을 기록하면 회복 흐름을 한눈에 볼 수 있어요.</p>
            {todayRecord ? (
              <p className="done-msg">오늘의 운동 완료 — 통증 {todayRecord.pain}/10 · {todayRecord.condition}</p>
            ) : (
              <button className="primary big" onClick={startWorkout}>오늘의 재활 운동 시작하기</button>
            )}
          </section>

          <section className="card">
            <span className="section-label">알람</span>
            <h3>재활 알람</h3>
            <p className="hint">알람 시간이 되면 소리와 함께 알려드려요.</p>
            <div className="alarm-row">
              <input
                type="time"
                value={alarmTime}
                onChange={(e) => saveAlarm(e.target.value)}
                aria-label="알람 시간"
              />
              {alarmTime ? (
                <>
                  <span className="alarm-set">매일 {alarmTime} 알람 설정됨</span>
                  <button onClick={() => saveAlarm('')}>해제</button>
                </>
              ) : (
                <span className="hint">알람이 꺼져 있어요</span>
              )}
            </div>
          </section>

          <section className="card program-card">
            <span className="section-label">프로그램</span>
            <h3>오늘의 운동 구성</h3>
            <ul className="exercise-list">
              {EXERCISES.map((ex, i) => (
                <li key={ex.id}>
                  <span className="num">{i + 1}</span> {ex.name} <span className="hint">{ex.reps}</span>
                </li>
              ))}
            </ul>
          </section>
        </main>
      )}

      {view === 'workout' && (
        <main className="panel">
          <section className={`card workout-card ${timerRunning ? 'is-running' : ''}`}>
            <div className="workout-progress">
              {EXERCISES.map((ex, i) => (
                <button
                  key={ex.id}
                  className={`step ${i === exerciseIdx ? 'current' : ''} ${i < exerciseIdx ? 'done' : ''}`}
                  onClick={() => gotoExercise(i)}
                  aria-label={`${i + 1}번 운동으로 이동`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
            <div className="workout-title-row">
              <h2>{exerciseIdx + 1}. {currentExercise.name}</h2>
              {timerRunning && <span className="live-pill"><i className="live-dot" />운동 중</span>}
            </div>
            <div className="illustration-box">
              <Illustration />
            </div>
            <p className="reps">{currentExercise.reps}</p>
            <p className="description">{currentExercise.description}</p>

            <div className="timer-progress-track" aria-hidden="true">
              <div
                className="timer-progress-fill"
                style={{ width: `${((currentExercise.duration - secondsLeft) / currentExercise.duration) * 100}%` }}
              />
            </div>

            <div className="timer-row">
              <span className={`timer ${secondsLeft === 0 ? 'timer-done' : ''}`}>
                {secondsLeft === 0 ? '완료' : `${Math.floor(secondsLeft / 60)}:${String(secondsLeft % 60).padStart(2, '0')}`}
              </span>
              {secondsLeft > 0 && (
                <button className={timerRunning ? 'primary' : ''} onClick={() => setTimerRunning((r) => !r)}>
                  {timerRunning ? '⏸ 일시정지' : '▶ 타이머 시작'}
                </button>
              )}
              <button onClick={() => { setSecondsLeft(currentExercise.duration); setTimerRunning(false) }}>초기화</button>
            </div>

            <div className="nav-row">
              <button disabled={exerciseIdx === 0} onClick={() => gotoExercise(exerciseIdx - 1)}>← 이전</button>
              {exerciseIdx < EXERCISES.length - 1 ? (
                <button className="primary" onClick={() => gotoExercise(exerciseIdx + 1)}>다음 →</button>
              ) : (
                <button className="primary" onClick={finishWorkout}>운동 마치고 기록하기</button>
              )}
            </div>
          </section>
        </main>
      )}

      {view === 'record' && (
        <main className="panel">
          <section className="card">
            <h2>오늘의 기록</h2>
            <p className="hint">운동 후 상태를 남겨두면 캘린더에서 회복 흐름을 볼 수 있어요.</p>

            <label className="field-label">
              운동 후 통증 정도: <strong className={`pain-text ${painLevel(pain)}`}>{pain}/10 · {PAIN_LABELS[pain]}</strong>
            </label>
            <input
              type="range" min="0" max="10" value={pain}
              onChange={(e) => setPain(Number(e.target.value))}
              className={`pain-slider ${painLevel(pain)}`}
            />
            <div className="pain-scale"><span>안 아픔</span><span>매우 아픔</span></div>

            <label className="field-label">오늘의 다리 컨디션</label>
            <div className="condition-row">
              {CONDITIONS.map((c) => (
                <button
                  key={c}
                  className={`chip ${condition === c ? 'chip-on' : ''}`}
                  onClick={() => setCondition(c)}
                >
                  {c}
                </button>
              ))}
            </div>

            <label className="field-label" htmlFor="memo">메모</label>
            <textarea
              id="memo"
              rows="2"
              placeholder="예: 스트레칭할 때 왼쪽 뒤쪽이 당겼음. 브릿지는 수월했음."
              value={memo}
              onChange={(e) => setMemo(e.target.value)}
            />

            <button className="primary big" onClick={saveRecord}>기록 저장하기</button>
          </section>
        </main>
      )}

      {view === 'calendar' && (
        <main className="panel">
          <section className="card">
            <div className="cal-header">
              <button onClick={() => moveMonth(-1)} aria-label="이전 달">←</button>
              <h2>{calCursor.year}년 {calCursor.month + 1}월</h2>
              <button onClick={() => moveMonth(1)} aria-label="다음 달">→</button>
            </div>
            <div className="cal-grid cal-weekdays">
              {['일', '월', '화', '수', '목', '금', '토'].map((w) => <div key={w}>{w}</div>)}
            </div>
            <div className="cal-grid cal-days">
              {calendarCells.map((d, i) => {
                if (d === null) return <div key={`empty-${i}`} className="cal-cell empty" />
                const key = todayKey(new Date(calCursor.year, calCursor.month, d))
                const rec = records[key]
                const cls = rec ? `cal-cell filled ${painLevel(rec.pain)}` : 'cal-cell'
                const isToday = key === todayKey()
                return (
                  <button
                    key={key}
                    className={`${cls} ${isToday ? 'today' : ''}`}
                    onClick={() => rec && setPopupDate(key)}
                    disabled={!rec}
                    aria-label={rec ? `${d}일 기록 보기` : `${d}일 기록 없음`}
                  >
                    <span className="day-num">{d}</span>
                  </button>
                )
              })}
            </div>
            <div className="legend">
              <span><i className="dot good" /> 통증 0~3 (좋음)</span>
              <span><i className="dot warn" /> 통증 4~6 (주의)</span>
              <span><i className="dot bad" /> 통증 7~10 (아픔)</span>
            </div>
          </section>
        </main>
      )}
      </div>

      <nav className="tabbar" aria-label="주요 화면">
        <button className={`tab ${view === 'home' ? 'tab-on' : ''}`} onClick={() => setView('home')}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11.5 12 4l8 7.5V20a1 1 0 0 1-1 1h-4.5v-5.5h-5V21H5a1 1 0 0 1-1-1v-8.5Z" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" /></svg>
          <span>홈</span>
        </button>
        <button className={`tab ${view === 'workout' || view === 'record' ? 'tab-on' : ''}`} onClick={startWorkout}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h2m14 0h2M7 8v8m10-8v8M9 12h6" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" /></svg>
          <span>운동</span>
        </button>
        <button className={`tab ${view === 'calendar' ? 'tab-on' : ''}`} onClick={() => setView('calendar')}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5.5" width="16" height="15" rx="2" fill="none" stroke="currentColor" strokeWidth="1.9" /><path d="M4 10h16M8.5 3.5v4m7-4v4" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" /></svg>
          <span>캘린더</span>
        </button>
      </nav>

      {popupDate && records[popupDate] && (
        <div className="modal-backdrop" onClick={() => setPopupDate(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>{popupDate.replaceAll('-', '. ')} 기록</h3>
            <p>
              <strong className={`pain-text ${painLevel(records[popupDate].pain)}`}>
                통증 {records[popupDate].pain}/10 · {PAIN_LABELS[records[popupDate].pain]}
              </strong>
            </p>
            <p>다리 컨디션: {records[popupDate].condition}</p>
            <p className="memo-box">{records[popupDate].memo || '남긴 메모가 없어요.'}</p>
            <button className="primary" onClick={() => setPopupDate(null)}>닫기</button>
          </div>
        </div>
      )}
    </div>
  )
}
