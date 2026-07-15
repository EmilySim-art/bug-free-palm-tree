import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'

// 참고: 이 파일을 실행하려면 아래 패키지 설치가 필요합니다.
// npm install -D vitest jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event

describe('아이디어 목록', () => {
  it('테스트 1: 제목만 입력해도 리스트에 추가된다', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.type(screen.getByPlaceholderText('아이디어 제목'), '알람 앱')
    await user.click(screen.getByRole('button', { name: '추가' }))

    expect(screen.getByText('알람 앱')).toBeInTheDocument()
    expect(screen.queryByText('아직 등록된 아이디어가 없습니다.')).not.toBeInTheDocument()
  })

  it('테스트 2: 제목과 설명을 입력하면 둘 다 화면에 표시된다', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.type(screen.getByPlaceholderText('아이디어 제목'), '가계부 앱')
    await user.type(screen.getByPlaceholderText('아이디어 설명'), '월별 지출을 기록하는 앱')
    await user.click(screen.getByRole('button', { name: '추가' }))

    expect(screen.getByText('가계부 앱')).toBeInTheDocument()
    expect(screen.getByText('월별 지출을 기록하는 앱')).toBeInTheDocument()
  })

  it('테스트 3: 제목이 빈 값(공백만 입력)이면 추가되지 않는다', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.type(screen.getByPlaceholderText('아이디어 제목'), '   ')
    await user.click(screen.getByRole('button', { name: '추가' }))

    expect(screen.getByText('아직 등록된 아이디어가 없습니다.')).toBeInTheDocument()
  })

  it('테스트 4: 여러 개를 등록하면 최신 항목이 맨 위에 쌓인다', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.type(screen.getByPlaceholderText('아이디어 제목'), '첫번째 아이디어')
    await user.click(screen.getByRole('button', { name: '추가' }))

    await user.type(screen.getByPlaceholderText('아이디어 제목'), '두번째 아이디어')
    await user.click(screen.getByRole('button', { name: '추가' }))

    const items = screen.getAllByRole('listitem')
    expect(items).toHaveLength(2)
    expect(items[0]).toHaveTextContent('두번째 아이디어')
    expect(items[1]).toHaveTextContent('첫번째 아이디어')
  })

  it('테스트 5: 등록 후 입력창이 비워진다', async () => {
    const user = userEvent.setup()
    render(<App />)

    const titleInput = screen.getByPlaceholderText('아이디어 제목')
    const descInput = screen.getByPlaceholderText('아이디어 설명')

    await user.type(titleInput, '세번째 아이디어')
    await user.type(descInput, '설명입니다')
    await user.click(screen.getByRole('button', { name: '추가' }))

    expect(titleInput).toHaveValue('')
    expect(descInput).toHaveValue('')
  })
})
