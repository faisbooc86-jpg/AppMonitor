
import React from 'react'
import {
  render,
  screen,
  fireEvent,
  waitFor
} from '@testing-library/react'

import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
  afterEach
} from 'vitest'

import MonitorList from './MonitorList'

import {
  triggerCheck,
  deleteMonitor
} from '../api/client'

// Подменяем реальные запросы к серверу
vi.mock('../api/client', () => ({
  triggerCheck: vi.fn(),
  deleteMonitor: vi.fn(),
  createMonitor: vi.fn(),
  updateMonitor: vi.fn()
}))

// Тестовый монитор
const testMonitor = {
  id: 1,
  name: 'Тестовый сервер',
  url: 'https://example.com',
  method: 'GET',
  is_enabled: true,
  is_up: true,
  status_code: 200,
  response_time_ms: 150,
  check_interval_seconds: 60,
  last_checked_at: null
}

describe('MonitorList', () => {

  beforeEach(() => {
    vi.clearAllMocks()

    vi.stubGlobal('alert', vi.fn())
    vi.stubGlobal('confirm', vi.fn())
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  // Тест 1. Пустой список
  it('показывает сообщение при отсутствии мониторов', () => {
    render(
      <MonitorList
        monitors={[]}
        onRefresh={vi.fn()}
      />
    )

    expect(
      screen.getByText('Нет активных мониторов')
    ).toBeInTheDocument()
  })

  // Тест 2. Отображение нескольких мониторов
  it('отображает список мониторов', () => {
    const monitors = [
      testMonitor,
      {
        ...testMonitor,
        id: 2,
        name: 'Второй сервер',
        url: 'https://google.com'
      }
    ]

    render(
      <MonitorList
        monitors={monitors}
        onRefresh={vi.fn()}
      />
    )

    expect(
      screen.getByText('Тестовый сервер')
    ).toBeInTheDocument()

    expect(
      screen.getByText('Второй сервер')
    ).toBeInTheDocument()
  })

  // Тест 3. Успешная ручная проверка
  it('выполняет ручную проверку монитора', async () => {
    const handleRefresh = vi.fn()

    triggerCheck.mockResolvedValue({})

    render(
      <MonitorList
        monitors={[testMonitor]}
        onRefresh={handleRefresh}
      />
    )

    fireEvent.click(
      screen.getByRole('button', {
        name: /проверить/i
      })
    )

    await waitFor(() => {
      expect(triggerCheck).toHaveBeenCalledWith(1)
      expect(handleRefresh).toHaveBeenCalledTimes(1)
    })

    expect(alert).toHaveBeenCalledWith(
      'Проверка выполнена успешно'
    )
  })

  // Тест 4. Ошибка при проверке
  it('обрабатывает ошибку ручной проверки', async () => {
    const handleRefresh = vi.fn()

    vi.spyOn(console, 'error')
      .mockImplementation(() => {})

    triggerCheck.mockRejectedValue(
      new Error('Сервер недоступен')
    )

    render(
      <MonitorList
        monitors={[testMonitor]}
        onRefresh={handleRefresh}
      />
    )

    fireEvent.click(
      screen.getByRole('button', {
        name: /проверить/i
      })
    )

    await waitFor(() => {
      expect(alert).toHaveBeenCalledWith(
        'Ошибка при выполнении проверки'
      )
    })

    expect(handleRefresh).not.toHaveBeenCalled()
  })

  // Тест 5. Отмена удаления
  it('не удаляет монитор без подтверждения', async () => {
    confirm.mockReturnValue(false)

    render(
      <MonitorList
        monitors={[testMonitor]}
        onRefresh={vi.fn()}
      />
    )

    fireEvent.click(
      screen.getByRole('button', {
        name: /удалить/i
      })
    )

    expect(confirm).toHaveBeenCalled()
    expect(deleteMonitor).not.toHaveBeenCalled()
  })

  // Тест 6. Подтверждение удаления
  it('удаляет монитор после подтверждения', async () => {
    const handleRefresh = vi.fn()

    confirm.mockReturnValue(true)
    deleteMonitor.mockResolvedValue({})

    render(
      <MonitorList
        monitors={[testMonitor]}
        onRefresh={handleRefresh}
      />
    )

    fireEvent.click(
      screen.getByRole('button', {
        name: /удалить/i
      })
    )

    await waitFor(() => {
      expect(deleteMonitor).toHaveBeenCalledWith(1)
      expect(handleRefresh).toHaveBeenCalledTimes(1)
    })
  })

})
